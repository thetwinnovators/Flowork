'use client'

import { useEffect, useCallback, useState, type ReactNode } from 'react'
import { RiCloseLine } from '@remixicon/react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  // `rendered` keeps the DOM node alive during exit animation
  const [rendered, setRendered] = useState(isOpen)
  const [phase, setPhase]       = useState<'enter' | 'exit'>('enter')

  useEffect(() => {
    if (isOpen) {
      setRendered(true)
      // One rAF to ensure initial hidden state paints before entering
      const id = requestAnimationFrame(() => setPhase('enter'))
      return () => cancelAnimationFrame(id)
    } else {
      setPhase('exit')
      const t = setTimeout(() => setRendered(false), 260)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() },
    [onClose],
  )

  useEffect(() => {
    if (!isOpen) return
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, handleKeyDown])

  if (!rendered) return null

  const entering = phase === 'enter'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop — fades independently */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
        style={{
          opacity: entering ? 1 : 0,
          transition: `opacity ${entering ? '280ms' : '200ms'} cubic-bezier(0.16,1,0.3,1)`,
        }}
      />

      {/* Content card — soft scale + translate */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-lg rounded-xl border border-border-default bg-surface shadow-lg"
        style={{
          opacity:   entering ? 1 : 0,
          transform: entering ? 'scale(1) translateY(0)' : 'scale(0.97) translateY(6px)',
          transition: `opacity ${entering ? '300ms' : '200ms'} cubic-bezier(0.16,1,0.3,1),
                       transform ${entering ? '320ms' : '200ms'} cubic-bezier(0.16,1,0.3,1)`,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <h2 id="modal-title" className="text-base font-semibold text-text-primary">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-text-tertiary hover:bg-surface-sunken hover:text-text-primary transition-colors"
            aria-label="Close"
          >
            <RiCloseLine size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>
  )
}
