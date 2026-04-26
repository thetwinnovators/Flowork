'use client'

import { useState, useRef, useEffect } from 'react'
import {
  RiArrowUpLine,
  RiArrowDownLine,
  RiDeleteBinLine,
  RiMoreLine,
  RiErrorWarningLine,
  RiAddLine,
  RiCloseLine,
  RiCheckLine,
} from '@remixicon/react'
import { SENTENCE_MAP, CARD_KIND_LABELS } from './sentenceMap'
import { SentenceSlot } from './SentenceSlot'
import type { FlowStep } from './index'

// ─── Template parser ──────────────────────────────────────────────────────────

function parseTemplate(tpl: string): Array<{ type: 'text'; text: string } | { type: 'slot'; key: string }> {
  const result: Array<{ type: 'text'; text: string } | { type: 'slot'; key: string }> = []
  const slotPattern = /\{\{(\w+)\}\}/g
  const allMatches = [...tpl.matchAll(slotPattern)]
  let cursor = 0
  for (const m of allMatches) {
    const idx = m.index ?? 0
    if (idx > cursor) result.push({ type: 'text', text: tpl.slice(cursor, idx) })
    result.push({ type: 'slot', key: m[1] })
    cursor = idx + m[0].length
  }
  if (cursor < tpl.length) result.push({ type: 'text', text: tpl.slice(cursor) })
  return result
}

// ─── Action kinds available inside branches ───────────────────────────────────

const BRANCH_ACTION_KINDS = [
  { kind: 'EmailAction',         label: 'Send an email',            desc: 'Email a person or team',               roleColor: 'bg-teal-100',    roleText: 'text-teal-700',    role: 'SEND'    },
  { kind: 'WebhookAction',       label: 'Send a notification',       desc: 'Ping Slack, Teams, or a URL',          roleColor: 'bg-green-100',   roleText: 'text-green-700',   role: 'NOTIFY'  },
  { kind: 'UpdateRecordAction',  label: 'Create or update a record', desc: 'Write to Salesforce, HubSpot, Sheets', roleColor: 'bg-indigo-100',  roleText: 'text-indigo-700',  role: 'PUSH'    },
  { kind: 'GeneratePdfAction',   label: 'Generate a PDF',            desc: 'Create a document from a template',    roleColor: 'bg-orange-100',  roleText: 'text-orange-700',  role: 'CREATE'  },
  { kind: 'InvoiceAction',       label: 'Create an invoice',         desc: 'Send a payment request to a client',   roleColor: 'bg-emerald-100', roleText: 'text-emerald-700', role: 'INVOICE' },
  { kind: 'TriggerWorkflowAction', label: 'Start another workflow',  desc: 'Hand off to a different automation',   roleColor: 'bg-purple-100',  roleText: 'text-purple-700',  role: 'CHAIN'   },
] as const

const NO_ACTION_OPTIONS = [
  { value: 'stop',             label: 'Stop here',                  desc: 'End this run quietly — no error, no alert' },
  { value: 'notify_owner',     label: 'Notify me',                  desc: 'Alert the workspace owner' },
  { value: 'notify_team',      label: 'Notify my team',             desc: 'Alert the team inbox or Slack' },
  { value: 'trigger_workflow', label: 'Start another workflow',      desc: 'Hand off to a different automation' },
  { value: 'draft_email',      label: 'Draft a follow-up email',     desc: 'Create a draft for manual review' },
]

// ─── Branch section (IF/THEN/ELSE inline UI) ──────────────────────────────────

function BranchSection({
  step,
  onChange,
}: {
  step: FlowStep
  onChange: (updated: FlowStep) => void
}) {
  const [showAddMenu, setShowAddMenu] = useState(false)
  const addMenuRef   = useRef<HTMLDivElement>(null)
  const addBtnRef    = useRef<HTMLButtonElement>(null)
  const [menuCoords, setMenuCoords] = useState<{ left: number; top?: number; bottom?: number; maxHeight: number } | null>(null)

  const yesBranch: FlowStep[] = step.yes_branch ?? []
  const noAction: string      = String(step.config?.no_action ?? 'stop')

  // Compute fixed-position coords when menu opens (same pattern as SentenceSlot)
  useEffect(() => {
    if (!showAddMenu || !addBtnRef.current) { setMenuCoords(null); return }
    const anchor   = addBtnRef.current.getBoundingClientRect()
    const MARGIN   = 8
    const menuW    = 288 // w-72
    const spaceBelow = window.innerHeight - anchor.bottom - MARGIN
    const spaceAbove = anchor.top - MARGIN
    const goUp     = spaceAbove > spaceBelow && spaceAbove >= 200
    const maxHeight = Math.min(Math.floor(window.innerHeight * 0.7), Math.max(200, goUp ? spaceAbove : spaceBelow))
    const left      = Math.min(anchor.left, window.innerWidth - menuW - MARGIN)
    setMenuCoords(
      goUp
        ? { left, bottom: window.innerHeight - anchor.top + 4, maxHeight }
        : { left, top: anchor.bottom + 4, maxHeight }
    )
  }, [showAddMenu])

  // Close add-menu on outside click
  useEffect(() => {
    if (!showAddMenu) return
    function handle(e: MouseEvent) {
      if (
        addMenuRef.current && !addMenuRef.current.contains(e.target as Node) &&
        addBtnRef.current  && !addBtnRef.current.contains(e.target as Node)
      ) {
        setShowAddMenu(false)
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [showAddMenu])

  function addYesStep(kind: string) {
    const def = SENTENCE_MAP[kind as keyof typeof SENTENCE_MAP]
    const newStep: FlowStep = {
      id:        `branch-${Date.now()}`,
      type:      'action',
      card_kind: kind,
      label:     def?.role,
      config:    {},
    }
    onChange({ ...step, yes_branch: [...yesBranch, newStep] })
    setShowAddMenu(false)
  }

  function removeYesStep(id: string) {
    onChange({ ...step, yes_branch: yesBranch.filter(s => s.id !== id) })
  }

  function setNoAction(value: string) {
    onChange({ ...step, config: { ...(step.config ?? {}), no_action: value } })
  }

  const noLabel = NO_ACTION_OPTIONS.find(o => o.value === noAction)?.label ?? 'Stop here'

  return (
    <div className="mt-3 rounded-xl border border-border-subtle overflow-hidden">

      {/* ── YES branch ── */}
      <div className="bg-white border-b border-border-subtle px-3 py-2.5">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
            <RiCheckLine size={9} className="text-white" />
          </span>
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wide">If yes — run these steps</span>
        </div>

        {/* Added yes-branch steps */}
        <div className="flex flex-col gap-1.5 mb-2">
          {yesBranch.length === 0 && (
            <p className="text-[11px] text-emerald-600/70 italic px-1">
              No steps added yet — add at least one action below.
            </p>
          )}
          {yesBranch.map((s) => {
            const d = SENTENCE_MAP[s.card_kind as keyof typeof SENTENCE_MAP]
            const summary = d ? d.summaryText(s.config ?? {}) : s.card_kind
            const meta    = BRANCH_ACTION_KINDS.find(b => b.kind === s.card_kind)
            return (
              <div
                key={s.id}
                className="flex items-center gap-2 bg-white rounded-lg border border-emerald-200 px-2.5 py-1.5 group/item"
              >
                {meta && (
                  <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[8px] font-bold tracking-wide flex-shrink-0 ${meta.roleColor} ${meta.roleText}`}>
                    {meta.role}
                  </span>
                )}
                <span className="text-[12px] text-text-primary flex-1 min-w-0 truncate">
                  {summary}
                </span>
                <button
                  onClick={() => removeYesStep(s.id)}
                  className="text-text-tertiary hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition-all flex-shrink-0"
                >
                  <RiCloseLine size={13} />
                </button>
              </div>
            )
          })}
        </div>

        {/* Add step button + menu */}
        <div className="relative">
          <button
            ref={addBtnRef}
            onClick={() => setShowAddMenu(v => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-900 bg-white border border-emerald-200 hover:border-emerald-300 px-2.5 py-1 rounded-lg transition-colors"
          >
            <RiAddLine size={12} />
            Add a step
          </button>

          {showAddMenu && menuCoords && (
            <div
              ref={addMenuRef}
              className="fixed z-[9995] bg-white rounded-xl shadow-xl border border-border-default w-72 py-1 overflow-y-auto"
              style={{
                left:      `${menuCoords.left}px`,
                maxHeight: `${menuCoords.maxHeight}px`,
                ...(menuCoords.top    !== undefined ? { top:    `${menuCoords.top}px`    } : {}),
                ...(menuCoords.bottom !== undefined ? { bottom: `${menuCoords.bottom}px` } : {}),
              }}
            >
              <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-tertiary border-b border-border-subtle sticky top-0 bg-white">
                What should happen if YES?
              </p>
              {BRANCH_ACTION_KINDS.map(({ kind, label, desc, roleColor, roleText, role }) => (
                <button
                  key={kind}
                  onClick={() => addYesStep(kind)}
                  className="flex items-start gap-2.5 w-full px-3 py-2.5 text-left hover:bg-surface transition-colors"
                >
                  <span className={`mt-0.5 inline-flex items-center rounded px-1.5 py-0.5 text-[8px] font-bold tracking-wide flex-shrink-0 ${roleColor} ${roleText}`}>
                    {role}
                  </span>
                  <div>
                    <p className="text-[12px] font-medium text-text-primary leading-tight">{label}</p>
                    <p className="text-[11px] text-text-tertiary mt-0.5">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── NO branch ── */}
      <div className="bg-white px-3 py-2.5">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="w-4 h-4 rounded-full bg-orange-400 flex items-center justify-center flex-shrink-0">
            <RiCloseLine size={9} className="text-white" />
          </span>
          <span className="text-[11px] font-bold text-orange-700 uppercase tracking-wide">If no —</span>
        </div>

        {/* Option buttons */}
        <div className="flex flex-wrap gap-1.5">
          {NO_ACTION_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setNoAction(opt.value)}
              title={opt.desc}
              className={[
                'px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all',
                noAction === opt.value
                  ? 'bg-orange-400 text-white border-orange-400'
                  : 'bg-white text-text-secondary border-orange-200 hover:border-orange-300 hover:text-text-primary',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {noAction !== 'stop' && (
          <p className="mt-1.5 text-[10px] text-orange-700/70">
            {NO_ACTION_OPTIONS.find(o => o.value === noAction)?.desc}
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Main block ───────────────────────────────────────────────────────────────

interface Props {
  step: FlowStep
  index: number
  onChange: (updated: FlowStep) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  isFirst: boolean
  isLast: boolean
}

export function SentenceBlock({
  step,
  index,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef    = useRef<HTMLDivElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const [menuCoords, setMenuCoords] = useState<{ left: number; top?: number; bottom?: number } | null>(null)

  const kind = step.card_kind as keyof typeof SENTENCE_MAP
  const def  = SENTENCE_MAP[kind]
  const isCondition = kind === 'ConditionRule'

  // Compute fixed-position coords when menu opens
  useEffect(() => {
    if (!menuOpen || !menuBtnRef.current) { setMenuCoords(null); return }
    const anchor  = menuBtnRef.current.getBoundingClientRect()
    const MARGIN  = 4
    const menuW   = 160 // w-40
    const spaceBelow = window.innerHeight - anchor.bottom - MARGIN
    const spaceAbove = anchor.top - MARGIN
    const goUp    = spaceBelow < 120 && spaceAbove > spaceBelow
    const left    = Math.max(MARGIN, Math.min(anchor.right - menuW, window.innerWidth - menuW - MARGIN))
    setMenuCoords(
      goUp
        ? { left, bottom: window.innerHeight - anchor.top + MARGIN }
        : { left, top: anchor.bottom + MARGIN }
    )
  }, [menuOpen])

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    function handleClick(e: MouseEvent) {
      if (
        menuRef.current    && !menuRef.current.contains(e.target as Node) &&
        menuBtnRef.current && !menuBtnRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuOpen])

  function updateSlot(key: string, val: string) {
    onChange({ ...step, config: { ...(step.config ?? {}), [key]: val } })
  }

  // Fallback for unknown kinds
  if (!def) {
    return (
      <div className="flex items-center gap-3 py-3 px-4 rounded-xl border border-border-default bg-surface">
        <span className="text-[13px] text-text-secondary">{step.label ?? step.card_kind}</span>
      </div>
    )
  }

  const config     = step.config ?? {}
  const segments   = parseTemplate(def.sentenceTemplate)
  const isIncomplete = def.slots.length > 0 && def.slots.some(
    slot => String(config[slot.key] ?? '') === ''
  )

  // For a condition node, the connector line needs to be taller (to account for the branch section)
  const connectorHeight = isCondition ? '100%' : '20px'

  return (
    <div className="group flex items-start gap-3 py-1">
      {/* Step number + connector */}
      <div className="flex flex-col items-center flex-shrink-0 pt-2.5">
        <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-[11px] font-semibold flex-shrink-0 ${
          isIncomplete
            ? 'bg-amber-50 border-amber-300 text-amber-600'
            : 'bg-surface-sunken border-border-subtle text-text-tertiary'
        }`}>
          {index + 1}
        </span>
        {!isLast && (
          <span className="w-px flex-1 mt-1 bg-border-subtle" style={{ minHeight: '20px' }} />
        )}
      </div>

      {/* Card */}
      <div className={`flex-1 rounded-xl border shadow-sm min-w-0 transition-colors overflow-hidden ${
        isIncomplete
          ? 'bg-amber-50/40 border-amber-200'
          : 'bg-white border-border-default'
      }`}>
        {/* Main sentence row */}
        <div className="flex items-start justify-between gap-2 px-4 py-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 min-w-0">
            {/* Role pill */}
            <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide flex-shrink-0 ${def.roleColor} ${def.roleTextColor}`}>
              {def.role}
            </span>

            {/* Incomplete indicator */}
            {isIncomplete && (
              <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-700 flex-shrink-0">
                <RiErrorWarningLine size={10} />
                Needs setup
              </span>
            )}

            {/* Sentence with inline slots */}
            <span className="text-[14px] text-text-primary leading-relaxed">
              {segments.map((seg, i) => {
                if (seg.type === 'text') return <span key={i}>{seg.text}</span>
                const slotDef = def.slots.find(s => s.key === seg.key)
                if (!slotDef) return <span key={i} className="text-text-tertiary">{`{{${seg.key}}}`}</span>
                return (
                  <SentenceSlot
                    key={i}
                    slotDef={slotDef}
                    value={String(config[seg.key] ?? '')}
                    onChange={(val) => updateSlot(seg.key, val)}
                  />
                )
              })}
            </span>
          </div>

          {/* ⋮ menu */}
          <div className="flex-shrink-0 ml-2">
            <button
              ref={menuBtnRef}
              onClick={() => setMenuOpen(prev => !prev)}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-text-tertiary hover:text-text-primary p-1 rounded-lg hover:bg-surface"
              title="Options"
            >
              <RiMoreLine size={15} />
            </button>

            {menuOpen && menuCoords && (
              <div
                ref={menuRef}
                className="fixed z-[9995] bg-white rounded-xl shadow-lg border border-border-default w-40 py-1"
                style={{
                  left: `${menuCoords.left}px`,
                  ...(menuCoords.top    !== undefined ? { top:    `${menuCoords.top}px`    } : {}),
                  ...(menuCoords.bottom !== undefined ? { bottom: `${menuCoords.bottom}px` } : {}),
                }}
              >
                {!isFirst && (
                  <button
                    onClick={() => { onMoveUp(); setMenuOpen(false) }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-[13px] text-text-primary hover:bg-surface"
                  >
                    <RiArrowUpLine size={14} className="text-text-tertiary" />
                    Move up
                  </button>
                )}
                {!isLast && (
                  <button
                    onClick={() => { onMoveDown(); setMenuOpen(false) }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-[13px] text-text-primary hover:bg-surface"
                  >
                    <RiArrowDownLine size={14} className="text-text-tertiary" />
                    Move down
                  </button>
                )}
                {(!isFirst || !isLast) && (
                  <div className="border-t border-border-subtle my-1" />
                )}
                <button
                  onClick={() => { onDelete(); setMenuOpen(false) }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-[13px] text-red-600 hover:bg-red-50"
                >
                  <RiDeleteBinLine size={14} />
                  Remove step
                </button>
              </div>
            )}
          </div>
        </div>

        {/* IF/THEN/ELSE branch section */}
        {isCondition && (
          <div className="px-3 pb-3">
            <BranchSection step={step} onChange={onChange} />
          </div>
        )}
      </div>
    </div>
  )
}
