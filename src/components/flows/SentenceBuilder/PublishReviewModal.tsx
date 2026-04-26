'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  RiCloseLine,
  RiFlashlightLine,
  RiCheckLine,
  RiCheckboxCircleFill,
  RiTimeLine,
  RiArrowRightLine,
} from '@remixicon/react'
import { SENTENCE_MAP } from './sentenceMap'
import type { FlowStep } from './index'

interface Props {
  workflowName: string
  steps: FlowStep[]
  onConfirm: () => void
  onClose: () => void
}

type Phase = 'review' | 'live'

export function PublishReviewModal({ workflowName, steps, onConfirm, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>('review')
  const [checks, setChecks] = useState({ tested: false, recipients: false, ready: false })

  const allChecked = checks.tested && checks.recipients && checks.ready

  function toggle(key: keyof typeof checks) {
    setChecks(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const summaryLines = steps.map((step, i) => {
    const def = SENTENCE_MAP[step.card_kind as keyof typeof SENTENCE_MAP]
    if (!def) return `Step ${i + 1}: ${step.card_kind}`
    return def.summaryText(step.config ?? {})
  })

  // Derive a human "next run" hint from the trigger step
  const trigger = steps.find(s => s.type === 'trigger')
  const nextRunHint = (() => {
    if (!trigger) return 'Waiting to be triggered'
    if (trigger.card_kind === 'ScheduleTrigger') {
      const freq = String(trigger.config?.frequency || 'on schedule')
      const t = trigger.config?.time ? ` at ${trigger.config.time}` : ''
      return `Next run: ${freq}${t}`
    }
    if (trigger.card_kind === 'EmailTrigger')  return 'Listening for new emails'
    if (trigger.card_kind === 'WebhookTrigger') return 'Waiting for an incoming request'
    if (trigger.card_kind === 'ManualTrigger')  return 'Ready to run on demand'
    return 'Active and listening'
  })()

  function handleGoLive() {
    onConfirm()
    setPhase('live')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={phase === 'live' ? onClose : onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-border-default overflow-hidden">

        {phase === 'review' ? (
          <>
            {/* ── Review phase ── */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
              <div>
                <h2 className="text-[15px] font-semibold text-text-primary">Ready to go live?</h2>
                <p className="text-[12px] text-text-tertiary mt-0.5">{workflowName}</p>
              </div>
              <button
                onClick={onClose}
                className="text-text-tertiary hover:text-text-primary p-1.5 rounded-lg hover:bg-surface transition-colors"
              >
                <RiCloseLine size={16} />
              </button>
            </div>

            <div className="px-5 py-4 flex flex-col gap-5">
              {/* What will happen */}
              <div>
                <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wide mb-2">
                  What will happen
                </p>
                <ol className="flex flex-col gap-1.5">
                  {summaryLines.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center text-[9px] font-bold text-teal-600 flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-[13px] text-text-secondary leading-snug break-all">{line}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border-t border-border-subtle" />

              {/* Confidence checkboxes */}
              <div>
                <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wide mb-3">
                  Before you go live
                </p>
                <div className="flex flex-col gap-3">
                  {[
                    { key: 'tested' as const,     label: "I've tested this automation" },
                    { key: 'recipients' as const,  label: 'The email recipients and destinations look right' },
                    { key: 'ready' as const,       label: "I'm ready for this to run automatically" },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-start gap-3 cursor-pointer group">
                      <button
                        role="checkbox"
                        aria-checked={checks[key]}
                        onClick={() => toggle(key)}
                        className={[
                          'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all',
                          checks[key]
                            ? 'bg-teal-500 border-teal-500'
                            : 'border-border-default bg-white group-hover:border-teal-300',
                        ].join(' ')}
                      >
                        {checks[key] && <RiCheckLine size={11} className="text-white" />}
                      </button>
                      <span
                        className={`text-[13px] leading-snug transition-colors ${
                          checks[key] ? 'text-text-primary' : 'text-text-secondary'
                        }`}
                        onClick={() => toggle(key)}
                      >
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between px-5 py-4 border-t border-border-subtle bg-surface">
              <button
                onClick={onClose}
                className="text-[13px] text-text-tertiary hover:text-text-secondary transition-colors"
              >
                Not yet
              </button>
              <button
                onClick={handleGoLive}
                disabled={!allChecked}
                className="btn-primary flex items-center gap-2 px-5 py-2 text-[13px] font-semibold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
              >
                <RiFlashlightLine size={13} />
                Go live
              </button>
            </div>
          </>
        ) : (
          <>
            {/* ── Live / success phase ── */}

            {/* Glow header */}
            <div
              className="relative flex flex-col items-center justify-center pt-8 pb-6 px-6 overflow-hidden"
              style={{
                background: 'linear-gradient(160deg, #f0fdf4 0%, #ecfdf5 50%, #f0f9ff 100%)',
              }}
            >
              {/* Soft radial glow */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(16,185,129,0.15) 0%, transparent 70%)',
                }}
              />

              {/* Illustration */}
              <div className="relative z-10 mb-3 w-full flex justify-center">
                <Image
                  src="/s1.png"
                  alt="Workflow live"
                  width={340}
                  height={160}
                  className="w-full max-w-[340px] rounded-xl object-cover"
                  priority
                />
              </div>

              <RiCheckboxCircleFill size={36} className="text-emerald-500 relative z-10 mb-2" />
              <h2 className="text-[18px] font-bold text-text-primary relative z-10 text-center">
                Your workflow is live!
              </h2>
              <p className="text-[13px] text-text-secondary mt-1 text-center relative z-10 max-w-xs leading-relaxed">
                <span className="font-medium text-text-primary">{workflowName}</span> is now active and will run automatically.
              </p>

              {/* Next-run badge */}
              <div className="flex items-center gap-1.5 mt-4 px-3 py-1.5 rounded-full bg-white border border-emerald-200 relative z-10">
                <RiTimeLine size={12} className="text-emerald-600 flex-shrink-0" />
                <span className="text-[11px] font-medium text-emerald-700">{nextRunHint}</span>
              </div>
            </div>



            {/* Footer */}
            <div className="flex items-center justify-between px-5 py-4 border-t border-border-subtle bg-surface">
              <button
                onClick={onClose}
                className="text-[13px] text-text-tertiary hover:text-text-secondary transition-colors"
              >
                Stay here
              </button>
              <Link
                href="/flows"
                onClick={onClose}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-[13px] font-semibold transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(to right, #2dd4bf, #3b82f6, #d946ef)' }}
              >
                View all flows
                <RiArrowRightLine size={13} />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
