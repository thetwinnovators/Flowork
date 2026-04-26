// src/components/schedule/AgendaView.tsx
'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import {
  RiArrowRightLine, RiArrowDownSLine, RiFlashlightLine,
} from '@remixicon/react'
import {
  groupAgendaEvents, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
  type ScheduleEvent, type AgendaGroup,
} from './scheduleData'

interface AgendaViewProps {
  events:       ScheduleEvent[]
  selectedDate: Date
  onOpenEvent:  (id: string) => void
  offRange?:    boolean
}

const UPCOMING_PAGE = 10

function AgendaEventRow({
  event, onOpenEvent,
}: { event: ScheduleEvent; onOpenEvent: (id: string) => void }) {
  const rowRef = useRef<HTMLDivElement>(null)
  const stCfg  = STATUS_COLOR[event.status]

  const date  = new Date(event.datetimeStart)
  const month = date.toLocaleDateString('en-US', { month: 'short' })
  const day   = date.getDate()

  return (
    <div
      ref={rowRef}
      onClick={() => onOpenEvent(event.id)}
      className="flex items-start gap-3 px-4 py-3.5 hover:bg-teal-50 cursor-pointer transition-colors group"
    >
      {/* Date chip */}
      <div className="flex flex-col items-center justify-center flex-shrink-0 w-14 rounded-lg border border-[#F7F7F7] bg-white py-1.5 text-center shadow-sm">
        <span className="text-[8px] font-bold uppercase tracking-wider text-[#8B9193] leading-none">
          {month}
        </span>
        <span className="text-[18px] font-bold text-[#0D1112] leading-tight tabular-nums" style={{ letterSpacing: '-0.02em' }}>
          {day}
        </span>
        {event.time && (
          <span className="text-[8px] text-[#8B9193] leading-none mt-0.5">
            {event.time}
          </span>
        )}
      </div>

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
          {event.actor  && <span className="text-[11px] text-text-tertiary">· {event.actor}</span>}
        </div>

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
      isAttention ? 'bg-red-50/60 border-red-100' : 'bg-surface-sunken border-border-subtle',
    ].join(' ')}>
      {isAttention && <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 animate-pulse" />}
      {group.key === 'now' && <span className="w-2 h-2 rounded-full bg-[var(--accent)] flex-shrink-0 animate-pulse" />}
      <p className={`text-[10px] font-bold uppercase tracking-wider ${isAttention ? 'text-red-600' : 'text-text-tertiary'}`}>
        {group.label}
        {isAttention && offRange && (
          <span className="ml-1.5 font-normal normal-case tracking-normal text-red-500">(from other dates)</span>
        )}
      </p>
      <span className={`text-[10px] font-medium ${isAttention ? 'text-red-500' : 'text-text-tertiary'}`}>
        · {group.events.length}
      </span>
    </div>
  )
}

export function AgendaView({ events, selectedDate: _selectedDate, onOpenEvent, offRange }: AgendaViewProps) {
  const [showCompleted, setShowCompleted] = useState(false)
  const [upcomingCount, setUpcomingCount] = useState(UPCOMING_PAGE)

  const groups         = groupAgendaEvents(events, new Date())
  const mainGroups     = groups.filter(g => g.key !== 'completed_recently')
  const completedGroup = groups.find(g => g.key === 'completed_recently')

  if (mainGroups.length === 0 && !completedGroup) {
    // If events was non-empty but groups are empty, it means filters eliminated everything
    const filtersActive = events.length === 0

    return (
      <div className="bg-surface rounded-xl border border-border-default flex flex-col items-center justify-center py-16 px-8 text-center">
        <RiFlashlightLine size={32} className="text-text-tertiary mb-3" />
        {!filtersActive ? (
          <>
            <p className="text-[14px] font-semibold text-text-primary mb-1">No results for these filters</p>
            <p className="text-[12px] text-text-secondary mb-4">
              Try removing a filter or clearing them all to see more of your schedule.
            </p>
          </>
        ) : (
          <>
            <p className="text-[14px] font-semibold text-text-primary mb-1">Nothing scheduled for this period</p>
            <p className="text-[12px] text-text-secondary mb-4">
              There are no automations, invoices, or reminders in this timeframe.
            </p>
          </>
        )}
        {filtersActive && (
          <div className="flex items-center gap-4">
            <Link href="/flows/new" className="text-[12px] font-semibold text-[var(--accent)] hover:underline">
              Create automation →
            </Link>
            <Link href="/integrations" className="text-[12px] text-text-secondary hover:text-text-primary transition-colors">
              Connect an app →
            </Link>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {mainGroups.map(group => (
        <div
          key={group.key}
          className="bg-surface rounded-xl border border-border-default overflow-hidden"
        >
          <GroupHeader group={group} offRange={offRange && group.key === 'needs_attention'} />
          <div className="divide-y divide-border-subtle">
            {(group.key === 'upcoming' ? group.events.slice(0, upcomingCount) : group.events).map(ev => (
              <AgendaEventRow key={ev.id} event={ev} onOpenEvent={onOpenEvent} />
            ))}
          </div>
          {group.key === 'upcoming' && group.events.length > upcomingCount && (
            <div className="px-4 py-3 border-t border-border-subtle">
              <button
                onClick={() => setUpcomingCount(c => c + UPCOMING_PAGE)}
                className="text-[12px] font-medium text-text-secondary hover:text-[var(--accent)] transition-colors"
              >
                Show {Math.min(UPCOMING_PAGE, group.events.length - upcomingCount)} more
              </button>
            </div>
          )}
        </div>
      ))}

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
