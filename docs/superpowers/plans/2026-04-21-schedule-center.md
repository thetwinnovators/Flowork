# Schedule Center Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the existing month-grid `/calendar` page with an agenda-first Schedule Center featuring Agenda, Week, and Month views, a SummaryStrip, FilterBar, and EventModal.

**Architecture:** Page shell at `src/app/(app)/calendar/page.tsx` owns all shared state (`activeView`, `selectedDate`, `selectedRange`, `activeFilters`, `searchQuery`, `openEventId`) and passes props down to seven focused components in `src/components/schedule/`. No cross-component shared state. Calendar sync UI is removed entirely.

**Tech Stack:** Next.js 15 App Router, TypeScript, Tailwind CSS v4, `@remixicon/react`

> **Note on testing:** This codebase has no test framework. All verification steps use `npm run dev` with visual inspection in the browser.

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `src/components/schedule/scheduleData.ts` | All types, category/status config, demo events, grouping helpers |
| Create | `src/components/schedule/MonthView.tsx` | Compact month grid for date navigation (used in left view + right rail) |
| Create | `src/components/schedule/SummaryStrip.tsx` | Glanceable chips derived from selectedRange |
| Create | `src/components/schedule/FilterBar.tsx` | Quick filter chips, "More" popover, search state |
| Create | `src/components/schedule/AgendaView.tsx` | Chronological stream with 7 group sections |
| Create | `src/components/schedule/WeekView.tsx` | 7-column card-stack week layout |
| Create | `src/components/schedule/EventModal.tsx` | Detail modal (centered overlay / mobile bottom sheet) |
| Create | `src/components/schedule/RightRail.tsx` | Mini month + urgent panel + upcoming events |
| Rewrite | `src/app/(app)/calendar/page.tsx` | Thin shell owning all state, header, two-column layout |

---

## Task 1: Data foundation — `scheduleData.ts`

**Files:**
- Create: `src/components/schedule/scheduleData.ts`

- [ ] **Step 1: Create the file with all types**

```typescript
// src/components/schedule/scheduleData.ts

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
  urgent:        boolean        // derived: severity === 'high' || 'critical'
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
```

- [ ] **Step 2: Add category and status config**

```typescript
// Append to scheduleData.ts

import {
  RiFlashlightLine, RiReceiptLine, RiAlarmLine, RiCheckboxLine,
  RiFileList3Line, RiAlertLine, RiFolderLine, RiMailSendLine,
} from '@remixicon/react'

export interface CategoryConfig {
  label:  string
  icon:   React.ReactNode
  color:  string   // CSS color for icon/text
  bg:     string   // CSS background for icon container
  dot:    string   // Tailwind class for dot indicator
}

export const CATEGORY_CONFIG: Record<EventCategory, CategoryConfig> = {
  automation: { label: 'Automation', icon: <RiFlashlightLine size={12} />, color: 'var(--accent)',          bg: 'var(--accent-light)',      dot: 'bg-[var(--accent)]'          },
  invoice:    { label: 'Invoice',    icon: <RiReceiptLine    size={12} />, color: 'var(--accent)',          bg: 'var(--accent-light)',      dot: 'bg-[var(--accent)]'          },
  reminder:   { label: 'Reminder',   icon: <RiAlarmLine      size={12} />, color: '#8B5CF6',               bg: '#EDE9FE',                  dot: 'bg-[#8B5CF6]'               },
  task:       { label: 'Task',       icon: <RiCheckboxLine   size={12} />, color: '#3B82F6',               bg: '#EFF6FF',                  dot: 'bg-[#3B82F6]'               },
  review:     { label: 'Review',     icon: <RiFileList3Line  size={12} />, color: 'var(--status-warning)', bg: 'var(--status-warning-bg)', dot: 'bg-[var(--status-warning)]' },
  alert:      { label: 'Alert',      icon: <RiAlertLine      size={12} />, color: 'var(--status-error)',   bg: 'var(--status-error-bg)',   dot: 'bg-[var(--status-error)]'   },
  collection: { label: 'Collection', icon: <RiFolderLine     size={12} />, color: 'var(--status-warning)', bg: 'var(--status-warning-bg)', dot: 'bg-[var(--status-warning)]' },
  followup:   { label: 'Follow-up',  icon: <RiMailSendLine   size={12} />, color: '#10B981',               bg: '#ECFDF5',                  dot: 'bg-[#10B981]'               },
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
```

- [ ] **Step 3: Add `deriveSelectedRange` and `groupAgendaEvents` helpers**

```typescript
// Append to scheduleData.ts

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

const SEVERITY_RANK: Record<string, number> = {
  critical: 4, high: 3, medium: 2, low: 1,
}

function sortBySeverityThenTime(arr: ScheduleEvent[]) {
  return arr.sort((a, b) => {
    const ta = new Date(a.datetimeStart).getTime()
    const tb = new Date(b.datetimeStart).getTime()
    if (ta !== tb) return ta - tb
    return (SEVERITY_RANK[b.severity ?? ''] ?? 0) - (SEVERITY_RANK[a.severity ?? ''] ?? 0)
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
    if (ev.urgent || ev.status === 'overdue' || ev.status === 'failed')
                                                  { buckets.needs_attention.push(ev);   continue }
    if (ev.status === 'in_progress' || (start >= now && start <= nowWindowEnd))
                                                  { buckets.now.push(ev);               continue }
    if (start >= now && start < tomorrow)         { buckets.later_today.push(ev);       continue }
    if (start >= tomorrow && start < dayAfterTomorrow) { buckets.tomorrow.push(ev);    continue }
    if (start >= dayAfterTomorrow && start < nextWeek) { buckets.this_week.push(ev);   continue }
    if (start >= nextWeek)                        { buckets.upcoming.push(ev);          continue }
  }

  // Needs attention: severity desc, then time asc
  buckets.needs_attention.sort((a, b) => {
    const sa = SEVERITY_RANK[a.severity ?? ''] ?? 0
    const sb = SEVERITY_RANK[b.severity ?? ''] ?? 0
    if (sb !== sa) return sb - sa
    return new Date(a.datetimeStart).getTime() - new Date(b.datetimeStart).getTime()
  })
  ;(['now','later_today','tomorrow','this_week','upcoming','completed_recently'] as AgendaGroupKey[])
    .forEach(k => sortBySeverityThenTime(buckets[k]))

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
```

- [ ] **Step 4: Add `filterEvents` helper and demo data**

```typescript
// Append to scheduleData.ts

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

export const DEMO_EVENTS: ScheduleEvent[] = [
  {
    id: 'se1', title: 'Invoice Approval failed', category: 'automation', eventType: 'workflow_failed',
    status: 'failed', severity: 'high', urgent: true,
    datetimeStart: iso(-hours(2)),
    summary: 'The Invoice Approval workflow failed before sending to QuickBooks.',
    source: 'Invoice Approval flow', actor: 'System',
    why: 'Portal timeout after 30s — likely a temporary outage.',
    relatedEntity: { type: 'workflow', id: 'df-1' },
    action: { label: 'View run history', href: '/flows/df-1/runs' },
  },
  {
    id: 'se2', title: 'Bright Realty LLC — $6,750 overdue', category: 'invoice', eventType: 'invoice_overdue',
    status: 'overdue', severity: 'high', urgent: true,
    datetimeStart: iso(-days(22)),
    summary: 'This invoice is 22 days past its due date with no payment received.',
    source: 'Stripe', why: 'Payment expected by Mar 30.',
    relatedEntity: { type: 'invoice', id: 'd5' },
    action: { label: 'View invoice', href: '/invoices/d5' },
  },
  {
    id: 'se3', title: 'Permit Filing — Highway 12', category: 'automation', eventType: 'workflow_in_progress',
    status: 'in_progress', severity: 'medium', urgent: false,
    datetimeStart: iso(-mins(20)),
    summary: 'Building permit submission is running now via the City of Austin portal.',
    source: 'Permit Filing flow', actor: 'System',
    relatedEntity: { type: 'workflow', id: 'df-4' },
  },
  {
    id: 'se4', title: 'Timesheet approval due', category: 'task', eventType: 'task_due',
    status: 'due_soon', severity: 'medium', urgent: false,
    datetimeStart: iso(hours(2)), time: new Date(now.getTime() + hours(2)).toTimeString().slice(0,5),
    summary: 'Dave Wilson\'s weekly timesheet needs your sign-off before payroll runs.',
    source: 'Timesheet Approval flow',
    action: { label: 'Review timesheet', href: '/flows' },
  },
  {
    id: 'se5', title: 'Summit Legal Group — $12,500 due', category: 'invoice', eventType: 'invoice_due',
    status: 'due_soon', severity: 'low', urgent: false,
    datetimeStart: iso(days(3)),
    source: 'Stripe', relatedEntity: { type: 'invoice', id: 'd3' },
    action: { label: 'View invoice', href: '/invoices/d3' },
  },
  {
    id: 'se6', title: 'Vendor W-9 Forms deadline', category: 'collection', eventType: 'collection_deadline',
    status: 'scheduled', severity: 'medium', urgent: false,
    datetimeStart: iso(days(9)),
    summary: '3 of 6 vendors have not yet submitted their W-9 forms.',
    source: 'W-9 Collection flow',
    action: { label: 'View collection', href: '/docs/collections/dc-1' },
  },
  {
    id: 'se7', title: 'COI Renewal Check', category: 'automation', eventType: 'workflow_scheduled',
    status: 'scheduled', severity: 'low', urgent: false,
    datetimeStart: iso(days(1)), time: '09:00',
    source: 'COI Renewal flow',
    relatedEntity: { type: 'workflow', id: 'df-5' },
  },
  {
    id: 'se8', title: 'Invoice #1042 approved', category: 'invoice', eventType: 'invoice_completed',
    status: 'completed', severity: 'low', urgent: false,
    datetimeStart: iso(-hours(4)),
    summary: 'Miller & Sons Plumbing — $4,250 posted to QuickBooks.',
    source: 'Invoice Approval flow',
    relatedEntity: { type: 'invoice', id: 'd1' },
  },
  {
    id: 'se9', title: 'High error rate on Document Review', category: 'alert', eventType: 'health_alert',
    status: 'needs_review', severity: 'critical', urgent: true,
    datetimeStart: iso(-hours(6)),
    summary: '23% of Document Review runs have failed in the last 24 hours.',
    source: 'Document Review flow', why: 'Likely a portal credential issue.',
    relatedEntity: { type: 'workflow', id: 'df-3' },
    action: { label: 'View alerts', href: '/triage' },
  },
  {
    id: 'se10', title: 'W-9 received — Greenfield Dental', category: 'collection', eventType: 'collection_received',
    status: 'received', severity: 'low', urgent: false,
    datetimeStart: iso(-hours(3)),
    summary: 'W-9 form filed and stored in your document library.',
    relatedEntity: { type: 'document', id: 'dc-1' },
  },
]
```

- [ ] **Step 5: Verify the file compiles**

Run: `npm run build 2>&1 | head -30`
Expected: No TypeScript errors from `scheduleData.ts`. (Other files may have unrelated errors — ignore those for now.)

- [ ] **Step 6: Commit**

```bash
git add src/components/schedule/scheduleData.ts
git commit -m "feat(schedule): add data foundation — types, config, helpers, demo events"
```

---

## Task 2: MonthView component

**Files:**
- Create: `src/components/schedule/MonthView.tsx`

- [ ] **Step 1: Create the component**

```tsx
// src/components/schedule/MonthView.tsx
'use client'

import { useMemo } from 'react'
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react'
import { type ScheduleEvent, type EventSeverity } from './scheduleData'

interface MonthViewProps {
  year:          number
  month:         number          // 0-indexed
  selectedDate:  Date
  events:        ScheduleEvent[]
  onDayClick:    (date: Date) => void
  onPrevMonth:   () => void
  onNextMonth:   () => void
  onToday:       () => void
  compact?:      boolean         // true = right-rail mini variant
}

const DAYS    = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const MONTHS  = ['January','February','March','April','May','June',
                 'July','August','September','October','November','December']

function severityForDay(events: ScheduleEvent[]): EventSeverity | null {
  if (events.some(e => e.severity === 'critical')) return 'critical'
  if (events.some(e => e.severity === 'high'))     return 'high'
  if (events.some(e => e.severity === 'medium'))   return 'medium'
  if (events.length > 0)                           return 'low'
  return null
}

export function MonthView({
  year, month, selectedDate, events,
  onDayClick, onPrevMonth, onNextMonth, onToday, compact = false,
}: MonthViewProps) {
  const today    = new Date()
  const todayStr = today.toISOString().slice(0, 10)
  const selStr   = selectedDate.toISOString().slice(0, 10)

  // Build a map from YYYY-MM-DD → events
  const byDate = useMemo(() => {
    const map: Record<string, ScheduleEvent[]> = {}
    for (const ev of events) {
      const d = ev.datetimeStart.slice(0, 10)
      ;(map[d] ??= []).push(ev)
    }
    return map
  }, [events])

  const firstDow  = new Date(year, month, 1).getDay()          // 0=Sun
  const startPad  = firstDow === 0 ? 6 : firstDow - 1         // Monday-start grid
  const daysInMon = new Date(year, month + 1, 0).getDate()

  const DOT_COLOR: Record<EventSeverity, string> = {
    critical: 'bg-red-500',
    high:     'bg-orange-400',
    medium:   'bg-amber-400',
    low:      'bg-[var(--accent)]',
  }

  const cellH = compact ? 'h-8' : 'h-14'

  return (
    <div className={`bg-surface rounded-xl border border-border-default overflow-hidden ${compact ? 'text-[11px]' : ''}`}>
      {/* Month nav */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-subtle bg-surface-sunken">
        <button onClick={onPrevMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-surface-sunken transition-colors text-text-tertiary hover:text-text-primary">
          <RiArrowLeftSLine size={14} />
        </button>
        <button onClick={onToday} className="text-[12px] font-semibold text-text-primary hover:text-accent transition-colors">
          {MONTHS[month].slice(0, 3)} {year}
        </button>
        <button onClick={onNextMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-surface-sunken transition-colors text-text-tertiary hover:text-text-primary">
          <RiArrowRightSLine size={14} />
        </button>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 border-b border-border-subtle">
        {DAYS.map(d => (
          <div key={d} className="py-1 text-center text-[9px] font-semibold uppercase tracking-wider text-text-tertiary">
            {d.slice(0, compact ? 1 : 3)}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7">
        {/* Leading empty cells */}
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} className={`${cellH} border-b border-r border-border-subtle/40 bg-surface-sunken/30`} />
        ))}

        {Array.from({ length: daysInMon }).map((_, i) => {
          const day     = i + 1
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const dayEvs  = byDate[dateStr] ?? []
          const sev     = severityForDay(dayEvs)
          const isToday = dateStr === todayStr
          const isSel   = dateStr === selStr
          const colIdx  = (startPad + i) % 7
          const isLastCol = colIdx === 6

          return (
            <div
              key={day}
              onClick={() => onDayClick(new Date(dateStr + 'T12:00:00'))}
              className={[
                `${cellH} border-b border-r border-border-subtle/40 cursor-pointer transition-colors`,
                'flex flex-col items-center pt-1 gap-0.5 relative',
                isLastCol ? 'border-r-0' : '',
                isToday   ? 'ring-2 ring-inset ring-accent'        : '',
                isSel && !isToday ? 'bg-[var(--accent-light)]'    : '',
                !isToday && !isSel ? 'hover:bg-teal-50'           : '',
              ].join(' ')}
            >
              <span className={[
                'flex items-center justify-center rounded-full text-[11px] font-medium',
                compact ? 'w-5 h-5' : 'w-6 h-6',
                isToday ? 'bg-accent text-white' : isSel ? 'text-accent font-bold' : 'text-text-secondary',
              ].join(' ')}>
                {day}
              </span>

              {/* Severity dot */}
              {sev && (
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${DOT_COLOR[sev]}`} />
              )}

              {/* Critical/high corner indicator */}
              {(sev === 'critical' || sev === 'high') && (
                <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-red-500" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Start dev server and verify the file has no import errors**

Run: `npm run dev`
Navigate to any page. Check terminal for TypeScript errors in `MonthView.tsx`. Fix any import issues (e.g., missing icons — check `@remixicon/react` exports with `RiCheckboxLine` → use `RiCheckboxCircleLine` if needed).

- [ ] **Step 3: Commit**

```bash
git add src/components/schedule/MonthView.tsx
git commit -m "feat(schedule): add MonthView compact navigation grid"
```

---

## Task 3: Rewrite page shell

**Files:**
- Rewrite: `src/app/(app)/calendar/page.tsx`

- [ ] **Step 1: Replace the entire file**

```tsx
// src/app/(app)/calendar/page.tsx
'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import {
  RiFlashlightLine, RiSearchLine, RiCloseLine,
  RiArrowLeftSLine, RiArrowRightSLine,
} from '@remixicon/react'
import {
  DEMO_EVENTS, DEFAULT_FILTERS, deriveSelectedRange, filterEvents,
  type FilterState, type ScheduleEvent,
} from '@/components/schedule/scheduleData'
import { MonthView } from '@/components/schedule/MonthView'

type ActiveView = 'agenda' | 'week' | 'month'

export default function CalendarPage() {
  const today = useMemo(() => new Date(), [])

  const [activeView,   setActiveView]   = useState<ActiveView>('agenda')
  const [selectedDate, setSelectedDate] = useState<Date>(today)
  const [activeFilters,setActiveFilters]= useState<FilterState>(DEFAULT_FILTERS)
  const [searchQuery,  setSearchQuery]  = useState('')
  const [searchOpen,   setSearchOpen]   = useState(false)
  const [openEventId,  setOpenEventId]  = useState<string | null>(null)

  // Month/year state for the mini calendar (right rail) and Month view
  const [calYear,  setCalYear]  = useState(today.getFullYear())
  const [calMonth, setCalMonth] = useState(today.getMonth())

  const selectedRange = useMemo(
    () => deriveSelectedRange(selectedDate, activeView),
    [selectedDate, activeView],
  )

  const allEvents: ScheduleEvent[] = DEMO_EVENTS

  const visibleEvents = useMemo(
    () => filterEvents(allEvents, activeFilters, searchQuery),
    [allEvents, activeFilters, searchQuery],
  )

  // ── Navigation helpers ──────────────────────────────────────────────────────

  function moveBy(direction: -1 | 1) {
    const d = new Date(selectedDate)
    if (activeView === 'agenda' || activeView === 'week') {
      d.setDate(d.getDate() + direction * 7)
    } else {
      d.setMonth(d.getMonth() + direction)
      setCalMonth(d.getMonth())
      setCalYear(d.getFullYear())
    }
    setSelectedDate(d)
  }

  function goToToday() {
    setSelectedDate(today)
    setCalMonth(today.getMonth())
    setCalYear(today.getFullYear())
  }

  const handleDayClick = useCallback((date: Date) => {
    setSelectedDate(date)
    setCalYear(date.getFullYear())
    setCalMonth(date.getMonth())
    if (activeView === 'month') setActiveView('agenda')
  }, [activeView])

  function openSearch() { setSearchOpen(true) }
  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
  }

  // ── Range label ─────────────────────────────────────────────────────────────

  const rangeLabel = useMemo(() => {
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    if (activeView === 'month') {
      return selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    }
    return `${fmt(selectedRange.start)} — ${fmt(selectedRange.end)}`
  }, [activeView, selectedDate, selectedRange])

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
          <div className="flex-1 min-w-0">
            {searchOpen ? (
              <div className="flex items-center gap-2 h-10">
                <RiSearchLine size={15} className="text-text-tertiary flex-shrink-0" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Escape' && closeSearch()}
                  placeholder="Search events, workflows, invoices…"
                  className="flex-1 bg-transparent text-[14px] text-text-primary placeholder:text-text-tertiary outline-none"
                />
                <button onClick={closeSearch} className="text-text-tertiary hover:text-text-primary transition-colors">
                  <RiCloseLine size={16} />
                </button>
                {searchQuery && (
                  <span className="text-[11px] text-text-tertiary italic whitespace-nowrap">
                    {activeView !== 'agenda' ? 'Showing results in Agenda' : ''}
                  </span>
                )}
              </div>
            ) : (
              <>
                <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Schedule Center</h1>
                <p className="text-[13px] text-text-secondary mt-0.5">{rangeLabel}</p>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Date nav */}
            <div className="flex items-center gap-1 border border-border-default rounded-lg bg-surface">
              <button onClick={() => moveBy(-1)} className="w-8 h-8 flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken rounded-l-lg transition-colors">
                <RiArrowLeftSLine size={15} />
              </button>
              <button onClick={goToToday} className="px-2 h-8 text-[11px] font-medium text-text-secondary hover:text-text-primary hover:bg-surface-sunken transition-colors border-x border-border-default">
                Today
              </button>
              <button onClick={() => moveBy(1)} className="w-8 h-8 flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken rounded-r-lg transition-colors">
                <RiArrowRightSLine size={15} />
              </button>
            </div>

            {/* View switcher */}
            <div className="flex border border-border-default rounded-lg bg-surface overflow-hidden">
              {(['agenda','week','month'] as ActiveView[]).map(v => (
                <button
                  key={v}
                  onClick={() => setActiveView(v)}
                  className={`px-3 h-8 text-[11px] font-medium capitalize transition-colors ${
                    activeView === v
                      ? 'bg-accent text-white'
                      : 'text-text-secondary hover:bg-surface-sunken'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Search */}
            <button
              onClick={openSearch}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-border-default bg-surface text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors"
            >
              <RiSearchLine size={14} />
            </button>

            {/* New automation */}
            <Link
              href="/flows/new"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[linear-gradient(135deg,#F97316,#EC4899,#3B82F6)] text-[12px] font-medium text-white hover:brightness-110 transition-all"
            >
              <RiFlashlightLine size={13} />
              <span className="hidden sm:inline">New automation</span>
            </Link>
          </div>
        </div>

        {/* ── Two-column layout ──────────────────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-5 items-start">

          {/* Left: main view */}
          <div className="space-y-4">
            {/* SummaryStrip placeholder */}
            <div className="bg-surface-sunken rounded-lg px-4 py-2 text-[11px] text-text-tertiary border border-border-subtle">
              SummaryStrip — Task 4
            </div>

            {/* FilterBar placeholder */}
            <div className="text-[11px] text-text-tertiary">FilterBar — Task 5</div>

            {/* Active view */}
            {activeView === 'agenda' && (
              <div className="text-[13px] text-text-secondary p-4 bg-surface rounded-xl border border-border-default">
                AgendaView — Task 6 · {visibleEvents.length} events
              </div>
            )}
            {activeView === 'week' && (
              <div className="text-[13px] text-text-secondary p-4 bg-surface rounded-xl border border-border-default">
                WeekView — Task 7
              </div>
            )}
            {activeView === 'month' && (
              <MonthView
                year={calYear} month={calMonth}
                selectedDate={selectedDate} events={visibleEvents}
                onDayClick={handleDayClick}
                onPrevMonth={() => { const d = new Date(calYear, calMonth - 1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()) }}
                onNextMonth={() => { const d = new Date(calYear, calMonth + 1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()) }}
                onToday={goToToday}
              />
            )}
          </div>

          {/* Right rail placeholder */}
          <div className="hidden xl:block space-y-4">
            <MonthView
              year={calYear} month={calMonth}
              selectedDate={selectedDate} events={visibleEvents}
              onDayClick={handleDayClick}
              onPrevMonth={() => { const d = new Date(calYear, calMonth - 1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()) }}
              onNextMonth={() => { const d = new Date(calYear, calMonth + 1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()) }}
              onToday={goToToday}
              compact
            />
            <div className="text-[11px] text-text-tertiary">RightRail — Task 9</div>
          </div>

        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify in browser**

Run: `npm run dev`, navigate to `http://localhost:3000/calendar`.
Expected: Page loads. Header with "Schedule Center", date nav, view switcher (Agenda/Week/Month), search icon, "New automation" button. Month view renders the MonthView grid. Placeholder text visible for unbuilt components. No console errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/(app)/calendar/page.tsx
git commit -m "feat(schedule): rewrite calendar page shell with state, header, layout"
```

---

## Task 4: SummaryStrip

**Files:**
- Create: `src/components/schedule/SummaryStrip.tsx`

- [ ] **Step 1: Create the component**

```tsx
// src/components/schedule/SummaryStrip.tsx
'use client'

import { useMemo } from 'react'
import { type ScheduleEvent, type FilterState } from './scheduleData'

interface SummaryStripProps {
  events:       ScheduleEvent[]
  onChipClick:  (partial: Partial<FilterState>) => void
}

interface Chip {
  id:    string
  label: string
  color: string      // text color
  bg:    string      // background
  count: number
  filter: Partial<FilterState>
}

export function SummaryStrip({ events, onChipClick }: SummaryStripProps) {
  const chips = useMemo<Chip[]>(() => {
    const needsAttention = events.filter(e => e.urgent || e.status === 'overdue' || e.status === 'failed').length
    const failed         = events.filter(e => e.status === 'failed').length
    const overdue        = events.filter(e => e.status === 'overdue').length
    const dueToday       = events.filter(e => e.status === 'due_soon').length
    const scheduled      = events.filter(e => e.status === 'scheduled').length
    const completed      = events.filter(e => e.status === 'completed' || e.status === 'resolved').length

    const all: Chip[] = [
      {
        id: 'attention', count: needsAttention,
        label: `${needsAttention} need${needsAttention === 1 ? 's' : ''} attention`,
        color: 'text-red-700', bg: 'bg-red-50 border-red-200',
        filter: { statuses: ['overdue', 'failed'] },
      },
      {
        id: 'failed', count: failed,
        label: `${failed} failed run${failed === 1 ? '' : 's'}`,
        color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200',
        filter: { statuses: ['failed'] },
      },
      {
        id: 'overdue', count: overdue,
        label: `${overdue} overdue invoice${overdue === 1 ? '' : 's'}`,
        color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200',
        filter: { statuses: ['overdue'] },
      },
      {
        id: 'due_today', count: dueToday,
        label: `${dueToday} due today`,
        color: 'text-[var(--accent)]', bg: 'bg-[var(--accent-light)] border-[var(--accent)]/20',
        filter: { statuses: ['due_soon'] },
      },
      {
        id: 'scheduled', count: scheduled,
        label: `${scheduled} scheduled`,
        color: 'text-text-secondary', bg: 'bg-surface border-border-default',
        filter: { statuses: ['scheduled'] },
      },
      // Completed — always last, muted
      {
        id: 'completed', count: completed,
        label: `${completed} completed`,
        color: 'text-text-tertiary', bg: 'bg-surface border-border-subtle',
        filter: { statuses: ['completed', 'resolved'] },
      },
    ]

    // Show situational chips only when count > 0; scheduled + completed always shown
    return all.filter(c =>
      c.id === 'scheduled' || c.id === 'completed' || c.count > 0
    )
  }, [events])

  if (chips.length === 0) return null

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
      {chips.map(chip => (
        <button
          key={chip.id}
          onClick={() => onChipClick(chip.filter)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold whitespace-nowrap transition-colors hover:opacity-80 flex-shrink-0 ${chip.color} ${chip.bg}`}
        >
          {chip.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Wire into `calendar/page.tsx`**

Replace the SummaryStrip placeholder in `calendar/page.tsx`:

```tsx
// Add import at top:
import { SummaryStrip } from '@/components/schedule/SummaryStrip'

// Replace placeholder div:
<SummaryStrip
  events={visibleEvents}
  onChipClick={(partial) => setActiveFilters(prev => ({ ...prev, ...partial }))}
/>
```

- [ ] **Step 3: Verify in browser**

Navigate to `http://localhost:3000/calendar`. Expected: colored chips row below the header. "Needs attention" chip shows in red (2 urgent demo events). "Completed" chip shows last in gray. Clicking a chip doesn't crash (filter state updates, visible event count changes).

- [ ] **Step 4: Commit**

```bash
git add src/components/schedule/SummaryStrip.tsx src/app/(app)/calendar/page.tsx
git commit -m "feat(schedule): add SummaryStrip with semantic filter chips"
```

---

## Task 5: FilterBar

**Files:**
- Create: `src/components/schedule/FilterBar.tsx`

- [ ] **Step 1: Create the component**

```tsx
// src/components/schedule/FilterBar.tsx
'use client'

import { useState } from 'react'
import { RiCloseLine, RiArrowDownSLine } from '@remixicon/react'
import {
  type FilterState, type EventCategory, type EventStatus,
  DEFAULT_FILTERS,
} from './scheduleData'

interface FilterBarProps {
  filters:   FilterState
  onChange:  (f: FilterState) => void
}

const QUICK_FILTERS: { label: string; filter: Partial<FilterState> }[] = [
  { label: 'All',             filter: DEFAULT_FILTERS },
  { label: 'Needs attention', filter: { statuses: ['overdue', 'failed', 'needs_review'] } },
  { label: 'Automations',     filter: { categories: ['automation'] } },
  { label: 'Invoices',        filter: { categories: ['invoice'] } },
  { label: 'Overdue',         filter: { statuses: ['overdue'] } },
]

const ALL_CATEGORIES: EventCategory[] = [
  'automation','invoice','reminder','task','review','alert','collection','followup',
]
const ALL_STATUSES: EventStatus[] = [
  'scheduled','in_progress','completed','failed',
  'received','due_soon','overdue','needs_review','resolved',
]

function isDefaultFilters(f: FilterState) {
  return f.categories.length === 0 && f.statuses.length === 0
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const [moreOpen, setMoreOpen] = useState(false)
  const hasActive = !isDefaultFilters(filters)

  function applyQuick(partial: Partial<FilterState>) {
    onChange({ ...DEFAULT_FILTERS, ...partial })
  }

  function toggleCategory(cat: EventCategory) {
    const next = filters.categories.includes(cat)
      ? filters.categories.filter(c => c !== cat)
      : [...filters.categories, cat]
    onChange({ ...filters, categories: next })
  }

  function toggleStatus(st: EventStatus) {
    const next = filters.statuses.includes(st)
      ? filters.statuses.filter(s => s !== st)
      : [...filters.statuses, st]
    onChange({ ...filters, statuses: next })
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        {QUICK_FILTERS.map(qf => {
          const isActive = JSON.stringify({ categories: filters.categories, statuses: filters.statuses })
            === JSON.stringify({ categories: qf.filter.categories ?? [], statuses: qf.filter.statuses ?? [] })
          return (
            <button
              key={qf.label}
              onClick={() => applyQuick(qf.filter)}
              className={`px-3 py-1 rounded-full border text-[11px] font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                  : 'border-border-default bg-surface text-text-secondary hover:border-accent hover:text-accent'
              }`}
            >
              {qf.label}
            </button>
          )
        })}

        <button
          onClick={() => setMoreOpen(v => !v)}
          className="flex items-center gap-1 px-3 py-1 rounded-full border border-border-default bg-surface text-[11px] font-medium text-text-secondary hover:border-accent hover:text-accent transition-colors whitespace-nowrap"
        >
          More <RiArrowDownSLine size={12} className={moreOpen ? 'rotate-180' : ''} />
        </button>

        {hasActive && (
          <button
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-text-tertiary hover:text-text-primary transition-colors whitespace-nowrap"
          >
            <RiCloseLine size={12} /> Clear
          </button>
        )}
      </div>

      {/* More popover */}
      {moreOpen && (
        <div className="bg-surface rounded-xl border border-border-default shadow-md p-4 space-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary mb-2">Category</p>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map(cat => {
                const on = filters.categories.includes(cat)
                return (
                  <button key={cat} onClick={() => toggleCategory(cat)}
                    className={`px-2.5 py-1 rounded-full border text-[11px] capitalize transition-colors ${
                      on ? 'border-accent bg-[var(--accent-light)] text-accent'
                         : 'border-border-subtle text-text-secondary hover:border-border-default'
                    }`}>
                    {cat}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary mb-2">Status</p>
            <div className="flex flex-wrap gap-2">
              {ALL_STATUSES.map(st => {
                const on = filters.statuses.includes(st)
                return (
                  <button key={st} onClick={() => toggleStatus(st)}
                    className={`px-2.5 py-1 rounded-full border text-[11px] capitalize transition-colors ${
                      on ? 'border-accent bg-[var(--accent-light)] text-accent'
                         : 'border-border-subtle text-text-secondary hover:border-border-default'
                    }`}>
                    {st.replace('_', ' ')}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Wire into `calendar/page.tsx`**

```tsx
// Add import:
import { FilterBar } from '@/components/schedule/FilterBar'

// Replace FilterBar placeholder:
<FilterBar
  filters={activeFilters}
  onChange={setActiveFilters}
/>
```

- [ ] **Step 3: Verify in browser**

Navigate to `/calendar`. Quick filter chips appear. Clicking "Automations" highlights it. Clicking "More" opens the popover with category + status groups. "Clear" appears when a filter is active and resets on click.

- [ ] **Step 4: Commit**

```bash
git add src/components/schedule/FilterBar.tsx src/app/(app)/calendar/page.tsx
git commit -m "feat(schedule): add FilterBar with quick chips and More popover"
```

---

## Task 6: EventModal

**Files:**
- Create: `src/components/schedule/EventModal.tsx`

Build this before AgendaView/WeekView so both can use it.

- [ ] **Step 1: Create the component**

```tsx
// src/components/schedule/EventModal.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { RiCloseLine, RiArrowDownSLine, RiArrowRightLine } from '@remixicon/react'
import {
  type ScheduleEvent,
  CATEGORY_CONFIG, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
} from './scheduleData'

interface EventModalProps {
  event:   ScheduleEvent
  onClose: () => void
  triggerRef?: React.RefObject<HTMLElement>  // for focus restoration
}

export function EventModal({ event, onClose, triggerRef }: EventModalProps) {
  const closeRef      = useRef<HTMLButtonElement>(null)
  const [historyOpen, setHistoryOpen] = useState(false)

  const catCfg = CATEGORY_CONFIG[event.category]
  const stCfg  = STATUS_COLOR[event.status]

  // Focus trap + Esc close
  useEffect(() => {
    closeRef.current?.focus()
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  function close() {
    onClose()
    setTimeout(() => triggerRef?.current?.focus(), 0)
  }

  // Format datetime
  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit',
    })

  const relatedLabel = event.relatedEntity
    ? `Open ${event.relatedEntity.type}`
    : null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
        onClick={close}
        aria-hidden="true"
      />

      {/* Modal — centered on desktop, bottom sheet on mobile */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        className={[
          'fixed z-50 bg-surface shadow-2xl border border-border-default',
          // Mobile: bottom sheet
          'bottom-0 left-0 right-0 rounded-t-2xl max-h-[90vh] overflow-y-auto',
          // Desktop: centered
          'sm:bottom-auto sm:left-1/2 sm:-translate-x-1/2 sm:top-1/2 sm:-translate-y-1/2',
          'sm:rounded-2xl sm:w-full sm:max-w-lg',
        ].join(' ')}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-5 pb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: catCfg.bg, color: catCfg.color }}
            >
              {catCfg.icon}
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
              {catCfg.label}
            </span>
          </div>
          <button
            ref={closeRef}
            onClick={close}
            aria-label="Close"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0"
          >
            <RiCloseLine size={16} />
          </button>
        </div>

        <div className="px-5 pb-5 space-y-4">
          {/* Title + status + time */}
          <div>
            <h2 id="event-modal-title" className="text-[20px] font-bold text-text-primary leading-snug" style={{ letterSpacing: '-0.02em' }}>
              {event.title}
            </h2>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                style={{ color: stCfg.color, background: stCfg.bg }}
              >
                {STATUS_LABEL[event.status]}
              </span>
              {event.severity && event.severity !== 'low' && (
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: SEVERITY_COLOR[event.severity] }}
                  aria-label={`Severity: ${event.severity}`}
                />
              )}
              <span className="text-[11px] text-text-tertiary">{fmtDate(event.datetimeStart)}</span>
            </div>
          </div>

          {/* Summary (plain-English) */}
          {event.summary && (
            <p className="text-[14px] text-text-primary leading-relaxed">{event.summary}</p>
          )}

          {/* Primary action — high prominence */}
          {event.action && (
            <Link
              href={event.action.href}
              onClick={close}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:brightness-110"
              style={{ background: 'linear-gradient(135deg, var(--accent), #3B82F6)' }}
            >
              {event.action.label}
              <RiArrowRightLine size={14} />
            </Link>
          )}

          {/* Why / metadata */}
          {(event.why || event.source || event.actor || event.owner) && (
            <div className="rounded-xl bg-surface-sunken border border-border-subtle p-3.5 space-y-1.5">
              {event.why && (
                <p className="text-[12px] text-text-secondary">{event.why}</p>
              )}
              {event.source && (
                <p className="text-[11px] text-text-tertiary">Source: {event.source}</p>
              )}
              {event.actor && (
                <p className="text-[11px] text-text-tertiary">Actor: {event.actor}</p>
              )}
              {event.owner && (
                <p className="text-[11px] text-text-tertiary">Owner: {event.owner}</p>
              )}
            </div>
          )}

          {/* Related records */}
          {(event.relatedEntity || event.href) && (
            <div className="flex items-center gap-3 flex-wrap">
              {relatedLabel && event.href && (
                <Link
                  href={event.href}
                  onClick={close}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0891B2] hover:text-[#0E7490] transition-colors"
                >
                  {relatedLabel} <RiArrowRightLine size={12} />
                </Link>
              )}
            </div>
          )}

          {/* Status history (collapsed) */}
          <div>
            <button
              onClick={() => setHistoryOpen(v => !v)}
              className="flex items-center gap-1 text-[11px] text-text-tertiary hover:text-text-primary transition-colors"
            >
              Show status history
              <RiArrowDownSLine size={13} className={historyOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
            </button>
            {historyOpen && (
              <div className="mt-2 space-y-1.5 pl-2 border-l-2 border-border-subtle">
                <p className="text-[11px] text-text-tertiary italic">Status history will appear here when connected to live data.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 2: Wire `openEventId` into the page shell**

In `calendar/page.tsx`, add at the bottom of the JSX (before the closing `</div>`):

```tsx
// Add imports:
import { EventModal } from '@/components/schedule/EventModal'

// Add before closing div:
{openEventId && (() => {
  const ev = allEvents.find(e => e.id === openEventId)
  return ev ? (
    <EventModal event={ev} onClose={() => setOpenEventId(null)} />
  ) : null
})()}
```

- [ ] **Step 3: Add a temporary test button to verify modal**

Temporarily add below the SummaryStrip in `calendar/page.tsx`:

```tsx
<button
  onClick={() => setOpenEventId('se1')}
  className="text-[11px] text-accent underline"
>
  Test modal (se1)
</button>
```

- [ ] **Step 4: Verify in browser**

Navigate to `/calendar`. Click "Test modal (se1)". Expected: overlay appears with "Invoice Approval failed" title, Failed status badge, plain-English summary, gradient "View run history" action button, "Why" metadata panel. `Esc` closes it. Remove the test button after verifying.

- [ ] **Step 5: Remove test button and commit**

```bash
git add src/components/schedule/EventModal.tsx src/app/(app)/calendar/page.tsx
git commit -m "feat(schedule): add EventModal centered overlay with focus management"
```

---

## Task 7: AgendaView

**Files:**
- Create: `src/components/schedule/AgendaView.tsx`

- [ ] **Step 1: Create the component**

```tsx
// src/components/schedule/AgendaView.tsx
'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import {
  RiArrowRightLine, RiArrowDownSLine, RiFlashlightLine,
} from '@remixicon/react'
import {
  groupAgendaEvents, CATEGORY_CONFIG, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
  type ScheduleEvent, type AgendaGroup, type AgendaGroupKey,
} from './scheduleData'

interface AgendaViewProps {
  events:         ScheduleEvent[]
  selectedDate:   Date
  onOpenEvent:    (id: string) => void
  offRange?:      boolean   // true when selectedDate is not "today's week"
}

const UPCOMING_PAGE = 10

function AgendaEventRow({
  event, onOpenEvent,
}: { event: ScheduleEvent; onOpenEvent: (id: string) => void }) {
  const rowRef = useRef<HTMLDivElement>(null)
  const catCfg = CATEGORY_CONFIG[event.category]
  const stCfg  = STATUS_COLOR[event.status]

  return (
    <div
      ref={rowRef}
      onClick={() => onOpenEvent(event.id)}
      className="flex items-start gap-3 px-4 py-3.5 hover:bg-teal-50 cursor-pointer transition-colors group"
    >
      {/* Category icon */}
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: catCfg.bg, color: catCfg.color }}
      >
        {catCfg.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[14px] font-semibold text-text-primary leading-snug">{event.title}</p>
          <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
            <span
              className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
              style={{ color: stCfg.color, background: stCfg.bg }}
            >
              {STATUS_LABEL[event.status]}
            </span>
            {event.severity && event.severity !== 'low' && (
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: SEVERITY_COLOR[event.severity] }}
              />
            )}
          </div>
        </div>

        {event.summary && (
          <p className="text-[12px] text-text-secondary mt-0.5 leading-snug">{event.summary}</p>
        )}

        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {event.source && <span className="text-[11px] text-text-tertiary">{event.source}</span>}
          {event.time   && <span className="text-[11px] text-text-tertiary">· {event.time}</span>}
          {event.actor  && <span className="text-[11px] text-text-tertiary">· {event.actor}</span>}
        </div>

        {/* Action link — always visible on mobile, hover-reveal on desktop */}
        {event.action && (
          <Link
            href={event.action.href}
            onClick={e => e.stopPropagation()}
            className="inline-flex items-center gap-0.5 mt-1.5 text-[11px] font-semibold text-[#0891B2] hover:text-[#0E7490] transition-colors sm:opacity-0 sm:group-hover:opacity-100"
          >
            {event.action.label} <RiArrowRightLine size={11} />
          </Link>
        )}
      </div>
    </div>
  )
}

function GroupHeader({ group, offRange }: { group: AgendaGroup; offRange?: boolean }) {
  const isAttention = group.key === 'needs_attention'
  return (
    <div className={[
      'px-4 py-2 flex items-center gap-2 border-b',
      isAttention
        ? 'bg-red-50/60 border-red-100'
        : 'bg-surface-sunken border-border-subtle',
    ].join(' ')}>
      {isAttention && (
        <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 animate-pulse" />
      )}
      {group.key === 'now' && (
        <span className="w-2 h-2 rounded-full bg-[var(--accent)] flex-shrink-0 animate-pulse" />
      )}
      <p className={`text-[10px] font-bold uppercase tracking-wider ${isAttention ? 'text-red-600' : 'text-text-tertiary'}`}>
        {group.label}
        {isAttention && offRange && (
          <span className="ml-1.5 font-normal normal-case tracking-normal text-red-500">
            (from other dates)
          </span>
        )}
      </p>
      <span className={`text-[10px] font-medium ${isAttention ? 'text-red-500' : 'text-text-tertiary'}`}>
        · {group.events.length}
      </span>
    </div>
  )
}

export function AgendaView({ events, selectedDate, onOpenEvent, offRange }: AgendaViewProps) {
  const [showCompleted, setShowCompleted]     = useState(false)
  const [upcomingCount, setUpcomingCount]     = useState(UPCOMING_PAGE)

  const groups = groupAgendaEvents(events, new Date())

  const mainGroups     = groups.filter(g => g.key !== 'completed_recently')
  const completedGroup = groups.find(g => g.key === 'completed_recently')

  if (groups.length === 0) {
    return (
      <div className="bg-surface rounded-xl border border-border-default flex flex-col items-center justify-center py-16 px-8 text-center">
        <RiFlashlightLine size={32} className="text-text-tertiary mb-3" />
        <p className="text-[14px] font-semibold text-text-primary mb-1">Nothing scheduled for this period</p>
        <p className="text-[12px] text-text-secondary mb-4">There are no automations, invoices, or reminders in this timeframe.</p>
        <div className="flex items-center gap-3">
          <Link href="/flows/new" className="text-[12px] font-semibold text-[var(--accent)] hover:underline">
            Create automation →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {mainGroups.map(group => (
        <div key={group.key} className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <GroupHeader group={group} offRange={offRange && group.key === 'needs_attention'} />
          <div className="divide-y divide-border-subtle">
            {(group.key === 'upcoming'
              ? group.events.slice(0, upcomingCount)
              : group.events
            ).map(ev => (
              <AgendaEventRow key={ev.id} event={ev} onOpenEvent={onOpenEvent} />
            ))}
          </div>
          {group.key === 'upcoming' && group.events.length > upcomingCount && (
            <div className="px-4 py-3 border-t border-border-subtle">
              <button
                onClick={() => setUpcomingCount(c => c + UPCOMING_PAGE)}
                className="text-[12px] font-medium text-text-secondary hover:text-accent transition-colors"
              >
                Show {Math.min(UPCOMING_PAGE, group.events.length - upcomingCount)} more
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Completed Recently — separated with divider */}
      {completedGroup && (
        <>
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px bg-border-subtle" />
            <button
              onClick={() => setShowCompleted(v => !v)}
              className="flex items-center gap-1 text-[11px] text-text-tertiary hover:text-text-primary transition-colors whitespace-nowrap"
            >
              {showCompleted ? 'Hide' : 'Show'} completed ({completedGroup.events.length})
              <RiArrowDownSLine size={12} className={showCompleted ? 'rotate-180' : ''} />
            </button>
            <div className="flex-1 h-px bg-border-subtle" />
          </div>

          {showCompleted && (
            <div className="bg-surface rounded-xl border border-border-subtle overflow-hidden opacity-60">
              <GroupHeader group={completedGroup} />
              <div className="divide-y divide-border-subtle">
                {completedGroup.events.map(ev => (
                  <AgendaEventRow key={ev.id} event={ev} onOpenEvent={onOpenEvent} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Wire into `calendar/page.tsx`**

```tsx
// Add import:
import { AgendaView } from '@/components/schedule/AgendaView'

// Replace agenda placeholder:
{activeView === 'agenda' && (
  <AgendaView
    events={visibleEvents}
    selectedDate={selectedDate}
    onOpenEvent={setOpenEventId}
    offRange={searchQuery !== ''}
  />
)}
```

- [ ] **Step 3: Verify in browser**

Navigate to `/calendar` (defaults to Agenda). Expected:
- "Needs Attention" group at top with red header — contains `se1` (Invoice Approval failed) and `se2` (Bright Realty overdue) and `se9` (high error rate)
- "Now" group shows `se3` (Permit Filing, in_progress)
- "Later Today" shows `se4` (Timesheet due)
- "Upcoming" shows future events
- "Completed Recently" hidden behind toggle; toggle reveals `se8` and `se10`
- Clicking any row opens the EventModal

- [ ] **Step 4: Commit**

```bash
git add src/components/schedule/AgendaView.tsx src/app/(app)/calendar/page.tsx
git commit -m "feat(schedule): add AgendaView with 7 groups, grouping logic, and modal trigger"
```

---

## Task 8: WeekView

**Files:**
- Create: `src/components/schedule/WeekView.tsx`

- [ ] **Step 1: Create the component**

```tsx
// src/components/schedule/WeekView.tsx
'use client'

import { useMemo, useState } from 'react'
import { RiCloseLine } from '@remixicon/react'
import {
  type ScheduleEvent, type EventSeverity,
  CATEGORY_CONFIG, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
} from './scheduleData'

interface WeekViewProps {
  events:       ScheduleEvent[]
  selectedDate: Date
  onOpenEvent:  (id: string) => void
  onDaySelect:  (date: Date) => void
}

function getWeekDays(anchor: Date): Date[] {
  const d   = new Date(anchor)
  const dow = d.getDay()
  const diff = dow === 0 ? -6 : 1 - dow   // Monday start
  d.setDate(d.getDate() + diff)
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(d)
    day.setDate(d.getDate() + i)
    return day
  })
}

function daySeverity(events: ScheduleEvent[]): EventSeverity | null {
  if (events.some(e => e.severity === 'critical')) return 'critical'
  if (events.some(e => e.severity === 'high'))     return 'high'
  if (events.some(e => e.severity === 'medium'))   return 'medium'
  if (events.length > 0)                           return 'low'
  return null
}

const DOT_CLASS: Record<EventSeverity, string> = {
  critical: 'bg-red-500',
  high:     'bg-orange-400',
  medium:   'bg-amber-400',
  low:      'bg-[var(--accent)]',
}

const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

export function WeekView({ events, selectedDate, onOpenEvent, onDaySelect }: WeekViewProps) {
  const today   = new Date().toISOString().slice(0, 10)
  const selStr  = selectedDate.toISOString().slice(0, 10)
  const [drawerDate, setDrawerDate] = useState<string | null>(null)

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate])

  // Group events by date string
  const byDate = useMemo(() => {
    const map: Record<string, ScheduleEvent[]> = {}
    for (const ev of events) {
      const d = ev.datetimeStart.slice(0, 10)
      ;(map[d] ??= []).push(ev)
    }
    return map
  }, [events])

  // Sort within column: critical/high first, then timed, then untimed
  function sortColumn(evs: ScheduleEvent[]): ScheduleEvent[] {
    return [...evs].sort((a, b) => {
      const sevOrder = { critical: 3, high: 2, medium: 1, low: 0 }
      const sa = sevOrder[a.severity ?? 'low'] ?? 0
      const sb = sevOrder[b.severity ?? 'low'] ?? 0
      if (sb !== sa) return sb - sa
      if (a.time && b.time) return a.time.localeCompare(b.time)
      if (a.time) return -1
      if (b.time) return  1
      return 0
    })
  }

  // "Needs attention" items — pinned above the grid
  const attentionItems = events.filter(e => e.urgent || e.status === 'overdue' || e.status === 'failed')

  const CARD_LIMIT = 5

  return (
    <div className="space-y-3">
      {/* Needs Attention pinned strip */}
      {attentionItems.length > 0 && (
        <div className="bg-red-50/60 rounded-xl border border-red-100 px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 mb-2">
            Needs Attention · {attentionItems.length}
          </p>
          <div className="space-y-1">
            {attentionItems.map(ev => (
              <button
                key={ev.id}
                onClick={() => onOpenEvent(ev.id)}
                className="w-full text-left flex items-center gap-2 text-[12px] hover:text-accent transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                <span className="font-medium text-text-primary truncate">{ev.title}</span>
                <span className="text-text-tertiary ml-auto flex-shrink-0">{STATUS_LABEL[ev.status]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 7-column grid */}
      <div className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="grid grid-cols-7 divide-x divide-border-subtle">
          {weekDays.map((day, idx) => {
            const dateStr  = day.toISOString().slice(0, 10)
            const dayEvs   = sortColumn(byDate[dateStr] ?? [])
            const isToday  = dateStr === today
            const isSel    = dateStr === selStr
            const sev      = daySeverity(dayEvs)
            const overflow = dayEvs.length > CARD_LIMIT

            // Severity bar segments
            const critCount = dayEvs.filter(e => e.severity === 'critical').length
            const highCount = dayEvs.filter(e => e.severity === 'high').length
            const lowCount  = dayEvs.length - critCount - highCount

            return (
              <div key={dateStr} className="flex flex-col min-h-[320px]">
                {/* Column header */}
                <button
                  onClick={() => { onDaySelect(day); setDrawerDate(null) }}
                  className={[
                    'px-2 py-2.5 text-center border-b border-border-subtle transition-colors',
                    isToday ? 'bg-[var(--accent-light)]' : isSel ? 'ring-2 ring-inset ring-accent bg-surface' : 'hover:bg-surface-sunken',
                  ].join(' ')}
                >
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${isToday ? 'text-accent' : 'text-text-tertiary'}`}>
                    {DAY_LABELS[idx]}
                  </p>
                  <p className={`text-[14px] font-semibold tabular-nums ${isToday ? 'text-accent' : 'text-text-primary'}`} style={{ letterSpacing: '-0.02em' }}>
                    {day.getDate()}
                  </p>
                  {/* Severity bar */}
                  {sev && (
                    <div className="flex rounded-full overflow-hidden h-1 mt-1 mx-1 gap-px">
                      {critCount > 0 && <div className="bg-red-500 flex-1" />}
                      {highCount > 0 && <div className="bg-orange-400 flex-1" />}
                      {lowCount  > 0 && <div className="bg-[var(--accent)] flex-1 opacity-40" />}
                    </div>
                  )}
                </button>

                {/* Event cards */}
                <div className="flex-1 p-1.5 space-y-1 overflow-hidden">
                  {dayEvs.slice(0, CARD_LIMIT).map(ev => {
                    const catCfg = CATEGORY_CONFIG[ev.category]
                    const hasSev = ev.severity === 'critical' || ev.severity === 'high'
                    return (
                      <button
                        key={ev.id}
                        onClick={() => onOpenEvent(ev.id)}
                        className={[
                          'w-full text-left rounded-lg px-2 py-1.5 transition-colors hover:opacity-80',
                          'border-l-2',
                        ].join(' ')}
                        style={{
                          background:   catCfg.bg,
                          borderColor:  hasSev ? SEVERITY_COLOR[ev.severity!] : catCfg.color,
                        }}
                      >
                        {ev.time && (
                          <p className="text-[9px] font-semibold text-text-tertiary mb-0.5">{ev.time}</p>
                        )}
                        <p className="text-[11px] font-semibold text-text-primary truncate leading-snug">{ev.title}</p>
                      </button>
                    )
                  })}

                  {overflow && (
                    <button
                      onClick={() => setDrawerDate(d => d === dateStr ? null : dateStr)}
                      className="w-full text-left px-2 py-1 text-[10px] font-medium text-text-tertiary hover:text-accent transition-colors"
                    >
                      +{dayEvs.length - CARD_LIMIT} more
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Day detail drawer */}
      {drawerDate && (() => {
        const dayEvs = sortColumn(byDate[drawerDate] ?? [])
        const day    = new Date(drawerDate + 'T12:00:00')
        return (
          <div className="bg-surface rounded-xl border border-border-default overflow-hidden">
            <div className="px-4 py-3 border-b border-border-subtle bg-surface-sunken flex items-center justify-between">
              <p className="text-[13px] font-semibold text-text-primary">
                {day.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                <span className="text-text-tertiary font-normal ml-2">· {dayEvs.length} events</span>
              </p>
              <button onClick={() => setDrawerDate(null)} className="w-6 h-6 flex items-center justify-center rounded text-text-tertiary hover:text-text-primary">
                <RiCloseLine size={14} />
              </button>
            </div>
            <div className="divide-y divide-border-subtle max-h-80 overflow-y-auto">
              {dayEvs.map(ev => {
                const catCfg = CATEGORY_CONFIG[ev.category]
                const stCfg  = STATUS_COLOR[ev.status]
                return (
                  <button
                    key={ev.id}
                    onClick={() => { onOpenEvent(ev.id); setDrawerDate(null) }}
                    className="w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-teal-50 transition-colors"
                  >
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: catCfg.bg, color: catCfg.color }}>
                      {catCfg.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-text-primary truncate">{ev.title}</p>
                      {ev.time && <p className="text-[11px] text-text-tertiary mt-0.5">{ev.time}</p>}
                    </div>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0" style={{ color: stCfg.color, background: stCfg.bg }}>
                      {STATUS_LABEL[ev.status]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
```

- [ ] **Step 2: Wire into `calendar/page.tsx`**

```tsx
// Add import:
import { WeekView } from '@/components/schedule/WeekView'

// Replace week placeholder:
{activeView === 'week' && (
  <WeekView
    events={visibleEvents}
    selectedDate={selectedDate}
    onOpenEvent={setOpenEventId}
    onDaySelect={(date) => {
      setSelectedDate(date)
      setCalYear(date.getFullYear())
      setCalMonth(date.getMonth())
    }}
  />
)}
```

- [ ] **Step 3: Verify in browser**

Switch to Week view. Expected: 7-column grid, today's column teal-tinted, severity bars visible, event cards with left-border color. "Needs Attention" pinned strip above grid shows urgent events. Clicking a card opens EventModal. "+N more" triggers the day drawer below the grid.

- [ ] **Step 4: Commit**

```bash
git add src/components/schedule/WeekView.tsx src/app/(app)/calendar/page.tsx
git commit -m "feat(schedule): add WeekView with 7-column card stack and day detail drawer"
```

---

## Task 9: RightRail + wire everything together

**Files:**
- Create: `src/components/schedule/RightRail.tsx`
- Modify: `src/app/(app)/calendar/page.tsx`

- [ ] **Step 1: Create RightRail**

```tsx
// src/components/schedule/RightRail.tsx
'use client'

import Link from 'next/link'
import { RiArrowRightLine } from '@remixicon/react'
import {
  type ScheduleEvent,
  CATEGORY_CONFIG, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
} from './scheduleData'

interface RightRailProps {
  events:      ScheduleEvent[]
  onOpenEvent: (id: string) => void
}

export function RightRail({ events, onOpenEvent }: RightRailProps) {
  const urgent   = events.filter(e => e.urgent || e.status === 'overdue' || e.status === 'failed').slice(0, 5)
  const upcoming = events
    .filter(e => {
      const start = new Date(e.datetimeStart)
      const now   = new Date()
      return start > now && !e.urgent && e.status !== 'overdue' && e.status !== 'failed'
    })
    .sort((a, b) => new Date(a.datetimeStart).getTime() - new Date(b.datetimeStart).getTime())
    .slice(0, 6)

  function fmtDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="space-y-4">
      {/* Urgent items */}
      {urgent.length > 0 && (
        <div className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-4 py-2.5 border-b border-red-100 bg-red-50/50">
            <p className="text-[10px] font-bold uppercase tracking-wider text-red-600">
              Needs attention · {urgent.length}
            </p>
          </div>
          <div className="divide-y divide-border-subtle">
            {urgent.map(ev => {
              const catCfg = CATEGORY_CONFIG[ev.category]
              return (
                <button
                  key={ev.id}
                  onClick={() => onOpenEvent(ev.id)}
                  className="w-full text-left flex items-center gap-2.5 px-4 py-3 hover:bg-teal-50 transition-colors group"
                >
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: catCfg.bg, color: catCfg.color }}>
                    {catCfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-text-primary truncate">{ev.title}</p>
                    {ev.severity && ev.severity !== 'low' && (
                      <p className="text-[10px] font-semibold mt-0.5" style={{ color: SEVERITY_COLOR[ev.severity] }}>
                        {ev.severity}
                      </p>
                    )}
                  </div>
                  <RiArrowRightLine size={12} className="text-text-tertiary group-hover:text-accent flex-shrink-0 transition-colors" />
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Upcoming events */}
      {upcoming.length > 0 && (
        <div className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-4 py-2.5 border-b border-border-subtle bg-surface-sunken">
            <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">Coming up</p>
          </div>
          <div className="divide-y divide-border-subtle">
            {upcoming.map(ev => {
              const catCfg = CATEGORY_CONFIG[ev.category]
              const stCfg  = STATUS_COLOR[ev.status]
              return (
                <button
                  key={ev.id}
                  onClick={() => onOpenEvent(ev.id)}
                  className="w-full text-left flex items-center gap-2.5 px-4 py-3 hover:bg-teal-50 transition-colors"
                >
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: catCfg.bg, color: catCfg.color }}>
                    {catCfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-text-primary truncate">{ev.title}</p>
                    <p className="text-[10px] text-text-tertiary mt-0.5">{fmtDate(ev.datetimeStart)}</p>
                  </div>
                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0" style={{ color: stCfg.color, background: stCfg.bg }}>
                    {STATUS_LABEL[ev.status]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Replace the right-rail placeholder in `calendar/page.tsx`**

```tsx
// Add import:
import { RightRail } from '@/components/schedule/RightRail'

// Replace right-rail placeholder div:
<RightRail
  events={visibleEvents}
  onOpenEvent={setOpenEventId}
/>
```

- [ ] **Step 3: Verify full page in browser**

Navigate to `/calendar`. Expected:
- **Agenda view:** full group stream with Needs Attention, Now, Later Today, events cards, modal on click
- **Week view:** 7 columns, severity bars, modal on click, day drawer on "+N more"
- **Month view (left):** compact grid, click jumps to Agenda
- **Right rail (desktop):** mini MonthView + urgent panel + coming-up list
- **SummaryStrip + FilterBar:** chips update filter state, "Clear" resets
- **Search:** expands inline, filters events across all views
- **EventModal:** opens for any event across all surfaces, Esc closes, focus returns

- [ ] **Step 4: Commit**

```bash
git add src/components/schedule/RightRail.tsx src/app/(app)/calendar/page.tsx
git commit -m "feat(schedule): add RightRail and complete Schedule Center integration"
```

---

## Task 10: Empty states and polish

**Files:**
- Modify: `src/components/schedule/AgendaView.tsx`
- Modify: `src/components/schedule/WeekView.tsx`

- [ ] **Step 1: Add "no filter results" empty state to AgendaView**

In `AgendaView.tsx`, update the empty-state block to distinguish between "no events at all" vs "no filter results":

```tsx
// Update the early-return check in AgendaView:
if (groups.length === 0) {
  const hasFilters = events.length === 0  // no events passed at all
  return (
    <div className="bg-surface rounded-xl border border-border-default flex flex-col items-center justify-center py-16 px-8 text-center">
      <RiFlashlightLine size={32} className="text-text-tertiary mb-3" />
      {hasFilters ? (
        <>
          <p className="text-[14px] font-semibold text-text-primary mb-1">No results for these filters</p>
          <p className="text-[12px] text-text-secondary mb-4">Try removing a filter or clearing them all.</p>
        </>
      ) : (
        <>
          <p className="text-[14px] font-semibold text-text-primary mb-1">Nothing scheduled for this period</p>
          <p className="text-[12px] text-text-secondary mb-4">No automations, invoices, or reminders in this timeframe.</p>
        </>
      )}
      <div className="flex items-center gap-4">
        <Link href="/flows/new" className="text-[12px] font-semibold text-[var(--accent)] hover:underline">
          Create automation →
        </Link>
        <Link href="/integrations" className="text-[12px] text-text-secondary hover:text-text-primary transition-colors">
          Connect an app →
        </Link>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify empty states**

In browser: open "More" in FilterBar, select a category with no demo events (e.g., "followup"). Expected: "No results for these filters" message appears. Clear filter → events return.

- [ ] **Step 3: Final commit**

```bash
git add src/components/schedule/AgendaView.tsx
git commit -m "feat(schedule): add empty states for filter misses and empty ranges"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task |
|---|---|
| Agenda view with 7 groups | Task 7 |
| Week view 7-column card stack | Task 8 |
| Month view navigation grid | Task 2 |
| SummaryStrip with semantic chips | Task 4 |
| FilterBar with quick chips + More | Task 5 |
| EventModal centered/bottom-sheet | Task 6 |
| RightRail urgent + upcoming | Task 9 |
| ScheduleEvent type + all fields | Task 1 |
| `deriveSelectedRange` helper | Task 1 |
| `groupAgendaEvents` helper | Task 1 |
| `filterEvents` helper | Task 1 |
| Category/status config with colors | Task 1 |
| Demo events (10 varied entries) | Task 1 |
| Page shell owns all state | Task 3 |
| Calendar sync UI removed | Task 3 (not imported) |
| Needs Attention pinned + "from other dates" label | Task 7 |
| Severity sort in Needs Attention | Task 1 (`groupAgendaEvents`) |
| Completed Recently toggle + divider | Task 7 |
| Week column severity bar (3-segment) | Task 8 |
| Week day header click → updates right rail | Task 8 (`onDaySelect`) |
| Week "+N more" → day drawer | Task 8 |
| Month click → switches to Agenda | Task 3 (`handleDayClick`) |
| Search: expands inline, restores state | Task 3 |
| "Showing results in Agenda" label | Task 3 |
| EventModal: primary action high | Task 6 |
| EventModal: plain-English summary | Task 6 |
| EventModal: related link "Open [type]" | Task 6 |
| EventModal: status history collapsed | Task 6 |
| EventModal: Esc, focus restore | Task 6 |
| Empty states: 4 scenarios | Task 10 + Task 7 |
| `linkLabel` on TriageItem | Already shipped |

**Type consistency check:** `ScheduleEvent` defined in Task 1, used in Tasks 2–9 — all field names match (`datetimeStart`, `urgent`, `relatedEntity`, `action`, `severity`). `FilterState` defined in Task 1, used in Tasks 4, 5, 3. `AgendaGroup` / `AgendaGroupKey` defined in Task 1, used in Task 7.

**Placeholder scan:** No TBDs. Status history in EventModal notes "will appear here when connected to live data" — intentional for demo mode. All other code blocks are complete.
