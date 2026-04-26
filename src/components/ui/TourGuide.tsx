'use client'

import { useEffect, useLayoutEffect, useCallback, useState, useRef } from 'react'
import Image from 'next/image'
import {
  RiCloseLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiPauseLine,
  RiPlayLine,
} from '@remixicon/react'
import { useTour, TOUR_STEPS } from '@/lib/tour/context'

// ── Types & constants ─────────────────────────────────────────────────────────

interface Rect { top: number; left: number; width: number; height: number }

const SPOTLIGHT_PAD = 6
const TOOLTIP_W     = 420
const SIDEBAR_W     = 200
const STEP_DURATION = 8000
const MOBILE_BP     = 640   // px — matches Tailwind `sm`

// ── Shared: progress bar + footer (used by both layouts) ──────────────────────

function ProgressBar({ step, paused, onEnd }: { step: number; paused: boolean; onEnd: () => void }) {
  return (
    <div className="relative h-[3px] bg-border-subtle w-full overflow-hidden flex-shrink-0">
      <div
        key={step}
        onAnimationEnd={onEnd}
        className="absolute inset-y-0 left-0 bg-accent"
        style={{
          animation: `_tour_bar ${STEP_DURATION}ms linear forwards`,
          animationPlayState: paused ? 'paused' : 'running',
        }}
      />
    </div>
  )
}

function NavButtons({
  isFirst, isLast, paused, onPause, onPrev, onNext,
}: {
  isFirst: boolean; isLast: boolean; paused: boolean
  onPause: () => void; onPrev: () => void; onNext: () => void
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onPause}
        aria-label={paused ? 'Resume auto-play' : 'Pause auto-play'}
        className="w-10 h-10 rounded-lg border border-border-default flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors"
      >
        {paused ? <RiPlayLine size={13} /> : <RiPauseLine size={13} />}
      </button>

      {!isFirst && (
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-1 h-10 rounded-lg border border-border-default bg-surface px-3 text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-all"
        >
          <RiArrowLeftLine size={13} /> Back
        </button>
      )}

      <button
        type="button"
        onClick={onNext}
        className="inline-flex items-center gap-1 h-10 rounded-lg bg-accent px-3.5 text-[13px] font-semibold text-white hover:bg-accent-hover transition-all"
      >
        {isLast ? 'Done' : 'Next'}
        {!isLast && <RiArrowRightLine size={13} />}
      </button>
    </div>
  )
}

function StepDots({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={[
            'rounded-full transition-all duration-200',
            i === step ? 'w-4 h-1.5 bg-accent'
            : i < step  ? 'w-1.5 h-1.5 bg-accent/40'
                        : 'w-1.5 h-1.5 bg-border-strong',
          ].join(' ')}
        />
      ))}
    </div>
  )
}

// ── Component ─────────────────────────────────────────────────────────────────

export function TourGuide() {
  const { isActive, step, totalSteps, next, prev, end } = useTour()
  const [rect, setRect]         = useState<Rect | null>(null)
  const [visible, setVisible]   = useState(false)
  const [paused, setPaused]     = useState(false)
  const [windowWidth, setWindowWidth] = useState(1200) // safe SSR default

  const nextRef    = useRef(next)
  const enteredRef = useRef(false)
  const prevStepRef = useRef(step)   // tracks previous step to infer nav direction

  useEffect(() => { nextRef.current = next }, [next])

  // Track viewport width for responsive layout
  useEffect(() => {
    setWindowWidth(window.innerWidth)
    const onResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // ── Entrance animation ────────────────────────────────────────────────────
  useEffect(() => {
    if (!isActive) { enteredRef.current = false; setVisible(false); return }
    if (!rect) return
    if (enteredRef.current) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => {
      enteredRef.current = true
      setVisible(true)
    }))
    return () => cancelAnimationFrame(id)
  }, [isActive, rect])

  // ── Spotlight measurement ─────────────────────────────────────────────────
  const measure = useCallback(() => {
    const def = TOUR_STEPS[step]
    if (!def) return
    const el = document.querySelector(def.target)
    if (!el) { setRect(null); return }
    const r = el.getBoundingClientRect()
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
  }, [step])

  useLayoutEffect(() => {
    if (!isActive) return
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [isActive, measure])

  // ── Auto-advance when step target isn't in the DOM ───────────────────────
  // Handles nav items that are conditionally rendered (e.g. adminOnly).
  // Skips in the direction of travel so Back also skips hidden steps correctly.
  useEffect(() => {
    if (!isActive) { prevStepRef.current = step; return }
    const def = TOUR_STEPS[step]
    if (!def) return
    // Infer direction from step delta before updating the ref
    const direction = step < prevStepRef.current ? -1 : 1
    prevStepRef.current = step
    // Wait until after the measure effect runs, then check
    const id = setTimeout(() => {
      const el = document.querySelector(def.target)
      if (!el) {
        if (direction === -1) {
          if (step === 0) { end() } else { prev() }
        } else {
          if (step === totalSteps - 1) { end() } else { next() }
        }
      }
    }, 80)
    return () => clearTimeout(id)
  }, [isActive, step, totalSteps, next, prev, end])

  // ── Keyboard navigation ───────────────────────────────────────────────────
  useEffect(() => {
    if (!isActive) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape')     end()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft')  prev()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isActive, end, next, prev])

  // ─────────────────────────────────────────────────────────────────────────
  if (!isActive || !rect) return null

  const def     = TOUR_STEPS[step]
  const isFirst = step === 0
  const isLast  = step === totalSteps - 1
  const isMobile = windowWidth < MOBILE_BP

  const spot = {
    top:    rect.top    - SPOTLIGHT_PAD,
    left:   rect.left   - SPOTLIGHT_PAD,
    width:  rect.width  + SPOTLIGHT_PAD * 2,
    height: rect.height + SPOTLIGHT_PAD * 2,
  }

  // Desktop tooltip position
  const tooltipLeft = SIDEBAR_W + 12
  const tipH        = def.image ? 560 : 270
  let   tooltipTop  = rect.top + rect.height / 2 - tipH / 2
  tooltipTop = Math.max(12, Math.min(tooltipTop, window.innerHeight - tipH - 12))
  const arrowY = (rect.top + rect.height / 2) - tooltipTop - 7

  const sharedProps = {
    isFirst, isLast, paused,
    onPause: () => setPaused(p => !p),
    onPrev:  prev,
    onNext:  next,
  }

  return (
    <>
      <style>{`
        @keyframes _tour_bar {
          from { width: 0% }
          to   { width: 100% }
        }
      `}</style>

      {/* ── Backdrop ──────────────────────────────────────────────────────── */}
      <div
        className="fixed inset-0"
        style={{ zIndex: 9989, opacity: visible ? 1 : 0, transition: 'opacity 260ms ease' }}
        onClick={end}
        aria-hidden="true"
      />

      {/* ── Spotlight ring ────────────────────────────────────────────────── */}
      <div
        className="fixed rounded-lg pointer-events-none"
        style={{
          zIndex:    9990,
          top:       spot.top,
          left:      spot.left,
          width:     spot.width,
          height:    spot.height,
          boxShadow: '0 0 0 9999px rgba(0,0,0,0.52)',
          border:    '2px solid rgba(255,255,255,0.22)',
          opacity:   visible ? 1 : 0,
          transform: visible ? 'scale(1)' : 'scale(0.88)',
          transition: visible
            ? 'top 0.22s ease, left 0.22s ease, width 0.22s ease, height 0.22s ease, opacity 280ms ease, transform 360ms cubic-bezier(0.16,1,0.3,1)'
            : 'none',
        }}
      />

      {isMobile ? (
        /* ── Mobile: bottom sheet ─────────────────────────────────────────── */
        <div
          className="fixed bottom-0 left-0 right-0"
          style={{
            zIndex:    9991,
            transform: visible ? 'translateY(0)' : 'translateY(100%)',
            transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          onClick={e => e.stopPropagation()}
        >
          <div className="bg-surface rounded-t-2xl border-t border-border-default shadow-2xl overflow-hidden">
            {/* Progress bar */}
            <ProgressBar step={step} paused={paused} onEnd={() => nextRef.current()} />

            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-8 h-1 rounded-full bg-border-strong" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-2 px-4 pt-2 pb-2">
              <div>
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-0.5">
                  {step + 1} of {totalSteps}
                </p>
                <h3 className="text-[16px] font-bold text-text-primary leading-snug">{def.title}</h3>
              </div>
              <button
                type="button"
                onClick={end}
                aria-label="Close tour"
                className="w-7 h-7 rounded-md flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0 mt-0.5"
              >
                <RiCloseLine size={14} />
              </button>
            </div>

            <p className="px-4 pb-3 text-[13px] text-text-secondary leading-relaxed">
              {def.description}
            </p>

            {def.image && (
              <div className="mx-4 mb-3 rounded-lg overflow-hidden border border-border-subtle" style={{ aspectRatio: '3/2' }}>
                <Image
                  src={def.image}
                  alt={def.title}
                  width={600}
                  height={400}
                  className="w-full h-full object-cover object-top"
                  unoptimized
                  priority
                />
              </div>
            )}

            {/* Footer */}
            <div className="px-4 pb-6 flex items-center justify-between gap-3">
              <StepDots step={step} total={totalSteps} />
              <NavButtons {...sharedProps} />
            </div>
          </div>
        </div>
      ) : (
        /* ── Desktop: side tooltip ────────────────────────────────────────── */
        <div
          className="fixed"
          style={{
            zIndex:    9991,
            top:       tooltipTop,
            left:      tooltipLeft,
            width:     TOOLTIP_W,
            opacity:   visible ? 1 : 0,
            transform: visible ? 'translateX(0) scale(1)' : 'translateX(-18px) scale(0.96)',
            transition: 'opacity 320ms ease 80ms, transform 400ms cubic-bezier(0.16,1,0.3,1) 80ms',
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Arrow */}
          <div style={{ position: 'absolute', top: arrowY, left: -6, width: 0, height: 0, borderTop: '6px solid transparent', borderBottom: '6px solid transparent', borderRight: '6px solid var(--color-border-default, #e2e8f0)' }} />
          <div style={{ position: 'absolute', top: arrowY + 1, left: -4, width: 0, height: 0, borderTop: '5px solid transparent', borderBottom: '5px solid transparent', borderRight: '5px solid var(--color-surface, #fff)' }} />

          <div className="bg-surface rounded-xl border border-border-default shadow-2xl overflow-hidden">
            <ProgressBar step={step} paused={paused} onEnd={() => nextRef.current()} />

            {/* Header */}
            <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-2">
              <div>
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-0.5">
                  {step + 1} of {totalSteps}
                </p>
                <h3 className="text-[17px] font-bold text-text-primary leading-snug">{def.title}</h3>
              </div>
              <button
                type="button"
                onClick={end}
                aria-label="Close tour"
                className="w-6 h-6 rounded-md flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0 mt-0.5"
              >
                <RiCloseLine size={13} />
              </button>
            </div>

            <p className="px-4 pb-3 text-[14px] text-text-secondary leading-relaxed">
              {def.description}
            </p>

            {def.image && (
              <div className="mx-4 mb-3 rounded-lg overflow-hidden border border-border-subtle" style={{ aspectRatio: '3/2' }}>
                <Image
                  src={def.image}
                  alt={def.title}
                  width={600}
                  height={400}
                  className="w-full h-full object-cover object-top"
                  unoptimized
                  priority
                />
              </div>
            )}

            {/* Footer */}
            <div className="px-4 pb-4 flex items-center justify-between gap-3">
              <StepDots step={step} total={totalSteps} />
              <NavButtons {...sharedProps} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
