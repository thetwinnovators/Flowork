// src/components/schedule/WeekView.tsx
'use client'

import { useMemo, useState } from 'react'
import { RiCloseLine } from '@remixicon/react'
import {
  type ScheduleEvent, type EventSeverity,
  CATEGORY_CONFIG, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
  isEventUrgent,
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
  const diff = dow === 0 ? -6 : 1 - dow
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
  if (events.some(e => e.severity === 'low'))      return 'low'
  return null
}

const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

export function WeekView({ events, selectedDate, onOpenEvent, onDaySelect }: WeekViewProps) {
  const today  = (() => { const d = new Date(); const p = (n: number) => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}` })()
  const selStr = (() => { const p = (n: number) => String(n).padStart(2,'0'); return `${selectedDate.getFullYear()}-${p(selectedDate.getMonth()+1)}-${p(selectedDate.getDate())}` })()
  const [drawerDate, setDrawerDate] = useState<string | null>(null)

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate])

  const byDate = useMemo(() => {
    const map: Record<string, ScheduleEvent[]> = {}
    for (const ev of events) {
      const d = ev.datetimeStart.slice(0, 10)
      ;(map[d] ??= []).push(ev)
    }
    return map
  }, [events])

  function sortColumn(evs: ScheduleEvent[]): ScheduleEvent[] {
    return [...evs].sort((a, b) => {
      const sevOrder: Record<string, number> = { critical: 3, high: 2, medium: 1, low: 0 }
      const sa = sevOrder[a.severity ?? 'low'] ?? 0
      const sb = sevOrder[b.severity ?? 'low'] ?? 0
      if (sb !== sa) return sb - sa
      if (a.time && b.time) return a.time.localeCompare(b.time)
      if (a.time) return -1
      if (b.time) return  1
      return 0
    })
  }

  const attentionItems = events.filter(e => isEventUrgent(e) || e.status === 'overdue' || e.status === 'failed')

  const CARD_LIMIT = 5

  return (
    <div className="space-y-3">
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
                className="w-full text-left flex items-center gap-2 text-[12px] hover:text-[var(--accent)] transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                <span className="font-medium text-text-primary truncate">{ev.title}</span>
                <span className="text-text-tertiary ml-auto flex-shrink-0">{STATUS_LABEL[ev.status]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="grid grid-cols-7 divide-x divide-border-subtle">
          {weekDays.map((day, idx) => {
            const pad = (n: number) => String(n).padStart(2, '0')
            const dateStr  = `${day.getFullYear()}-${pad(day.getMonth()+1)}-${pad(day.getDate())}`
            const dayEvs   = sortColumn(byDate[dateStr] ?? [])
            const isToday  = dateStr === today
            const isSel    = dateStr === selStr
            const sev      = daySeverity(dayEvs)
            const overflow = dayEvs.length > CARD_LIMIT

            const critCount = dayEvs.filter(e => e.severity === 'critical').length
            const highCount = dayEvs.filter(e => e.severity === 'high').length
            const lowCount  = dayEvs.filter(e => e.severity === 'low').length

            return (
              <div key={dateStr} className="flex flex-col min-h-[320px]">
                <button
                  onClick={() => { onDaySelect(day); setDrawerDate(null) }}
                  className={[
                    'px-2 py-2.5 text-center border-b border-border-subtle transition-colors w-full',
                    isToday ? 'bg-[var(--accent-light)]' : isSel ? 'ring-2 ring-inset ring-[var(--accent)] bg-surface' : 'hover:bg-surface-sunken',
                  ].join(' ')}
                >
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${isToday ? 'text-[var(--accent)]' : 'text-text-tertiary'}`}>
                    {DAY_LABELS[idx]}
                  </p>
                  <p className={`text-[14px] font-semibold tabular-nums ${isToday ? 'text-[var(--accent)]' : 'text-text-primary'}`} style={{ letterSpacing: '-0.02em' }}>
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

                <div className="flex-1 p-1.5 space-y-1 overflow-hidden">
                  {dayEvs.slice(0, CARD_LIMIT).map(ev => {
                    const catCfg = CATEGORY_CONFIG[ev.category]
                    const hasSev = ev.severity === 'critical' || ev.severity === 'high'
                    return (
                      <button
                        key={ev.id}
                        onClick={() => onOpenEvent(ev.id)}
                        className="w-full text-left rounded-lg px-2 py-1.5 transition-colors hover:opacity-80 border-l-2"
                        style={{
                          background:  catCfg.bg,
                          borderColor: hasSev ? SEVERITY_COLOR[ev.severity!] : catCfg.color,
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
                      className="w-full text-left px-2 py-1 text-[10px] font-medium text-text-tertiary hover:text-[var(--accent)] transition-colors"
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
