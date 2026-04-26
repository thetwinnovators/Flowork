// src/components/schedule/FilterBar.tsx
'use client'

import { useMemo } from 'react'
import { RiArrowDownSLine, RiCloseLine } from '@remixicon/react'
import {
  type FilterState, type EventCategory, type EventStatus, type ScheduleEvent,
  DEFAULT_FILTERS, isEventUrgent,
} from './scheduleData'

interface FilterBarProps {
  filters:  FilterState
  onChange: (f: FilterState) => void
  /** All (unfiltered) events — used to compute per-pill counts. */
  events:   ScheduleEvent[]
}

function matchesFilter(f: FilterState, partial: Partial<FilterState>): boolean {
  const wantCats = [...(partial.categories ?? [])].sort().join(',')
  const wantSts  = [...(partial.statuses  ?? [])].sort().join(',')
  return [...f.categories].sort().join(',') === wantCats &&
         [...f.statuses].sort().join(',')   === wantSts
}

export function FilterBar({ filters, onChange, events }: FilterBarProps) {
  const counts = useMemo(() => ({
    all:       events.length,
    attention: events.filter(e => isEventUrgent(e) || e.status === 'overdue' || e.status === 'failed').length,
    auto:      events.filter(e => e.category === 'automation').length,
    invoices:  events.filter(e => e.category === 'invoice').length,
    overdue:   events.filter(e => e.status === 'overdue').length,
  }), [events])

  const QUICK_FILTERS = useMemo(() => [
    { key: 'all',       label: 'All',            filter: DEFAULT_FILTERS,                                                count: counts.all       },
    { key: 'attention', label: 'Needs attention', filter: { statuses: ['overdue', 'failed', 'needs_review'] as EventStatus[] }, count: counts.attention },
    { key: 'auto',      label: 'Automations',     filter: { categories: ['automation'] as EventCategory[] },              count: counts.auto      },
    { key: 'invoices',  label: 'Invoices',         filter: { categories: ['invoice'] as EventCategory[] },                 count: counts.invoices  },
    { key: 'overdue',   label: 'Overdue',          filter: { statuses: ['overdue'] as EventStatus[] },                    count: counts.overdue   },
  ], [counts])

  const activeKey  = QUICK_FILTERS.find(qf => matchesFilter(filters, qf.filter))?.key ?? null
  const isNonDefault = activeKey !== 'all' && activeKey !== null

  function applyQuick(partial: Partial<FilterState>) {
    onChange({ ...DEFAULT_FILTERS, ...partial })
  }

  return (
    <div className="flex items-center gap-2">
      {/* ── Mobile: native select ──────────────────────────────────────── */}
      <div className="sm:hidden relative flex-1">
        <select
          value={activeKey ?? 'all'}
          onChange={(e) => {
            const qf = QUICK_FILTERS.find(q => q.key === e.target.value)
            if (qf) applyQuick(qf.filter)
          }}
          className="w-full bg-white border border-[#D9D4CE] rounded-xl pl-4 pr-9 py-2.5 text-[13px] font-medium text-[#0D1112] shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-[rgba(23,127,134,0.2)] transition-shadow"
        >
          {QUICK_FILTERS.map(qf => (
            <option key={qf.key} value={qf.key}>
              {qf.label} ({qf.count})
            </option>
          ))}
        </select>
        <RiArrowDownSLine
          size={16}
          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#677174]"
        />
      </div>

      {/* ── Desktop: pill tabs ─────────────────────────────────────────── */}
      <div className="hidden sm:flex items-center gap-1 bg-white rounded-xl border border-[#D9D4CE] p-1 overflow-x-auto shadow-sm">
        {QUICK_FILTERS.map(qf => {
          const isActive = activeKey === qf.key
          return (
            <button
              key={qf.key}
              onClick={() => applyQuick(qf.filter)}
              className={[
                'flex items-center gap-1.5 rounded-lg font-medium transition-colors whitespace-nowrap px-4 py-1.5 text-[13px]',
                isActive
                  ? 'bg-[#0D1112] text-white shadow-sm'
                  : 'text-[#677174] hover:bg-[#F6F3EF] hover:text-[#0D1112]',
              ].join(' ')}
            >
              {qf.label}
              <span className={[
                'text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none tabular-nums',
                isActive ? 'bg-white/20 text-white' : 'bg-[#EBE6DF] text-[#8B9193]',
              ].join(' ')}>
                {qf.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Clear — only when a non-All filter is selected */}
      {isNonDefault && (
        <button
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="hidden sm:flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#8B9193] hover:text-[#0D1112] transition-colors whitespace-nowrap"
        >
          <RiCloseLine size={12} /> Clear
        </button>
      )}
    </div>
  )
}
