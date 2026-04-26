// src/components/schedule/scheduleData.ts

// Fix 1: imports moved to top (before all export type/interface statements)
import React from 'react'
import {
  RiFlashlightLine, RiReceiptLine, RiAlarmLine, RiCheckboxCircleLine,
  RiFileList3Line, RiAlertLine, RiFolderLine, RiMailSendLine,
} from '@remixicon/react'

export type EventCategory =
  | 'automation' | 'invoice' | 'reminder' | 'task'
  | 'review' | 'alert' | 'collection' | 'followup'

// Three distinct concern groups — do not mix
export type BusinessStatus  = 'received' | 'due_soon' | 'overdue'
export type ExecutionStatus = 'scheduled' | 'in_progress' | 'completed' | 'failed'
export type TriageStatus    = 'needs_review' | 'resolved'
export type EventStatus     = BusinessStatus | ExecutionStatus | TriageStatus

export type EventSeverity = 'low' | 'medium' | 'high' | 'critical'

export interface ScheduleEvent {
  id:            string
  title:         string
  subtitle?:     string
  summary?:      string         // plain-English one-liner for modal
  category:      EventCategory
  eventType:     string         // e.g. 'invoice_due' | 'workflow_failed'
  status:        EventStatus
  severity?:     EventSeverity
  // Fix 5: removed `urgent` field — use isEventUrgent(ev) helper instead
  datetimeStart: string         // ISO 8601 — source of truth
  datetimeEnd?:  string
  date?:         string         // YYYY-MM-DD display helper
  time?:         string         // "09:00" display helper
  source?:       string
  why?:          string
  actor?:        string
  owner?:        string
  relatedEntity?: {
    type: 'invoice' | 'workflow' | 'task' | 'review' | 'contact' | 'document'
    id:   string
  }
  action?: { label: string; href: string }
  href?:   string
}

// Fix 5: convenience export so callers can compute urgency without storing it
export function isEventUrgent(ev: ScheduleEvent): boolean {
  return ev.severity === 'high' || ev.severity === 'critical'
}

export interface FilterState {
  categories: EventCategory[]
  statuses:   EventStatus[]
  dateRange?: { start: string; end: string }
}

export const DEFAULT_FILTERS: FilterState = {
  categories: [],
  statuses:   [],
}

export type AgendaGroupKey =
  | 'needs_attention' | 'now' | 'later_today'
  | 'tomorrow' | 'this_week' | 'upcoming' | 'completed_recently'

export interface AgendaGroup {
  key:    AgendaGroupKey
  label:  string
  events: ScheduleEvent[]
}

export interface CategoryConfig {
  label:  string
  icon:   React.ReactNode
  color:  string   // CSS color for icon/text
  bg:     string   // CSS background for icon container
  dot:    string   // Tailwind class for dot indicator
}

export const CATEGORY_CONFIG: Record<EventCategory, CategoryConfig> = {
  automation: { label: 'Automation', icon: React.createElement(RiFlashlightLine,     { size: 12 }), color: 'var(--accent)',          bg: 'var(--accent-light)',      dot: 'bg-[var(--accent)]'          },
  invoice:    { label: 'Invoice',    icon: React.createElement(RiReceiptLine,         { size: 12 }), color: 'var(--accent)',          bg: 'var(--accent-light)',      dot: 'bg-[var(--accent)]'          },
  reminder:   { label: 'Reminder',   icon: React.createElement(RiAlarmLine,           { size: 12 }), color: '#8B5CF6',               bg: '#EDE9FE',                  dot: 'bg-[#8B5CF6]'               },
  task:       { label: 'Task',       icon: React.createElement(RiCheckboxCircleLine,  { size: 12 }), color: '#3B82F6',               bg: '#EFF6FF',                  dot: 'bg-[#3B82F6]'               },
  review:     { label: 'Review',     icon: React.createElement(RiFileList3Line,       { size: 12 }), color: 'var(--status-warning)', bg: 'var(--status-warning-bg)', dot: 'bg-[var(--status-warning)]' },
  alert:      { label: 'Alert',      icon: React.createElement(RiAlertLine,           { size: 12 }), color: 'var(--status-error)',   bg: 'var(--status-error-bg)',   dot: 'bg-[var(--status-error)]'   },
  collection: { label: 'Collection', icon: React.createElement(RiFolderLine,          { size: 12 }), color: 'var(--status-warning)', bg: 'var(--status-warning-bg)', dot: 'bg-[var(--status-warning)]' },
  followup:   { label: 'Follow-up',  icon: React.createElement(RiMailSendLine,        { size: 12 }), color: '#10B981',               bg: '#ECFDF5',                  dot: 'bg-[#10B981]'               },
}

export const SEVERITY_COLOR: Record<EventSeverity, string> = {
  critical: 'var(--status-error)',
  high:     '#F97316',
  medium:   '#F59E0B',
  low:      'transparent',
}

export const STATUS_LABEL: Record<EventStatus, string> = {
  received:     'Received',
  due_soon:     'Due soon',
  overdue:      'Overdue',
  scheduled:    'Scheduled',
  in_progress:  'Running',
  completed:    'Completed',
  failed:       'Failed',
  needs_review: 'Needs review',
  resolved:     'Resolved',
}

export const STATUS_COLOR: Record<EventStatus, { color: string; bg: string }> = {
  received:     { color: 'var(--accent)',          bg: 'var(--accent-light)'      },
  due_soon:     { color: 'var(--status-warning)',  bg: 'var(--status-warning-bg)' },
  overdue:      { color: 'var(--status-error)',    bg: 'var(--status-error-bg)'   },
  scheduled:    { color: 'var(--text-tertiary)',   bg: 'var(--surface-sunken)'    },
  in_progress:  { color: 'var(--accent)',          bg: 'var(--accent-light)'      },
  completed:    { color: 'var(--status-success)',  bg: 'var(--status-success-bg)' },
  failed:       { color: 'var(--status-error)',    bg: 'var(--status-error-bg)'   },
  needs_review: { color: 'var(--status-warning)',  bg: 'var(--status-warning-bg)' },
  resolved:     { color: 'var(--status-success)',  bg: 'var(--status-success-bg)' },
}

export function deriveSelectedRange(
  selectedDate: Date,
  activeView: 'agenda' | 'week' | 'month',
): { start: Date; end: Date } {
  const start = new Date(selectedDate)
  const end   = new Date(selectedDate)

  if (activeView === 'agenda') {
    start.setHours(0, 0, 0, 0)
    end.setDate(end.getDate() + 7)
    end.setHours(23, 59, 59, 999)
  } else if (activeView === 'week') {
    const dow  = start.getDay()
    const diff = dow === 0 ? -6 : 1 - dow          // Monday start
    start.setDate(start.getDate() + diff)
    start.setHours(0, 0, 0, 0)
    end.setTime(start.getTime())
    end.setDate(end.getDate() + 6)
    end.setHours(23, 59, 59, 999)
  } else {
    start.setDate(1)
    start.setHours(0, 0, 0, 0)
    end.setMonth(end.getMonth() + 1, 0)
    end.setHours(23, 59, 59, 999)
  }
  return { start, end }
}

// Fix 4: narrowed from Record<string, number> to Partial<Record<EventSeverity, number>>
const SEVERITY_RANK: Partial<Record<EventSeverity, number>> = {
  critical: 4, high: 3, medium: 2, low: 1,
}

// Fix 3: non-mutating sort — returns a new array
function sortBySeverityThenTime(arr: ScheduleEvent[]): ScheduleEvent[] {
  return [...arr].sort((a, b) => {
    const ta = new Date(a.datetimeStart).getTime()
    const tb = new Date(b.datetimeStart).getTime()
    if (ta !== tb) return ta - tb
    return (SEVERITY_RANK[b.severity ?? 'low'] ?? 0) - (SEVERITY_RANK[a.severity ?? 'low'] ?? 0)
  })
}

export function groupAgendaEvents(events: ScheduleEvent[], now: Date): AgendaGroup[] {
  const today          = new Date(now); today.setHours(0, 0, 0, 0)
  const tomorrow       = new Date(today); tomorrow.setDate(today.getDate() + 1)
  const dayAfterTomorrow = new Date(tomorrow); dayAfterTomorrow.setDate(tomorrow.getDate() + 1)
  const nextWeek       = new Date(today); nextWeek.setDate(today.getDate() + 7)
  const nowWindowEnd   = new Date(now); nowWindowEnd.setMinutes(now.getMinutes() + 30)
  const ago48h         = new Date(now); ago48h.setHours(now.getHours() - 48)

  const buckets: Record<AgendaGroupKey, ScheduleEvent[]> = {
    needs_attention: [], now: [], later_today: [],
    tomorrow: [], this_week: [], upcoming: [], completed_recently: [],
  }

  for (const ev of events) {
    const start      = new Date(ev.datetimeStart)
    const isResolved = ev.status === 'completed' || ev.status === 'resolved'

    if (isResolved && start >= ago48h)           { buckets.completed_recently.push(ev); continue }
    // Fix 5: derive urgency inline instead of reading removed ev.urgent field
    const isUrgent = ev.severity === 'high' || ev.severity === 'critical'
    if (isUrgent || ev.status === 'overdue' || ev.status === 'failed')
                                                  { buckets.needs_attention.push(ev);   continue }
    if (ev.status === 'in_progress' || (start >= now && start <= nowWindowEnd))
                                                  { buckets.now.push(ev);               continue }
    if (start >= now && start < tomorrow)         { buckets.later_today.push(ev);       continue }
    if (start >= tomorrow && start < dayAfterTomorrow) { buckets.tomorrow.push(ev);    continue }
    if (start >= dayAfterTomorrow && start < nextWeek) { buckets.this_week.push(ev);   continue }
    if (start >= nextWeek)                        { buckets.upcoming.push(ev);          continue }
    // Fix 2: catch resolved events older than 48h — they would otherwise be silently dropped
    if (isResolved) { buckets.completed_recently.push(ev); continue }
  }

  // Needs attention: severity desc, then time asc
  buckets.needs_attention.sort((a, b) => {
    const sa = SEVERITY_RANK[a.severity ?? 'low'] ?? 0
    const sb = SEVERITY_RANK[b.severity ?? 'low'] ?? 0
    if (sb !== sa) return sb - sa
    return new Date(a.datetimeStart).getTime() - new Date(b.datetimeStart).getTime()
  })
  // Fix 3: capture return value from non-mutating sort
  ;(['now','later_today','tomorrow','this_week','upcoming','completed_recently'] as AgendaGroupKey[])
    .forEach(k => { buckets[k] = sortBySeverityThenTime(buckets[k]) })

  const LABELS: Record<AgendaGroupKey, string> = {
    needs_attention:   'Needs Attention',
    now:               'Now',
    later_today:       'Later Today',
    tomorrow:          'Tomorrow',
    this_week:         'This Week',
    upcoming:          'Upcoming',
    completed_recently:'Completed Recently',
  }

  return (Object.keys(buckets) as AgendaGroupKey[])
    .filter(k => buckets[k].length > 0)
    .map(k => ({ key: k, label: LABELS[k], events: buckets[k] }))
}

export function filterEvents(events: ScheduleEvent[], filters: FilterState, query: string): ScheduleEvent[] {
  return events.filter(ev => {
    if (filters.categories.length > 0 && !filters.categories.includes(ev.category)) return false
    if (filters.statuses.length > 0   && !filters.statuses.includes(ev.status))     return false
    if (query) {
      const q = query.toLowerCase()
      const searchable = [ev.title, ev.subtitle, ev.source, ev.actor, ev.eventType].join(' ').toLowerCase()
      if (!searchable.includes(q)) return false
    }
    return true
  })
}

// ── Demo events (construction sector) ────────────────────────────────────────

const now = new Date()
const iso = (offsetMs: number) => new Date(now.getTime() + offsetMs).toISOString()
const mins  = (n: number) => n  * 60 * 1000
const hours = (n: number) => n  * 60 * mins(1)
const days  = (n: number) => n  * 24 * hours(1)

// Fix 5: removed urgent: true/false from all demo events
export const DEMO_EVENTS: ScheduleEvent[] = [
  {
    id: 'se1', title: 'Invoice Approval failed', category: 'automation', eventType: 'workflow_failed',
    status: 'failed', severity: 'high',
    datetimeStart: iso(days(1)),
    summary: 'The Invoice Approval workflow failed before sending to QuickBooks.',
    source: 'Invoice Approval flow', actor: 'System',
    why: 'Portal timeout after 30s — likely a temporary outage.',
    relatedEntity: { type: 'workflow', id: 'df-1' },
    action: { label: 'View run history', href: '/flows/df-1/runs' },
  },
  {
    id: 'se2', title: 'Bright Realty LLC — $6,750 overdue', category: 'invoice', eventType: 'invoice_overdue',
    status: 'overdue', severity: 'high',
    datetimeStart: iso(-days(22)),
    summary: 'This invoice is 22 days past its due date with no payment received.',
    source: 'Stripe', why: 'Payment expected by Mar 30.',
    relatedEntity: { type: 'invoice', id: 'd5' },
    action: { label: 'View invoice', href: '/invoices/d5' },
  },
  {
    id: 'se3', title: 'Permit Filing — Highway 12', category: 'automation', eventType: 'workflow_in_progress',
    status: 'in_progress', severity: 'medium',
    datetimeStart: iso(-mins(20)),
    summary: 'Building permit submission is running now via the City of Austin portal.',
    source: 'Permit Filing flow', actor: 'System',
    relatedEntity: { type: 'workflow', id: 'df-4' },
  },
  {
    id: 'se4', title: 'Timesheet approval due', category: 'task', eventType: 'task_due',
    status: 'due_soon', severity: 'medium',
    datetimeStart: iso(hours(2)), time: new Date(now.getTime() + hours(2)).toTimeString().slice(0,5),
    summary: "Dave Wilson's weekly timesheet needs your sign-off before payroll runs.",
    source: 'Timesheet Approval flow',
    action: { label: 'Review timesheet', href: '/flows' },
  },
  {
    id: 'se5', title: 'Summit Legal Group — $12,500 due', category: 'invoice', eventType: 'invoice_due',
    status: 'due_soon', severity: 'low',
    datetimeStart: iso(days(3)),
    source: 'Stripe', relatedEntity: { type: 'invoice', id: 'd3' },
    action: { label: 'View invoice', href: '/invoices/d3' },
  },
  {
    id: 'se6', title: 'Vendor W-9 Forms deadline', category: 'collection', eventType: 'collection_deadline',
    status: 'scheduled', severity: 'medium',
    datetimeStart: iso(days(9)),
    summary: '3 of 6 vendors have not yet submitted their W-9 forms.',
    source: 'W-9 Collection flow',
    action: { label: 'View collection', href: '/docs/collections/dc-1' },
  },
  {
    id: 'se7', title: 'COI Renewal Check', category: 'automation', eventType: 'workflow_scheduled',
    status: 'scheduled', severity: 'low',
    datetimeStart: iso(days(1)), time: '09:00',
    source: 'COI Renewal flow',
    relatedEntity: { type: 'workflow', id: 'df-5' },
  },
  {
    id: 'se8', title: 'Invoice #1042 approved', category: 'invoice', eventType: 'invoice_completed',
    status: 'completed', severity: 'low',
    datetimeStart: iso(-hours(4)),
    summary: 'Miller & Sons Plumbing — $4,250 posted to QuickBooks.',
    source: 'Invoice Approval flow',
    relatedEntity: { type: 'invoice', id: 'd1' },
  },
  {
    id: 'se9', title: 'High error rate on Document Review', category: 'alert', eventType: 'health_alert',
    status: 'needs_review', severity: 'critical',
    datetimeStart: iso(-hours(6)),
    summary: '23% of Document Review runs have failed in the last 24 hours.',
    source: 'Document Review flow', why: 'Likely a portal credential issue.',
    relatedEntity: { type: 'workflow', id: 'df-3' },
    action: { label: 'View alerts', href: '/triage' },
  },
  {
    id: 'se10', title: 'W-9 received — Greenfield Dental', category: 'collection', eventType: 'collection_received',
    status: 'received', severity: 'low',
    datetimeStart: iso(-hours(3)),
    summary: 'W-9 form filed and stored in your document library.',
    relatedEntity: { type: 'document', id: 'dc-1' },
  },

  // ── Extra events spread across the week (with specific times) ────────────

  // Monday
  {
    id: 'se11', title: 'Subcontractor safety briefing', category: 'automation', eventType: 'workflow_scheduled',
    status: 'scheduled', severity: 'low',
    datetimeStart: iso(-days(1)), time: '08:30',
    summary: 'Weekly safety briefing with all active subcontractors on the Highway 12 site.',
    source: 'Safety Compliance flow',
  },
  {
    id: 'se12', title: 'Materials delivery — Site B', category: 'task', eventType: 'task_due',
    status: 'scheduled', severity: 'low',
    datetimeStart: iso(-days(1)), time: '14:00',
    summary: 'Confirm delivery of structural steel for Building B foundation.',
  },

  // Wednesday
  {
    id: 'se13', title: 'Client walkthrough — Meridian Project', category: 'task', eventType: 'task_due',
    status: 'due_soon', severity: 'medium',
    datetimeStart: iso(days(1)), time: '10:00',
    summary: 'On-site walkthrough with client stakeholders at the Meridian commercial development.',
  },
  {
    id: 'se14', title: 'QuickBooks nightly sync', category: 'automation', eventType: 'workflow_scheduled',
    status: 'scheduled', severity: 'low',
    datetimeStart: iso(days(1)), time: '15:30',
    source: 'QuickBooks Sync flow',
  },

  // Thursday
  {
    id: 'se15', title: 'Lien waiver collection deadline', category: 'collection', eventType: 'collection_deadline',
    status: 'due_soon', severity: 'medium',
    datetimeStart: iso(days(2)), time: '09:00',
    summary: 'All subcontractors must submit lien waivers for last month\'s completed work.',
    source: 'Lien Waiver flow',
  },
  {
    id: 'se16', title: 'Payroll approval deadline', category: 'task', eventType: 'task_due',
    status: 'due_soon', severity: 'high',
    datetimeStart: iso(days(2)), time: '11:00',
    summary: 'Payroll must be approved by 11am for same-day processing.',
    source: 'Payroll Review flow',
  },

  // Friday
  {
    id: 'se17', title: 'Weekly safety inspection', category: 'automation', eventType: 'workflow_scheduled',
    status: 'scheduled', severity: 'low',
    datetimeStart: iso(days(3)), time: '08:00',
    source: 'Safety Compliance flow',
  },
  {
    id: 'se18', title: 'Final draw request submission', category: 'invoice', eventType: 'invoice_due',
    status: 'due_soon', severity: 'medium',
    datetimeStart: iso(days(3)), time: '16:00',
    summary: 'Submit the final draw request to the lender for the Oak Street project.',
    source: 'Stripe',
  },
]
