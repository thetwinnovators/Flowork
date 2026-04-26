// src/components/intelligence/IntelligenceChatWidget.tsx
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  RiRobot2Line,
  RiCloseLine,
  RiCheckLine,
  RiFlashlightLine,
  RiPlugLine,
  RiShieldLine,
  RiShieldCheckLine,
  RiArrowRightSLine,
} from '@remixicon/react'
import {
  fetchSuggestions,
  approveSuggestion,
  dismissSuggestion,
  type IntelligenceSuggestion,
} from '@/lib/intelligence/suggestions'
import { onScenarioStep, dispatchScenarioResume, dispatchScenarioDecline } from '@/lib/scenario/events'

// ── Demo fallback (shown when no real DB suggestions exist) ───────────────────
const _now = new Date().toISOString()
const WIDGET_DEMO_SUGGESTIONS: IntelligenceSuggestion[] = [
  {
    id: 'demo-1',
    tenantId: 'demo',
    type: 'pattern_observed',
    title: 'Invoice reminders sent manually 8 times this month',
    description: "You've manually chased overdue invoices 8 times this month. Flowerk can handle this automatically.",
    explanation: 'Observed across 6 clients in March–April.',
    suggestedAction: 'Enable the Payment Reminder Sequence flow',
    confidence: 0.91,
    riskLevel: 'low',
    status: 'pending',
    flowId: null,
    relatedEntity: 'invoice-reminders',
    sourceEventIds: [],
    snoozedUntil: null,
    expiresAt: null,
    createdAt: _now,
    updatedAt: _now,
  },
  {
    id: 'demo-2',
    tenantId: 'demo',
    type: 'action_ready',
    title: 'Miller & Sons Plumbing invoice is 14 days overdue',
    description: 'Invoice #1038 for $4,200 has been overdue since Apr 8. No reminder sent yet.',
    explanation: 'No follow-up action detected for 14 days.',
    suggestedAction: 'Send a payment reminder now',
    confidence: 0.88,
    riskLevel: 'medium',
    status: 'pending',
    flowId: null,
    relatedEntity: 'invoice-1038',
    sourceEventIds: [],
    snoozedUntil: null,
    expiresAt: null,
    createdAt: _now,
    updatedAt: _now,
  },
  {
    id: 'demo-3',
    tenantId: 'demo',
    type: 'permission_request',
    title: 'Allow Flowerk to send collection deadline reminders',
    description: 'Flowerk can automatically remind contacts before document collection deadlines close.',
    explanation: "You've manually followed up with 5 contacts before their deadlines in the last 3 weeks.",
    suggestedAction: 'Grant permission to send deadline reminders',
    confidence: 0.79,
    riskLevel: 'low',
    status: 'pending',
    flowId: null,
    relatedEntity: 'collection-reminders',
    sourceEventIds: [],
    snoozedUntil: null,
    expiresAt: null,
    createdAt: _now,
    updatedAt: _now,
  },
]

// ── Permission scope picker ───────────────────────────────────────────────────

type PermissionScope = 'ask_every_time' | 'allow_for_workflow' | 'allow_for_tool' | 'auto_low_ask_high' | 'always_allow'

const PERMISSION_OPTIONS: {
  key: PermissionScope
  label: string
  description: string
  icon: React.ReactNode
}[] = [
  {
    key: 'ask_every_time',
    label: 'Ask every time',
    description: 'Flowerk will always ask before acting',
    icon: <RiCheckLine size={13} className="text-text-secondary flex-shrink-0 mt-0.5" />,
  },
  {
    key: 'allow_for_workflow',
    label: 'Allow for this workflow',
    description: 'Auto-approve when this workflow triggers it',
    icon: <RiFlashlightLine size={13} className="text-accent flex-shrink-0 mt-0.5" />,
  },
  {
    key: 'allow_for_tool',
    label: 'Allow for this tool in workspace',
    description: 'Trust this tool for similar actions',
    icon: <RiPlugLine size={13} className="text-purple-500 flex-shrink-0 mt-0.5" />,
  },
  {
    key: 'auto_low_ask_high',
    label: 'Always ask for high-impact actions',
    description: 'Auto for low-risk, ask for medium and high',
    icon: <RiShieldLine size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />,
  },
  {
    key: 'always_allow',
    label: 'Always allow for this workspace',
    description: 'Flowerk runs this automatically every time, no approval needed',
    icon: <RiShieldCheckLine size={13} className="text-emerald-500 flex-shrink-0 mt-0.5" />,
  },
]

// ── Types ─────────────────────────────────────────────────────────────────────

type BubbleState = 'idle' | 'approved' | 'declined'

interface BubbleStatus {
  state: BubbleState
  removing: boolean
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getApproveLabel(type: IntelligenceSuggestion['type']): string {
  if (type === 'permission_request') return 'Grant permission'
  if (type === 'action_ready') return 'Do this now'
  return 'Allow this'
}

function formatConfidence(n: number): string {
  return `${Math.round(n * 100)}%`
}

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// ── Workflow context — maps a suggestion to a displayable workflow name + href ─
// For real suggestions with flowId, the href targets the flow detail page.
// For demo/scenario suggestions we derive a name from the available fields.

const DEMO_WORKFLOW_MAP: Record<string, { name: string; href: string }> = {
  'invoice-reminders':    { name: 'Payment Reminder Sequence',      href: '/flows' },
  'invoice-1038':         { name: 'Invoice Follow-up Flow',         href: '/flows' },
  'invoice-1042':         { name: 'Invoice Follow-up Flow',         href: '/flows' },
  'collection-reminders': { name: 'Document Collection Reminder',   href: '/flows' },
  'vendor-payment':       { name: 'Vendor Payment Run',             href: '/flows' },
  'followup-reschedule':  { name: 'Client Follow-up Scheduler',     href: '/flows' },
  'compliance-renewal':   { name: 'Subcontractor Compliance Check', href: '/flows' },
  'timesheet-approval':   { name: 'Timesheet Approval Flow',        href: '/flows' },
}

function getWorkflowContext(
  suggestion: IntelligenceSuggestion
): { name: string; href: string } | null {
  // Scenario-injected card — extract the scenario title from the explanation field
  if (suggestion.id.startsWith('scenario-') && suggestion.explanation) {
    const match = suggestion.explanation.match(/Triggered by scenario:\s*(.+)/)
    if (match) return { name: match[1].trim(), href: '/flows' }
  }

  // Real suggestion linked to a flow
  if (suggestion.flowId) {
    return { name: 'View workflow', href: `/flows/${suggestion.flowId}` }
  }

  // Demo suggestion — look up by relatedEntity key
  if (suggestion.relatedEntity && DEMO_WORKFLOW_MAP[suggestion.relatedEntity]) {
    return DEMO_WORKFLOW_MAP[suggestion.relatedEntity]
  }

  return null
}

// ── Rotating live permission requests (demo) ──────────────────────────────────
// Injected every 30 s to simulate Flowerk surfacing new requests in real time.
const LIVE_REQUESTS: Array<Pick<IntelligenceSuggestion,
  'title' | 'description' | 'explanation' | 'suggestedAction' | 'confidence' | 'riskLevel' | 'type' | 'relatedEntity'
>> = [
  {
    type:            'permission_request',
    title:           'Vendor payment exceeds auto-approve limit',
    description:     'Risk level: high. Amount ($7,800) exceeds auto-approve limit ($5,000). Scope: ask_every_time for payments above threshold. Automation stops here.',
    explanation:     'Triggered by scenario: Vendor Payment Run',
    suggestedAction: 'Approve this payment or adjust the auto-approve threshold in settings.',
    confidence:      0.95,
    riskLevel:       'high',
    relatedEntity:   'vendor-payment',
  },
  {
    type:            'permission_request',
    title:           'Allow Flowerk to reschedule overdue client follow-ups',
    description:     '3 follow-up tasks are past due. Flowerk wants to reschedule them for tomorrow morning and notify the assigned team members.',
    explanation:     'Detected 3 overdue follow-ups for Riverside Construction, Apex HVAC, and Summit Roofing.',
    suggestedAction: 'Allow Flowerk to reschedule and send notifications automatically.',
    confidence:      0.88,
    riskLevel:       'low',
    relatedEntity:   'followup-reschedule',
  },
  {
    type:            'action_ready',
    title:           'Subcontractor compliance docs expire in 5 days',
    description:     "Torres Electrical's license and insurance documents expire Apr 28. Flowerk can send a renewal reminder now before the deadline.",
    explanation:     'License #TX-48821 · Insurance policy #AIG-2291 · Expiry: Apr 28.',
    suggestedAction: 'Send renewal reminder to Torres Electrical.',
    confidence:      0.93,
    riskLevel:       'medium',
    relatedEntity:   'compliance-renewal',
  },
  {
    type:            'permission_request',
    title:           'New timesheet submitted — approval required',
    description:     'James Park submitted a timesheet for 52 hrs last week. This exceeds the 40-hr threshold and requires manager approval before payroll processing.',
    explanation:     'Timesheet #TS-0441 · Week ending Apr 20 · 52 hrs logged.',
    suggestedAction: 'Route timesheet to manager for approval.',
    confidence:      0.97,
    riskLevel:       'medium',
    relatedEntity:   'timesheet-approval',
  },
  {
    type:            'action_ready',
    title:           'Invoice #1042 is 21 days overdue — escalate?',
    description:     'Maple Financial owes $6,100. Two payment reminders sent with no response. Flowerk recommends escalating to a phone follow-up or collections workflow.',
    explanation:     'Invoice date: Apr 2 · Last reminder: Apr 14 · No response.',
    suggestedAction: 'Escalate to collections workflow or mark for manual call.',
    confidence:      0.91,
    riskLevel:       'medium',
    relatedEntity:   'invoice-1042',
  },
]

let _liveRequestIndex = 0

// ── Agent avatars ─────────────────────────────────────────────────────────────
const AGENT_AVATARS = [
  '/agents/female1.PNG', '/agents/female2.PNG', '/agents/female3.PNG',
  '/agents/female4.PNG', '/agents/female5.PNG',
  '/agents/male1.PNG',   '/agents/male2.PNG',   '/agents/male3.PNG',
  '/agents/male4.PNG',   '/agents/male5.PNG',   '/agents/male6.PNG',
]

function pickAvatar(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) & 0x7fffffff
  return AGENT_AVATARS[h % AGENT_AVATARS.length]
}

// ── Component ─────────────────────────────────────────────────────────────────

export function IntelligenceChatWidget() {
  const router = useRouter()
  const mountedRef = useRef(true)
  const [isOpen, setIsOpen] = useState(false)
  const [isAttention, setIsAttention] = useState(false)
  // Tracks the width of an open detail panel so the widget slides left to avoid overlap
  const [panelWidth, setPanelWidth] = useState(0)
  const [suggestions, setSuggestions] = useState<IntelligenceSuggestion[]>([])
  const [bubbleStates, setBubbleStates] = useState<Record<string, BubbleStatus>>({})
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [permissionPickerId, setPermissionPickerId] = useState<string | null>(null)
  // Tracks the permission scope the user selected — shows a confirmation view
  // inside the card before the final handleApprove call.
  const [pendingPermission, setPendingPermission] = useState<Record<string, PermissionScope>>({})

  const loadSuggestions = useCallback(async () => {
    try {
      const { suggestions: data } = await fetchSuggestions('pending', 10)
      // Widget only shows high-confidence suggestions (≥ 0.70)
      const highConf = data.filter((s) => s.confidence >= 0.70)
      setSuggestions(highConf.length > 0 ? highConf : WIDGET_DEMO_SUGGESTIONS)
    } catch {
      // Graceful degradation — show demo suggestions on network failure
      setSuggestions(WIDGET_DEMO_SUGGESTIONS)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    return () => { mountedRef.current = false }
  }, [])

  useEffect(() => {
    loadSuggestions()
    // Re-fetch every 5 minutes to pick up new suggestions
    const interval = setInterval(loadSuggestions, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [loadSuggestions])

  // ── Scenario system_request injection ─────────────────────────────────────
  // When a running scenario emits a system_request step, inject it as a live
  // suggestion and auto-open the widget so the user sees it immediately.
  useEffect(() => {
    const _now = new Date().toISOString()
    return onScenarioStep((detail) => {
      if (detail.stepType !== 'system_request') return
      const injected: IntelligenceSuggestion = {
        id:            `scenario-${Date.now()}`,
        tenantId:      'demo',
        type:          'permission_request',
        title:         detail.label,
        description:   detail.detail,
        explanation:   `Triggered by scenario: ${detail.scenarioTitle.split('—')[0].trim()}`,
        suggestedAction: 'Review and approve or decline this system request.',
        confidence:    0.95,
        riskLevel:     'medium',
        status:        'pending',
        flowId:        null,
        relatedEntity: null,
        sourceEventIds: [],
        snoozedUntil:  null,
        expiresAt:     null,
        createdAt:     _now,
        updatedAt:     _now,
      }
      setSuggestions(prev => [injected, ...prev])
      setIsAttention(true)   // trigger attention animation on trigger button
      setTimeout(() => {
        if (mountedRef.current) setIsAttention(false)
      }, 2800)
    })
  }, [])

  // ── Periodic live permission request injection (every 30 s) ──────────────
  useEffect(() => {
    const inject = () => {
      if (!mountedRef.current) return
      const template = LIVE_REQUESTS[_liveRequestIndex % LIVE_REQUESTS.length]
      _liveRequestIndex++
      const now = new Date().toISOString()
      const injected: IntelligenceSuggestion = {
        id:              `live-${Date.now()}`,
        tenantId:        'demo',
        status:          'pending',
        flowId:          null,
        sourceEventIds:  [],
        snoozedUntil:    null,
        expiresAt:       null,
        createdAt:       now,
        updatedAt:       now,
        ...template,
      }
      setSuggestions(prev => [injected, ...prev])
      setIsAttention(true)
      setTimeout(() => {
        if (mountedRef.current) setIsAttention(false)
      }, 2800)
    }

    const id = setInterval(inject, 30_000)
    return () => clearInterval(id)
  }, [])

  // Slide left when a detail panel (e.g. LiveOffice DetailPanel) is open
  useEffect(() => {
    const handler = (e: Event) => {
      const { open, width } = (e as CustomEvent<{ open: boolean; width: number }>).detail
      setPanelWidth(open ? width : 0)
    }
    window.addEventListener('flowerk:detail-panel', handler)
    return () => window.removeEventListener('flowerk:detail-panel', handler)
  }, [])

  // Count bubbles that have not been acted on yet
  const pendingCount = suggestions.filter((s) => {
    const bs = bubbleStates[s.id]
    return !bs || (bs.state === 'idle' && !bs.removing)
  }).length

  // ── Action handlers ───────────────────────────────────────────────────────

  async function handleApprove(suggestion: IntelligenceSuggestion) {
    const isDemo = suggestion.id.startsWith('demo-') || suggestion.id.startsWith('scenario-') || suggestion.id.startsWith('live-')

    // Optimistic: show approved state immediately
    setBubbleStates((prev) => ({
      ...prev,
      [suggestion.id]: { state: 'approved', removing: false },
    }))
    setActionErrors((prev) => {
      const next = { ...prev }
      delete next[suggestion.id]
      return next
    })

    // Demo suggestions have no DB row — skip the API and just animate out.
    // For scenario suggestions specifically, also signal the runner to resume.
    if (isDemo) {
      if (suggestion.id.startsWith('scenario-')) {
        dispatchScenarioResume()
      }
      setTimeout(() => {
        if (!mountedRef.current) return
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'approved', removing: true },
        }))
        setTimeout(() => {
          if (!mountedRef.current) return
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 5000)
      return
    }

    try {
      const result = await approveSuggestion(suggestion.id)

      // After 5s, start collapse animation, then remove from DOM
      setTimeout(() => {
        if (!mountedRef.current) return
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'approved', removing: true },
        }))
        setTimeout(() => {
          if (!mountedRef.current) return
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 5000)

      // Navigate after removal animation completes — close widget first
      if (result.redirectTo) {
        setTimeout(() => {
          if (!mountedRef.current) return
          setIsOpen(false)
          router.push(result.redirectTo!)
        }, 5300)
      }
    } catch {
      // Revert on API failure
      setBubbleStates((prev) => ({
        ...prev,
        [suggestion.id]: { state: 'idle', removing: false },
      }))
      setActionErrors((prev) => ({
        ...prev,
        [suggestion.id]: 'Failed to approve. Try again.',
      }))
    }
  }

  async function handleDecline(suggestion: IntelligenceSuggestion) {
    const isDemo = suggestion.id.startsWith('demo-') || suggestion.id.startsWith('scenario-') || suggestion.id.startsWith('live-')

    setBubbleStates((prev) => ({
      ...prev,
      [suggestion.id]: { state: 'declined', removing: false },
    }))
    setActionErrors((prev) => {
      const next = { ...prev }
      delete next[suggestion.id]
      return next
    })

    // Demo suggestions have no DB row — skip the API and just animate out.
    // For scenario suggestions specifically, also signal the runner to halt.
    if (isDemo) {
      if (suggestion.id.startsWith('scenario-')) {
        dispatchScenarioDecline()
      }
      setTimeout(() => {
        if (!mountedRef.current) return
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'declined', removing: true },
        }))
        setTimeout(() => {
          if (!mountedRef.current) return
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 10000)
      return
    }

    try {
      await dismissSuggestion(suggestion.id, false)  // snooze for 7 days

      setTimeout(() => {
        if (!mountedRef.current) return
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'declined', removing: true },
        }))
        setTimeout(() => {
          if (!mountedRef.current) return
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 10000)
    } catch {
      setBubbleStates((prev) => ({
        ...prev,
        [suggestion.id]: { state: 'idle', removing: false },
      }))
      setActionErrors((prev) => ({
        ...prev,
        [suggestion.id]: 'Failed to decline. Try again.',
      }))
    }
  }

  // ── Render guard ──────────────────────────────────────────────────────────

  // Render nothing while the initial fetch is running or if no pending items
  if (isLoading || pendingCount === 0) return null

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Keyframes */}
      <style>{`
        @keyframes intel-slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes intel-bounce {
          0%   { transform: scale(1); }
          18%  { transform: scale(1.12); }
          36%  { transform: scale(0.96); }
          54%  { transform: scale(1.06); }
          72%  { transform: scale(0.99); }
          100% { transform: scale(1); }
        }
        @keyframes intel-ring {
          0%   { opacity: 0.7; transform: scale(1); }
          100% { opacity: 0;   transform: scale(1.75); }
        }
      `}</style>

      <div
        className="fixed bottom-6 z-50 flex flex-col items-end gap-3"
        style={{
          right: `${24 + panelWidth}px`,
          transition: 'right 0.28s cubic-bezier(0.32,0.72,0,1)',
        }}
      >

        {/* ── Expanded chat window ───────────────────────────────────────── */}
        {isOpen && (
          <div
            className="w-[360px] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-border-default"
            style={{ animation: 'intel-slide-up 200ms ease-out', maxHeight: 'min(720px, calc(100vh - 96px))' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#0D1112] flex-shrink-0">
              <div className="flex items-center gap-2">
                <RiRobot2Line size={15} className="text-white" />
                <span className="text-[13px] font-semibold text-white">Flowerk Intelligence</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Close"
              >
                <RiCloseLine size={16} />
              </button>
            </div>

            {/* Bubble list */}
            <div className="flex-1 overflow-y-auto bg-[#F8F7F5] p-3 space-y-3">
              {suggestions.length === 0 ? (
                /* All caught up empty state */
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center mb-2">
                    <RiCheckLine size={16} className="text-emerald-600" />
                  </div>
                  <p className="text-[13px] font-semibold text-text-primary">You&apos;re all caught up</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">No pending requests from Flowerk.</p>
                </div>
              ) : (
                suggestions.map((suggestion) => {
                  const bs = bubbleStates[suggestion.id]
                  const isActed = bs?.state === 'approved' || bs?.state === 'declined'
                  const isRemoving = bs?.removing === true
                  const actionError = actionErrors[suggestion.id]

                  return (
                    <div
                      key={suggestion.id}
                      className="transition-all duration-300"
                      style={{
                        opacity: isRemoving ? 0 : isActed ? 0.5 : 1,
                        maxHeight: isRemoving ? '0px' : undefined,
                        overflow: 'hidden',
                      }}
                    >
                      <div className="bg-surface rounded-2xl rounded-tl-sm border border-border-default shadow-sm p-3">
                        {/* Workflow source link — shown when we can resolve a workflow */}
                        {(() => {
                          const wf = getWorkflowContext(suggestion)
                          if (!wf) return null
                          return (
                            <Link
                              href={wf.href}
                              className="inline-flex items-center gap-1 mb-2 group"
                              onClick={e => e.stopPropagation()}
                            >
                              <span className="w-3.5 h-3.5 rounded flex items-center justify-center bg-accent/10 flex-shrink-0">
                                <RiFlashlightLine size={9} className="text-accent" />
                              </span>
                              <span className="text-[12px] font-medium text-accent/80 group-hover:text-accent leading-none truncate max-w-[240px] transition-colors">
                                {wf.name}
                              </span>
                              <RiArrowRightSLine size={11} className="text-accent/50 group-hover:text-accent flex-shrink-0 transition-colors" />
                            </Link>
                          )
                        })()}

                        {/* Avatar + title row */}
                        <div className="flex items-start gap-2 mb-1.5">
                          <img
                            src={pickAvatar(suggestion.id)}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5"
                          />
                          <p className="text-[13px] font-semibold text-text-primary leading-snug">
                            {suggestion.title}
                          </p>
                        </div>

                        {/* Body */}
                        <p className="text-[12px] text-text-secondary leading-relaxed mb-1 pl-7">
                          {suggestion.description}
                        </p>

                        {/* Confidence + risk */}
                        <p className="text-[10px] text-text-tertiary pl-7 mb-2.5">
                          Confidence: {formatConfidence(suggestion.confidence)} · Risk: {capitalise(suggestion.riskLevel)}
                        </p>

                        {/* Action row */}
                        {isActed ? (
                          <div className="pl-7">
                            {bs?.state === 'approved' ? (
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[11px] text-emerald-600 font-medium">✓ Applied</span>
                                <button
                                  onClick={() => { setIsOpen(false); router.push('/flows?tab=recent') }}
                                  className="text-[10px] text-text-tertiary hover:text-accent transition-colors text-left"
                                >
                                  View in Recent Activities →
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-text-tertiary">✗ Declined — snoozed for 7 days</span>
                            )}
                          </div>
                        ) : pendingPermission[suggestion.id] ? (
                          /* ── Inline confirmation / process details view ────── */
                          <div className="pl-7 mt-1">
                            {(() => {
                              const scope = pendingPermission[suggestion.id]
                              const opt   = PERMISSION_OPTIONS.find(o => o.key === scope)!

                              const scopeDetail: Record<PermissionScope, string> = {
                                ask_every_time:    'Flowerk will pause and notify you each time this action is about to run. You keep full control.',
                                allow_for_workflow:'This specific workflow will run automatically when the trigger matches. Each run appears in your activity timeline.',
                                allow_for_tool:    'This tool integration will be trusted for similar actions across your workspace — no approval needed each time.',
                                auto_low_ask_high: 'Low-risk actions (like sending reminders) run automatically. Medium and high-risk actions always pause for your approval first.',
                                always_allow:      'Flowerk will execute this action automatically every time conditions are met — no approval required. You can revoke this in Intelligence settings.',
                              }

                              const lines = [
                                suggestion.suggestedAction,
                                scopeDetail[scope],
                                suggestion.explanation ?? null,
                              ].filter(Boolean) as string[]

                              return (
                                <>
                                  {/* Selected scope badge */}
                                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-accent/5 border border-accent/15 mb-3">
                                    {opt.icon}
                                    <div className="min-w-0">
                                      <p className="text-[12px] font-semibold text-text-primary leading-none mb-0.5">{opt.label}</p>
                                      <p className="text-[10px] text-text-secondary leading-snug">{opt.description}</p>
                                    </div>
                                  </div>

                                  {/* Process details */}
                                  <p className="text-[11px] font-semibold text-text-primary mb-2">What will happen:</p>
                                  <div className="space-y-2 mb-3">
                                    {lines.map((line, i) => (
                                      <div key={i} className="flex items-start gap-2">
                                        <div className={[
                                          'w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                                          i === 0 ? 'bg-teal-100' : 'bg-surface-sunken',
                                        ].join(' ')}>
                                          {i === 0
                                            ? <RiCheckLine size={9} className="text-teal-600" />
                                            : <RiArrowRightSLine size={9} className="text-text-tertiary" />
                                          }
                                        </div>
                                        <p className="text-[11px] text-text-secondary leading-relaxed">{line}</p>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Confirm / change */}
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => {
                                        setPendingPermission(prev => {
                                          const next = { ...prev }
                                          delete next[suggestion.id]
                                          return next
                                        })
                                        handleApprove(suggestion)
                                      }}
                                      className="text-white rounded-xl px-4 py-1.5 text-[12px] font-semibold hover:brightness-110 transition-all"
                                      style={{
                                        background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)',
                                        boxShadow: '0 2px 8px rgba(236,72,153,0.25)',
                                      }}
                                    >
                                      Apply setting
                                    </button>
                                    <button
                                      onClick={() => {
                                        setPendingPermission(prev => {
                                          const next = { ...prev }
                                          delete next[suggestion.id]
                                          return next
                                        })
                                        setPermissionPickerId(suggestion.id)
                                      }}
                                      className="border border-border-default text-text-secondary rounded-xl px-4 py-1.5 text-[12px] hover:bg-surface-sunken transition-colors"
                                    >
                                      ← Change
                                    </button>
                                  </div>
                                </>
                              )
                            })()}
                          </div>
                        ) : permissionPickerId === suggestion.id ? (
                          /* ── Permission scope picker ──────────────────────── */
                          <div className="pl-7 mt-1">
                            <p className="text-[11px] font-semibold text-text-primary mb-2">
                              How should Flowerk handle this?
                            </p>
                            <div className="bg-white border border-border-subtle rounded-xl p-1.5 space-y-0.5">
                              {PERMISSION_OPTIONS.map((opt) => (
                                <button
                                  key={opt.key}
                                  onClick={() => {
                                    setPermissionPickerId(null)
                                    setPendingPermission(prev => ({ ...prev, [suggestion.id]: opt.key }))
                                  }}
                                  className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg hover:bg-surface-sunken text-left transition-colors"
                                >
                                  {opt.icon}
                                  <div className="min-w-0">
                                    <p className="text-[14px] font-medium text-text-primary leading-none mb-0.5">
                                      {opt.label}
                                    </p>
                                    <p className="text-[11px] text-text-secondary leading-snug">
                                      {opt.description}
                                    </p>
                                  </div>
                                </button>
                              ))}
                            </div>
                            <button
                              onClick={() => setPermissionPickerId(null)}
                              className="mt-1.5 text-[11px] text-text-tertiary hover:text-text-secondary transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          /* ── Normal approve / decline buttons ─────────────── */
                          <div className="flex items-center gap-2 pl-7">
                            <button
                              onClick={() => setPermissionPickerId(suggestion.id)}
                              className="bg-accent text-white rounded-xl px-4 py-1.5 text-[12px] font-semibold hover:brightness-110 transition-all"
                            >
                              {getApproveLabel(suggestion.type)}
                            </button>
                            <button
                              onClick={() => handleDecline(suggestion)}
                              className="border border-border-default text-text-secondary rounded-xl px-4 py-1.5 text-[12px] hover:bg-surface-sunken transition-colors"
                            >
                              Decline
                            </button>
                          </div>
                        )}

                        {/* Inline error */}
                        {actionError && (
                          <p className="text-[11px] text-red-600 pl-7 mt-1">{actionError}</p>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 border-t border-border-default bg-surface px-4 py-2.5 text-center">
              <button
                onClick={() => {
                  setIsOpen(false)
                  router.push('/flows#system-requests')
                }}
                className="text-[11px] text-accent hover:underline"
              >
                See all requests in Workspaces →
              </button>
            </div>
          </div>
        )}

        {/* ── Collapsed pill (always visible when pendingCount > 0) ─────── */}
        <div className="relative">
          {/* Expanding attention ring */}
          {isAttention && (
            <span
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)',
                animation: 'intel-ring 700ms ease-out forwards',
                animationIterationCount: 3,
              }}
            />
          )}
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            className="relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0D1112] text-white shadow-lg hover:brightness-110 transition-all"
            style={isAttention ? { animation: 'intel-bounce 600ms ease-out' } : undefined}
          >
            <RiRobot2Line size={16} />
            <span className="text-[13px] font-semibold">Flowerk</span>
            <span
              className="text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none text-white"
              style={{ background: 'var(--accent)' }}
            >
              {pendingCount}
            </span>
          </button>
        </div>
      </div>
    </>
  )
}
