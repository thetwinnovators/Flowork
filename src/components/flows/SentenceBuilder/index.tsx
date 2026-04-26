'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import Link from 'next/link'
import { RiArrowLeftLine, RiFlashlightLine, RiTestTubeLine, RiSave3Line, RiCheckLine } from '@remixicon/react'
import { SENTENCE_MAP } from './sentenceMap'
import { SentenceBlock } from './SentenceBlock'
import { ChainSection } from './ChainSection'
import { WorkflowSummary } from './WorkflowSummary'
import { PublishReviewModal } from './PublishReviewModal'
import { TestRunModal } from './TestRunModal'
import type { CardKind } from './sentenceMap'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FlowStep {
  id: string
  type: 'trigger' | 'input' | 'rule' | 'action'
  card_kind: string
  label?: string
  config?: Record<string, unknown>
  description?: string
  yes_branch?: FlowStep[]
  no_branch?: FlowStep[]
  loops_back?: string
}

interface Props {
  flowName: string
  flowStatus: string
  initialSteps: FlowStep[]
  autoOpenModal?: boolean
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * For every integration-type slot that has no value yet, auto-select the first
 * connected option. This runs once on mount so templates arrive pre-filled with
 * the user's connected accounts — they can review and change any slot they like.
 */
function autoFillIntegrations(steps: FlowStep[]): FlowStep[] {
  return steps.map(step => {
    const def = SENTENCE_MAP[step.card_kind as CardKind]
    if (!def) return step

    const updatedConfig = { ...(step.config ?? {}) }
    let changed = false

    for (const slot of def.slots) {
      if (slot.type === 'integration' && !updatedConfig[slot.key]) {
        const firstConnected = slot.options?.find(o => o.connected)
        if (firstConnected) {
          updatedConfig[slot.key] = firstConnected.value
          changed = true
        }
      }
    }

    return changed ? { ...step, config: updatedConfig } : step
  })
}

function makeStep(kind: CardKind, index: number): FlowStep {
  const def = SENTENCE_MAP[kind]
  return {
    id: `step-${Date.now()}-${index}`,
    type: kind.endsWith('Trigger') || kind === 'ManualTrigger'
      ? 'trigger'
      : kind.endsWith('Input')
        ? 'input'
        : kind === 'ConditionRule'
          ? 'rule'
          : 'action',
    card_kind: kind,
    label: def?.role,
    config: {},
  }
}

function move<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...arr]
  const [item] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, item)
  return next
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function SentenceBuilder({ flowName, flowStatus, initialSteps, autoOpenModal }: Props) {
  const [steps, setSteps] = useState<FlowStep[]>(() => autoFillIntegrations(initialSteps))
  const [showPublishModal, setShowPublishModal] = useState(autoOpenModal ?? false)
  const [showTestModal, setShowTestModal] = useState(false)
  const [published, setPublished]   = useState(flowStatus === 'live')
  const [draftSaved, setDraftSaved] = useState(false)

  function handleSaveDraft() {
    setDraftSaved(true)
    setTimeout(() => setDraftSaved(false), 2000)
  }
  const [workflowName, setWorkflowName] = useState(flowName)
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(flowName)
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingName) nameInputRef.current?.select()
  }, [editingName])

  function commitName() {
    const trimmed = nameDraft.trim()
    const final = trimmed || workflowName
    setNameDraft(final)
    setWorkflowName(final)
    setEditingName(false)
  }

  function cancelName() {
    setNameDraft(workflowName)
    setEditingName(false)
  }

  // Derive time saved hint from trigger type
  const timeSavedHint = useMemo(() => {
    const trigger = steps.find(s => s.type === 'trigger')
    if (!trigger) return undefined
    if (trigger.card_kind === 'ScheduleTrigger') return '~2 hours/week'
    if (trigger.card_kind === 'EmailTrigger')    return '~1 hour/week'
    if (steps.some(s => s.card_kind === 'EmailAction')) return '~30 min/week'
    return undefined
  }, [steps])

  function updateStep(index: number, updated: FlowStep) {
    setSteps(prev => prev.map((s, i) => (i === index ? updated : s)))
  }

  function deleteStep(index: number) {
    setSteps(prev => prev.filter((_, i) => i !== index))
  }

  function addStep(kind: CardKind) {
    setSteps(prev => [...prev, makeStep(kind, prev.length)])
  }

  function handleConfirmPublish() {
    setPublished(true)
    // Modal closes itself via onClose after the success screen — don't unmount it here
  }

  const currentStatus = published ? 'live' : 'draft'

  return (
    <div className="min-h-screen" style={{ background: '#FAFBFD' }}>
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-border-default px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/flows"
            className="flex items-center gap-1.5 text-[13px] text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
          >
            <RiArrowLeftLine size={14} />
            Flows
          </Link>
          <span className="text-border-subtle select-none">/</span>
          {editingName ? (
            <input
              ref={nameInputRef}
              value={nameDraft}
              onChange={e => setNameDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={e => {
                if (e.key === 'Enter') { e.preventDefault(); commitName() }
                if (e.key === 'Escape') { e.preventDefault(); cancelName() }
              }}
              className="text-[14px] font-semibold text-text-primary bg-transparent border-b-2 border-accent outline-none w-48 max-w-[240px] pb-0.5"
              maxLength={80}
            />
          ) : (
            <button
              onClick={() => { setNameDraft(workflowName); setEditingName(true) }}
              className="text-[14px] font-semibold text-text-primary truncate hover:text-accent transition-colors max-w-[240px]"
              title="Click to rename"
            >
              {workflowName}
            </button>
          )}
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium flex-shrink-0 ${
            published ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {published ? 'Live' : 'Draft'}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Test */}
          <button
            onClick={() => setShowTestModal(true)}
            disabled={steps.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-[12px] text-text-secondary hover:text-text-primary hover:bg-surface transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RiTestTubeLine size={13} />
            Test
          </button>
          {/* Save Draft */}
          <button
            onClick={handleSaveDraft}
            disabled={steps.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-[12px] font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={draftSaved
              ? { borderColor: 'var(--color-emerald-300)', color: 'var(--color-emerald-700)', background: 'var(--color-emerald-50)' }
              : { color: 'var(--text-secondary)', background: 'transparent' }
            }
          >
            {draftSaved ? <RiCheckLine size={13} /> : <RiSave3Line size={13} />}
            {draftSaved ? 'Saved' : 'Save draft'}
          </button>
          {/* Save and run / Update */}
          <button
            onClick={() => setShowPublishModal(true)}
            disabled={steps.length === 0}
            className="btn-primary flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RiFlashlightLine size={13} />
            {published ? 'Update' : 'Save and run'}
          </button>
        </div>
      </div>

      {/* Dot-grid canvas background — same as DemoFlowCanvas */}
      <div className="relative">
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="sb-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="1" fill="#D0D5DD" fillOpacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sb-dots)" />
        </svg>

        {/* Body */}
        <div className="relative z-10 px-6 lg:px-8 py-8 max-w-5xl mx-auto flex gap-8 items-start">
        {/* Steps area */}
        <div className="flex-1 min-w-0">
          {steps.length === 0 ? (
            <EmptyState onAdd={addStep} />
          ) : (
            <div className="flex flex-col">
              {steps.map((step, i) => (
                <SentenceBlock
                  key={step.id}
                  step={step}
                  index={i}
                  onChange={(updated) => updateStep(i, updated)}
                  onDelete={() => deleteStep(i)}
                  onMoveUp={() => setSteps(s => move(s, i, i - 1))}
                  onMoveDown={() => setSteps(s => move(s, i, i + 1))}
                  isFirst={i === 0}
                  isLast={i === steps.length - 1}
                />
              ))}

              <ChainSection onAdd={addStep} />
            </div>
          )}
        </div>

        {/* Summary panel */}
        <WorkflowSummary
          workflowName={workflowName}
          flowStatus={currentStatus}
          steps={steps}
          timeSaved={timeSavedHint}
          onPublish={() => setShowPublishModal(true)}
          onRename={setWorkflowName}
        />
        </div>{/* /body */}
      </div>{/* /dot-grid wrapper */}

      {/* Test run modal */}
      {showTestModal && (
        <TestRunModal
          workflowName={workflowName}
          steps={steps}
          onClose={() => setShowTestModal(false)}
        />
      )}

      {/* Publish modal */}
      {showPublishModal && (
        <PublishReviewModal
          workflowName={workflowName}
          steps={steps}
          onConfirm={handleConfirmPublish}
          onClose={() => setShowPublishModal(false)}
        />
      )}
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: (kind: CardKind) => void }) {
  return (
    <div className="flex flex-col items-start gap-6 py-4">
      <div className="bg-white rounded-2xl border border-border-default p-6 w-full">
        <p className="text-[13px] font-semibold text-text-primary mb-1">
          How should this automation start?
        </p>
        <p className="text-[12px] text-text-tertiary mb-4">
          Pick a trigger — Flowerk will handle the rest automatically.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { kind: 'EmailTrigger',    label: 'When an email arrives',         desc: 'e.g. new lead, invoice, request' },
              { kind: 'ScheduleTrigger', label: 'On a schedule',                 desc: 'e.g. every weekday at 9am' },
              { kind: 'ManualTrigger',   label: 'When someone triggers it',      desc: 'e.g. from a button or form' },
              { kind: 'WebhookTrigger',  label: 'When another app sends a signal', desc: 'e.g. CRM, payment, calendar' },
            ] as { kind: CardKind; label: string; desc: string }[]
          ).map(({ kind, label, desc }) => {
            const def = SENTENCE_MAP[kind]
            return (
              <button
                key={kind}
                onClick={() => onAdd(kind)}
                className="flex flex-col items-start gap-1 p-3 rounded-xl border border-border-default hover:border-accent/30 hover:bg-teal-50 text-left transition-all"
              >
                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-bold tracking-wide ${def.roleColor} ${def.roleTextColor}`}>
                  {def.role}
                </span>
                <span className="text-[12px] font-medium text-text-primary mt-0.5">{label}</span>
                <span className="text-[11px] text-text-tertiary">{desc}</span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="text-[12px] text-text-tertiary px-1">
        After setting a trigger, you&apos;ll add conditions and actions to complete the automation.
      </p>
    </div>
  )
}
