'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useActivityUnread } from '@/lib/activity/useActivityUnread'
import { SearchWithSuggest } from '@/components/ui/SearchWithSuggest'
import { FlowsClient, type FlowItem } from './FlowsClient'
import {
  RiAddLine,
  RiFlashlightLine,
  RiTimeLine,
  RiReceiptLine,
  RiFolderLine,
  RiPlugLine,
  RiShieldLine,
  RiAlertLine,
  RiCheckLine,
  RiCloseLine,
  RiUserLine,
  RiRobot2Line,
  RiArrowRightSLine,
  RiFilter3Line,
} from '@remixicon/react'
import {
  fetchSuggestions,
  approveSuggestion,
  dismissSuggestion,
  type IntelligenceSuggestion,
} from '@/lib/intelligence/suggestions'

// ─── Demo suggestions (shown when no real DB suggestions exist) ───────────────

const now = new Date().toISOString()
const DEMO_SUGGESTIONS: IntelligenceSuggestion[] = [
  {
    id: 'demo-1',
    tenantId: 'demo',
    type: 'pattern_observed',
    title: 'Invoice reminders sent manually 8 times this month',
    description: "You've manually sent payment reminders for overdue invoices 8 times in the last 30 days. Flowerk can handle this automatically.",
    explanation: 'Observed from 8 manual reminder events in March–April across 6 different clients.',
    suggestedAction: 'Enable the "Payment Reminder Sequence" flow',
    confidence: 0.91,
    riskLevel: 'low',
    status: 'pending',
    flowId: null,
    relatedEntity: 'invoice-reminders',
    sourceEventIds: [],
    snoozedUntil: null,
    expiresAt: null,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'demo-2',
    tenantId: 'demo',
    type: 'action_ready',
    title: 'Miller & Sons Plumbing invoice is 14 days overdue',
    description: 'Invoice #1038 for $4,200 has been overdue since Apr 8. No reminder has been sent yet.',
    explanation: 'The invoice status changed to overdue 14 days ago with no follow-up action detected.',
    suggestedAction: 'Send a payment reminder now',
    confidence: 0.88,
    riskLevel: 'medium',
    status: 'pending',
    flowId: null,
    relatedEntity: 'invoice-1038',
    sourceEventIds: [],
    snoozedUntil: null,
    expiresAt: null,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'demo-3',
    tenantId: 'demo',
    type: 'permission_request',
    title: 'Allow Flowerk to send deadline reminders for open collections',
    description: 'Based on your patterns, Flowerk can automatically remind contacts before document collection deadlines.',
    explanation: "You've manually followed up with 5 contacts in the last 3 weeks before their collection deadlines.",
    suggestedAction: 'Grant permission to send deadline reminders',
    confidence: 0.79,
    riskLevel: 'low',
    status: 'pending',
    flowId: null,
    relatedEntity: 'collection-reminders',
    sourceEventIds: [],
    snoozedUntil: null,
    expiresAt: null,
    createdAt: now,
    updatedAt: now,
  },
]

// ─── Agent avatars ─────────────────────────────────────────────────────────────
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

// ─── System Requests Section ───────────────────────────────────────────────

type SuggestionFilter = 'pending' | 'approved' | 'dismissed' | 'all'
type PermissionScope  = 'ask_every_time' | 'allow_for_workflow' | 'allow_for_tool' | 'auto_low_ask_high'

const SUGGESTION_FILTER_TABS: { key: SuggestionFilter; label: string }[] = [
  { key: 'all',       label: 'All'       },
  { key: 'pending',   label: 'Pending'   },
  { key: 'approved',  label: 'Approved'  },
  { key: 'dismissed', label: 'Dismissed' },
]

const PERMISSION_OPTIONS: {
  key: PermissionScope
  label: string
  description: string
  colorClass: string
}[] = [
  {
    key: 'ask_every_time',
    label: 'Ask every time',
    description: 'Approve just this instance. Flowerk will always ask before acting again.',
    colorClass: 'text-text-secondary',
  },
  {
    key: 'allow_for_workflow',
    label: 'Allow for this workflow',
    description: 'Automatically approve future actions triggered by this specific workflow.',
    colorClass: 'text-accent',
  },
  {
    key: 'allow_for_tool',
    label: 'Allow for this tool in this workspace',
    description: 'Trust this tool for all actions across every workflow in your workspace.',
    colorClass: 'text-purple-500',
  },
  {
    key: 'auto_low_ask_high',
    label: 'Always ask for high-impact actions',
    description: 'Auto-approve low-risk requests; always prompt before medium or high-risk actions.',
    colorClass: 'text-amber-500',
  },
]

function suggestionTypeIcon(type: IntelligenceSuggestion['type']) {
  if (type === 'permission_request') return <RiShieldLine size={14} className="text-accent flex-shrink-0 mt-0.5" />
  if (type === 'action_ready')       return <RiAlertLine  size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
  return                                    <RiFlashlightLine size={14} className="text-accent flex-shrink-0 mt-0.5" />
}

function getWorkspaceApproveLabel(type: IntelligenceSuggestion['type']): string {
  if (type === 'permission_request') return 'Grant permission →'
  if (type === 'action_ready')       return 'Do this now →'
  return 'Allow this →'
}

function SystemRequestsSection({
  suggestions,
  filter,
  onFilterChange,
  onApprove,
  onDismiss,
}: {
  suggestions: IntelligenceSuggestion[]
  filter: SuggestionFilter
  onFilterChange: (f: SuggestionFilter) => void
  onApprove: (id: string) => void
  onDismiss: (id: string, permanent: boolean) => void
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [dismissMenuId, setDismissMenuId] = useState<string | null>(null)
  const [permissionPickerId, setPermissionPickerId] = useState<string | null>(null)

  const pendingCount = suggestions.filter(
    (s) => s.status === 'pending' || s.status === 'snoozed'
  ).length

  const filtered = suggestions.filter((s) => {
    if (filter === 'all') return true
    if (filter === 'pending') return s.status === 'pending' || s.status === 'snoozed'
    return s.status === filter
  })

  // Don't render if there's nothing at all
  if (suggestions.length === 0) return null

  return (
    <div id="system-requests" className="rounded-xl border border-border-default bg-surface overflow-hidden">
      {/* Filter header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-default">
        <div className="flex items-center gap-0.5">
          {SUGGESTION_FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => onFilterChange(tab.key)}
              className={[
                'px-3 py-1 rounded-lg text-[12px] font-medium transition-colors',
                filter === tab.key
                  ? 'bg-accent/10 text-accent'
                  : 'text-text-tertiary hover:text-text-secondary hover:bg-surface-sunken',
              ].join(' ')}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setIsCollapsed((p) => !p)}
          className="text-text-tertiary hover:text-text-secondary transition-colors"
          aria-label={isCollapsed ? 'Expand' : 'Collapse'}
        >
          <RiArrowRightSLine
            size={16}
            className={['transition-transform duration-200', isCollapsed ? '' : 'rotate-90'].join(' ')}
          />
        </button>
      </div>

      {/* Card list */}
      {!isCollapsed && (
        <div className="divide-y divide-border-default">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-[13px] text-text-tertiary">No {filter === 'all' ? '' : filter} requests.</p>
            </div>
          ) : (
            filtered.map((suggestion) => {
              const isActed = suggestion.status === 'approved' || suggestion.status === 'dismissed' || suggestion.status === 'snoozed'

              return (
                <div key={suggestion.id} className={['px-4 py-3 flex items-start gap-3', isActed ? 'opacity-60' : ''].join(' ')}>
                  {/* Agent avatar */}
                  <img
                    src={pickAvatar(suggestion.id)}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0 mt-0.5"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-0.5">
                      <p className="text-[16px] font-semibold text-text-primary leading-snug">{suggestion.title}</p>
                      {/* Confidence bar */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <div className="w-16 h-1 rounded-full bg-border-default overflow-hidden">
                          <div
                            className="h-full bg-accent rounded-full"
                            style={{ width: `${Math.round(suggestion.confidence * 100)}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-text-tertiary">
                          {Math.round(suggestion.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                    <p className="text-[12px] text-text-secondary mb-0.5">{suggestion.description}</p>
                    <p className="text-[11px] text-text-tertiary italic mb-2">{suggestion.explanation}</p>

                    {/* Actions */}
                    {!isActed && (
                      permissionPickerId === suggestion.id ? (
                        /* ── Permission scope picker ─────────────────────── */
                        <div className="mt-2 rounded-xl border border-border-subtle bg-white p-1.5 space-y-0.5">
                          <p className="text-[11px] font-semibold text-text-tertiary px-2.5 py-1">
                            How should Flowerk handle this?
                          </p>
                          {PERMISSION_OPTIONS.map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => { onApprove(suggestion.id); setPermissionPickerId(null) }}
                              className="w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg border border-transparent hover:bg-accent/5 hover:border-accent/20 transition-all group"
                            >
                              <span className={['flex-shrink-0 mt-[3px] group-hover:text-accent transition-colors', opt.colorClass].join(' ')}>
                                {opt.key === 'ask_every_time'     && <RiCheckLine     size={13} />}
                                {opt.key === 'allow_for_workflow'  && <RiFlashlightLine size={13} />}
                                {opt.key === 'allow_for_tool'      && <RiPlugLine       size={13} />}
                                {opt.key === 'auto_low_ask_high'   && <RiShieldLine     size={13} />}
                              </span>
                              <div className="min-w-0">
                                <p className="text-[14px] font-semibold text-text-primary group-hover:text-accent leading-snug transition-colors">
                                  {opt.label}
                                </p>
                                <p className="text-[11px] text-text-tertiary leading-snug mt-0.5">
                                  {opt.description}
                                </p>
                              </div>
                            </button>
                          ))}
                          <button
                            onClick={() => setPermissionPickerId(null)}
                            className="w-full text-center text-[11px] text-text-tertiary hover:text-text-secondary py-1.5 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        /* ── Normal action row ──────────────────────────── */
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => { setPermissionPickerId(suggestion.id); setDismissMenuId(null) }}
                            className="text-[12px] font-semibold text-accent hover:underline"
                          >
                            {getWorkspaceApproveLabel(suggestion.type)}
                          </button>

                          {/* Not now — contextual dismiss trigger */}
                          <div className="relative">
                            <button
                              onClick={() => {
                                setDismissMenuId((prev) => (prev === suggestion.id ? null : suggestion.id))
                                setPermissionPickerId(null)
                              }}
                              className="text-[12px] text-text-tertiary hover:text-text-secondary transition-colors"
                            >
                              Not now
                            </button>
                            {dismissMenuId === suggestion.id && (
                              <div className="absolute left-0 top-6 z-10 w-48 rounded-lg border border-border-default bg-surface shadow-md overflow-hidden">
                                <button
                                  onClick={() => { onDismiss(suggestion.id, false); setDismissMenuId(null) }}
                                  className="w-full text-left px-3 py-2 text-[12px] text-text-secondary hover:bg-surface-sunken transition-colors"
                                >
                                  Remind me in a week
                                </button>
                                <button
                                  onClick={() => { onDismiss(suggestion.id, true); setDismissMenuId(null) }}
                                  className="w-full text-left px-3 py-2 text-[12px] text-red-600 hover:bg-red-50 transition-colors"
                                >
                                  Don&apos;t show this again
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    )}

                    {/* Status badge for acted-on suggestions */}
                    {isActed && (
                      <span className={[
                        'text-[11px] font-medium capitalize',
                        suggestion.status === 'approved' ? 'text-emerald-600' : 'text-text-tertiary',
                      ].join(' ')}>
                        {suggestion.status === 'snoozed' ? 'Snoozed' : suggestion.status.charAt(0).toUpperCase() + suggestion.status.slice(1)}
                      </span>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}

// ─── Department types + config ─────────────────────────────────────────────────

type Department =
  | 'all' | 'finance' | 'sales' | 'marketing' | 'customer-service'
  | 'it' | 'operations' | 'legal' | 'professional-services'
  | 'real-estate' | 'construction' | 'retail' | 'insurance'

const DEPARTMENTS: { key: Department; label: string }[] = [
  { key: 'all',                   label: 'All Departments'      },
  { key: 'finance',               label: 'Finance'              },
  { key: 'sales',                 label: 'Sales & CRM'          },
  { key: 'marketing',             label: 'Marketing'            },
  { key: 'customer-service',      label: 'Customer Service'     },
  { key: 'it',                    label: 'IT & Internal'        },
  { key: 'operations',            label: 'Operations'           },
  { key: 'legal',                 label: 'Legal'                },
  { key: 'professional-services', label: 'Professional Services'},
  { key: 'real-estate',           label: 'Real Estate'          },
  { key: 'construction',          label: 'Construction'         },
  { key: 'retail',                label: 'Retail'               },
  { key: 'insurance',             label: 'Insurance'            },
]

// Flow ID → Department (demo flows)
const FLOW_DEPT: Partial<Record<string, Department>> = {
  'df-1': 'finance',
  'df-2': 'sales',
  'df-3': 'legal',
  'df-4': 'finance',
  'df-5': 'real-estate',
  'df-6': 'operations',
  'df-7': 'operations',
  'df-8': 'retail',
}

// Activity ID → Department
const ACTIVITY_DEPT: Partial<Record<string, Department>> = {
  'a01': 'finance',      'a02': 'operations',   'a03': 'finance',
  'a04': 'finance',      'a05': 'it',           'a06': 'it',
  'a07': 'finance',      'a08': 'it',           'a09': 'sales',
  'a10': 'operations',   'a11': 'it',           'a12': 'finance',
  'a13': 'legal',        'a14': 'finance',      'a15': 'sales',
  'a16': 'it',           'a17': 'finance',      'a18': 'it',
  'a19': 'finance',      'a20': 'it',           'a21': 'construction',
  'a22': 'it',           'a23': 'finance',      'a24': 'it',
  'a25': 'legal',        'a26': 'finance',
}

// ─── Activity types ────────────────────────────────────────────────────────────

type ActivityCategory = 'workflow' | 'invoice' | 'collection' | 'integration' | 'triage' | 'auth' | 'ai'
type ActivityStatus   = 'success' | 'error' | 'warning' | 'info' | 'neutral'
type DateRange        = 'today' | 'week' | '30d' | '60d' | '90d'

interface Activity {
  id: string
  timestamp: string
  category: ActivityCategory
  source: string
  title: string
  description: string
  status: ActivityStatus
  href?: string
}

// ─── Activity data ─────────────────────────────────────────────────────────────

const DEMO_ACTIVITIES: Activity[] = [
  // Apr 15
  { id: 'a01', timestamp: '2026-04-15T14:32:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Invoice sent',                    description: 'Invoice #0008 sent to Riverside Construction, $18,900.00 due Apr 25.',                         status: 'info',    href: '/invoices/d8?demo=1' },
  { id: 'a02', timestamp: '2026-04-15T11:20:00Z', category: 'collection',  source: 'Vendor W-9 Forms',      title: 'Document received',               description: 'W-9 submitted by vendor@millersons.com, awaiting Insurance Certificate and Business License.',   status: 'success', href: '/docs/collections/dc-1?demo=1' },
  { id: 'a03', timestamp: '2026-04-15T09:05:00Z', category: 'workflow',    source: 'Monthly Invoice Run',   title: 'Workflow triggered',              description: 'Scheduled workflow started. Processing 4 pending invoices for April billing cycle.',               status: 'info',    href: '/flows?demo=1' },
  { id: 'a04', timestamp: '2026-04-15T09:06:12Z', category: 'workflow',    source: 'Monthly Invoice Run',   title: 'Workflow completed',              description: 'All 4 invoices generated and sent. Total dispatched: $38,840.00.',                                 status: 'success', href: '/flows?demo=1' },
  // Apr 14
  { id: 'a05', timestamp: '2026-04-14T16:45:00Z', category: 'triage',      source: 'Triage',                title: 'Health alert triggered',          description: 'Worker queue depth exceeded threshold (>500 jobs). Redis memory at 88%.',                         status: 'error',   href: '/triage?demo=1' },
  { id: 'a06', timestamp: '2026-04-14T15:10:00Z', category: 'ai',          source: 'Claude AI',             title: 'Document classification run',     description: 'Classified 3 incoming submissions for Vendor W-9 Forms collection. Confidence ≥95% on all.',       status: 'success' },
  { id: 'a07', timestamp: '2026-04-14T11:30:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Payment received',                description: 'Invoice #0001, Miller & Sons Plumbing marked paid. $4,250.00 settled via Stripe.',                 status: 'success', href: '/invoices/d1?demo=1' },
  { id: 'a08', timestamp: '2026-04-14T08:55:00Z', category: 'integration', source: 'Google Calendar',       title: 'Calendar sync completed',         description: '5 new events pushed: 3 invoice deadlines, 2 document collection deadlines.',                        status: 'success', href: '/calendar' },
  // Apr 13
  { id: 'a09', timestamp: '2026-04-13T17:20:00Z', category: 'collection',  source: 'New Client Onboarding', title: 'Signed Agreement received',       description: 'PDF uploaded by client@example.com. Pending: Tax ID only.',                                         status: 'success', href: '/docs/collections/dc-2?demo=1' },
  { id: 'a10', timestamp: '2026-04-13T14:00:00Z', category: 'workflow',    source: 'COI Renewal Check',     title: 'Workflow failed, portal error',   description: 'Unable to log in to NCCI portal. Credential validation failed. Retrying in 30 min.',                status: 'error',   href: '/flows?demo=1' },
  { id: 'a11', timestamp: '2026-04-13T10:15:00Z', category: 'auth',        source: 'Auth',                  title: 'New team member signed in',       description: 'jane@acme.test signed in for the first time from Chrome on macOS.',                                  status: 'neutral' },
  // Apr 12
  { id: 'a12', timestamp: '2026-04-12T16:30:00Z', category: 'integration', source: 'Stripe',                title: 'Webhook received',                description: 'payment_intent.succeeded event for $1,875.50. Invoice #0002 auto-updated to Paid.',                 status: 'success', href: '/invoices/d2?demo=1' },
  { id: 'a13', timestamp: '2026-04-12T13:45:00Z', category: 'workflow',    source: 'Document Review',       title: 'DocuSign envelope sent',          description: 'Lease agreement sent for e-signature to tenant@example.com. Awaiting signature.',                    status: 'info' },
  { id: 'a14', timestamp: '2026-04-12T09:00:00Z', category: 'triage',      source: 'Triage',                title: 'Overdue invoice escalated',       description: 'Bright Realty LLC, $6,750.00 invoice 13 days past due. Added to triage queue.',                     status: 'warning', href: '/triage?demo=1' },
  // Apr 10
  { id: 'a15', timestamp: '2026-04-10T15:55:00Z', category: 'workflow',    source: 'Onboarding Flow',       title: 'New client flow started',         description: 'Acme Contractor onboarding initiated. Draft invoice created, doc collection requested.',            status: 'info',    href: '/flows?demo=1' },
  { id: 'a16', timestamp: '2026-04-10T11:30:00Z', category: 'integration', source: 'Resend',                title: 'Email delivery confirmed',        description: '8 invoice notification emails delivered. 0 bounced. Open rate: 75%.',                               status: 'success' },
  { id: 'a17', timestamp: '2026-04-10T08:20:00Z', category: 'ai',          source: 'Claude AI',             title: 'Invoice field mapping',           description: 'Auto-mapped 11 fields from vendor invoice PDF to QuickBooks template. Manual review not required.',   status: 'success' },
  // Apr 8
  { id: 'a18', timestamp: '2026-04-08T14:10:00Z', category: 'collection',  source: 'Employee Benefits',     title: 'Collection created',              description: 'Employee Benefits Enrollment collection created. Reminder emails scheduled for Apr 22.',              status: 'neutral', href: '/docs/collections/dc-6?demo=1' },
  { id: 'a19', timestamp: '2026-04-08T10:30:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Invoice created',                 description: 'Invoice #0008 drafted for Riverside Construction, $18,900.00.',                                     status: 'neutral', href: '/invoices/d8?demo=1' },
  { id: 'a20', timestamp: '2026-04-08T09:00:00Z', category: 'auth',        source: 'Auth',                  title: 'Integration connected',           description: 'Microsoft Outlook Calendar connected by admin@acme.test. Real-time sync enabled.',                   status: 'success', href: '/settings/integrations' },
  // Apr 5
  { id: 'a21', timestamp: '2026-04-05T17:00:00Z', category: 'workflow',    source: 'Subcontractor Check',   title: 'Workflow completed',              description: 'License verification completed for 2 of 3 subcontractors. BlueSky Logistics, license expired.',     status: 'warning', href: '/flows?demo=1' },
  { id: 'a22', timestamp: '2026-04-05T12:20:00Z', category: 'triage',      source: 'Triage',                title: 'Dead letter job retried',         description: 'Failed job "coi-check-brightrealty" re-queued. Previous failure: timeout after 120s.',               status: 'info',    href: '/triage?demo=1' },
  // Apr 2
  { id: 'a23', timestamp: '2026-04-02T09:15:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Invoice sent',                    description: 'Invoice #0003 sent to Summit Legal Group, $12,500.00 due Apr 18.',                                  status: 'info',    href: '/invoices/d3?demo=1' },
  { id: 'a24', timestamp: '2026-04-02T08:45:00Z', category: 'ai',          source: 'Claude AI',             title: 'Triage classification',           description: 'Classified 4 incoming health alerts. 1 critical, 2 warnings, 1 informational.',                      status: 'success' },
  // Mar 28
  { id: 'a25', timestamp: '2026-03-28T10:00:00Z', category: 'collection',  source: 'Q1 Compliance Audit',   title: 'Collection completed',            description: 'All 4 required documents received. Collection marked complete, Q1 2026 audit ready.',                status: 'success', href: '/docs/collections/dc-3?demo=1' },
  { id: 'a26', timestamp: '2026-03-28T09:30:00Z', category: 'workflow',    source: 'Monthly Invoice Run',   title: 'Workflow scheduled',              description: 'Next run scheduled for May 1, 2026 at 09:00 UTC. 3 invoices queued.',                                  status: 'neutral', href: '/flows?demo=1' },
]

// ─── Activity config ───────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<ActivityCategory, { label: string; icon: React.ReactNode; dotBg: string }> = {
  workflow:    { label: 'Workflow',    icon: <RiFlashlightLine size={11} />, dotBg: 'var(--accent)'          },
  invoice:     { label: 'Invoice',     icon: <RiReceiptLine    size={11} />, dotBg: 'var(--status-info)'     },
  collection:  { label: 'Collection',  icon: <RiFolderLine     size={11} />, dotBg: 'var(--status-warning)'  },
  integration: { label: 'Integration', icon: <RiPlugLine       size={11} />, dotBg: 'rgb(168 85 247)'        },
  triage:      { label: 'Triage',      icon: <RiAlertLine      size={11} />, dotBg: 'var(--status-error)'    },
  auth:        { label: 'Auth',        icon: <RiUserLine       size={11} />, dotBg: 'var(--text-tertiary)'   },
  ai:          { label: 'AI',          icon: <RiRobot2Line     size={11} />, dotBg: 'var(--status-success)'  },
}

const STATUS_CONFIG: Record<ActivityStatus, { label: string; color: string; bg: string }> = {
  success: { label: 'Success', color: 'var(--status-success)', bg: 'var(--status-success-bg)' },
  error:   { label: 'Failed',  color: 'var(--status-error)',   bg: 'var(--status-error-bg)'   },
  warning: { label: 'Warning', color: 'var(--status-warning)', bg: 'var(--status-warning-bg)' },
  info:    { label: 'Info',    color: 'var(--accent)',         bg: 'var(--accent-light)'      },
  neutral: { label: '',        color: 'var(--text-tertiary)',  bg: 'transparent'              },
}

const ALL_CATEGORIES: ActivityCategory[] = ['workflow', 'invoice', 'collection', 'integration', 'triage', 'ai', 'auth']

const PAGE_SIZE      = 10
const TODAY_PREFIX   = '2026-04-15'
const DEMO_NOW       = new Date('2026-04-15T23:59:59Z')
const DATE_RANGE_DAYS: Record<DateRange, number> = { today: 0, week: 7, '30d': 30, '60d': 60, '90d': 90 }

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function sameDay(a: string, b: string) { return a.slice(0, 10) === b.slice(0, 10) }

// ─── Main component ────────────────────────────────────────────────────────────

export function WorkspacesClient({
  flows,
  isDemo,
}: {
  flows: FlowItem[]
  isDemo: boolean
}) {
  // Layout state — honour ?tab= query param from Intelligence widget deep-links
  const searchParams = useSearchParams()
  const tabParam = searchParams.get('tab') as 'current' | 'recent' | 'requests' | null
  const [activeTab,  setActiveTab]  = useState<'current' | 'recent' | 'requests'>(
    tabParam === 'recent' || tabParam === 'requests' ? tabParam : 'current'
  )
  const [activeDept, setActiveDept] = useState<Department>('all')

  // Activity tab state
  const [search,          setSearch]          = useState('')
  const [activeCategory,  setActiveCategory]  = useState<ActivityCategory | 'all'>('all')
  const [activeStatus,    setActiveStatus]    = useState<ActivityStatus   | 'all'>('all')
  const [dateRange,       setDateRange]       = useState<DateRange>('30d')
  const [sortOrder,       setSortOrder]       = useState<'newest' | 'oldest'>('newest')
  const [visibleCount,    setVisibleCount]    = useState(PAGE_SIZE)
  const { seenIds, markSeen, unreadCount }    = useActivityUnread()

  const router = useRouter()

  // ── Intelligence suggestions ──────────────────────────────────────────────
  const [suggestions, setSuggestions] = useState<IntelligenceSuggestion[]>([])
  const [suggestionFilter, setSuggestionFilter] = useState<SuggestionFilter>('pending')

  useEffect(() => {
    fetchSuggestions('all', 100)
      .then(({ suggestions: data }) => setSuggestions(data.length > 0 ? data : DEMO_SUGGESTIONS))
      .catch(() => setSuggestions(DEMO_SUGGESTIONS))
  }, [])

  const handleSuggestionApprove = useCallback(async (id: string) => {
    // Optimistic update
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'approved' as const } : s))
    )
    try {
      const result = await approveSuggestion(id)
      if (result.redirectTo) {
        router.push(result.redirectTo)
      }
    } catch {
      // Revert on failure — re-fetch to get authoritative state
      fetchSuggestions('all', 100)
        .then(({ suggestions: data }) => setSuggestions(data))
        .catch(console.error)
    }
  }, [router])

  const handleSuggestionDismiss = useCallback(async (id: string, permanent: boolean) => {
    const newStatus = permanent ? 'dismissed' as const : 'snoozed' as const
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    )
    try {
      await dismissSuggestion(id, permanent)
    } catch {
      fetchSuggestions('all', 100)
        .then(({ suggestions: data }) => setSuggestions(data))
        .catch(console.error)
    }
  }, [])

  // ── Filtered flows ────────────────────────────────────────────────────────
  const filteredFlows = useMemo(() => {
    if (activeDept === 'all') return flows
    return flows.filter((f) => FLOW_DEPT[f.id] === activeDept)
  }, [flows, activeDept])

  // ── Active flow counts per department ─────────────────────────────────────
  const activeFlowsByDept = useMemo(() => {
    const counts: Partial<Record<Department, number>> = {}
    const activeFlows = flows.filter(
      (f) => f.health !== 'paused' && f.health !== 'setup_needed'
    )
    for (const f of activeFlows) {
      const dept = FLOW_DEPT[f.id]
      if (dept) counts[dept] = (counts[dept] ?? 0) + 1
    }
    counts['all'] = activeFlows.length
    return counts
  }, [flows])

  // ── Filtered activities ───────────────────────────────────────────────────
  // Reset visible count whenever filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [activeDept, search, activeCategory, activeStatus, dateRange, sortOrder])

  const filteredActivities = useMemo(() => {
    let list = [...DEMO_ACTIVITIES]

    if (activeDept !== 'all') {
      list = list.filter((a) => ACTIVITY_DEPT[a.id] === activeDept)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q),
      )
    }
    if (activeCategory !== 'all') list = list.filter((a) => a.category === activeCategory)
    if (activeStatus   !== 'all') list = list.filter((a) => a.status   === activeStatus)

    if (dateRange === 'today') {
      list = list.filter((a) => a.timestamp.startsWith(TODAY_PREFIX))
    } else {
      const days   = DATE_RANGE_DAYS[dateRange]
      const cutoff = new Date(DEMO_NOW)
      cutoff.setDate(cutoff.getDate() - days)
      list = list.filter((a) => new Date(a.timestamp) >= cutoff)
    }

    if (sortOrder === 'oldest') list.sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    else                        list.sort((a, b) => b.timestamp.localeCompare(a.timestamp))

    return list
  }, [activeDept, search, activeCategory, activeStatus, dateRange, sortOrder])

  const visible   = filteredActivities.slice(0, visibleCount)
  const remaining = filteredActivities.length - visibleCount

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">Workspaces</h1>
            <p className="text-sm text-text-secondary mt-1">Operations hub — active automations and activity across all departments.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 rounded-lg shadow-sm bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
            >
              Browse Automation Templates
            </Link>
            <Link
              href="/flows/new"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-4 py-2 text-sm font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg transition-colors"
            >
              <RiAddLine size={16} />
              Create Automation
            </Link>
          </div>
        </div>

        {/* ── Horizontal tab bar ────────────────────────────────────────────── */}
        <div className="flex items-center border-b border-border-subtle mb-5">
              <button
                onClick={() => setActiveTab('current')}
                className={[
                  'relative flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium transition-colors',
                  activeTab === 'current'
                    ? 'text-text-primary'
                    : 'text-text-tertiary hover:text-text-secondary',
                ].join(' ')}
              >
                {activeTab === 'current' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-t" />
                )}
                <RiFlashlightLine size={14} />
                Current Automation Activities
              </button>

              <button
                onClick={() => setActiveTab('recent')}
                className={[
                  'relative flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium transition-colors',
                  activeTab === 'recent'
                    ? 'text-text-primary'
                    : 'text-text-tertiary hover:text-text-secondary',
                ].join(' ')}
              >
                {activeTab === 'recent' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-t" />
                )}
                <RiTimeLine size={14} />
                Recent Activities
                {unreadCount > 0 && (
                  <span
                    className="inline-flex items-center justify-center text-[10px] font-bold text-white leading-none px-1.5 py-[3px] rounded-full min-w-[18px] text-center"
                    style={{ background: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)' }}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('requests')}
                className={[
                  'relative flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium transition-colors',
                  activeTab === 'requests'
                    ? 'text-text-primary'
                    : 'text-text-tertiary hover:text-text-secondary',
                ].join(' ')}
              >
                {activeTab === 'requests' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-t" />
                )}
                <RiRobot2Line size={14} />
                System Requests
                {suggestions.filter((s) => s.status === 'pending').length > 0 && (
                  <span
                    className="inline-flex items-center justify-center text-[10px] font-bold text-white leading-none px-1.5 py-[3px] rounded-full min-w-[18px] text-center"
                    style={{ background: 'var(--accent)' }}
                  >
                    {suggestions.filter((s) => s.status === 'pending').length}
                  </span>
                )}
              </button>
        </div>

        {/* ── Tab content ───────────────────────────────────────────────────── */}

        {activeTab === 'requests' ? (
          /* System Requests — agentic intelligence suggestions */
          <SystemRequestsSection
            suggestions={suggestions}
            filter={suggestionFilter}
            onFilterChange={setSuggestionFilter}
            onApprove={handleSuggestionApprove}
            onDismiss={handleSuggestionDismiss}
          />
        ) : activeTab === 'current' ? (

          /* Current Activities — department sidebar + flows grid */
          <div className="flex gap-6 items-start">

            {/* Left: department list */}
            <div className="w-[180px] flex-shrink-0 sticky top-8">
              <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest px-2 mb-2">
                Department
              </p>
              <nav className="space-y-0.5">
                {DEPARTMENTS.map((dept) => {
                  const isActive = activeDept === dept.key
                  const count = activeFlowsByDept[dept.key] ?? 0
                  return (
                    <button
                      key={dept.key}
                      onClick={() => setActiveDept(dept.key)}
                      className={[
                        'w-full flex items-center gap-2 px-2 py-[7px] rounded-lg text-[13px] font-medium text-left transition-colors',
                        isActive
                          ? 'bg-accent/10 text-accent'
                          : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'w-1.5 h-1.5 rounded-full flex-shrink-0',
                          isActive ? 'bg-accent' : 'bg-border-default',
                        ].join(' ')}
                      />
                      <span className="truncate flex-1">{dept.label}</span>
                      {count > 0 && (
                        <span className={[
                          'flex-shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none',
                          isActive
                            ? 'bg-accent text-white'
                            : 'bg-[#EBE6DF] text-[#6B7280]',
                        ].join(' ')}>
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Right: flows grid */}
            <div className="flex-1 min-w-0">
              <FlowsClient flows={filteredFlows} isDemo={isDemo} />
            </div>

          </div>

        ) : (

          /* Recent Activities — activity timeline (full width, no sidebar) */
          <div>

                {/* Toolbar */}
                <div className="flex items-center gap-3 mb-6 flex-wrap">
                  <p className="flex items-center gap-1.5 text-[11px] text-text-tertiary select-none">
                    <RiShieldLine size={12} className="text-accent flex-shrink-0" />
                    Immutable audit trail · {DEMO_ACTIVITIES.length} events
                  </p>

                  <div className="flex-1" />

                  {/* Search */}
                  <SearchWithSuggest
                    value={search}
                    onChange={setSearch}
                    placeholder="Search activities…"
                    storageKey="workspaces-activity"
                    className="min-w-[180px] max-w-xs"
                    suggestions={DEMO_ACTIVITIES.map((a) => ({
                      id: a.id,
                      label: a.title,
                      sublabel: `${CATEGORY_CONFIG[a.category].label} · ${a.source}`,
                      icon: CATEGORY_CONFIG[a.category].icon,
                    }))}
                  />

                  {/* Date range */}
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value as DateRange)}
                    className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
                  >
                    <option value="today">Today</option>
                    <option value="week">This week</option>
                    <option value="30d">Last 30 days</option>
                    <option value="60d">Last 60 days</option>
                    <option value="90d">Last 90 days</option>
                  </select>

                  {/* Category */}
                  <select
                    value={activeCategory}
                    onChange={(e) => setActiveCategory(e.target.value as typeof activeCategory)}
                    className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
                  >
                    <option value="all">All categories</option>
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{CATEGORY_CONFIG[c].label}</option>
                    ))}
                  </select>

                  {/* Status */}
                  <select
                    value={activeStatus}
                    onChange={(e) => setActiveStatus(e.target.value as typeof activeStatus)}
                    className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
                  >
                    <option value="all">All statuses</option>
                    <option value="success">Success</option>
                    <option value="error">Failed</option>
                    <option value="warning">Warning</option>
                    <option value="info">Info</option>
                    <option value="neutral">Neutral</option>
                  </select>

                  {/* Sort */}
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
                    className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>

                  {/* Clear */}
                  {(search || activeCategory !== 'all' || activeStatus !== 'all') && (
                    <button
                      onClick={() => { setSearch(''); setActiveCategory('all'); setActiveStatus('all') }}
                      className="inline-flex items-center gap-1.5 text-[12px] text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-surface-sunken transition-colors"
                    >
                      <RiCloseLine size={13} /> Clear
                    </button>
                  )}

                  <span className="text-[12px] text-text-tertiary">
                    {filteredActivities.length} event{filteredActivities.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Timeline */}
                {filteredActivities.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <RiFilter3Line size={32} className="text-text-tertiary mb-3" />
                    <p className="text-[14px] font-medium text-text-secondary">No matching events</p>
                    <p className="text-[12px] text-text-tertiary mt-1">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <div className="relative">
                    {visible.map((activity, idx) => {
                      const cfg      = CATEGORY_CONFIG[activity.category]
                      const stCfg    = STATUS_CONFIG[activity.status]
                      const prev     = visible[idx - 1]
                      const showDate = !prev || !sameDay(activity.timestamp, prev.timestamp)
                      const isLast   = idx === visible.length - 1
                      const isNew    = activity.timestamp.startsWith(TODAY_PREFIX) && !seenIds.has(activity.id)

                      return (
                        <div key={activity.id} className="dash-fade" style={{ animationDelay: `${idx * 0.04}s` }}>

                          {/* Date separator */}
                          {showDate && (
                            <div className="flex items-center gap-4 mb-4 mt-2 first:mt-0">
                              <div className="hidden sm:block w-[140px] flex-shrink-0" />
                              <div className="flex items-center gap-3 flex-1">
                                <div className="h-px flex-1 bg-border-subtle" />
                                <span className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider whitespace-nowrap">
                                  {formatDate(activity.timestamp)}
                                </span>
                                <div className="h-px flex-1 bg-border-subtle" />
                              </div>
                            </div>
                          )}

                          {/* Timeline row */}
                          <div className="flex gap-0 group mb-0">

                            {/* Left: source + time */}
                            <div className="hidden sm:block w-[140px] flex-shrink-0 text-right pr-4 pt-1.5 pb-6">
                              <p className="text-[11px] font-semibold text-text-primary leading-none truncate" title={activity.source}>
                                {activity.source}
                              </p>
                              <p className="text-[11px] text-text-tertiary mt-1 leading-none">
                                {formatTime(activity.timestamp)}
                              </p>
                            </div>

                            {/* Center: dot + line */}
                            <div className="flex flex-col items-center flex-shrink-0 w-5">
                              <div className="relative flex-shrink-0 mt-1.5 z-10">
                                {isNew && (
                                  <span
                                    className="absolute inset-0 rounded-full animate-ping opacity-50"
                                    style={{ background: cfg.dotBg }}
                                  />
                                )}
                                <div
                                  className="w-3 h-3 rounded-full ring-2 ring-[var(--surface)]"
                                  style={{ background: cfg.dotBg }}
                                />
                              </div>
                              {!isLast
                                ? <div className="w-px flex-1 bg-border-subtle mt-1" />
                                : <div className="flex-1 mt-1" style={{ width: 1, backgroundImage: 'repeating-linear-gradient(to bottom, var(--color-border-default, #e2e8f0) 0px, var(--color-border-default, #e2e8f0) 4px, transparent 4px, transparent 8px)' }} />
                              }
                            </div>

                            {/* Right: content card */}
                            <div className="flex-1 pl-4 pb-6 min-w-0">
                              <div
                                className="rounded-xl transition-all"
                                style={
                                  isNew
                                    ? { padding: '1px', background: 'linear-gradient(45deg, #F97316, #0D9488, #EC4899)' }
                                    : undefined
                                }
                                onClick={() => isNew && markSeen(activity.id)}
                              >
                                <div
                                  className={[
                                    isNew ? 'rounded-[10px]' : 'rounded-xl border border-border-subtle',
                                    'bg-surface px-4 py-3 transition-all',
                                    activity.href ? 'cursor-pointer' : '',
                                  ].join(' ')}
                                >
                                  <div className="flex items-start gap-2 justify-between">
                                    <div className="flex-1 min-w-0">
                                      {/* Mobile: source + time */}
                                      <div className="flex items-center gap-2 mb-1.5 sm:hidden">
                                        <p className="text-[11px] font-semibold text-text-primary truncate">{activity.source}</p>
                                        <span className="text-text-tertiary">·</span>
                                        <p className="text-[11px] text-text-tertiary whitespace-nowrap">{formatTime(activity.timestamp)}</p>
                                      </div>

                                      {/* Category pill + New badge */}
                                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                                          style={{ background: cfg.dotBg + '20', color: cfg.dotBg }}
                                        >
                                          {cfg.icon}
                                          {cfg.label}
                                        </span>
                                        {isNew && (
                                          <span
                                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white"
                                            style={{ background: 'linear-gradient(45deg, #F97316, #EC4899)' }}
                                          >
                                            <span className="w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse" />
                                            New
                                          </span>
                                        )}
                                      </div>

                                      <p className="text-[13px] font-semibold text-text-primary leading-snug">{activity.title}</p>
                                      <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">{activity.description}</p>
                                    </div>

                                    {/* Status badge + link arrow */}
                                    <div className="flex items-center gap-1.5 flex-shrink-0 ml-2 mt-0.5">
                                      {activity.status !== 'neutral' && (
                                        <span
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                                          style={{ background: stCfg.bg, color: stCfg.color }}
                                        >
                                          {activity.status === 'success' && <RiCheckLine size={10} />}
                                          {activity.status === 'error'   && <RiCloseLine size={10} />}
                                          {activity.status === 'warning' && <RiAlertLine size={10} />}
                                          {stCfg.label}
                                        </span>
                                      )}
                                      {activity.href && (
                                        <Link
                                          href={activity.href}
                                          className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-surface-sunken text-text-tertiary hover:text-accent transition-all"
                                        >
                                          <RiArrowRightSLine size={14} />
                                        </Link>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                          </div>
                        </div>
                      )
                    })}

                    {/* Load more / end cap */}
                    <div className="flex gap-0 mt-2">
                      <div className="hidden sm:block w-[140px] flex-shrink-0" />
                      <div className="flex flex-col items-center w-5 flex-shrink-0">
                        <div className="flex-1 mb-1" style={{ width: 1, backgroundImage: 'repeating-linear-gradient(to bottom, var(--color-border-default, #e2e8f0) 0px, var(--color-border-default, #e2e8f0) 4px, transparent 4px, transparent 8px)' }} />
                        <div className="w-3 h-3 rounded-full border-2 border-border-default bg-surface flex-shrink-0" />
                      </div>
                      <div className="flex-1 pl-4 pb-2">
                        {remaining > 0 ? (
                          <button
                            onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                            className="inline-flex items-center gap-2 h-12 text-[12px] font-semibold text-text-primary px-5 rounded-lg border border-border-default bg-surface shadow-sm hover:bg-surface-hover hover:shadow-md transition-all"
                          >
                            <RiAddLine size={13} />
                            Load {Math.min(PAGE_SIZE, remaining)} more
                            <span className="text-text-tertiary font-normal">({remaining} remaining)</span>
                          </button>
                        ) : (
                          <p className="text-[11px] text-text-tertiary pt-1">End of log</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
        )}

      </div>
    </div>
  )
}
