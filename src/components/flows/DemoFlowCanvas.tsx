'use client'

import { useState } from 'react'
import { humanizeCardKind, humanizeStepType } from '@/lib/utils/humanize'
import { AppLogo, CARD_APP_MAP } from '@/components/ui/AppLogos'
import {
  CAPABILITIES,
  getCapabilitiesByType,
  type StepType,
} from '@/lib/workflows/registry/capabilityRegistry'
import { getAppByKey } from '@/lib/workflows/registry/appRegistry'
import { FlowPublishedModal } from './FlowPublishedModal'
import { NodeEditModal, STEP_DESCRIPTIONS } from './NodeEditModal'
import Link from 'next/link'
import {
  RiArrowLeftLine,
  RiFlashlightLine,
  RiFileTextLine,
  RiFilterLine,
  RiCheckboxCircleLine,
  RiPlayCircleLine,
  RiDeleteBinLine,
  RiDragMoveLine,
  RiAddLine,
  RiCloseLine,
  RiArrowUpLine,
  RiArrowDownLine,
  RiLightbulbLine,
  RiArrowRightLine,
  RiArrowDownSLine,
  RiArrowRightSLine,
  RiMailLine,
  RiGlobalLine,
  RiAppsLine,
  RiBankCardLine,
  RiPencilLine,
} from '@remixicon/react'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface FlowStep {
  id: string
  type: 'trigger' | 'input' | 'rule' | 'action'
  card_kind: string
  label?: string                    // Display label override, e.g. "Docs Complete?"
  config?: Record<string, unknown>  // Step config from template (subject, bodyTemplate, etc.)
  description?: string              // Workflow-specific "why this step exists" blurb
  yes_branch?: FlowStep[]           // Steps on the Yes / true path
  no_branch?: FlowStep[]            // Steps on the No / false path
  loops_back?: string               // Human-readable loop-back target label
}

interface Props {
  flowName: string
  flowStatus: string
  initialSteps: FlowStep[]
  autoOpenModal?: boolean
}

// ─── Config ──────────────────────────────────────────────────────────────────

const STEP_META: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  trigger: { icon: <RiPlayCircleLine size={16} />,     color: 'text-amber-600',  bg: 'bg-amber-50' },
  input:   { icon: <RiFileTextLine size={16} />,       color: 'text-blue-600',   bg: 'bg-blue-50' },
  rule:    { icon: <RiFilterLine size={16} />,         color: 'text-orange-600', bg: 'bg-orange-50' },
  action:  { icon: <RiCheckboxCircleLine size={16} />, color: 'text-teal-600',   bg: 'bg-teal-50' },
}


const AVAILABLE_STEPS: { type: FlowStep['type']; card_kind: string; label: string }[] = [
  { type: 'trigger', card_kind: 'ManualTrigger',     label: 'Click to Run' },
  { type: 'trigger', card_kind: 'ScheduleTrigger',   label: 'Run on a Schedule' },
  { type: 'trigger', card_kind: 'WebhookTrigger',    label: 'When Notified by Another App' },
  { type: 'trigger', card_kind: 'EmailTrigger',      label: 'When Email Arrives' },
  { type: 'input',   card_kind: 'FileUploadInput',   label: 'Collect Documents' },
  { type: 'input',   card_kind: 'ApiInput',          label: 'Fetch Data from API' },
  { type: 'rule',    card_kind: 'ConditionRule',     label: 'If/Then Decision' },
  { type: 'action',  card_kind: 'EmailAction',       label: 'Send an Email' },
  { type: 'action',  card_kind: 'DraftEmailAction',  label: 'Draft Email' },
  { type: 'action',  card_kind: 'BrowserAction',     label: 'Auto-fill a Website' },
  { type: 'action',  card_kind: 'GeneratePdfAction', label: 'Create a PDF' },
  { type: 'action',  card_kind: 'WebhookAction',     label: 'Notify Another App' },
  { type: 'action',  card_kind: 'InvoiceAction',     label: 'Create an Invoice' },
]

function humanize(kind: string): string {
  return kind.replace(/([A-Z])/g, ' $1').replace(/^\s/, '').trim()
}

// ─── Tool-first "Add Step" menu ──────────────────────────────────────────────
// Organized by connected tool, showing what each tool can do in a flow

const TOOL_GROUPS: {
  tool: string
  icon: React.ReactNode
  iconBg: string
  iconColor: string
  status: string
  description: string
  actions: { type: FlowStep['type']; card_kind: string; label: string; description: string }[]
}[] = [
  {
    tool: 'Flowerk.io Core',
    icon: <RiFlashlightLine size={16} />,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-500',
    status: 'Built-in',
    description: 'Basic flow controls, triggers, decisions, and manual actions',
    actions: [
      { type: 'trigger', card_kind: 'ManualTrigger', label: 'Click to Run', description: 'You start this flow manually with a button' },
      { type: 'trigger', card_kind: 'ScheduleTrigger', label: 'Run on a Schedule', description: 'Runs automatically (daily, weekly, monthly)' },
      { type: 'rule', card_kind: 'ConditionRule', label: 'If/Then Decision', description: 'Route the flow based on a condition (e.g., amount > $1,000)' },
    ],
  },
  {
    tool: 'Email',
    icon: <RiMailLine size={16} />,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-500',
    status: 'Connected',
    description: 'Send emails, notifications, and reminders via Resend',
    actions: [
      { type: 'trigger', card_kind: 'EmailTrigger', label: 'When Email Arrives', description: 'Start the flow when a matching email is received' },
      { type: 'action', card_kind: 'EmailAction', label: 'Send an Email', description: 'Send a notification, reminder, or approval request' },
      { type: 'action', card_kind: 'DraftEmailAction', label: 'Draft Email', description: 'Prepare an email draft for review before it is sent' },
    ],
  },
  {
    tool: 'Documents',
    icon: <RiFileTextLine size={16} />,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-500',
    status: 'Built-in',
    description: 'Collect files, generate PDFs, and manage documents',
    actions: [
      { type: 'input', card_kind: 'FileUploadInput', label: 'Collect Documents', description: 'Ask someone to upload files (invoices, contracts, photos)' },
      { type: 'action', card_kind: 'GeneratePdfAction', label: 'Create a PDF', description: 'Generate a PDF report or document from flow data' },
    ],
  },
  {
    tool: 'Website Auto-fill',
    icon: <RiGlobalLine size={16} />,
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-500',
    status: 'Connected',
    description: 'Automate form submissions on government portals and websites',
    actions: [
      { type: 'action', card_kind: 'BrowserAction', label: 'Auto-fill a Website', description: 'Fill out forms on external websites automatically' },
    ],
  },
  {
    tool: 'External Apps',
    icon: <RiAppsLine size={16} />,
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-500',
    status: 'Via integrations',
    description: 'Connect to CRMs, accounting tools, and other business apps',
    actions: [
      { type: 'trigger', card_kind: 'WebhookTrigger', label: 'When Notified by Another App', description: 'Start when an external service sends an event' },
      { type: 'input', card_kind: 'ApiInput', label: 'Fetch Data from API', description: 'Pull data from an external API endpoint (GET, POST, PUT)' },
      { type: 'action', card_kind: 'WebhookAction', label: 'Notify Another App', description: 'Send data to a connected tool (CRM, Slack, QuickBooks)' },
    ],
  },
  {
    tool: 'Billing',
    icon: <RiBankCardLine size={16} />,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    status: 'Connected',
    description: 'Create and manage invoices via Stripe',
    actions: [
      { type: 'action', card_kind: 'InvoiceAction', label: 'Create an Invoice', description: 'Generate and send a client invoice automatically' },
    ],
  },
]

// ─── File Type Selector ──────────────────────────────────────────────────────

const FILE_TYPE_OPTIONS = [
  { ext: 'pdf',  label: 'PDF',  description: 'Portable Document Format, invoices, contracts, reports', icon: '📄' },
  { ext: 'png',  label: 'PNG',  description: 'Image file, screenshots, logos, photos (lossless)', icon: '🖼️' },
  { ext: 'jpg',  label: 'JPG',  description: 'Image file, photos, scanned documents (compressed)', icon: '📸' },
  { ext: 'docx', label: 'DOCX', description: 'Microsoft Word, letters, proposals, agreements', icon: '📝' },
  { ext: 'xlsx', label: 'XLSX', description: 'Microsoft Excel, spreadsheets, data tables, reports', icon: '📊' },
  { ext: 'csv',  label: 'CSV',  description: 'Comma-Separated Values, plain data exports, imports', icon: '📋' },
  { ext: 'txt',  label: 'TXT',  description: 'Plain text file, notes, logs, simple data', icon: '📃' },
  { ext: 'zip',  label: 'ZIP',  description: 'Compressed archive, bundled files, backups', icon: '📦' },
]

function FileTypeSelector() {
  const [selected, setSelected] = useState<Set<string>>(new Set(['pdf', 'png', 'jpg']))

  function toggle(ext: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(ext)) next.delete(ext)
      else next.add(ext)
      return next
    })
  }

  return (
    <div>
      <label className="text-[12px] font-medium text-text-secondary block mb-2">Accepted File Types</label>
      <p className="text-[11px] text-text-tertiary mb-3">Choose which file formats users can upload. Select at least one.</p>
      <div className="space-y-1.5">
        {FILE_TYPE_OPTIONS.map((opt) => {
          const isChecked = selected.has(opt.ext)
          return (
            <label
              key={opt.ext}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${
                isChecked
                  ? 'border-accent/30 bg-accent/5'
                  : 'border-border-default bg-surface hover:bg-surface-sunken/50'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggle(opt.ext)}
                className="mt-0.5 rounded border-border-default text-accent focus:ring-accent/20 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px]">{opt.icon}</span>
                  <span className="text-[12px] font-semibold text-text-primary">.{opt.ext.toUpperCase()}</span>
                </div>
                <p className="text-[10px] text-text-tertiary leading-relaxed mt-0.5">{opt.description}</p>
              </div>
            </label>
          )
        })}
      </div>
      {selected.size === 0 && (
        <p className="text-[11px] text-[var(--status-error)] mt-2">Please select at least one file type.</p>
      )}
      {selected.size > 0 && (
        <p className="text-[10px] text-text-tertiary mt-2">
          Accepting: {Array.from(selected).map((e) => `.${e}`).join(', ')}
        </p>
      )}
    </div>
  )
}

// ─── Type-based node styling ─────────────────────────────────────────────────

function getTypeStyle(type: FlowStep['type']) {
  switch (type) {
    case 'trigger': return { border: 'border-violet-200', hoverBorder: 'hover:border-violet-300', iconBg: 'bg-violet-50', iconColor: 'text-violet-500', label: 'Trigger',  labelColor: 'text-violet-500' }
    case 'input':   return { border: 'border-teal-200',   hoverBorder: 'hover:border-teal-300',   iconBg: 'bg-teal-50',   iconColor: 'text-teal-600',   label: 'Input',    labelColor: 'text-teal-600' }
    case 'rule':    return { border: 'border-amber-200',  hoverBorder: 'hover:border-amber-300',  iconBg: 'bg-amber-50',  iconColor: 'text-amber-500',  label: 'Decision', labelColor: 'text-amber-500' }
    case 'action':  return { border: 'border-blue-200',   hoverBorder: 'hover:border-blue-300',   iconBg: 'bg-blue-50',   iconColor: 'text-blue-500',   label: 'Action',   labelColor: 'text-blue-500' }
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DemoFlowCanvas({ flowName: initialName, flowStatus, initialSteps, autoOpenModal }: Props) {
  const [steps, setSteps] = useState<FlowStep[]>(initialSteps)
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [originRect,  setOriginRect]  = useState<DOMRect | null>(null)
  const [flowName, setFlowName] = useState(initialName)
  const [editingName, setEditingName] = useState(false)
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showIncompleteModal, setShowIncompleteModal] = useState(false)
  const [incompleteReasons, setIncompleteReasons] = useState<string[]>([])
  const [addModalTab, setAddModalTab] = useState<StepType>('trigger')
  // Track which steps the user has opened and reviewed
  const [visitedSteps, setVisitedSteps] = useState<Set<string>>(new Set())
  const [setupBannerDismissed, setSetupBannerDismissed] = useState(false)

  // Nothing auto-opens on load — the user picks their first action

  function openAddMenu() {
    const isTriggerMissing = !steps.some((s) => s.type === 'trigger')
    if (isTriggerMissing) {
      setAddModalTab('trigger')
    } else {
      // Recommend the next logical tab based on the last step in the flow
      const lastType = steps[steps.length - 1]?.type ?? 'trigger'
      setAddModalTab(
        lastType === 'trigger' ? 'input'
        : lastType === 'input'  ? 'rule'
        : 'action'
      )
    }
    setShowAddMenu(true)
  }

  // Test run state
  const [testRunning, setTestRunning] = useState(false)
  const [testStepIdx, setTestStepIdx] = useState(-1)
  const [testResults, setTestResults] = useState<('pending' | 'running' | 'passed' | 'failed')[]>([])
  const [testComplete, setTestComplete] = useState(false)
  const [showPublishModal, setShowPublishModal] = useState(false)

  const selectedStep = selectedIdx !== null ? steps[selectedIdx] : null

  function addStep(type: FlowStep['type'], card_kind: string) {
    const newStep: FlowStep = { id: `step-${Date.now()}`, type, card_kind }
    setSteps([...steps, newStep])
    setSelectedIdx(steps.length)
    setShowAddMenu(false)
  }

  function removeStep(idx: number) {
    setSteps(steps.filter((_, i) => i !== idx))
    if (selectedIdx === idx) setSelectedIdx(null)
    else if (selectedIdx !== null && selectedIdx > idx) setSelectedIdx(selectedIdx - 1)
  }

  function moveStep(idx: number, direction: -1 | 1) {
    const newIdx = idx + direction
    if (newIdx < 0 || newIdx >= steps.length) return
    const newSteps = [...steps]
    const [moved] = newSteps.splice(idx, 1)
    newSteps.splice(newIdx, 0, moved)
    setSteps(newSteps)
    setSelectedIdx(newIdx)
  }

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handlePublish() {
    const reasons: string[] = []
    if (steps.length === 0) {
      reasons.push('No steps added yet — your workflow is empty')
    } else {
      if (!steps.some((s) => s.type === 'trigger')) {
        reasons.push("No trigger set — the workflow won't know when to start")
      }
      if (!steps.some((s) => s.type === 'action')) {
        reasons.push("No action steps — the workflow won't do anything when it runs")
      }
      const unconfigured = steps.filter((s) => !visitedSteps.has(s.id))
      if (unconfigured.length > 0) {
        reasons.push(
          `${unconfigured.length} step${unconfigured.length !== 1 ? 's' : ''} still need${unconfigured.length === 1 ? 's' : ''} to be configured`
        )
      }
    }

    if (reasons.length > 0) {
      setIncompleteReasons(reasons)
      setShowIncompleteModal(true)
    } else {
      setShowPublishModal(true)
    }
  }

  function startTestRun() {
    if (steps.length === 0) return
    setTestRunning(true)
    setTestComplete(false)
    setTestStepIdx(0)
    setTestResults(steps.map(() => 'pending'))
    setSelectedIdx(null)

    // Simulate stepping through each step
    let idx = 0
    function runNext() {
      setTestResults((prev) => {
        const next = [...prev]
        next[idx] = 'running'
        return next
      })
      setTestStepIdx(idx)

      setTimeout(() => {
        // Simulate: ~90% pass, ~10% fail on random step
        const passed = Math.random() > 0.1
        setTestResults((prev) => {
          const next = [...prev]
          next[idx] = passed ? 'passed' : 'failed'
          return next
        })

        idx++
        if (idx < steps.length && passed) {
          setTimeout(runNext, 400)
        } else {
          setTestRunning(false)
          setTestComplete(true)
        }
      }, 800 + Math.random() * 600)
    }

    setTimeout(runNext, 300)
  }

  function resetTestRun() {
    setTestRunning(false)
    setTestStepIdx(-1)
    setTestResults([])
    setTestComplete(false)
  }

  const statusColors: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700',
    draft:  'bg-surface-sunken text-text-tertiary',
    paused: 'bg-amber-100 text-amber-700',
  }

  // Step immediately after a ConditionRule is its No-branch stub — skip in main column
  const noBranchIndices = new Set<number>()
  steps.forEach((step, i) => {
    if (step.card_kind === 'ConditionRule' && i + 1 < steps.length) {
      noBranchIndices.add(i + 1)
    }
  })
  const mainColumnIndices = steps.map((_, i) => i).filter((i) => !noBranchIndices.has(i))

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* ── Toolbar ───────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border-default bg-surface sticky top-0 z-20 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/flows" className="flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors">
            <RiArrowLeftLine size={16} />
            <span>Workspaces</span>
          </Link>
          <div className="w-px h-5 bg-border-default" />
          <div className="flex items-center gap-2">
            <RiFlashlightLine size={16} className="text-accent" />
            {editingName ? (
              <input
                type="text"
                value={flowName}
                onChange={(e) => setFlowName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') {
                    if (!flowName.trim()) setFlowName('Untitled automation')
                    setEditingName(false)
                    e.currentTarget.blur()
                  }
                }}
                autoFocus
                className="text-[14px] font-semibold text-text-primary bg-surface border border-accent/50 rounded-md px-2 py-0.5 outline-none focus:ring-2 focus:ring-accent/15 w-[200px]"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingName(true)}
                className="group flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                title="Rename automation"
              >
                <span className="text-[14px] font-semibold text-text-primary">{flowName}</span>
                <RiPencilLine size={12} className="text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            )}
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${statusColors[flowStatus] ?? statusColors.draft}`}>
              {flowStatus}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-[12px] text-[var(--status-success)] font-medium">Saved!</span>}
          <Link
            href="/flows"
            className="px-3 py-1.5 text-[13px] text-text-tertiary hover:text-text-secondary transition-colors"
          >
            Cancel
          </Link>
          <button
            onClick={handleSave}
            className="px-3 py-1.5 rounded-lg border border-border-default bg-surface text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
          >
            Save Draft
          </button>
          <button
            onClick={testRunning ? undefined : (testComplete ? resetTestRun : startTestRun)}
            disabled={testRunning || steps.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-[13px] font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RiPlayCircleLine size={14} />
            {testRunning ? 'Running...' : testComplete ? 'Reset Test' : 'Test Run'}
          </button>
          <button
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[13px] font-medium text-white transition-colors"
            style={{ background: 'linear-gradient(135deg, #6366f1 0%, #0d9488 100%)', boxShadow: '0 1px 6px 0 rgba(99,102,241,0.25)' }}
          >
            <RiFlashlightLine size={14} />
            Save Workflow
          </button>
        </div>
      </div>

      {/* Test run results banner */}
      {testComplete && (
        <div className={`px-5 py-2.5 flex items-center gap-3 text-[13px] font-medium border-b ${
          testResults.every((r) => r === 'passed')
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          <span>{testResults.every((r) => r === 'passed') ? '✅' : '❌'}</span>
          <span>
            Test {testResults.every((r) => r === 'passed') ? 'passed' : 'failed'}, {testResults.filter((r) => r === 'passed').length}/{steps.length} steps completed successfully
          </span>
          <button onClick={resetTestRun} className="ml-auto text-[12px] underline underline-offset-2 opacity-70 hover:opacity-100 transition-opacity">
            Dismiss
          </button>
        </div>
      )}

      {/* ── Main area ─────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Canvas ──────────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-auto relative" style={{ background: '#FAFBFD' }}>
          {/* Dot grid */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="editor-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="1" fill="#D0D5DD" fillOpacity="0.4" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#editor-dots)" />
          </svg>

          {/* Nodes */}
          <div className="relative z-10 flex flex-col items-center py-12 px-8 min-h-full">

            {/* ── Setup guidance banner ──────────────────────────────────── */}
            {steps.length > 0 && !setupBannerDismissed && (() => {
              const remaining = steps.filter((s) => !visitedSteps.has(s.id)).length
              const allDone   = remaining === 0

              if (allDone) {
                return (
                  <div className="w-full max-w-[480px] mb-8 flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3.5">
                    <span className="text-emerald-500 flex-shrink-0 mt-0.5">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="7.5" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M5 8l2.5 2.5L11 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-emerald-800 leading-snug">All steps configured — your workflow is ready</p>
                      <p className="text-[12px] text-emerald-700 mt-1 leading-relaxed">
                        No further action required. Click <span className="font-semibold">Test Run</span> to verify it works, then hit <span className="font-semibold">Save Workflow</span> in the toolbar to make it live.
                      </p>
                    </div>
                    <button
                      onClick={() => setSetupBannerDismissed(true)}
                      className="text-emerald-400 hover:text-emerald-600 transition-colors flex-shrink-0 mt-0.5"
                      aria-label="Dismiss"
                    >
                      <RiCloseLine size={14} />
                    </button>
                  </div>
                )
              }

              return (
                <div className="w-full max-w-[480px] mb-8 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3.5">
                  <span className="text-amber-500 flex-shrink-0 mt-0.5">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 2L14.5 13.5H1.5L8 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                      <path d="M8 6.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      <circle cx="8" cy="11" r="0.75" fill="currentColor"/>
                    </svg>
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-amber-800 leading-snug">
                      {remaining} of {steps.length} step{steps.length !== 1 ? 's' : ''} need{remaining === 1 ? 's' : ''} your review
                    </p>
                    <p className="text-[12px] text-amber-700 mt-1 leading-relaxed">
                      Click each <span className="font-semibold text-amber-800">highlighted node</span> to review and fill in your details. Steps marked with <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-amber-400 text-white text-[8px] font-bold leading-none mx-0.5">!</span> are waiting on you.
                    </p>
                  </div>
                  <button
                    onClick={() => setSetupBannerDismissed(true)}
                    className="text-amber-400 hover:text-amber-600 transition-colors flex-shrink-0 mt-0.5"
                    aria-label="Dismiss"
                  >
                    <RiCloseLine size={14} />
                  </button>
                </div>
              )
            })()}

            {steps.length > 0 ? mainColumnIndices.map((stepIdx, position) => {
              const step        = steps[stepIdx]
              const isLast      = position === mainColumnIndices.length - 1
              const testStatus  = testResults[stepIdx]
              const isSelected  = selectedIdx === stepIdx
              const isCondition = step.card_kind === 'ConditionRule'
              const noBranchStep = isCondition && stepIdx + 1 < steps.length ? steps[stepIdx + 1] : null
              const noBranchApp  = noBranchStep ? CARD_APP_MAP[noBranchStep.card_kind] : undefined
              const appName      = CARD_APP_MAP[step.card_kind]
              const typeStyle    = getTypeStyle(step.type)

              const testBorder =
                testStatus === 'running' ? 'border-amber-400 shadow-md ring-2 ring-amber-100'
                : testStatus === 'passed' ? 'border-emerald-400 shadow-md ring-2 ring-emerald-100'
                : testStatus === 'failed' ? 'border-red-400 shadow-md ring-2 ring-red-100'
                : ''

              return (
                <div key={step.id} className="flex flex-col items-center">
                  {/* ── Node card ─────────────────────────────────────────── */}
                  {isCondition ? (
                    /* ── Diamond decision node ──────────────────────────── */
                    <div
                      className="relative flex items-center justify-center cursor-pointer flex-shrink-0"
                      style={{ width: 164, height: 164 }}
                      onClick={(e) => { if (!testRunning) { setOriginRect((e.currentTarget as HTMLElement).getBoundingClientRect()); setSelectedIdx(stepIdx) } }}
                    >
                      {/* Step number — top corner */}
                      <span className="absolute top-1 left-1/2 -translate-x-1/2 z-10 text-[10px] font-bold text-text-tertiary bg-[#F1F5F9] rounded px-1.5 py-0.5 leading-none">{stepIdx + 1}</span>

                      {/* Rotated square = diamond */}
                      <div
                        className="absolute transition-all"
                        style={{
                          width: 116, height: 116,
                          transform: 'rotate(45deg)',
                          background: 'white',
                          borderRadius: 10,
                          borderWidth: 2,
                          borderStyle: 'solid',
                          borderColor: testStatus === 'running' ? '#FCD34D'
                            : testStatus === 'passed'  ? '#34D399'
                            : testStatus === 'failed'  ? '#F87171'
                            : isSelected               ? 'var(--color-accent, #0D9488)'
                            :                           '#FDE68A',
                          boxShadow: isSelected
                            ? '0 0 0 3px rgba(13,148,136,0.12), 0 4px 12px rgba(0,0,0,0.10)'
                            : '0 1px 4px rgba(0,0,0,0.08)',
                        }}
                      />

                      {/* Content overlay */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center mb-1">
                          <span className="text-[15px] font-black text-amber-500 leading-none">?</span>
                        </div>
                        <p className={`text-[11px] font-semibold text-center leading-tight px-6 ${isSelected ? 'text-accent' : 'text-text-primary'}`}>
                          {humanizeCardKind(step.card_kind)}
                        </p>
                        <p className="text-[9px] font-medium text-amber-500 mt-0.5">Decision</p>
                      </div>

                      {/* Test status icon — bottom corner */}
                      {testStatus === 'passed' ? (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 z-10 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2.5 6l3 3 4-5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </span>
                      ) : testStatus === 'failed' ? (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 z-10 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                        </span>
                      ) : testStatus === 'running' ? (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 z-10 w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center">
                          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    /* ── Rectangular card ───────────────────────────────── */
                    <div className="relative">
                      {/* Needs-setup badge */}
                      {!visitedSteps.has(step.id) && !testRunning && (
                        <span className="absolute -top-1.5 -right-1.5 z-10 w-5 h-5 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center shadow-sm pointer-events-none">
                          <span className="text-[9px] font-black text-white leading-none">!</span>
                        </span>
                      )}
                    <div
                      onClick={(e) => { if (!testRunning) { setOriginRect((e.currentTarget as HTMLElement).getBoundingClientRect()); setSelectedIdx(stepIdx) } }}
                      className={`w-[240px] bg-white rounded-xl border-2 shadow-sm cursor-pointer transition-all group ${
                        testBorder || (isSelected
                          ? 'border-accent shadow-md ring-2 ring-accent/10'
                          : !visitedSteps.has(step.id) && !testRunning
                            ? `border-amber-200 hover:border-amber-300 hover:shadow-md`
                            : `${typeStyle.border} ${typeStyle.hoverBorder} hover:shadow-md`)
                      }`}
                    >
                      <div className="flex items-center gap-3 px-3.5 py-3">
                        {/* Step number — always on the left */}
                        <span className="text-[10px] font-bold text-text-tertiary bg-[#F1F5F9] rounded px-1.5 py-0.5 flex-shrink-0">{stepIdx + 1}</span>

                        {/* Icon */}
                        {appName ? (
                          <div className="w-7 h-7 flex items-center justify-center flex-shrink-0">
                            <AppLogo app={appName} size={26} />
                          </div>
                        ) : (
                          <div className={`w-7 h-7 rounded-lg ${typeStyle.iconBg} flex items-center justify-center flex-shrink-0`}>
                            <RiFlashlightLine size={13} className={typeStyle.iconColor} />
                          </div>
                        )}

                        {/* Name + type label */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-[12px] font-semibold leading-tight transition-colors ${isSelected ? 'text-accent' : 'text-text-primary group-hover:text-accent'}`}>
                            {humanizeCardKind(step.card_kind)}
                          </p>
                          <p className={`text-[10px] font-medium mt-0.5 ${typeStyle.labelColor}`}>{typeStyle.label}</p>
                        </div>

                        {/* Test status — right side, only shown during test run */}
                        {testStatus === 'passed' ? (
                          <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                            <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2.5 6l3 3 4-5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </span>
                        ) : testStatus === 'failed' ? (
                          <span className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                            <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
                          </span>
                        ) : testStatus === 'running' ? (
                          <span className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center flex-shrink-0">
                            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                          </span>
                        ) : null}
                      </div>
                    </div>
                    </div>
                  )}

                  {/* ── Connector ─────────────────────────────────────────── */}
                  {!isLast && (
                    isCondition ? (
                      <div className="relative flex flex-col items-center" style={{ width: '164px' }}>
                        {/* Yes: straight down */}
                        <div className="flex flex-col items-center w-full">
                          <div className="w-px h-2 bg-[#CBD5E1]" />
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-1.5 py-[1px] my-0.5">Yes</span>
                          <div className="w-px h-3 bg-[#CBD5E1]" />
                          <svg width="10" height="7" viewBox="0 0 12 8"><path d="M6 8L0 0h12L6 8z" fill="#CBD5E1"/></svg>
                          <div className="w-px h-1 bg-[#CBD5E1]" />
                        </div>
                        {/* No: right branch */}
                        {noBranchStep && (
                          <div className="absolute flex items-center" style={{ top: '5px', left: '82px' }}>
                            <div className="h-px w-6 bg-[#CBD5E1]" />
                            <span className="text-[9px] font-bold text-rose-500 bg-rose-50 border border-rose-100 rounded-full px-1.5 py-[1px] whitespace-nowrap mx-0.5">No</span>
                            <div className="h-px w-2 bg-[#CBD5E1]" />
                            {(() => {
                              const nbStyle = getTypeStyle(noBranchStep.type)
                              return (
                                <div
                                  className={`w-[150px] bg-white rounded-xl border-2 ${nbStyle.border} shadow-sm cursor-pointer ${nbStyle.hoverBorder} hover:shadow-md transition-all`}
                                  onClick={(e) => { e.stopPropagation(); if (!testRunning) { setOriginRect((e.currentTarget as HTMLElement).getBoundingClientRect()); setSelectedIdx(stepIdx + 1) } }}
                                >
                                  <div className="flex items-center gap-2 px-2.5 py-2.5">
                                    {noBranchApp ? (
                                      <AppLogo app={noBranchApp} size={20} />
                                    ) : (
                                      <div className={`w-5 h-5 rounded-md ${nbStyle.iconBg} flex items-center justify-center flex-shrink-0`}>
                                        <RiFlashlightLine size={11} className={nbStyle.iconColor} />
                                      </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[11px] font-semibold text-text-primary leading-tight truncate">
                                        {humanizeCardKind(noBranchStep.card_kind)}
                                      </p>
                                      <p className={`text-[9px] font-medium ${nbStyle.labelColor}`}>{nbStyle.label}</p>
                                    </div>
                                  </div>
                                </div>
                              )
                            })()}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <div className="w-px h-5 bg-[#CBD5E1]" />
                        <svg width="10" height="7" viewBox="0 0 12 8"><path d="M6 8L0 0h12L6 8z" fill="#CBD5E1"/></svg>
                        <div className="w-px h-1 bg-[#CBD5E1]" />
                      </div>
                    )
                  )}
                </div>
              )
            }) : (
              /* ── Empty state — contextual storytelling ─────────── */
              <div className="flex flex-col items-center max-w-[400px] w-full pt-6 pb-2 -mt-16">

                {/* Ghosted flow preview — shows what will appear once set up */}
                <div className="w-full flex flex-col items-center mb-8 select-none pointer-events-none" aria-hidden="true">

                  {/* Ghost card 1: Trigger */}
                  <div className="w-[220px] bg-white rounded-xl border-2 border-violet-100 px-3.5 py-3 flex items-center gap-3 shadow-sm" style={{ opacity: 0.55 }}>
                    <span className="text-[10px] font-bold text-slate-300 bg-slate-50 rounded px-1.5 py-0.5 flex-shrink-0">1</span>
                    <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center flex-shrink-0">
                      <RiFlashlightLine size={13} className="text-violet-300" />
                    </div>
                    <div className="flex-1">
                      <div className="h-2 w-24 bg-violet-100 rounded-full mb-1.5" />
                      <div className="h-1.5 w-10 bg-violet-50 rounded-full" />
                    </div>
                  </div>

                  {/* Connector */}
                  <div className="flex flex-col items-center my-0.5" style={{ opacity: 0.3 }}>
                    <div className="w-px h-4 bg-slate-300" />
                    <svg width="8" height="6" viewBox="0 0 12 8"><path d="M6 8L0 0h12L6 8z" fill="#CBD5E1"/></svg>
                  </div>

                  {/* Ghost card 2: Action */}
                  <div className="w-[220px] bg-white rounded-xl border-2 border-blue-100 px-3.5 py-3 flex items-center gap-3 shadow-sm" style={{ opacity: 0.35 }}>
                    <span className="text-[10px] font-bold text-slate-200 bg-slate-50 rounded px-1.5 py-0.5 flex-shrink-0">2</span>
                    <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <RiMailLine size={13} className="text-blue-200" />
                    </div>
                    <div className="flex-1">
                      <div className="h-2 w-20 bg-blue-100 rounded-full mb-1.5" />
                      <div className="h-1.5 w-14 bg-blue-50 rounded-full" />
                    </div>
                  </div>

                  {/* Connector */}
                  <div className="flex flex-col items-center my-0.5" style={{ opacity: 0.18 }}>
                    <div className="w-px h-4 bg-slate-300" />
                    <svg width="8" height="6" viewBox="0 0 12 8"><path d="M6 8L0 0h12L6 8z" fill="#CBD5E1"/></svg>
                  </div>

                  {/* Ghost card 3: Most faded */}
                  <div className="w-[220px] bg-white/60 rounded-xl border-2 border-slate-100 px-3.5 py-3 flex items-center gap-3 shadow-sm" style={{ opacity: 0.2 }}>
                    <span className="text-[10px] font-bold text-slate-200 bg-slate-50 rounded px-1.5 py-0.5 flex-shrink-0">3</span>
                    <div className="w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center flex-shrink-0">
                      <RiCheckboxCircleLine size={13} className="text-slate-200" />
                    </div>
                    <div className="flex-1">
                      <div className="h-2 w-16 bg-slate-100 rounded-full mb-1.5" />
                      <div className="h-1.5 w-12 bg-slate-100 rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div className="text-center px-2">
                  <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest mb-3">Nothing running yet</p>
                  <h2 className="text-[19px] font-bold text-text-primary leading-snug mb-2" style={{ letterSpacing: '-0.025em' }}>
                    Set up your first automation
                  </h2>
                  <p className="text-[13px] text-text-secondary leading-relaxed max-w-[270px] mx-auto mb-5">
                    Choose a starting event — like an unpaid invoice, a new client, or a weekly schedule — and Flowstate handles the follow-up automatically.
                  </p>

                  {/* Primary CTA */}
                  <button
                    onClick={openAddMenu}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg transition-all mb-5"
                    style={{ background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)' }}
                  >
                    <RiFlashlightLine size={14} />
                    Add a Trigger
                  </button>

                  {/* Use-case chips */}
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {[
                      { emoji: '💰', text: 'Invoice reminders' },
                      { emoji: '✍️', text: 'Document signing' },
                      { emoji: '📨', text: 'Auto follow-ups' },
                      { emoji: '📋', text: 'Approval routing' },
                    ].map(({ emoji, text }) => (
                      <span key={text} className="inline-flex items-center gap-1 text-[10px] font-medium text-text-tertiary bg-white border border-[#E2E8F0] rounded-full px-2.5 py-1 shadow-sm">
                        {emoji} {text}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Add step — only shown once there are existing steps */}
            {steps.length > 0 && (
              <div className="flex flex-col items-center mt-4">
                <div className="w-px h-4 bg-[#CBD5E1]" />
                <button
                  onClick={openAddMenu}
                  className="w-[240px] flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-[#CBD5E1] text-[12px] font-medium text-text-tertiary hover:border-accent/40 hover:text-accent hover:bg-accent/5 transition-all"
                >
                  <RiAddLine size={14} />
                  Add Step
                </button>
              </div>
            )}
          </div>

          {/* ── Color legend ────────────────────────────────────────────────── */}
          <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 px-3 py-2 bg-white/90 backdrop-blur-sm rounded-xl border border-[#E2E8F0] shadow-sm pointer-events-none">
            {([
              { label: 'Trigger',  dot: 'bg-violet-400' },
              { label: 'Input',    dot: 'bg-teal-500'   },
              { label: 'Decision', dot: 'bg-amber-400'  },
              { label: 'Action',   dot: 'bg-blue-400'   },
            ] as const).map(({ label, dot }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} />
                <span className="text-[10px] font-medium text-text-tertiary">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Step list panel ─────────────────────────────────────────────── */}
        <div className="w-[272px] flex-shrink-0 border-l border-[#E2E8F0] bg-white overflow-y-auto">
          <div className="px-4 py-3.5 border-b border-[#E2E8F0] sticky top-0 bg-white z-10">
            <p className="text-[11px] font-bold uppercase tracking-widest text-text-tertiary">Workflow Steps</p>
            {steps.length > 0 ? (() => {
              const remaining = steps.filter((s) => !visitedSteps.has(s.id)).length
              const configured = steps.length - remaining
              return remaining === 0 ? (
                <p className="text-[11px] text-emerald-600 font-medium mt-0.5 flex items-center gap-1">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5.5" stroke="currentColor" strokeWidth="1.2"/><path d="M3.5 6l2 2 3-3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  All {steps.length} steps configured
                </p>
              ) : (
                <div className="mt-1.5">
                  <div className="flex justify-between mb-1">
                    <p className="text-[10px] text-text-tertiary">{configured} of {steps.length} reviewed</p>
                    <p className="text-[10px] font-semibold text-amber-600">{remaining} left</p>
                  </div>
                  <div className="h-1 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-300"
                      style={{ width: `${(configured / steps.length) * 100}%` }}
                    />
                  </div>
                </div>
              )
            })() : (
              <p className="text-[11px] text-text-tertiary mt-0.5">{steps.length} step{steps.length !== 1 ? 's' : ''}</p>
            )}
          </div>
          <div className="divide-y divide-[#F8FAFC]">
            {steps.length === 0 ? (
              <div className="px-4 py-7 text-center">
                <div className="w-8 h-8 rounded-xl bg-surface-sunken border border-border-subtle flex items-center justify-center mx-auto mb-3">
                  <RiFlashlightLine size={15} className="text-text-tertiary" />
                </div>
                <p className="text-[12px] font-semibold text-text-primary mb-1">Steps will appear here</p>
                <p className="text-[11px] text-text-tertiary leading-relaxed">
                  Add a trigger to start building. Each step you add will be listed here with its settings.
                </p>
              </div>
            ) : steps.map((step, i) => {
              const isSelected  = selectedIdx === i
              const isNoBranch  = noBranchIndices.has(i)
              const appName     = CARD_APP_MAP[step.card_kind]
              const isCondition = step.card_kind === 'ConditionRule'
              const tStatus     = testResults[i]
              const needsSetup  = !visitedSteps.has(step.id) && !testRunning
              return (
                <div
                  key={step.id}
                  onClick={(e) => { if (!testRunning) { setOriginRect((e.currentTarget as HTMLElement).getBoundingClientRect()); setSelectedIdx(i) } }}
                  className={`flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-[#F8FAFC] ${isSelected ? 'bg-accent/5' : needsSetup ? 'border-l-2 border-amber-300 pl-[14px]' : ''}`}
                >
                  {/* Number + No badge */}
                  <div className="flex flex-col items-center gap-1 flex-shrink-0 pt-0.5">
                    <span className={`text-[10px] font-bold rounded px-1.5 py-0.5 tabular-nums ${isSelected ? 'bg-accent text-white' : 'bg-[#F1F5F9] text-text-tertiary'}`}>
                      {i + 1}
                    </span>
                    {isNoBranch && (
                      <span className="text-[8px] font-medium text-rose-400 bg-rose-50 border border-rose-100 rounded px-1 py-px whitespace-nowrap">No</span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      {appName ? (
                        <AppLogo app={appName} size={13} />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-sm flex items-center justify-center flex-shrink-0" style={{ background: isCondition ? '#FFF7ED' : '#F0FDFA' }}>
                          {isCondition
                            ? <span className="text-[8px] font-black text-orange-400 leading-none">?</span>
                            : <RiFlashlightLine size={8} className="text-teal-600" />
                          }
                        </div>
                      )}
                      <p className={`text-[12px] font-semibold leading-snug truncate ${isSelected ? 'text-accent' : 'text-text-primary'}`}>
                        {humanizeCardKind(step.card_kind)}
                      </p>
                    </div>
                    <p className="text-[11px] text-text-tertiary leading-relaxed">
                      {step.description ?? STEP_DESCRIPTIONS[step.card_kind] ?? ''}
                    </p>
                    {needsSetup && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600 mt-1">
                        Configure
                        <RiArrowRightSLine size={11} />
                      </span>
                    )}
                    {tStatus === 'passed' && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 mt-1">
                        <svg width="9" height="9" viewBox="0 0 12 12" fill="none"><path d="M2.5 6l3 3 4-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Passed
                      </span>
                    )}
                    {tStatus === 'failed' && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-red-600 mt-1">
                        <svg width="9" height="9" viewBox="0 0 12 12" fill="none"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                        Failed
                      </span>
                    )}
                    {tStatus === 'running' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-600 mt-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                        Running…
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>

      {/* Publish success modal */}
      <FlowPublishedModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        flowName={flowName}
        triggerKind={steps[0]?.card_kind ?? 'ManualTrigger'}
        actionKinds={steps.filter((s) => s.type === 'action').map((s) => s.card_kind)}
      />

      {/* ── Incomplete workflow save modal ─────────────────────────────────── */}
      {showIncompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setShowIncompleteModal(false)}
          />
          <div className="relative bg-surface rounded-2xl border border-border-default shadow-2xl w-[420px] max-w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">

            {/* Amber warning strip at top */}
            <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #F59E0B, #FB923C)' }} />

            {/* Illustration */}
            <div className="relative overflow-hidden" style={{ height: 220 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/d1.png" alt="" className="w-full h-full object-cover object-top" />
            </div>

            <div className="p-6 pt-3">
              {/* Icon + headline */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                    <path d="M8 2L14.5 13.5H1.5L8 2Z" stroke="#D97706" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M8 6.5v3" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round"/>
                    <circle cx="8" cy="11" r="0.75" fill="#D97706"/>
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-[15px] font-semibold text-text-primary leading-snug">
                    This workflow isn't complete yet
                  </h2>
                  <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">
                    If you save now, it will be stored as a{' '}
                    <span className="font-semibold text-text-primary">"Setup needed"</span>{' '}
                    draft and won't run automatically until setup is finished.
                  </p>
                </div>
              </div>

              {/* What's missing */}
              {incompleteReasons.length > 0 && (
                <div className="rounded-xl border border-amber-100 bg-amber-50/60 px-3.5 py-3 mb-5">
                  <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-2">
                    What's still missing
                  </p>
                  <ul className="space-y-2">
                    {incompleteReasons.map((reason, i) => (
                      <li key={i} className="flex items-start gap-2 text-[12px] text-amber-800 leading-snug">
                        <span className="flex-shrink-0 mt-[1px] w-4 h-4 rounded-full bg-amber-200 flex items-center justify-center text-[8px] font-black text-amber-700 leading-none">
                          !
                        </span>
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-col gap-2">
                {/* Primary: save as draft anyway */}
                <button
                  onClick={() => {
                    setShowIncompleteModal(false)
                    setSaved(true)
                    setTimeout(() => setSaved(false), 2500)
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-[13px] font-semibold text-white transition-all hover:brightness-110 active:brightness-95"
                  style={{ background: 'linear-gradient(135deg, #6366f1 0%, #0d9488 100%)' }}
                >
                  Save as draft — I'll finish it later
                </button>

                {/* Secondary: go back to finish */}
                <button
                  onClick={() => setShowIncompleteModal(false)}
                  className="w-full py-2.5 px-4 rounded-xl border border-border-default text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
                >
                  Go back and finish setup
                </button>

                {/* Tertiary: cancel (no action) */}
                <button
                  onClick={() => setShowIncompleteModal(false)}
                  className="text-[12px] text-text-tertiary hover:text-text-secondary transition-colors py-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Node edit modal */}
      {selectedIdx !== null && steps[selectedIdx] && (
        <NodeEditModal
          step={steps[selectedIdx]}
          stepIndex={selectedIdx}
          steps={steps}
          onNavigateToStep={(idx) => setSelectedIdx(idx)}
          isOpen={true}
          originRect={originRect}
          onClose={() => {
            // Dismissing without saving — badge stays on the node
            setSelectedIdx(null)
            setOriginRect(null)
          }}
          onSave={() => {
            // Explicit save — mark configured, badge clears
            if (selectedIdx !== null) setVisitedSteps((prev) => new Set([...prev, steps[selectedIdx].id]))
            setSelectedIdx(null)
            setOriginRect(null)
          }}
          onRemove={() => { removeStep(selectedIdx); setSelectedIdx(null); setOriginRect(null) }}
          onTest={startTestRun}
        />
      )}

      {/* ── Add Step Modal ─────────────────────────────────────────────────── */}
      {showAddMenu && (() => {
        // ── Mode derivation ────────────────────────────────────────────────
        const isTriggerMissing = !steps.some((s) => s.type === 'trigger')
        type PickerMode = 'select-trigger' | 'add-step'
        const pickerMode: PickerMode = isTriggerMissing ? 'select-trigger' : 'add-step'

        // Tabs visible in each mode
        // select-trigger: all 4 shown, but 3 are locked until a trigger exists
        // add-step: only Inputs / Decisions / Actions (Triggers hidden — v1 has one trigger)
        const ALL_TABS: { type: StepType; label: string }[] = [
          { type: 'trigger', label: 'Triggers'  },
          { type: 'input',   label: 'Inputs'    },
          { type: 'rule',    label: 'Decisions' },
          { type: 'action',  label: 'Actions'   },
        ]
        const visibleTabs = pickerMode === 'select-trigger'
          ? ALL_TABS                                          // show all 4, 3 locked
          : ALL_TABS.filter((t) => t.type !== 'trigger')    // hide Triggers in add-step

        // ── Dynamic title & subtitle ────────────────────────────────────────
        const modalTitle = pickerMode === 'select-trigger' ? 'Choose a Trigger' : 'Add a Step'
        const TAB_SUBTITLES: Record<StepType, string> = {
          trigger: 'Every flow starts with a trigger — how should this one begin?',
          input:   'Add data, intake, or retrieval steps for this workflow',
          rule:    'Route this workflow based on conditions or rules',
          action:  'Choose what should happen next',
        }
        const modalSubtitle = TAB_SUBTITLES[addModalTab] ?? 'Pick what this step should do'

        const tabResults = getCapabilitiesByType(addModalTab)

        // ── Helpers ────────────────────────────────────────────────────────
        const badgeStyle = (badge: string) => {
          if (badge === 'Connected')       return 'bg-emerald-50 text-emerald-600'
          if (badge === 'Built-in')        return 'bg-blue-50 text-blue-600'
          if (badge === 'Via integration') return 'bg-violet-50 text-violet-600'
          return 'bg-surface-sunken text-text-tertiary'
        }

        function CapRow({ cap }: { cap: (typeof CAPABILITIES)[number] }) {
          const appDef = cap.appKey ? getAppByKey(cap.appKey) : undefined
          const meta   = STEP_META[cap.stepType]
          return (
            <button
              onClick={() => { addStep(cap.stepType as FlowStep['type'], cap.card_kind); setShowAddMenu(false) }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-accent/5 transition-colors group/cap"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${meta.bg}`}>
                {appDef ? <AppLogo app={appDef.logoKey} size={22} /> : <span className={meta.color}>{meta.icon}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[13px] font-medium text-text-primary leading-snug">{cap.title}</p>
                </div>
                <p className="text-[11px] text-text-tertiary mt-0.5 leading-snug">{cap.description}</p>
              </div>
              <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${badgeStyle(cap.badge)}`}>
                {cap.badge}
              </span>
              <RiArrowRightLine size={13} className="text-text-tertiary flex-shrink-0 opacity-0 group-hover/cap:opacity-100 transition-opacity ml-1" />
            </button>
          )
        }

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            onClick={(e) => { if (e.target === e.currentTarget) setShowAddMenu(false) }}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setShowAddMenu(false)} />
            <div className="relative bg-surface rounded-2xl border border-border-default shadow-2xl w-[520px] max-h-[86vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">

              {/* ── Header ──────────────────────────────────────────────── */}
              <div className="px-5 pt-5 pb-0 flex-shrink-0">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-[15px] font-semibold text-text-primary">{modalTitle}</p>
                    <p className="text-[12px] text-text-tertiary mt-0.5">{modalSubtitle}</p>
                  </div>
                  <button
                    onClick={() => setShowAddMenu(false)}
                    className="p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors -mt-0.5 flex-shrink-0"
                  >
                    <RiCloseLine size={16} />
                  </button>
                </div>

                {/* Divider + unlock notice */}
                <div className="h-px bg-border-default mt-3" />
                {pickerMode === 'select-trigger' && (
                  <div className="flex items-center gap-2 px-1 py-2.5 mb-0">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0 text-text-tertiary"><rect x="2" y="5" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M4 5V3.5a2 2 0 0 1 4 0V5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
                    <p className="text-[11px] text-text-tertiary leading-snug">Inputs, Decisions, and Actions unlock once you choose a trigger.</p>
                  </div>
                )}

                {/* Step-type tabs */}
                {(
                  <div className="flex gap-1 pb-3 border-b border-border-default">
                    {visibleTabs.map(({ type, label }) => {
                      const meta     = STEP_META[type]
                      const count    = getCapabilitiesByType(type).length
                      const isActive = addModalTab === type
                      // In select-trigger mode, lock non-trigger tabs
                      const isLocked = pickerMode === 'select-trigger' && type !== 'trigger'
                      return (
                        <button
                          key={type}
                          onClick={() => !isLocked && setAddModalTab(type)}
                          disabled={isLocked}
                          title={isLocked ? 'Add a trigger first to unlock this step type' : undefined}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
                            isLocked
                              ? 'text-text-tertiary opacity-35 cursor-not-allowed'
                              : isActive
                                ? `${meta.bg} ${meta.color}`
                                : 'text-text-tertiary hover:bg-surface-sunken hover:text-text-secondary'
                          }`}
                        >
                          <span className="flex-shrink-0">{meta.icon}</span>
                          <span>{label}</span>
                          <span className={`text-[10px] font-bold tabular-nums ${isActive ? 'opacity-50' : 'opacity-30'}`}>{count}</span>
                        </button>
                      )
                    })}

                  </div>
                )}
              </div>

              {/* ── Capability list ──────────────────────────────────────── */}
              <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
                {tabResults.map((cap) => <CapRow key={cap.key} cap={cap} />)}
              </div>

              {/* ── Footer ──────────────────────────────────────────────── */}
              <div className="px-5 py-3 border-t border-border-subtle bg-surface-sunken/40 flex-shrink-0 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {(['Connected', 'Built-in', 'Via integration'] as const).map((b) => (
                    <span key={b} className="flex items-center gap-1 text-[10px] text-text-tertiary">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                        b === 'Connected'  ? 'bg-emerald-400'
                        : b === 'Built-in' ? 'bg-blue-400'
                        : 'bg-violet-400'
                      }`} />
                      {b}
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-text-tertiary">
                  {pickerMode === 'select-trigger'
                    ? `${getCapabilitiesByType('trigger').length} triggers available`
                    : `${CAPABILITIES.length} steps available`}
                </p>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

// ─── Next Steps Widget ───────────────────────────────────────────────────────

function NextStepsWidget({
  steps,
  flowStatus,
  onAddStep,
}: {
  steps: FlowStep[]
  flowStatus: string
  onAddStep: () => void
}) {
  // Analyze the flow and generate contextual suggestions
  const suggestions: { icon: React.ReactNode; title: string; description: string; action?: () => void; actionLabel?: string; priority: 'high' | 'medium' | 'low' }[] = []

  const hasTrigger = steps.some((s) => s.type === 'trigger')
  const hasAction = steps.some((s) => s.type === 'action')
  const hasRule = steps.some((s) => s.type === 'rule')
  const hasInput = steps.some((s) => s.type === 'input')

  if (steps.length === 0) {
    suggestions.push({
      icon: <RiPlayCircleLine size={16} />,
      title: 'Add a trigger',
      description: 'Every flow starts with a trigger. Choose how this flow should be initiated, manually, on a schedule, or via webhook.',
      action: onAddStep,
      actionLabel: 'Add Trigger',
      priority: 'high',
    })
  } else if (!hasTrigger) {
    suggestions.push({
      icon: <RiPlayCircleLine size={16} />,
      title: 'Missing trigger',
      description: 'Your flow needs a trigger as the first step. Without one, the flow can\'t be started.',
      action: onAddStep,
      actionLabel: 'Add Trigger',
      priority: 'high',
    })
  }

  if (hasTrigger && !hasAction) {
    suggestions.push({
      icon: <RiCheckboxCircleLine size={16} />,
      title: 'Add an action',
      description: 'Your flow has a trigger but no actions. Add a step like "Send Email" or "Generate PDF" to do something when the flow runs.',
      action: onAddStep,
      actionLabel: 'Add Action',
      priority: 'high',
    })
  }

  if (hasTrigger && hasAction && !hasRule && steps.length >= 2) {
    suggestions.push({
      icon: <RiFilterLine size={16} />,
      title: 'Add conditional logic',
      description: 'Consider adding a condition rule to route the flow differently based on your data, e.g., high-value invoices go to a manager.',
      action: onAddStep,
      actionLabel: 'Add Rule',
      priority: 'medium',
    })
  }

  if (hasTrigger && hasAction && !hasInput) {
    suggestions.push({
      icon: <RiFileTextLine size={16} />,
      title: 'Collect input data',
      description: 'Add a file upload or form input step to collect data before processing.',
      action: onAddStep,
      actionLabel: 'Add Input',
      priority: 'low',
    })
  }

  if (hasTrigger && hasAction && flowStatus === 'draft') {
    suggestions.push({
      icon: <RiFlashlightLine size={16} />,
      title: 'Ready to publish',
      description: 'Your flow has a trigger and actions configured. Click "Publish" in the toolbar to make it live.',
      priority: 'medium',
    })
  }

  if (hasTrigger && hasAction && flowStatus === 'active') {
    suggestions.push({
      icon: <RiLightbulbLine size={16} />,
      title: 'Flow is live',
      description: 'This flow is published and running. You can test it by triggering a run, or continue adding steps to enhance it.',
      priority: 'low',
    })
  }

  const priorityColors = {
    high: 'border-accent/30 bg-accent/5',
    medium: 'border-border-default bg-surface-sunken/30',
    low: 'border-border-default bg-surface-sunken/30',
  }

  const tips = [
    { emoji: '👆', text: 'Click a step card on the canvas to select it and see its configuration here.' },
    { emoji: '⚙️', text: 'Edit fields in this panel to configure how each step behaves when the flow runs.' },
    { emoji: '↕️', text: 'Use Move Up / Move Down to reorder steps. The flow executes top to bottom.' },
    { emoji: '➕', text: 'Click "+ Add Step" at the bottom of the canvas to append a new step to your flow.' },
    { emoji: '🗑️', text: 'Select a step and click "Remove Step" to delete it from the flow.' },
    { emoji: '🚀', text: 'When your flow is ready, click "Publish" in the toolbar to make it live.' },
  ]

  return (
    <div className="px-5 py-4 border-t border-border-subtle mt-auto">
      {/* Contextual suggestions */}
      {suggestions.length > 0 && (
        <>
          <div className="flex items-center gap-1.5 mb-3">
            <RiLightbulbLine size={13} className="text-amber-500" />
            <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">What to do next</p>
          </div>
          <div className="space-y-2 mb-4">
            {suggestions.slice(0, 2).map((s, i) => (
              <div key={i} className={`rounded-lg border p-3 ${priorityColors[s.priority]}`}>
                <div className="flex items-start gap-2.5">
                  <span className="text-accent mt-0.5 flex-shrink-0">{s.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-text-primary">{s.title}</p>
                    <p className="text-[11px] text-text-secondary leading-relaxed mt-0.5">{s.description}</p>
                    {s.action && s.actionLabel && (
                      <button
                        onClick={s.action}
                        className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-accent hover:text-accent-hover transition-colors"
                      >
                        {s.actionLabel}
                        <RiArrowRightLine size={11} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Editor usage tips — always visible */}
      <div className="rounded-lg border border-border-default bg-surface p-3">
        <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-wider mb-2">How to use the editor</p>
        <div className="space-y-1.5">
          {tips.map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-[11px] text-text-secondary leading-relaxed">
              <span className="flex-shrink-0 w-4 text-center">{tip.emoji}</span>
              <span>{tip.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
