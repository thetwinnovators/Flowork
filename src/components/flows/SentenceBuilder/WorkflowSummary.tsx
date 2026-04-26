'use client'

import { useState, useRef, useEffect } from 'react'
import { RiFlashlightLine, RiTimeLine, RiSparklingLine, RiPencilLine } from '@remixicon/react'
import { SENTENCE_MAP } from './sentenceMap'
import type { FlowStep } from './index'

interface Props {
  workflowName: string
  flowStatus: string
  steps: FlowStep[]
  timeSaved?: string
  onPublish: () => void
  onRename?: (name: string) => void
}

export function WorkflowSummary({ workflowName, flowStatus, steps, timeSaved, onPublish, onRename }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(workflowName)
  const inputRef = useRef<HTMLInputElement>(null)

  // Keep draft in sync if parent changes the name externally
  useEffect(() => {
    if (!editing) setDraft(workflowName)
  }, [workflowName, editing])

  function startEdit() {
    setDraft(workflowName)
    setEditing(true)
  }

  function commit() {
    const trimmed = draft.trim()
    const final = trimmed || workflowName
    setEditing(false)
    setDraft(final)
    if (trimmed && trimmed !== workflowName) onRename?.(final)
  }

  function cancel() {
    setDraft(workflowName)
    setEditing(false)
  }

  useEffect(() => {
    if (editing) inputRef.current?.select()
  }, [editing])

  const summaryLines = steps.map((step, i) => {
    const def = SENTENCE_MAP[step.card_kind as keyof typeof SENTENCE_MAP]
    if (!def) return `Step ${i + 1}: ${step.card_kind}`
    return def.summaryText(step.config ?? {})
  })

  const isLive = flowStatus === 'live'

  return (
    <aside className="w-72 flex-shrink-0 flex flex-col gap-4">
      {/* Name + status */}
      <div>
        <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wide mb-1">Workflow</p>

        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); commit() }
              if (e.key === 'Escape') { e.preventDefault(); cancel() }
            }}
            className="w-full text-[15px] font-semibold text-text-primary leading-snug bg-transparent border-b-2 border-accent outline-none pb-0.5"
            maxLength={80}
          />
        ) : (
          <button
            onClick={startEdit}
            className="group flex items-center gap-1.5 text-left w-full"
            title="Click to rename"
          >
            <h2 className="text-[15px] font-semibold text-text-primary leading-snug group-hover:text-accent transition-colors">
              {workflowName}
            </h2>
            <RiPencilLine
              size={12}
              className="text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5"
            />
          </button>
        )}

        <span className={`inline-flex items-center mt-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${
          isLive ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
        }`}>
          {isLive ? 'Live' : 'Draft'}
        </span>
      </div>

      {/* What this does */}
      <div className="bg-white rounded-xl border border-border-default p-4">
        <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wide mb-2.5">What will happen</p>
        {summaryLines.length === 0 ? (
          <p className="text-[13px] text-text-tertiary italic">Add steps to see a summary here.</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {summaryLines.map((line, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-surface-sunken border border-border-subtle flex items-center justify-center text-[9px] font-bold text-text-tertiary flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-[12px] text-text-secondary leading-snug break-all">{line}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Time saved */}
      {timeSaved && (
        <div className="flex items-center gap-2 px-3 py-2 bg-teal-50 rounded-xl border border-teal-100">
          <RiTimeLine size={14} className="text-teal-600 flex-shrink-0" />
          <span className="text-[12px] text-teal-700 font-medium">Saves {timeSaved} of manual work</span>
        </div>
      )}

      {/* Recommended badge */}
      <div className="flex items-center gap-2 px-3 py-2 bg-surface rounded-xl border border-border-subtle">
        <RiSparklingLine size={14} className="text-accent flex-shrink-0" />
        <span className="text-[12px] text-text-secondary">
          Flowerk will handle the timing and delivery for you.
        </span>
      </div>

      {/* Publish */}
      <button
        onClick={onPublish}
        disabled={steps.length === 0}
        className="btn-primary flex items-center justify-center gap-2 py-2.5 text-[13px] font-semibold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <RiFlashlightLine size={14} />
        {isLive ? 'Update and run' : 'Save and run'}
      </button>

      {steps.length === 0 && (
        <p className="text-center text-[11px] text-text-tertiary -mt-2">
          Add at least one step to publish
        </p>
      )}
    </aside>
  )
}
