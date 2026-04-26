// src/components/schedule/WeekView.tsx
'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { RiAddLine } from '@remixicon/react'
import {
  type ScheduleEvent, type EventSeverity,
  CATEGORY_CONFIG, SEVERITY_COLOR,
} from './scheduleData'

interface WeekViewProps {
  events:       ScheduleEvent[]
  selectedDate: Date
  onOpenEvent:  (id: string) => void
  onDaySelect:  (date: Date) => void
}

// ── Constants ────────────────────────────────────────────────────────────────
const HOUR_PX    = 56                   // px per hour
const TOTAL_H    = HOUR_PX * 24         // 1344 px total grid height
const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

// ── Helpers ──────────────────────────────────────────────────────────────────
function formatHour(h: number) {
  if (h === 0)  return '12am'
  if (h < 12)   return `${h}am`
  if (h === 12) return '12pm'
  return `${h - 12}pm`
}

const pad = (n: number) => String(n).padStart(2, '0')

function getWeekDays(anchor: Date): Date[] {
  const d    = new Date(anchor)
  const dow  = d.getDay()
  const diff = dow === 0 ? -6 : 1 - dow
  d.setDate(d.getDate() + diff)
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(d)
    day.setDate(d.getDate() + i)
    return day
  })
}

function daySeverity(evs: ScheduleEvent[]): EventSeverity | null {
  if (evs.some(e => e.severity === 'critical')) return 'critical'
  if (evs.some(e => e.severity === 'high'))     return 'high'
  if (evs.some(e => e.severity === 'medium'))   return 'medium'
  if (evs.some(e => e.severity === 'low'))      return 'low'
  return null
}

function eventTop(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return (h * 60 + m) / 60 * HOUR_PX
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period  = h < 12 ? 'am' : 'pm'
  const hour12  = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${hour12}:${String(m).padStart(2, '0')}${period}`
}

// ── Component ────────────────────────────────────────────────────────────────
export function WeekView({ events, selectedDate, onOpenEvent, onDaySelect }: WeekViewProps) {
  const todayStr = (() => {
    const d = new Date()
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
  })()
  const selStr = `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth()+1)}-${pad(selectedDate.getDate())}`

  const router    = useRouter()
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate])

  const byDate = useMemo(() => {
    const map: Record<string, ScheduleEvent[]> = {}
    for (const ev of events) {
      const d = ev.datetimeStart.slice(0, 10)
      ;(map[d] ??= []).push(ev)
    }
    return map
  }, [events])

  // Current-time indicator position
  const now      = new Date()
  const nowTopPx = (now.getHours() * 60 + now.getMinutes()) / 60 * HOUR_PX

  // Does any day this week have all-day events?
  const hasAllDay = weekDays.some(day => {
    const ds  = `${day.getFullYear()}-${pad(day.getMonth()+1)}-${pad(day.getDate())}`
    const evs = byDate[ds] ?? []
    return evs.some(e => !e.time)
  })

  return (
    <div className="bg-surface rounded-xl border border-border-default overflow-hidden">

      {/* ── Day-header row (sticky) ─────────────────────────────────────── */}
      <div
        className="grid border-b border-border-subtle sticky top-0 bg-surface z-20"
        style={{ gridTemplateColumns: '48px repeat(7, 1fr)' }}
      >
        {/* empty gutter above time labels */}
        <div className="border-r border-border-subtle/50" />

        {weekDays.map((day, idx) => {
          const ds   = `${day.getFullYear()}-${pad(day.getMonth()+1)}-${pad(day.getDate())}`
          const evs  = byDate[ds] ?? []
          const sev  = daySeverity(evs)
          const isToday = ds === todayStr
          const isSel   = ds === selStr
          const critCount = evs.filter(e => e.severity === 'critical').length
          const highCount = evs.filter(e => e.severity === 'high').length
          const lowCount  = evs.filter(e => e.severity === 'low').length

          return (
            <button
              key={ds}
              onClick={() => onDaySelect(day)}
              className={[
                'px-2 py-2.5 text-center border-r border-border-subtle/50 transition-colors w-full last:border-r-0',
                isToday ? 'bg-[var(--accent-light)]' : isSel ? 'ring-2 ring-inset ring-[var(--accent)]' : 'hover:bg-surface-sunken',
              ].join(' ')}
            >
              <p className={`text-[10px] font-bold uppercase tracking-wider ${isToday ? 'text-[var(--accent)]' : 'text-text-tertiary'}`}>
                {DAY_LABELS[idx]}
              </p>
              <p
                className={`text-[14px] font-semibold tabular-nums ${isToday ? 'text-[var(--accent)]' : 'text-text-primary'}`}
                style={{ letterSpacing: '-0.02em' }}
              >
                {day.getDate()}
              </p>
              {sev && (
                <div className="flex rounded-full overflow-hidden h-1 mt-1 mx-1 gap-px">
                  {critCount > 0 && <div className="bg-red-500 flex-1" />}
                  {highCount > 0 && <div className="bg-orange-400 flex-1" />}
                  {lowCount  > 0 && <div className="bg-[var(--accent)] flex-1 opacity-40" />}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* ── All-day strip (sticky, shown only when needed) ───────────────── */}
      {hasAllDay && (
        <div
          className="grid border-b border-border-subtle bg-surface-sunken/40 sticky top-[68px] z-10"
          style={{ gridTemplateColumns: '48px repeat(7, 1fr)' }}
        >
          {/* label */}
          <div className="border-r border-border-subtle/50 flex items-start justify-end pr-2 pt-1.5">
            <span className="text-[8px] font-semibold text-text-tertiary uppercase tracking-wider leading-none">all‑day</span>
          </div>

          {weekDays.map((day) => {
            const ds        = `${day.getFullYear()}-${pad(day.getMonth()+1)}-${pad(day.getDate())}`
            const allDayEvs = (byDate[ds] ?? []).filter(e => !e.time)
            const isEmpty   = allDayEvs.length === 0
            return (
              <div
                key={ds}
                onClick={() => { if (isEmpty) router.push('/flows/new') }}
                className={[
                  'border-r border-border-subtle/50 last:border-r-0 px-1 py-1 space-y-0.5 min-h-[28px] relative group',
                  isEmpty ? 'cursor-pointer hover:bg-teal-50 transition-colors' : '',
                ].join(' ')}
              >
                {/* Ghost "+" shown on hover when empty */}
                {isEmpty && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <RiAddLine size={13} className="text-text-tertiary" />
                  </div>
                )}
                {allDayEvs.map(ev => {
                  const catCfg = CATEGORY_CONFIG[ev.category]
                  const hasSev = ev.severity === 'critical' || ev.severity === 'high'
                  return (
                    <button
                      key={ev.id}
                      onClick={() => onOpenEvent(ev.id)}
                      className="w-full text-left rounded mx-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-text-primary truncate transition-all hover:brightness-110 hover:shadow-sm border-t-2"
                      style={{
                        background:  catCfg.bg,
                        borderColor: hasSev ? SEVERITY_COLOR[ev.severity!] : catCfg.color,
                      }}
                      title={ev.title}
                    >
                      {ev.title}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}

      {/* ── Scrollable time grid ─────────────────────────────────────────── */}
      <div>
        <div className="relative flex" style={{ height: TOTAL_H }}>

          {/* Time-label gutter */}
          <div className="w-12 flex-shrink-0 relative border-r border-border-subtle/50">
            {Array.from({ length: 24 }, (_, h) => (
              <div
                key={h}
                className="absolute right-2 text-[9px] font-medium text-text-tertiary select-none"
                style={{ top: h * HOUR_PX - 7, lineHeight: 1 }}
              >
                {formatHour(h)}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => {
            const ds      = `${day.getFullYear()}-${pad(day.getMonth()+1)}-${pad(day.getDate())}`
            const timedEvs = (byDate[ds] ?? []).filter(e => !!e.time)
            const isToday  = ds === todayStr

            return (
              <div
                key={ds}
                className="flex-1 relative border-r border-border-subtle/50 last:border-r-0 group/col"
              >
                {/* Clickable background — navigate to new automation */}
                <div
                  className="absolute inset-0 z-0 cursor-pointer hover:bg-teal-50/25 transition-colors"
                  onClick={() => router.push('/flows/new')}
                />

                {/* Hour lines */}
                {Array.from({ length: 24 }, (_, h) => (
                  <div
                    key={h}
                    className="absolute left-0 right-0 border-t border-border-subtle/40"
                    style={{ top: h * HOUR_PX }}
                  />
                ))}

                {/* Half-hour lines */}
                {Array.from({ length: 24 }, (_, h) => (
                  <div
                    key={`h-${h}`}
                    className="absolute left-0 right-0 border-t border-border-subtle/20"
                    style={{ top: h * HOUR_PX + HOUR_PX / 2 }}
                  />
                ))}

                {/* Current-time indicator */}
                {isToday && (
                  <div
                    className="absolute left-0 right-0 z-20 flex items-center pointer-events-none"
                    style={{ top: nowTopPx }}
                  >
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)] flex-shrink-0 -ml-1" />
                    <div className="flex-1 h-px bg-[var(--accent)]" />
                  </div>
                )}

                {/* Timed events */}
                {timedEvs.map(ev => {
                  const catCfg    = CATEGORY_CONFIG[ev.category]
                  const hasSev    = ev.severity === 'critical' || ev.severity === 'high'
                  const top       = eventTop(ev.time!)
                  const accentClr = hasSev ? SEVERITY_COLOR[ev.severity!] : catCfg.color
                  const expanded  = hoveredId === ev.id
                  return (
                    <button
                      key={ev.id}
                      onClick={() => onOpenEvent(ev.id)}
                      onMouseEnter={() => setHoveredId(ev.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={[
                        'absolute left-1 right-1 rounded px-1.5 py-1 text-left border-t-2 transition-all',
                        expanded
                          ? 'z-30 shadow-lg brightness-105'
                          : 'z-10 overflow-hidden hover:brightness-110 hover:shadow-sm',
                      ].join(' ')}
                      style={{
                        top,
                        minHeight:   HOUR_PX - 6,
                        height:      expanded ? 'auto' : HOUR_PX - 6,
                        background:  catCfg.bg,
                        borderColor: accentClr,
                      }}
                    >
                      {/* Time + category */}
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <p className="text-[9px] font-semibold text-text-tertiary leading-none">{formatTime(ev.time!)}</p>
                        <span
                          className="text-[8px] font-bold uppercase tracking-wide leading-none flex-shrink-0"
                          style={{ color: accentClr }}
                        >
                          {catCfg.label}
                        </span>
                      </div>

                      {/* Title — wraps on expand, truncates otherwise */}
                      <p className={`text-[10px] font-semibold text-text-primary leading-tight ${expanded ? 'whitespace-normal' : 'truncate'}`}>
                        {ev.title}
                      </p>

                      {/* Expanded details */}
                      {expanded && (
                        <div className="mt-1.5 space-y-1 border-t border-black/5 pt-1.5">
                          {ev.summary && (
                            <p className="text-[9px] text-text-secondary leading-snug">{ev.summary}</p>
                          )}
                          {ev.source && (
                            <p className="text-[8px] text-text-tertiary leading-none">{ev.source}</p>
                          )}
                        </div>
                      )}

                      {/* Collapsed — source hint */}
                      {!expanded && ev.source && (
                        <p className="text-[8px] text-text-tertiary truncate leading-none mt-0.5">{ev.source}</p>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
