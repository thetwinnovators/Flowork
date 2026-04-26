'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  RiCheckboxCircleLine,
  RiFlashlightLine,
  RiPlayCircleLine,
  RiBarChartLine,
  RiCloseLine,
  RiArrowRightLine,
} from '@remixicon/react'
import { humanizeCardKind } from '@/lib/utils/humanize'

interface Props {
  isOpen: boolean
  onClose: () => void
  flowName: string
  triggerKind: string
  actionKinds: string[]
  flowId?: string
}

export function FlowPublishedModal({ isOpen, onClose, flowName, triggerKind, actionKinds, flowId }: Props) {
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
    }
  }, [isOpen])

  const [rendered, setRendered] = useState(isOpen)
  const [entering, setEntering] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setRendered(true)
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntering(true)))
      return () => cancelAnimationFrame(id)
    } else {
      setEntering(false)
      const t = setTimeout(() => setRendered(false), 250)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  if (!rendered) return null

  const triggerLabel = humanizeCardKind(triggerKind)
  const actionLabels = actionKinds.map(humanizeCardKind)

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-[60]"
        onClick={onClose}
        style={{
          opacity: entering ? 1 : 0,
          transition: `opacity ${entering ? '280ms' : '200ms'} cubic-bezier(0.16,1,0.3,1)`,
        }}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-[61] p-4">
        <div
          className="bg-surface rounded-2xl shadow-2xl border border-border-default w-full max-w-lg overflow-hidden"
          style={{
            opacity:   entering ? 1 : 0,
            transform: entering ? 'scale(1) translateY(0)' : 'scale(0.96) translateY(10px)',
            transition: `opacity ${entering ? '300ms' : '200ms'} cubic-bezier(0.16,1,0.3,1),
                         transform ${entering ? '340ms' : '220ms'} cubic-bezier(0.16,1,0.3,1)`,
          }}
        >
          {/* Success header */}
          <div className="relative text-center">
            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors z-10"
            >
              <RiCloseLine size={18} />
            </button>

            {/* Hero image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/s1.png" alt="" className="w-full rounded-t-2xl object-cover" />

            <div className="px-8 pt-5 pb-6">
              <h2 className="text-xl font-bold text-text-primary">Your flow is live!</h2>
              <p className="text-[13px] text-text-secondary mt-1.5">
                <strong>{flowName}</strong> is now active and ready to run.
              </p>
            </div>
          </div>


          {/* What to do next */}
          <div className="px-8 pb-6">
            <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-3">
              What to do next
            </p>
            <div className="space-y-2">
              <button
                onClick={onClose}
                className="w-full flex items-center gap-3 rounded-lg border border-accent/20 bg-accent/5 px-4 py-3 text-left hover:bg-accent/10 transition-colors"
              >
                <RiPlayCircleLine size={18} className="text-accent flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-text-primary">Test it now</p>
                  <p className="text-[11px] text-text-secondary">Run a test to make sure everything works as expected</p>
                </div>
                <RiArrowRightLine size={14} className="text-text-tertiary" />
              </button>

              <Link
                href="/flows"
                className="w-full flex items-center gap-3 rounded-lg border border-border-default px-4 py-3 text-left hover:bg-surface-sunken transition-colors"
              >
                <RiBarChartLine size={18} className="text-text-tertiary flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-text-primary">View all flows</p>
                  <p className="text-[11px] text-text-secondary">Monitor your automation from the flows dashboard</p>
                </div>
                <RiArrowRightLine size={14} className="text-text-tertiary" />
              </Link>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 border-t border-border-subtle bg-surface-sunken/30 text-center">
            <p className="text-[11px] text-text-tertiary">
              You can edit, pause, or delete this flow anytime from your <Link href="/flows" className="text-accent hover:text-accent-hover font-medium">Workflow dashboard</Link>.
            </p>
          </div>
        </div>
      </div>

      {/* Confetti keyframes */}
      <style jsx>{`
        @keyframes confetti-pop {
          0% { opacity: 1; transform: rotate(var(--r, 0deg)) translateY(0); }
          100% { opacity: 0; transform: rotate(var(--r, 0deg)) translateY(-60px) scale(1.5); }
        }
      `}</style>
    </>
  )
}
