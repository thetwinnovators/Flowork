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

const DAYS   = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']

// Fix 3: DOT_COLOR at module scope — no deps on props/state
const DOT_COLOR: Record<EventSeverity, string> = {
  critical: 'bg-red-500',
  high:     'bg-orange-400',
  medium:   'bg-amber-400',
  low:      'bg-[var(--accent)]',
}

// Fix 4: explicit 'low' check instead of length-based fallback
function severityForDay(events: ScheduleEvent[]): EventSeverity | null {
  if (events.some(e => e.severity === 'critical')) return 'critical'
  if (events.some(e => e.severity === 'high'))     return 'high'
  if (events.some(e => e.severity === 'medium'))   return 'medium'
  if (events.some(e => e.severity === 'low'))      return 'low'
  return null
}

// Fix 2: module-scope pad helper used for timezone-safe date strings
const pad = (n: number) => String(n).padStart(2, '0')

export function MonthView({
  year, month, selectedDate, events,
  onDayClick, onPrevMonth, onNextMonth, onToday, compact = false,
}: MonthViewProps) {
  // Fix 2: local-date construction avoids UTC/timezone mismatch
  const today    = new Date()
  const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  const selStr   = `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth() + 1)}-${pad(selectedDate.getDate())}`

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

  const cellH = compact ? 'h-8' : 'h-14'

  return (
    <div className={`bg-surface rounded-xl border border-border-default overflow-hidden ${compact ? 'text-[11px]' : ''}`}>
      {/* Month nav */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-subtle bg-surface-sunken">
        <button onClick={onPrevMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-surface-sunken transition-colors text-text-tertiary hover:text-text-primary">
          <RiArrowLeftSLine size={14} />
        </button>
        {/* Fix 1: full month name — was MONTHS[month].slice(0, 3) */}
        <button onClick={onToday} className="text-[12px] font-semibold text-text-primary hover:text-[var(--accent)] transition-colors">
          {MONTHS[month]} {year}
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
                isToday   ? 'ring-2 ring-inset ring-[var(--accent)]'     : '',
                isSel && !isToday ? 'bg-[var(--accent-light)]'           : '',
                !isToday && !isSel ? 'hover:bg-teal-50'                  : '',
              ].join(' ')}
            >
              <span className={[
                'flex items-center justify-center rounded-full text-[11px] font-medium',
                compact ? 'w-5 h-5' : 'w-6 h-6',
                isToday ? 'bg-[var(--accent)] text-white' : isSel ? 'text-[var(--accent)] font-bold' : 'text-text-secondary',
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
