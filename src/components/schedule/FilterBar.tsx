// src/components/schedule/FilterBar.tsx
'use client'

import { useState } from 'react'
import { RiCloseLine, RiArrowDownSLine } from '@remixicon/react'
import {
  type FilterState, type EventCategory, type EventStatus,
  DEFAULT_FILTERS,
} from './scheduleData'

interface FilterBarProps {
  filters:  FilterState
  onChange: (f: FilterState) => void
}

const QUICK_FILTERS: { label: string; filter: Partial<FilterState> }[] = [
  { label: 'All',             filter: DEFAULT_FILTERS },
  { label: 'Needs attention', filter: { statuses: ['overdue', 'failed', 'needs_review'] } },
  { label: 'Automations',     filter: { categories: ['automation'] } },
  { label: 'Invoices',        filter: { categories: ['invoice'] } },
  { label: 'Overdue',         filter: { statuses: ['overdue'] } },
]

const ALL_CATEGORIES: EventCategory[] = [
  'automation', 'invoice', 'reminder', 'task', 'review', 'alert', 'collection', 'followup',
]
const ALL_STATUSES: EventStatus[] = [
  'scheduled', 'in_progress', 'completed', 'failed',
  'received', 'due_soon', 'overdue', 'needs_review', 'resolved',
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
          const isActive =
            JSON.stringify({ categories: filters.categories, statuses: filters.statuses }) ===
            JSON.stringify({ categories: qf.filter.categories ?? [], statuses: qf.filter.statuses ?? [] })
          return (
            <button
              key={qf.label}
              onClick={() => applyQuick(qf.filter)}
              className={`px-3 py-1 rounded-full border text-[11px] font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                  : 'border-border-default bg-surface text-text-secondary hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
            >
              {qf.label}
            </button>
          )
        })}

        <button
          onClick={() => setMoreOpen(v => !v)}
          className="flex items-center gap-1 px-3 py-1 rounded-full border border-border-default bg-surface text-[11px] font-medium text-text-secondary hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
        >
          More <RiArrowDownSLine size={12} className={`transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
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

      {moreOpen && (
        <div className="bg-surface rounded-xl border border-border-default shadow-md p-4 space-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary mb-2">Category</p>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map(cat => {
                const on = filters.categories.includes(cat)
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`px-2.5 py-1 rounded-full border text-[11px] capitalize transition-colors ${
                      on
                        ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                        : 'border-border-subtle text-text-secondary hover:border-border-default'
                    }`}
                  >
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
                  <button
                    key={st}
                    onClick={() => toggleStatus(st)}
                    className={`px-2.5 py-1 rounded-full border text-[11px] capitalize transition-colors ${
                      on
                        ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                        : 'border-border-subtle text-text-secondary hover:border-border-default'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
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
