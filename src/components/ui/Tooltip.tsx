'use client'

import { useState, useRef, useCallback } from 'react'

interface TooltipProps {
  content: string
  children: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  className?: string
}

export function Tooltip({
  content,
  children,
  side = 'top',
  delay = 350,
  className = '',
}: TooltipProps) {
  const [visible, setVisible] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const wrapperRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = useCallback(() => {
    if (!wrapperRef.current) return
    const r = wrapperRef.current.getBoundingClientRect()
    setPos({
      top:
        side === 'top'    ? r.top            :
        side === 'bottom' ? r.bottom         :
        r.top + r.height / 2,
      left:
        side === 'left'   ? r.left           :
        side === 'right'  ? r.right          :
        r.left + r.width / 2,
    })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setVisible(true), delay)
  }, [delay, side])

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    setVisible(false)
  }, [])

  const transform =
    side === 'top'    ? 'translate(-50%, calc(-100% - 6px))' :
    side === 'bottom' ? 'translate(-50%, 6px)'               :
    side === 'left'   ? 'translate(calc(-100% - 6px), -50%)' :
                        'translate(6px, -50%)'

  // Offset slightly toward target on enter for a gentle slide
  const enterOffset =
    side === 'top'    ? 'translateY(3px)'  :
    side === 'bottom' ? 'translateY(-3px)' :
    side === 'left'   ? 'translateX(3px)'  :
                        'translateX(-3px)'

  return (
    <div
      ref={wrapperRef}
      className={`relative inline-flex ${className}`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {content && (
        <div
          role="tooltip"
          className="pointer-events-none whitespace-nowrap rounded-md bg-gray-900 px-2.5 py-1.5 text-[11px] font-medium leading-none text-white shadow-lg"
          style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            zIndex: 9999,
            transform: visible
              ? transform
              : `${transform} ${enterOffset}`,
            opacity: visible ? 1 : 0,
            transition: visible
              ? 'opacity 180ms cubic-bezier(0.16,1,0.3,1), transform 200ms cubic-bezier(0.16,1,0.3,1)'
              : 'opacity 120ms ease-in, transform 120ms ease-in',
          }}
        >
          {content}
        </div>
      )}
    </div>
  )
}
