'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useActivityUnread } from '@/lib/activity/useActivityUnread'
import {
  RiFlashlightLine,
  RiReceiptLine,
  RiFolderLine,
  RiPlugLine,
  RiShieldLine,
  RiAlertLine,
  RiCheckLine,
  RiCloseLine,
  RiUserLine,
  RiRobot2Line,
  RiArrowRightSLine,
  RiFilter3Line,
  RiAddLine,
} from '@remixicon/react'
import { SearchWithSuggest } from '@/components/ui/SearchWithSuggest'

// ─── Types ────────────────────────────────────────────────────────────────────

type ActivityCategory = 'workflow' | 'invoice' | 'collection' | 'integration' | 'triage' | 'auth' | 'ai'
type ActivityStatus    = 'success' | 'error' | 'warning' | 'info' | 'neutral'
type DateRange         = 'today' | 'week' | '30d' | '60d' | '90d'

interface Activity {
  id: string
  timestamp: string          // ISO
  category: ActivityCategory
  source: string             // Left label — workflow name, module, etc.
  title: string
  description: string
  status: ActivityStatus
  href?: string
}

// ─── Demo activity log ────────────────────────────────────────────────────────

const DEMO_ACTIVITIES: Activity[] = [
  // Apr 15
  { id: 'a01', timestamp: '2026-04-15T14:32:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Invoice sent',                    description: 'Invoice #0008 sent to Riverside Construction, $18,900.00 due Apr 25.',                         status: 'info',    href: '/invoices/d8?demo=1' },
  { id: 'a02', timestamp: '2026-04-15T11:20:00Z', category: 'collection',  source: 'Vendor W-9 Forms',      title: 'Document received',               description: 'W-9 submitted by vendor@millersons.com, awaiting Insurance Certificate and Business License.',   status: 'success', href: '/docs/collections/dc-1?demo=1' },
  { id: 'a03', timestamp: '2026-04-15T09:05:00Z', category: 'workflow',    source: 'Monthly Invoice Run',   title: 'Workflow triggered',              description: 'Scheduled workflow started. Processing 4 pending invoices for April billing cycle.',               status: 'info',    href: '/flows?demo=1' },
  { id: 'a04', timestamp: '2026-04-15T09:06:12Z', category: 'workflow',    source: 'Monthly Invoice Run',   title: 'Workflow completed',              description: 'All 4 invoices generated and sent. Total dispatched: $38,840.00.',                                 status: 'success', href: '/flows?demo=1' },
  // Apr 14
  { id: 'a05', timestamp: '2026-04-14T16:45:00Z', category: 'triage',      source: 'Triage',                title: 'Health alert triggered',          description: 'Worker queue depth exceeded threshold (>500 jobs). Redis memory at 88%.',                         status: 'error',   href: '/triage?demo=1' },
  { id: 'a06', timestamp: '2026-04-14T15:10:00Z', category: 'ai',          source: 'Claude AI',             title: 'Document classification run',     description: 'Classified 3 incoming submissions for Vendor W-9 Forms collection. Confidence ≥95% on all.',       status: 'success' },
  { id: 'a07', timestamp: '2026-04-14T11:30:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Payment received',                description: 'Invoice #0001, Miller & Sons Plumbing marked paid. $4,250.00 settled via Stripe.',                 status: 'success', href: '/invoices/d1?demo=1' },
  { id: 'a08', timestamp: '2026-04-14T08:55:00Z', category: 'integration', source: 'Google Calendar',       title: 'Calendar sync completed',         description: '5 new events pushed: 3 invoice deadlines, 2 document collection deadlines.',                        status: 'success', href: '/calendar' },
  // Apr 13
  { id: 'a09', timestamp: '2026-04-13T17:20:00Z', category: 'collection',  source: 'New Client Onboarding', title: 'Signed Agreement received',       description: 'PDF uploaded by client@example.com. Pending: Tax ID only.',                                         status: 'success', href: '/docs/collections/dc-2?demo=1' },
  { id: 'a10', timestamp: '2026-04-13T14:00:00Z', category: 'workflow',    source: 'COI Renewal Check',     title: 'Workflow failed, portal error',   description: 'Unable to log in to NCCI portal. Credential validation failed. Retrying in 30 min.',                status: 'error',   href: '/flows?demo=1' },
  { id: 'a11', timestamp: '2026-04-13T10:15:00Z', category: 'auth',        source: 'Auth',                  title: 'New team member signed in',       description: 'jane@acme.test signed in for the first time from Chrome on macOS.',                                  status: 'neutral' },
  // Apr 12
  { id: 'a12', timestamp: '2026-04-12T16:30:00Z', category: 'integration', source: 'Stripe',                title: 'Webhook received',                description: 'payment_intent.succeeded event for $1,875.50. Invoice #0002 auto-updated to Paid.',                 status: 'success', href: '/invoices/d2?demo=1' },
  { id: 'a13', timestamp: '2026-04-12T13:45:00Z', category: 'workflow',    source: 'Document Review',       title: 'DocuSign envelope sent',          description: 'Lease agreement sent for e-signature to tenant@example.com. Awaiting signature.',                    status: 'info' },
  { id: 'a14', timestamp: '2026-04-12T09:00:00Z', category: 'triage',      source: 'Triage',                title: 'Overdue invoice escalated',       description: 'Bright Realty LLC, $6,750.00 invoice 13 days past due. Added to triage queue.',                     status: 'warning', href: '/triage?demo=1' },
  // Apr 10
  { id: 'a15', timestamp: '2026-04-10T15:55:00Z', category: 'workflow',    source: 'Onboarding Flow',       title: 'New client flow started',         description: 'Acme Contractor onboarding initiated. Draft invoice created, doc collection requested.',            status: 'info',    href: '/flows?demo=1' },
  { id: 'a16', timestamp: '2026-04-10T11:30:00Z', category: 'integration', source: 'Resend',                title: 'Email delivery confirmed',        description: '8 invoice notification emails delivered. 0 bounced. Open rate: 75%.',                               status: 'success' },
  { id: 'a17', timestamp: '2026-04-10T08:20:00Z', category: 'ai',          source: 'Claude AI',             title: 'Invoice field mapping',           description: 'Auto-mapped 11 fields from vendor invoice PDF to QuickBooks template. Manual review not required.',   status: 'success' },
  // Apr 8
  { id: 'a18', timestamp: '2026-04-08T14:10:00Z', category: 'collection',  source: 'Employee Benefits',     title: 'Collection created',              description: 'Employee Benefits Enrollment collection created. Reminder emails scheduled for Apr 22.',              status: 'neutral', href: '/docs/collections/dc-6?demo=1' },
  { id: 'a19', timestamp: '2026-04-08T10:30:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Invoice created',                 description: 'Invoice #0008 drafted for Riverside Construction, $18,900.00.',                                     status: 'neutral', href: '/invoices/d8?demo=1' },
  { id: 'a20', timestamp: '2026-04-08T09:00:00Z', category: 'auth',        source: 'Auth',                  title: 'Integration connected',           description: 'Microsoft Outlook Calendar connected by admin@acme.test. Real-time sync enabled.',                   status: 'success', href: '/settings/integrations' },
  // Apr 5
  { id: 'a21', timestamp: '2026-04-05T17:00:00Z', category: 'workflow',    source: 'Subcontractor Check',   title: 'Workflow completed',              description: 'License verification completed for 2 of 3 subcontractors. BlueSky Logistics, license expired.',     status: 'warning', href: '/flows?demo=1' },
  { id: 'a22', timestamp: '2026-04-05T12:20:00Z', category: 'triage',      source: 'Triage',                title: 'Dead letter job retried',         description: 'Failed job "coi-check-brightrealty" re-queued. Previous failure: timeout after 120s.',               status: 'info',    href: '/triage?demo=1' },
  // Apr 2
  { id: 'a23', timestamp: '2026-04-02T09:15:00Z', category: 'invoice',     source: 'Invoice Module',        title: 'Invoice sent',                    description: 'Invoice #0003 sent to Summit Legal Group, $12,500.00 due Apr 18.',                                  status: 'info',    href: '/invoices/d3?demo=1' },
  { id: 'a24', timestamp: '2026-04-02T08:45:00Z', category: 'ai',          source: 'Claude AI',             title: 'Triage classification',           description: 'Classified 4 incoming health alerts. 1 critical, 2 warnings, 1 informational.',                      status: 'success' },
  // Mar 28
  { id: 'a25', timestamp: '2026-03-28T10:00:00Z', category: 'collection',  source: 'Q1 Compliance Audit',   title: 'Collection completed',            description: 'All 4 required documents received. Collection marked complete, Q1 2026 audit ready.',                status: 'success', href: '/docs/collections/dc-3?demo=1' },
  { id: 'a26', timestamp: '2026-03-28T09:30:00Z', category: 'workflow',    source: 'Monthly Invoice Run',   title: 'Workflow scheduled',              description: 'Next run scheduled for May 1, 2026 at 09:00 UTC. 3 invoices queued.',                                  status: 'neutral', href: '/flows?demo=1' },
]

// ─── Config ───────────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<ActivityCategory, {
  label: string
  icon: React.ReactNode
  dotClass: string
  dotBg: string
}> = {
  workflow:    { label: 'Workflow',    icon: <RiFlashlightLine size={11} />, dotClass: 'bg-accent',                  dotBg: 'var(--accent)'          },
  invoice:     { label: 'Invoice',     icon: <RiReceiptLine    size={11} />, dotClass: 'bg-[var(--status-info)]',    dotBg: 'var(--status-info)'     },
  collection:  { label: 'Collection',  icon: <RiFolderLine     size={11} />, dotClass: 'bg-[var(--status-warning)]', dotBg: 'var(--status-warning)'  },
  integration: { label: 'Integration', icon: <RiPlugLine       size={11} />, dotClass: 'bg-purple-500',              dotBg: 'rgb(168 85 247)'        },
  triage:      { label: 'Triage',      icon: <RiAlertLine      size={11} />, dotClass: 'bg-[var(--status-error)]',   dotBg: 'var(--status-error)'    },
  auth:        { label: 'Auth',        icon: <RiUserLine       size={11} />, dotClass: 'bg-text-tertiary',           dotBg: 'var(--text-tertiary)'   },
  ai:          { label: 'AI',          icon: <RiRobot2Line     size={11} />, dotClass: 'bg-[var(--status-success)]', dotBg: 'var(--status-success)'  },
}

const STATUS_CONFIG: Record<ActivityStatus, { label: string; color: string; bg: string }> = {
  success: { label: 'Success', color: 'var(--status-success)', bg: 'var(--status-success-bg)' },
  error:   { label: 'Failed',  color: 'var(--status-error)',   bg: 'var(--status-error-bg)'   },
  warning: { label: 'Warning', color: 'var(--status-warning)', bg: 'var(--status-warning-bg)' },
  info:    { label: 'Info',    color: 'var(--accent)',         bg: 'var(--accent-light)'      },
  neutral: { label: '',        color: 'var(--text-tertiary)',  bg: 'transparent'              },
}

const ALL_CATEGORIES: ActivityCategory[] = ['workflow', 'invoice', 'collection', 'integration', 'triage', 'ai', 'auth']

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function sameDay(a: string, b: string) {
  return a.slice(0, 10) === b.slice(0, 10)
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10
// "Today" in demo = Apr 15, 2026
const TODAY_PREFIX = '2026-04-15'
// Demo "now" for date range cutoff math
const DEMO_NOW = new Date('2026-04-15T23:59:59Z')

const DATE_RANGE_DAYS: Record<DateRange, number> = {
  today: 0,   // special-cased to TODAY_PREFIX match
  week:  7,
  '30d': 30,
  '60d': 60,
  '90d': 90,
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ActivityPage() {
  const [search, setSearch]               = useState('')
  const [activeCategory, setActiveCategory] = useState<ActivityCategory | 'all'>('all')
  const [activeStatus, setActiveStatus]   = useState<ActivityStatus | 'all'>('all')
  const [dateRange, setDateRange]         = useState<DateRange>('30d')
  const [sortOrder, setSortOrder]         = useState<'newest' | 'oldest'>('newest')
  const [visibleCount, setVisibleCount]   = useState(PAGE_SIZE)
  const { seenIds, markSeen }             = useActivityUnread()

  const filtered = useMemo(() => {
    setVisibleCount(PAGE_SIZE)   // reset pagination whenever filters change
    let list = [...DEMO_ACTIVITIES]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q)
      )
    }
    if (activeCategory !== 'all') {
      list = list.filter((a) => a.category === activeCategory)
    }
    if (activeStatus !== 'all') {
      list = list.filter((a) => a.status === activeStatus)
    }

    // Date range filter
    if (dateRange === 'today') {
      list = list.filter((a) => a.timestamp.startsWith(TODAY_PREFIX))
    } else {
      const days = DATE_RANGE_DAYS[dateRange]
      const cutoff = new Date(DEMO_NOW)
      cutoff.setDate(cutoff.getDate() - days)
      list = list.filter((a) => new Date(a.timestamp) >= cutoff)
    }

    if (sortOrder === 'oldest') {
      list = list.sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    } else {
      list = list.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    }
    return list
  }, [search, activeCategory, activeStatus, dateRange, sortOrder])

  const visible   = filtered.slice(0, visibleCount)
  const remaining = filtered.length - visibleCount

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-7">
          <div>
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Recent Activities</h1>
            <p className="text-[13px] text-text-secondary mt-1">Audited log of every action, automation, and event across your workspace.</p>
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-text-tertiary mt-1 select-none">
            <RiShieldLine size={12} className="text-accent flex-shrink-0" />
            Immutable audit trail · {DEMO_ACTIVITIES.length} events
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          {/* Search */}
          <SearchWithSuggest
            value={search}
            onChange={setSearch}
            placeholder="Search activities…"
            storageKey="activity"
            className="flex-1 min-w-[200px] max-w-sm"
            suggestions={DEMO_ACTIVITIES.map((a) => ({
              id: a.id,
              label: a.title,
              sublabel: `${CATEGORY_CONFIG[a.category].label} · ${a.source}`,
              icon: CATEGORY_CONFIG[a.category].icon,
            }))}
          />

          {/* Date range */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRange)}
            className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
          >
            <option value="today">Today</option>
            <option value="week">This week</option>
            <option value="30d">Last 30 days</option>
            <option value="60d">Last 60 days</option>
            <option value="90d">Last 90 days</option>
          </select>

          {/* Category filter */}
          <select
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value as typeof activeCategory)}
            className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
          >
            <option value="all">All categories</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_CONFIG[c].label}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={activeStatus}
            onChange={(e) => setActiveStatus(e.target.value as typeof activeStatus)}
            className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
          >
            <option value="all">All statuses</option>
            <option value="success">Success</option>
            <option value="error">Failed</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
            <option value="neutral">Neutral</option>
          </select>

          {/* Sort */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
            className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent outline-none cursor-pointer"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>

          {/* Clear */}
          {(search || activeCategory !== 'all' || activeStatus !== 'all') && (
            <button
              onClick={() => { setSearch(''); setActiveCategory('all'); setActiveStatus('all') }}
              className="inline-flex items-center gap-1.5 text-[12px] text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-surface-sunken transition-colors"
            >
              <RiCloseLine size={13} /> Clear
            </button>
          )}

          <span className="ml-auto text-[12px] text-text-tertiary">{filtered.length} event{filtered.length !== 1 ? 's' : ''}</span>

        </div>

        {/* Timeline */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <RiFilter3Line size={32} className="text-text-tertiary mb-3" />
            <p className="text-[14px] font-medium text-text-secondary">No matching events</p>
            <p className="text-[12px] text-text-tertiary mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="relative">
            {visible.map((activity, idx) => {
              const cfg    = CATEGORY_CONFIG[activity.category]
              const stCfg  = STATUS_CONFIG[activity.status]
              const prev   = visible[idx - 1]
              const showDate = !prev || !sameDay(activity.timestamp, prev.timestamp)
              const isLast = idx === visible.length - 1
              const isNew  = activity.timestamp.startsWith(TODAY_PREFIX) && !seenIds.has(activity.id)

              return (
                <div key={activity.id} className="dash-fade" style={{ animationDelay: `${idx * 0.04}s` }}>
                  {/* Date separator */}
                  {showDate && (
                    <div className="flex items-center gap-4 mb-4 mt-2 first:mt-0">
                      <div className="hidden sm:block w-[140px] flex-shrink-0" />
                      <div className="flex items-center gap-3 flex-1">
                        <div className="h-px flex-1 bg-border-subtle" />
                        <span className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider whitespace-nowrap">
                          {formatDate(activity.timestamp)}
                        </span>
                        <div className="h-px flex-1 bg-border-subtle" />
                      </div>
                    </div>
                  )}

                  {/* Timeline row */}
                  <div className="flex gap-0 group mb-0">

                    {/* LEFT: source + time — hidden on mobile, shown on sm+ */}
                    <div className="hidden sm:block w-[140px] flex-shrink-0 text-right pr-4 pt-1.5 pb-6">
                      <p className="text-[11px] font-semibold text-text-primary leading-none truncate" title={activity.source}>
                        {activity.source}
                      </p>
                      <p className="text-[11px] text-text-tertiary mt-1 leading-none">
                        {formatTime(activity.timestamp)}
                      </p>
                    </div>

                    {/* CENTER: vertical line + dot */}
                    <div className="flex flex-col items-center flex-shrink-0 w-5">
                      <div className="relative flex-shrink-0 mt-1.5 z-10">
                        {isNew && (
                          <span className="absolute inset-0 rounded-full animate-ping opacity-50" style={{ background: cfg.dotBg }} />
                        )}
                        <div
                          className="w-3 h-3 rounded-full ring-2 ring-[var(--surface)]"
                          style={{ background: cfg.dotBg }}
                        />
                      </div>
                      {!isLast && (
                        <div className="w-px flex-1 bg-border-subtle mt-1" />
                      )}
                    </div>

                    {/* RIGHT: content card */}
                    <div className="flex-1 pl-4 pb-6 min-w-0">
                      {/* Gradient border for New; plain border otherwise */}
                      <div
                        className="rounded-xl transition-all"
                        style={isNew ? { padding: '1px', background: 'linear-gradient(45deg, #F97316, #0D9488, #EC4899)' } : undefined}
                        onClick={() => isNew && markSeen(activity.id)}
                      >
                        <div className={`${isNew ? 'rounded-[10px]' : 'rounded-xl border border-border-subtle'} bg-surface px-4 py-3 transition-all ${activity.href ? 'cursor-pointer' : ''}`}>
                          <div className="flex items-start gap-2 justify-between">
                            <div className="flex-1 min-w-0">
                              {/* Mobile-only: source + time above the pill */}
                              <div className="flex items-center gap-2 mb-1.5 sm:hidden">
                                <p className="text-[11px] font-semibold text-text-primary truncate">{activity.source}</p>
                                <span className="text-text-tertiary">·</span>
                                <p className="text-[11px] text-text-tertiary whitespace-nowrap">{formatTime(activity.timestamp)}</p>
                              </div>
                              {/* Category pill + New badge */}
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                                  style={{ background: cfg.dotBg + '20', color: cfg.dotBg }}
                                >
                                  {cfg.icon}
                                  {cfg.label}
                                </span>
                                {isNew && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: 'linear-gradient(45deg, #F97316, #EC4899)' }}>
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse" />
                                    New
                                  </span>
                                )}
                              </div>

                              <p className="text-[13px] font-semibold text-text-primary leading-snug">{activity.title}</p>
                              <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">{activity.description}</p>
                            </div>

                            {/* Top-right: status badge + link arrow */}
                            <div className="flex items-center gap-1.5 flex-shrink-0 ml-2 mt-0.5">
                              {activity.status !== 'neutral' && (
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                                  style={{ background: stCfg.bg, color: stCfg.color }}
                                >
                                  {activity.status === 'success' && <RiCheckLine size={10} />}
                                  {activity.status === 'error'   && <RiCloseLine size={10} />}
                                  {activity.status === 'warning' && <RiAlertLine size={10} />}
                                  {stCfg.label}
                                </span>
                              )}
                              {activity.href && (
                                <Link
                                  href={activity.href}
                                  className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-surface-sunken text-text-tertiary hover:text-accent transition-all"
                                >
                                  <RiArrowRightSLine size={14} />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Load more / end cap */}
            <div className="flex gap-0 mt-2">
              <div className="w-[140px] flex-shrink-0" />
              <div className="flex flex-col items-center w-5 flex-shrink-0">
                <div className="w-3 h-3 rounded-full border-2 border-border-default bg-surface" />
              </div>
              <div className="flex-1 pl-4 pb-2">
                {remaining > 0 ? (
                  <button
                    onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                    className="inline-flex items-center gap-2 h-12 text-[12px] font-semibold text-text-primary px-5 rounded-lg border border-border-default bg-surface shadow-sm hover:bg-surface-hover hover:shadow-md transition-all"
                  >
                    <RiAddLine size={13} />
                    Load {Math.min(PAGE_SIZE, remaining)} more
                    <span className="text-text-tertiary font-normal">({remaining} remaining)</span>
                  </button>
                ) : (
                  <p className="text-[11px] text-text-tertiary pt-1">End of log</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
