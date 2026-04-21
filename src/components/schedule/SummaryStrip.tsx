// src/components/schedule/SummaryStrip.tsx
'use client'

import { useMemo } from 'react'
import { type ScheduleEvent, type FilterState, isEventUrgent } from './scheduleData'

interface SummaryStripProps {
  events:      ScheduleEvent[]
  onChipClick: (partial: Partial<FilterState>) => void
}

interface Chip {
  id:     string
  label:  string
  color:  string
  bg:     string
  count:  number
  filter: Partial<FilterState>
}

export function SummaryStrip({ events, onChipClick }: SummaryStripProps) {
  const chips = useMemo<Chip[]>(() => {
    const needsAttention = events.filter(e => isEventUrgent(e) || e.status === 'overdue' || e.status === 'failed').length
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
        filter: { statuses: ['overdue', 'failed', 'needs_review'] },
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
      {
        id: 'completed', count: completed,
        label: `${completed} completed`,
        color: 'text-text-tertiary', bg: 'bg-surface border-border-subtle',
        filter: { statuses: ['completed', 'resolved'] },
      },
    ]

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
