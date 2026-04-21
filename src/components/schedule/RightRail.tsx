// src/components/schedule/RightRail.tsx
'use client'

import Link from 'next/link'
import { RiArrowRightLine } from '@remixicon/react'
import {
  type ScheduleEvent,
  CATEGORY_CONFIG, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
  isEventUrgent,
} from './scheduleData'

interface RightRailProps {
  events:      ScheduleEvent[]
  onOpenEvent: (id: string) => void
}

export function RightRail({ events, onOpenEvent }: RightRailProps) {
  const urgent   = events
    .filter(e => isEventUrgent(e) || e.status === 'overdue' || e.status === 'failed')
    .slice(0, 5)

  const upcoming = events
    .filter(e => {
      const start = new Date(e.datetimeStart)
      const now   = new Date()
      return start > now && !isEventUrgent(e) && e.status !== 'overdue' && e.status !== 'failed'
    })
    .sort((a, b) => new Date(a.datetimeStart).getTime() - new Date(b.datetimeStart).getTime())
    .slice(0, 6)

  function fmtDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="space-y-4">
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
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: catCfg.bg, color: catCfg.color }}
                  >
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
                  <RiArrowRightLine size={12} className="text-text-tertiary group-hover:text-[var(--accent)] flex-shrink-0 transition-colors" />
                </button>
              )
            })}
          </div>
        </div>
      )}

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
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: catCfg.bg, color: catCfg.color }}
                  >
                    {catCfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-text-primary truncate">{ev.title}</p>
                    <p className="text-[10px] text-text-tertiary mt-0.5">{fmtDate(ev.datetimeStart)}</p>
                  </div>
                  <span
                    className="text-[9px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0"
                    style={{ color: stCfg.color, background: stCfg.bg }}
                  >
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
