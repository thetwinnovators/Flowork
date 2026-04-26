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
  highlightWeek?: boolean        // true = shade the entire selected week row
}

const DAYS   = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']

const DOT_COLOR: Record<EventSeverity, string> = {
  critical: 'bg-red-500',
  high:     'bg-orange-400',
  medium:   'bg-amber-400',
  low:      'bg-[var(--accent)]',
}

function severityForDay(events: ScheduleEvent[]): EventSeverity | null {
  if (events.some(e => e.severity === 'critical')) return 'critical'
  if (events.some(e => e.severity === 'high'))     return 'high'
  if (events.some(e => e.severity === 'medium'))   return 'medium'
  if (events.some(e => e.severity === 'low'))      return 'low'
  return null
}

const pad = (n: number) => String(n).padStart(2, '0')

export function MonthView({
  year, month, selectedDate, events,
  onDayClick, onPrevMonth, onNextMonth, onToday,
  compact = false, highlightWeek = false,
}: MonthViewProps) {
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

  // Selected week boundaries (Mon–Sun) for week-highlight mode
  const selWeekStart = useMemo(() => {
    const d   = new Date(selectedDate)
    const dow = d.getDay()
    d.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1))
    d.setHours(0, 0, 0, 0)
    return d
  }, [selectedDate])

  const selWeekEnd = useMemo(() => {
    const d = new Date(selWeekStart)
    d.setDate(d.getDate() + 6)
    d.setHours(23, 59, 59, 999)
    return d
  }, [selWeekStart])

  // Build week rows: numWeeks arrays of 7 (null = pad slot, number = day)
  const numWeeks = Math.ceil((startPad + daysInMon) / 7)
  const weekRows = useMemo(() =>
    Array.from({ length: numWeeks }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const idx = w * 7 + d
        if (idx < startPad) return null
        const day = idx - startPad + 1
        return day <= daysInMon ? day : null
      })
    ),
    [numWeeks, startPad, daysInMon],
  )

  const cellH = compact ? 'h-8' : 'h-14'

  return (
    <div className={`bg-surface rounded-xl border border-border-default overflow-hidden ${compact ? 'text-[11px]' : ''}`}>
      {/* Month nav */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-subtle bg-surface-sunken">
        <button onClick={onPrevMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-surface-sunken transition-colors text-text-tertiary hover:text-text-primary">
          <RiArrowLeftSLine size={14} />
        </button>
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

      {/* Week rows */}
      {weekRows.map((week, wIdx) => {
        // Is any day in this row inside the selected week?
        const isSelectedWeekRow = highlightWeek && week.some(day => {
          if (!day) return false
          const d = new Date(year, month, day, 12)
          return d >= selWeekStart && d <= selWeekEnd
        })

        return (
          <div
            key={wIdx}
            // 'group' enables row-level hover for non-selected weeks in week mode
            className={`grid grid-cols-7 ${highlightWeek && !isSelectedWeekRow ? 'group' : ''}`}
          >
            {week.map((day, dIdx) => {
              const isLastCol = dIdx === 6

              if (!day) {
                return (
                  <div
                    key={`pad-${wIdx}-${dIdx}`}
                    className={`${cellH} border-b border-r border-border-subtle/40 bg-surface-sunken/30 ${isLastCol ? 'border-r-0' : ''}`}
                  />
                )
              }

              const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`
              const dayEvs  = byDate[dateStr] ?? []
              const sev     = severityForDay(dayEvs)
              const isToday = dateStr === todayStr
              const isSel   = dateStr === selStr

              return (
                <div
                  key={day}
                  onClick={() => onDayClick(new Date(dateStr + 'T12:00:00'))}
                  className={[
                    `${cellH} border-b border-r border-border-subtle/40 cursor-pointer transition-colors`,
                    'flex flex-col items-center pt-1 gap-0.5 relative',
                    isLastCol ? 'border-r-0' : '',
                    isToday ? 'ring-2 ring-inset ring-[var(--accent)]' : '',
                    // Week-row highlight (week view)
                    isSelectedWeekRow && !isToday ? 'bg-[var(--accent-light)]' : '',
                    // Single-day highlight (non-week mode)
                    !isSelectedWeekRow && isSel && !isToday ? 'bg-[var(--accent-light)]' : '',
                    // Hover: row-level in week mode, cell-level otherwise
                    !isToday && !isSelectedWeekRow
                      ? (highlightWeek ? 'group-hover:bg-teal-50' : 'hover:bg-teal-50')
                      : '',
                  ].join(' ')}
                >
                  <span className={[
                    'flex items-center justify-center rounded-full text-[11px] font-medium',
                    compact ? 'w-5 h-5' : 'w-6 h-6',
                    isToday
                      ? 'bg-[var(--accent)] text-white'
                      : isSel || isSelectedWeekRow
                        ? 'text-[var(--accent)] font-bold'
                        : 'text-text-secondary',
                  ].join(' ')}>
                    {day}
                  </span>

                  {sev && (
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${DOT_COLOR[sev]}`} />
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
