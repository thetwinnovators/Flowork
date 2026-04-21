# Schedule Center — Design Spec
**Date:** 2026-04-21
**Feature:** Schedule Center (replaces `/calendar`)
**Status:** Approved, ready for implementation planning

---

## Overview

Replace the existing month-grid calendar at `/calendar` with a time-aware operational hub called **Schedule Center**. The nav label stays "Schedule"; the page title is "Schedule Center."

The page answers four questions within 5 seconds of landing:
- What is happening today?
- What needs attention right now?
- What is coming up next?
- Is anything overdue or failed?

It is not a traditional calendar. It is an agenda-first, context-rich, action-oriented view of time-based operational signals across automations, invoices, reminders, tasks, and alerts.

---

## What is removed

- The Google Calendar / Outlook sync modal and all associated OAuth flow, connected-account state, and sync integration UI. Calendar sync is out of scope for this page entirely.

---

## Architecture: Approach B — page shell + focused components

**Route:** stays at `src/app/(app)/calendar/page.tsx` — URL remains `/calendar`.

**File structure:**

```
src/app/(app)/calendar/page.tsx          — thin page shell, owns all shared state
src/components/schedule/
  scheduleData.ts                         — ScheduleEvent type, category config, demo data
  AgendaView.tsx                          — chronological stream with group headers
  WeekView.tsx                            — 7-column card-stack week layout
  MonthView.tsx                           — compact month grid for navigation
  SummaryStrip.tsx                        — glanceable chips derived from selectedRange
  FilterBar.tsx                           — quick filter chips + "More" popover + search state
  EventModal.tsx                          — centered detail modal (bottom sheet on mobile)
```

---

## Page shell — state ownership

The page shell owns all cross-view state. Child components receive props; no cross-component shared state outside the shell.

```ts
activeView:     'agenda' | 'week' | 'month'
selectedDate:   Date                          // anchor date; defaults to today
selectedRange:  { start: Date; end: Date }    // derived from selectedDate + activeView
activeFilters:  FilterState                   // { categories, statuses, dateRange }
searchQuery:    string
openEventId:    string | null                 // drives EventModal
```

`selectedRange` is derived at shell level and passed to SummaryStrip, right rail, and the active view — single source of truth for the visible time window.

---

## Header

```
Schedule Center          [‹] [Today] [›]    [Agenda] [Week] [Month]    🔍    + New automation
```

- View switcher: 3-segment pill control; switches `activeView`
- `‹ ›` arrows + "Today" button: move `selectedDate` by one view-unit (day/week/month); "Today" snaps back to current date
- Search icon: expands an inline search bar overlaying the header subtitle row; collapses on Esc or ✕, restoring `selectedDate`, `activeView`, `activeFilters`, and scroll position
- When search is active and the user was in Week or Month view, show label: *"Showing search results in Agenda"*
- `+ New automation`: links to `/flows/new`

---

## Layout

**Desktop (`xl:`):** two columns — `1fr 300px`
- Left: SummaryStrip + active view
- Right: mini MonthView (date jumping) + urgent items panel + upcoming key events

**Mobile:** single column, stacked — SummaryStrip → FilterBar → active view → right-rail panels below

---

## Data model

### EventCategory
```ts
type EventCategory =
  | 'automation'
  | 'invoice'
  | 'reminder'
  | 'task'
  | 'review'
  | 'alert'
  | 'collection'
  | 'followup'
```

`collection` is a first-class Flowstate concept and stays separate from `task` / `review`.

### EventStatus — three distinct concern groups
```ts
// Business state
type BusinessStatus = 'received' | 'due_soon' | 'overdue'

// Execution state
type ExecutionStatus = 'scheduled' | 'in_progress' | 'completed' | 'failed'

// Triage/resolution state
type TriageStatus = 'needs_review' | 'resolved'

type EventStatus = BusinessStatus | ExecutionStatus | TriageStatus
```

### ScheduleEvent
```ts
interface ScheduleEvent {
  id:             string
  title:          string
  subtitle?:      string
  summary?:       string        // plain-English one-liner: "This invoice reminder failed before it could be sent."
  category:       EventCategory
  eventType:      string        // precise subtype: 'invoice_received' | 'workflow_failed' | 'review_requested' | ...
  status:         EventStatus
  severity?:      'low' | 'medium' | 'high' | 'critical'
  urgent:         boolean       // derived helper: severity === 'high' || severity === 'critical'

  datetimeStart:  string        // ISO 8601 — source of truth
  datetimeEnd?:   string        // ISO 8601 — optional end time

  date?:          string        // YYYY-MM-DD — derived display helper
  time?:          string        // "09:00" — derived display helper

  source?:        string        // "Stripe invoice update"
  why?:           string        // "Payment expected by end of day"
  actor?:         string        // who triggered this
  owner?:         string        // who is responsible

  relatedEntity?: {
    type: 'invoice' | 'workflow' | 'task' | 'review' | 'contact' | 'document'
    id:   string
  }

  action?: {
    label: string
    href:  string
  }

  href?: string                 // link to related record page
}
```

---

## SummaryStrip

A single horizontal row of chips between the header and the active view. Chips are derived from `selectedRange`.

| Chip | Shows when | Label example | Color |
|---|---|---|---|
| Needs attention | count > 0 | `3 need attention` | Red |
| Failed runs | count > 0 | `2 failed runs` | Orange |
| Overdue | count > 0 | `4 overdue invoices` | Amber |
| Due today | count > 0 | `2 due today` | Teal |
| Scheduled | always | `6 scheduled` | Neutral |
| Completed | always | `11 completed` | Gray/muted, placed last |

**Chip logic hierarchy:**
- "Needs attention" = superset: all `urgent: true` items + `status: 'overdue' | 'failed'`
- "Failed runs" and "Overdue" are subsets that narrow within the superset
- Clicking a chip applies it as an `activeFilters` update

**Mobile:** horizontally scrollable, no wrapping.

---

## FilterBar

Renders below SummaryStrip. A lightweight collapsed bar stays visible after first use; expands on demand.

**Quick chips (always visible when expanded):**
`All` · `Needs attention` · `Automations` · `Invoices` · `Today` · `This week` · `Overdue`

**"··· More" popover** — strictly four groups:
1. Category
2. Status
3. Source / App
4. Date Range

All labels in plain language. No admin-panel creep.

**"✕ Clear"** appears only when filters are non-default; resets to `activeFilters` defaults.

Active filters: teal-tinted pills. Inactive: plain bordered chips.

---

## Agenda View (default)

Chronological stream grouped by temporal proximity. Groups rendered top to bottom; empty groups are omitted entirely.

### Group order

1. **Needs Attention** — `urgent: true` OR `status: 'overdue' | 'failed'`
   - Always pinned at top regardless of `selectedDate`
   - When user has navigated to a future week: labeled *"Needs attention from other dates"* with a subtle anchor icon
   - Sort within group: severity descending first, then `datetimeStart` ascending
   - Red/orange left border accent

2. **Now** — events that qualify as current:
   - `status: 'in_progress'` always qualifies
   - Timed events with `datetimeStart` within the next 30 minutes qualify
   - Events that just finished shift to "Completed Recently"
   - Subtle pulsing dot on group label

3. **Later Today** — remaining events on today's date (timed events after "Now" window, untimed events)

4. **Tomorrow** — events on the next calendar day

5. **This Week** — events within the next 7 days beyond tomorrow; sub-grouped by day label ("Wednesday, Apr 22")

6. **Upcoming** — events beyond 7 days; sub-grouped by week ("Week of Apr 28"). Shows 10 items then "Show more" inline.

7. **Completed Recently** — resolved/completed events from the last 48 hours
   - Rendered below a full-width divider
   - Softer gray heading, clearly historical
   - Collapsed by default; "Show completed" toggle

**Within each group (except Needs Attention):** sort by `datetimeStart` ascending, then `severity` descending.

### Event row anatomy
```
[category icon]  Title                             [status badge]  [severity dot]
                 summary (plain-English line)                       [action link →]  ← hover desktop / always mobile
                 source · actor · date+time
```

- Status badge uses the three-concern color grouping
- Severity dot: critical = red, high = orange, medium = amber, low = omitted
- Clicking anywhere on the row sets `openEventId` → opens EventModal
- Action link: hover-reveal on desktop; always visible on mobile

---

## Week View

7-column card-stack layout. Not a time-accurate pixel grid — columns contain stacked event cards.

### Day column header
```
Mon          Tue          Wed …
Apr 21       Apr 22       Apr 23
[severity bar]
```

- Today's column: teal accent background
- Severity bar: 3-segment split (critical · medium · low proportions) — meaningful aggregation, not positional
- Selected day (clicked): distinct accent ring, independent from "today" highlight; updates right rail to show that day's events and narrows SummaryStrip context

### Within each column — ordering
1. High/critical severity items first
2. Timed events, ascending by `datetimeStart` (each shows small `9:00 AM` time label)
3. Untimed events

### Overflow
"+N more" → opens a compact day-detail drawer (slides in from right) listing all events for that day. Does not distort column widths.

### Needs Attention
Pinned row spanning full width above the 7-column grid; same red-tinted treatment as in Agenda.

### Navigation
`‹ ›` arrows move by one week. "Today" snaps to current week.

---

## Month View

Compact navigator — primary purpose is date jumping and pattern spotting, not event reading.

### Day cells
```
[14]          ← date number; today = teal circle
[severity indicator]
```

- Only date number + severity dots (max 3: red = has critical/high, amber = has medium, teal = has low/none)
- One red dot = at least one critical/high item (not just the first event in the cell)
- No event titles in cells
- Days with critical/high events also show a red dot in the top-right corner of the cell

### Interaction
- Clicking a day: sets `selectedDate`, switches `activeView` to `'agenda'`, scrolls agenda to that date's section
- Day shows selected-day state (accent ring) before navigation completes so the tap feels intentional
- Right rail: hovered day (desktop) or selected day (mobile/touch) shows event preview list — clearly secondary, not a full inspection surface

### Navigation
`‹ ›` arrows move by one month. "Today" resets to current month.

---

## Event Modal

Opens when `openEventId` is set. Centered overlay on desktop; bottom sheet (`max-h-[90vh]`, scrollable) on mobile.

**Width:** `max-w-lg`

### Modal layout (top to bottom)
```
[Category icon · Category label]                              [× close]
Title (large, bold)
[Status badge] · [Severity dot + label] · formatted datetime

Summary line  ← plain-English: "This invoice reminder failed before it could be sent."

─────────────────────────────────────────────────────────────
[Primary action button]  ← high visual prominence, near top

─────────────────────────────────────────────────────────────
Why this matters
Source · Actor / Owner

─────────────────────────────────────────────────────────────
Related records (escape hatches):
  Invoice #204 ↗    Workflow: Invoice Approval ↗

─────────────────────────────────────────────────────────────
[Show status history ▾]  ← collapsed; shows 3–5 audit lines
```

**Secondary link** labeled `Open [record type]` derived from `relatedEntity.type` — e.g., "Open invoice", "Open workflow", "Open document". Never generic "View details."

**Mobile:** primary action pinned in a sticky footer at the bottom of the sheet so it never gets buried.

**Keyboard:** `Esc` closes; focus trapped inside while open; `Tab` cycles action buttons and close; focus restores to the originating row on close.

**Accessibility:** `role="dialog"`, `aria-labelledby` wired to modal title, `aria-modal="true"`. Backdrop click closes only when no action is in-flight.

**v2:** previous/next navigation arrows for reviewing events in sequence.

---

## Empty States

### 1. No integrations connected
**Headline:** Nothing to show yet
**Body:** Connect your tools — QuickBooks, Stripe, Gmail — and Schedule Center will automatically surface invoice due dates, workflow runs, reminders, and overdue items.
**CTAs:** `Connect an app →` · `Browse templates →`
**Visual tone:** Setup gap — clear, instructional.

### 2. No activity for selected date range
**Headline:** Nothing scheduled for this period
**Body:** There are no automations, invoices, or reminders in this timeframe.
**CTAs:** `← Previous period` · `Go to today` · `Create automation →`
**Note:** includes a "Go to today" fast-reset alongside the back arrow.

### 3. No items matching active filters
**Headline:** No results for these filters
**Body:** Try removing a filter or clearing them all to see more of your schedule.
**CTA:** `Clear filters` (inline only — no secondary CTA for this transient state)

### 4. Fresh account — no scheduled activity at all
**Headline:** Your schedule is empty
**Body:** Once you set up automations or connect your billing tools, this page will show what's running, what's due, and what needs attention — all in one place.
**CTAs:** `Create your first automation →` · `Connect an app →`
**Visual tone:** First-use invitation — optimistic, value-forward.
**Ghost preview:** faint placeholder event cards hinting at future value (same treatment as the flow canvas empty state).

**Global rule:** no empty calendar chrome (blank grid cells, empty date headers). If there is nothing to show, the grid does not render.

---

## Accessibility

- All statuses readable without color alone (icon + label + color always together)
- Touch targets large enough for mobile interaction
- Events keyboard accessible; modal focus-trapped; Esc closes
- Filters easy to reset; "✕ Clear" always visible when active
- Agenda entries use semantic list structure, screen-reader friendly
- Date navigation understandable and predictable (`aria-live` on date range label)

---

## Mobile Behavior

- Agenda view first by default
- SummaryStrip and FilterBar pinned near top so users can narrow before scrolling
- Event rows: action link always visible (not hover-gated)
- EventModal renders as bottom sheet (max-h-[90vh]) with sticky primary-action footer
- Month view: right rail event preview driven by tap/selection, not hover
- Week view: "+N more" opens day-detail drawer rather than inline expansion

---

## Out of scope (v1)

- Drag-and-drop rescheduling
- Calendar editing workflows
- Google Calendar / Outlook sync
- External calendar export
- Previous/next navigation in EventModal
- Week-row density visual cue (noted for v2)
- Highly customizable visual themes

---

## Open questions (resolved)

| Question | Decision |
|---|---|
| Drawer vs modal vs inline expand for event detail? | Modal (centered overlay / mobile bottom sheet) |
| Keep calendar sync UI? | Removed entirely |
| Architecture: single file vs components vs separate routes? | Approach B — page shell + focused components |
| Should "Needs Attention" always pin? | Yes, with "from other dates" label when off-range |
| Should overdue items always pin? | Yes — they are part of "Needs Attention" |
| Should users create reminders directly on this page? | Deferred to v2 |
