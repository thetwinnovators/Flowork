'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import {
  RiFlashlightLine, RiSearchLine, RiCloseLine,
  RiArrowLeftSLine, RiArrowRightSLine,
} from '@remixicon/react'
import {
  DEMO_EVENTS, DEFAULT_FILTERS, deriveSelectedRange, filterEvents,
  type FilterState, type ScheduleEvent,
} from '@/components/schedule/scheduleData'
import { MonthView } from '@/components/schedule/MonthView'
import { FilterBar } from '@/components/schedule/FilterBar'
import { EventModal } from '@/components/schedule/EventModal'
import { AgendaView } from '@/components/schedule/AgendaView'
import { WeekView } from '@/components/schedule/WeekView'
import { RightRail } from '@/components/schedule/RightRail'

type ActiveView = 'agenda' | 'week' | 'month'

export default function CalendarPage() {
  const today = useMemo(() => new Date(), [])

  const [activeView,    setActiveView]    = useState<ActiveView>('agenda')
  const [selectedDate,  setSelectedDate]  = useState<Date>(today)
  const [activeFilters, setActiveFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [searchQuery,   setSearchQuery]   = useState('')
  const [searchOpen,    setSearchOpen]    = useState(false)
  const [openEventId,   setOpenEventId]   = useState<string | null>(null)

  // Month/year state drives both the right-rail mini calendar and the Month view
  const [calYear,  setCalYear]  = useState(today.getFullYear())
  const [calMonth, setCalMonth] = useState(today.getMonth())

  const selectedRange = useMemo(
    () => deriveSelectedRange(selectedDate, activeView),
    [selectedDate, activeView],
  )

  const allEvents: ScheduleEvent[] = DEMO_EVENTS

  const visibleEvents = useMemo(
    () => filterEvents(allEvents, activeFilters, searchQuery),
    [allEvents, activeFilters, searchQuery],
  )

  // ── Navigation helpers ──────────────────────────────────────────────────────

  function moveBy(direction: -1 | 1) {
    const d = new Date(selectedDate)
    if (activeView === 'agenda' || activeView === 'week') {
      d.setDate(d.getDate() + direction * 7)
    } else {
      d.setMonth(d.getMonth() + direction)
      setCalMonth(d.getMonth())
      setCalYear(d.getFullYear())
    }
    setSelectedDate(d)
  }

  function goToToday() {
    const t = new Date()
    setSelectedDate(t)
    setCalMonth(t.getMonth())
    setCalYear(t.getFullYear())
  }

  const handleDayClick = useCallback((date: Date) => {
    setSelectedDate(date)
    setCalYear(date.getFullYear())
    setCalMonth(date.getMonth())
    if (activeView === 'month') setActiveView('agenda')
  }, [activeView])

  function openSearch()  { setSearchOpen(true) }
  function closeSearch() { setSearchOpen(false); setSearchQuery('') }

  // ── Calendar month nav helpers ─────────────────────────────────────────────

  function prevMonth() {
    const d = new Date(calYear, calMonth - 1)
    setCalYear(d.getFullYear())
    setCalMonth(d.getMonth())
  }
  function nextMonth() {
    const d = new Date(calYear, calMonth + 1)
    setCalYear(d.getFullYear())
    setCalMonth(d.getMonth())
  }

  // ── Range label ─────────────────────────────────────────────────────────────

  const todayInSelectedWeek = useMemo(() => {
    const t    = new Date()
    const tDay = t.getDay()
    const tDiff = tDay === 0 ? -6 : 1 - tDay
    const weekStart = new Date(t)
    weekStart.setDate(t.getDate() + tDiff)
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)
    weekEnd.setHours(23, 59, 59, 999)
    return selectedDate >= weekStart && selectedDate <= weekEnd
  }, [selectedDate])

  const rangeLabel = useMemo(() => {
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    if (activeView === 'month') {
      return selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    }
    return `${fmt(selectedRange.start)} — ${fmt(selectedRange.end)}`
  }, [activeView, selectedDate, selectedRange])

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div className="flex-1 min-w-0">
            {searchOpen ? (
              <div className="flex items-center gap-2 h-9">
                <RiSearchLine size={15} className="text-text-tertiary flex-shrink-0" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Escape' && closeSearch()}
                  placeholder="Search events, workflows, invoices…"
                  className="flex-1 bg-transparent text-[14px] text-text-primary placeholder:text-text-tertiary outline-none"
                />
                <button onClick={closeSearch} className="text-text-tertiary hover:text-text-primary transition-colors">
                  <RiCloseLine size={16} />
                </button>
                {searchQuery && activeView !== 'agenda' && (
                  <span className="text-[11px] text-text-tertiary italic whitespace-nowrap">
                    Showing results in Agenda
                  </span>
                )}
              </div>
            ) : (
              <>
                <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Schedule Center</h1>
                <p className="text-[13px] text-text-secondary mt-0.5" aria-live="polite">{rangeLabel}</p>
              </>
            )}
          </div>

          {/* Search + New automation only — nav controls move to the content row */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={openSearch}
              aria-label="Search"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-[#677174] hover:text-[#0D1112] hover:bg-white/60 transition-colors"
            >
              <RiSearchLine size={15} />
            </button>
            <Link
              href="/flows/new"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[linear-gradient(135deg,#F97316,#EC4899,#3B82F6)] text-[12px] font-medium text-white hover:brightness-110 transition-all"
            >
              <RiFlashlightLine size={13} />
              <span className="hidden sm:inline">New automation</span>
            </Link>
          </div>
        </div>

        {/* ── Two-column layout ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-5 items-start">

          {/* Left: controls row + SummaryStrip + active view */}
          <div className="space-y-4">
            {/* Filter pills — full width */}
            <FilterBar
              filters={activeFilters}
              onChange={setActiveFilters}
              events={allEvents}
            />

            {/* Active view */}
            {activeView === 'agenda' && (
              <AgendaView
                events={visibleEvents}
                selectedDate={selectedDate}
                onOpenEvent={setOpenEventId}
                offRange={!todayInSelectedWeek}
              />
            )}
            {activeView === 'week' && (
              <WeekView
                events={visibleEvents}
                selectedDate={selectedDate}
                onOpenEvent={setOpenEventId}
                onDaySelect={(date) => {
                  setSelectedDate(date)
                  setCalYear(date.getFullYear())
                  setCalMonth(date.getMonth())
                }}
              />
            )}
            {activeView === 'month' && (
              <MonthView
                year={calYear}
                month={calMonth}
                selectedDate={selectedDate}
                events={visibleEvents}
                onDayClick={handleDayClick}
                onPrevMonth={prevMonth}
                onNextMonth={nextMonth}
                onToday={goToToday}
              />
            )}
          </div>

          {/* Right rail */}
          <div className="hidden xl:block space-y-4">
            {/* Date nav + view switcher — sits directly above the mini calendar */}
            <div className="flex items-center gap-0.5 bg-white rounded-xl border border-[#D9D4CE] p-1 shadow-sm">
              {/* ← prev */}
              <button
                onClick={() => moveBy(-1)}
                aria-label="Previous period"
                className="w-7 h-7 flex items-center justify-center rounded-lg text-[#8B9193] hover:bg-[#F6F3EF] hover:text-[#0D1112] transition-colors"
              >
                <RiArrowLeftSLine size={13} />
              </button>

              {/* Today */}
              <button
                onClick={goToToday}
                className="px-2.5 h-7 rounded-lg text-[11px] font-semibold text-[#677174] hover:bg-[#F6F3EF] hover:text-[#0D1112] transition-colors tracking-wide"
              >
                Today
              </button>

              {/* → next */}
              <button
                onClick={() => moveBy(1)}
                aria-label="Next period"
                className="w-7 h-7 flex items-center justify-center rounded-lg text-[#8B9193] hover:bg-[#F6F3EF] hover:text-[#0D1112] transition-colors"
              >
                <RiArrowRightSLine size={13} />
              </button>

              {/* Divider */}
              <div className="w-px h-4 bg-[#E2DDD8] mx-1 flex-shrink-0" />

              {/* View tabs */}
              {(['agenda', 'week', 'month'] as ActiveView[]).map(v => (
                <button
                  key={v}
                  onClick={() => setActiveView(v)}
                  aria-pressed={activeView === v}
                  className={[
                    'px-3 h-7 rounded-lg text-[11px] font-semibold capitalize transition-all',
                    activeView === v
                      ? 'bg-[#177F86] text-white shadow-sm'
                      : 'text-[#8B9193] hover:bg-[#F6F3EF] hover:text-[#0D1112]',
                  ].join(' ')}
                >
                  {v}
                </button>
              ))}
            </div>

            <MonthView
              year={calYear}
              month={calMonth}
              selectedDate={selectedDate}
              events={visibleEvents}
              onDayClick={handleDayClick}
              onPrevMonth={prevMonth}
              onNextMonth={nextMonth}
              onToday={goToToday}
              compact
              highlightWeek={activeView === 'week'}
            />
            {activeView !== 'agenda' && (
              <RightRail
                events={visibleEvents}
                onOpenEvent={setOpenEventId}
              />
            )}
          </div>

        </div>

        {/* EventModal — Task 6 */}
        {openEventId && (() => {
          const ev = allEvents.find(e => e.id === openEventId)
          return ev ? (
            <EventModal event={ev} onClose={() => setOpenEventId(null)} />
          ) : null
        })()}

      </div>
    </div>
  )
}
