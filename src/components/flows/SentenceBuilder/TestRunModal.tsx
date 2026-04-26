'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  RiCloseLine,
  RiTestTubeLine,
  RiCheckLine,
  RiTimeLine,
  RiLoader4Line,
  RiAlertLine,
  RiShieldCheckLine,
} from '@remixicon/react'
import { SENTENCE_MAP } from './sentenceMap'
import type { FlowStep } from './index'

// ─── Sample data generator ────────────────────────────────────────────────────

function getSampleOutput(step: FlowStep): { label: string; value: string } | null {
  const c = step.config ?? {}

  switch (step.card_kind) {
    case 'EmailTrigger':
      return { label: 'Sample email', value: 'From: vendor@acme.com — Subject: "Invoice #INV-2847 for $4,200"' }
    case 'ScheduleTrigger':
      return { label: 'Next run', value: `${String(c.frequency || 'On schedule')} at ${String(c.time || '9:00')} ${String(c.timezone || 'ET')}` }
    case 'ManualTrigger':
      return { label: 'Triggered by', value: 'User click — workspace owner' }
    case 'WebhookTrigger':
      return { label: 'Sample payload', value: `POST from ${String(c.source || 'external app')} — 200 OK` }

    case 'ReadEmailInput':
      return { label: 'Extracted', value: 'vendor_name: Acme Corp  •  amount: $4,200  •  due_date: 2026-05-01' }
    case 'FileUploadInput':
      return { label: 'Sample file', value: `sample-document.${String(c.fileTypes || 'PDF').split(',')[0].trim().toLowerCase()}  •  124 KB` }
    case 'ApiInput': {
      const svc = String(c.service || 'service')
      const what = String(c.lookupType || 'record')
      return { label: 'Fetched', value: `${what} from ${svc} — ID: REC-00412  •  status: active` }
    }

    case 'ConditionRule': {
      const field = String(c.field || 'field').replace(/_/g, ' ')
      const val   = String(c.value || '')
      const op    = String(c.operator || 'eq')
      const opStr = op === 'gt' ? 'greater than' : op === 'lt' ? 'less than' : op === 'contains' ? 'contains' : 'equal to'
      // Simulate a TRUE result
      return { label: `Condition result`, value: `"${field}" ${opStr} "${val || '—'}"  →  ✓ TRUE — step continues` }
    }

    case 'EmailAction': {
      const to   = String(c.to || 'recipient')
      const subj = String(c.subject || '(no subject)')
      return { label: 'Would send', value: `To: ${to.replace(/\{\{|\}\}/g, '')}  •  "${subj.replace(/\{\{[^}]+\}\}/g, '…')}"` }
    }
    case 'DraftEmailAction': {
      const to   = String(c.to || 'recipient')
      const subj = String(c.subject || '(no subject)')
      return { label: 'Would draft', value: `Draft for: ${to.replace(/\{\{|\}\}/g, '')}  •  "${subj.replace(/\{\{[^}]+\}\}/g, '…')}"` }
    }
    case 'BrowserAction':
      return { label: 'Would automate', value: `Task: ${String(c.workflowId || 'task').replace(/-/g, ' ')} — browser session ready` }
    case 'GeneratePdfAction':
      return { label: 'Would create', value: `PDF: ${String(c.outputName || 'document.pdf')}  •  saved to ${String(c.via || 'storage')}` }
    case 'WebhookAction': {
      const via     = String(c.via || 'webhook')
      const channel = c.channel ? ` → ${String(c.channel)}` : ''
      return { label: 'Would notify', value: `${via}${channel}  •  payload: { "status": "triggered" }` }
    }
    case 'InvoiceAction': {
      const to   = String(c.to || 'client').replace(/\{\{|\}\}/g, '')
      const desc = String(c.description || 'services rendered')
      return { label: 'Would create invoice', value: `To: ${to}  •  For: ${desc}` }
    }
    case 'TriggerWorkflowAction':
      return { label: 'Would trigger', value: `Downstream workflow — queued for execution` }
    case 'SocialPostAction': {
      const platform = String(c.platform || 'platform')
      return { label: 'Would post to', value: `${platform}  •  content ready for review` }
    }
    case 'UpdateRecordAction': {
      const svc    = String(c.service    || 'external app')
      const action = String(c.action     || 'create')
      const what   = String(c.recordType || 'record')
      const verb   = action === 'create' ? 'Creates' : action === 'update' ? 'Updates' : action === 'delete' ? 'Deletes' : 'Creates/updates'
      return { label: 'Would write', value: `${verb} ${what} in ${svc} — ID: REC-00412  •  status: success` }
    }
    case 'ThenBranchMarker':
      return { label: 'Branch', value: 'Condition was TRUE — continuing with YES path steps' }
    case 'ElseBranchAction': {
      const actionMap: Record<string, string> = {
        stop:             'Stopping here — run ends silently',
        notify_owner:     'Notifying workspace owner',
        notify_team:      'Notifying team',
        trigger_workflow: 'Triggering fallback workflow',
        draft_email:      'Creating draft email for review',
      }
      return { label: 'Else path', value: actionMap[String(c.elseAction ?? 'stop')] ?? 'Stopping here' }
    }
    default:
      return null
  }
}

function getStepCategory(step: FlowStep): 'trigger' | 'read' | 'rule' | 'action' {
  if (step.type === 'trigger') return 'trigger'
  if (step.type === 'input')   return 'read'
  if (step.type === 'rule')    return 'rule'
  return 'action'
}

const CATEGORY_STYLES = {
  trigger: { bg: 'bg-amber-50',  border: 'border-amber-200', dot: 'bg-amber-400',  text: 'text-amber-700'  },
  read:    { bg: 'bg-sky-50',    border: 'border-sky-200',   dot: 'bg-sky-400',    text: 'text-sky-700'    },
  rule:    { bg: 'bg-violet-50', border: 'border-violet-200',dot: 'bg-violet-400', text: 'text-violet-700' },
  action:  { bg: 'bg-teal-50',   border: 'border-teal-200',  dot: 'bg-teal-500',   text: 'text-teal-700'   },
}

type StepStatus = 'idle' | 'running' | 'done' | 'skipped'

/** Returns true if a step has any required slot that is empty */
function isStepIncomplete(step: FlowStep): boolean {
  const def = SENTENCE_MAP[step.card_kind as keyof typeof SENTENCE_MAP]
  if (!def) return false
  return def.slots.some(slot => slot.required && !step.config?.[slot.key])
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  workflowName: string
  steps: FlowStep[]
  onClose: () => void
}

export function TestRunModal({ workflowName, steps, onClose }: Props) {
  const [mounted, setMounted]         = useState(false)
  const [running, setRunning]         = useState(false)
  const [statuses, setStatuses]       = useState<StepStatus[]>(() => steps.map(() => 'idle'))
  const [currentStep, setCurrentStep] = useState(-1)
  const [finished, setFinished]       = useState(false)
  const cancelRef = useRef(false)

  useEffect(() => {
    setMounted(true)
    return () => { cancelRef.current = true }
  }, [])

  useEffect(() => {
    if (!mounted) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [mounted, onClose])

  async function runTest() {
    cancelRef.current = false
    setRunning(true)
    setFinished(false)
    setCurrentStep(-1)
    setStatuses(steps.map(() => 'idle'))

    for (let i = 0; i < steps.length; i++) {
      if (cancelRef.current) break
      const incomplete = isStepIncomplete(steps[i])
      setCurrentStep(i)
      setStatuses(prev => prev.map((s, idx) => idx === i ? 'running' : s))
      await delay(520 + Math.random() * 280)
      if (cancelRef.current) break
      setStatuses(prev => prev.map((s, idx) => idx === i ? (incomplete ? 'skipped' : 'done') : s))
    }

    if (!cancelRef.current) {
      setCurrentStep(-1)
      setRunning(false)
      setFinished(true)
    }
  }

  function resetTest() {
    cancelRef.current = true
    setRunning(false)
    setFinished(false)
    setCurrentStep(-1)
    setStatuses(steps.map(() => 'idle'))
  }

  const missedSlots = steps.filter(s => {
    const def = SENTENCE_MAP[s.card_kind as keyof typeof SENTENCE_MAP]
    if (!def) return false
    return def.slots.some(slot => slot.required && !s.config?.[slot.key])
  })

  if (!mounted) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.45)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-border-subtle">
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center flex-shrink-0">
            <RiTestTubeLine size={17} className="text-teal-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] font-semibold text-text-primary truncate">
              Test run — {workflowName}
            </h2>
            <p className="text-[11px] text-text-tertiary mt-0.5">
              Safe simulation — nothing is sent or changed
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-surface flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
          >
            <RiCloseLine size={16} />
          </button>
        </div>

        {/* ── Warnings ── */}
        {!running && !finished && missedSlots.length > 0 && (
          <div className="mx-5 mt-4 flex items-start gap-2 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200">
            <RiAlertLine size={14} className="text-amber-500 flex-shrink-0 mt-px" />
            <p className="text-[12px] text-amber-800 leading-snug">
              <span className="font-semibold">{missedSlots.length} step{missedSlots.length > 1 ? 's' : ''} missing required fields</span>
              {' '}— they will be skipped during the real run.
            </p>
          </div>
        )}

        {/* ── Step list ── */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {steps.map((step, i) => {
            const def      = SENTENCE_MAP[step.card_kind as keyof typeof SENTENCE_MAP]
            const summary  = def ? def.summaryText(step.config ?? {}) : step.card_kind.replace(/([A-Z])/g, ' $1').trim()
            const sample   = getSampleOutput(step)
            const cat      = getStepCategory(step)
            const styles   = CATEGORY_STYLES[cat]
            const status   = statuses[i]
            const isCurrent = currentStep === i

            return (
              <div
                key={step.id}
                className={[
                  'rounded-xl border px-3.5 py-3 transition-all duration-300',
                  isCurrent
                    ? `${styles.bg} ${styles.border} shadow-sm`
                    : status === 'done'
                      ? 'bg-emerald-50 border-emerald-200'
                      : status === 'skipped'
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-surface border-border-subtle',
                ].join(' ')}
              >
                <div className="flex items-start gap-2.5">
                  {/* Status icon */}
                  <div className="flex-shrink-0 mt-0.5">
                    {status === 'running' ? (
                      <RiLoader4Line size={15} className={`${styles.text} animate-spin`} />
                    ) : status === 'done' ? (
                      <RiCheckLine size={15} className="text-emerald-600" />
                    ) : status === 'skipped' ? (
                      <RiAlertLine size={15} className="text-amber-500" />
                    ) : (
                      <span className={`inline-block w-2.5 h-2.5 rounded-full mt-[3px] ${isCurrent ? styles.dot : 'bg-border-default'}`} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Role pill + summary */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-wide ${styles.bg} ${styles.text} border ${styles.border}`}>
                        {def?.role ?? step.type.toUpperCase()}
                      </span>
                      <span className={`text-[12px] font-medium leading-tight ${status === 'done' ? 'text-emerald-800' : isCurrent ? 'text-text-primary' : 'text-text-secondary'}`}>
                        {summary}
                      </span>
                    </div>

                    {/* Sample output — shown when running or done */}
                    {sample && (status === 'running' || status === 'done') && (
                      <div className={`mt-1.5 rounded-lg px-2.5 py-1.5 text-[11px] leading-snug ${status === 'done' ? 'bg-emerald-100/60 text-emerald-800' : `${styles.bg} ${styles.text}`}`}>
                        <span className="font-medium">{sample.label}:</span>{' '}{sample.value}
                      </div>
                    )}
                    {/* Skipped notice */}
                    {status === 'skipped' && (
                      <div className="mt-1.5 rounded-lg px-2.5 py-1.5 text-[11px] leading-snug bg-amber-100/60 text-amber-800">
                        <span className="font-medium">Skipped —</span> required fields are missing. Fill them in before going live.
                      </div>
                    )}
                  </div>

                  {/* Step timer hint */}
                  {status === 'running' && (
                    <RiTimeLine size={12} className={`${styles.text} flex-shrink-0 mt-1 opacity-60`} />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Finish banner ── */}
        {finished && (() => {
          const skippedCount = statuses.filter(s => s === 'skipped').length
          const passedCount  = statuses.filter(s => s === 'done').length
          return skippedCount > 0 ? (
            <div className="mx-5 mb-3 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200">
              <RiAlertLine size={16} className="text-amber-500 flex-shrink-0" />
              <div>
                <p className="text-[13px] font-semibold text-amber-800">Test finished with warnings</p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  {passedCount} of {steps.length} steps ran — {skippedCount} skipped due to missing required fields.
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-5 mb-3 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <RiShieldCheckLine size={16} className="text-emerald-600 flex-shrink-0" />
              <div>
                <p className="text-[13px] font-semibold text-emerald-800">Test completed successfully</p>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  All {steps.length} steps passed. Nothing was actually sent or modified.
                </p>
              </div>
            </div>
          )
        })()}

        {/* ── Footer ── */}
        <div className="flex items-center gap-2 px-5 py-4 border-t border-border-subtle">
          {finished ? (
            <>
              <button
                onClick={resetTest}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-default bg-surface text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
              >
                <RiTestTubeLine size={13} />
                Run again
              </button>
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-[12px] font-semibold hover:bg-accent/90 transition-colors"
              >
                <RiCheckLine size={13} />
                Done
              </button>
            </>
          ) : (
            <>
              <button
                onClick={runTest}
                disabled={running || steps.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-[12px] font-semibold hover:bg-accent/90 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {running ? (
                  <><RiLoader4Line size={13} className="animate-spin" /> Running…</>
                ) : (
                  <><RiTestTubeLine size={13} /> Run test</>
                )}
              </button>
              <button
                onClick={onClose}
                className="text-[12px] text-text-tertiary hover:text-text-secondary px-2 py-1 transition-colors"
              >
                Cancel
              </button>
            </>
          )}
          <p className="ml-auto text-[10px] text-text-tertiary">
            No real actions will run
          </p>
        </div>
      </div>
    </div>,
    document.body
  )
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
