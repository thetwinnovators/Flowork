'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  RiFlashlightLine,
  RiCloseLine,
  RiSettings4Line,
  RiLayoutGridLine,
  RiListUnordered,
} from '@remixicon/react'
import { SearchWithSuggest } from '@/components/ui/SearchWithSuggest'
import { Tooltip } from '@/components/ui/Tooltip'

// ── Types ──────────────────────────────────────────────────────────────────────

export type FlowItem = {
  id: string
  name: string
  description: string | null
  status: string
  version: number
  created_at: string
  updated_at: string
  // Rich demo fields (optional)
  trigger?: string
  tools?: string[]
  entity?: string
  lastRunStatus?: 'success' | 'failed' | 'pending' | null
  lastRunSummary?: string
  nextRun?: string | null
  deliverable?: string
  needsAttention?: boolean
  health?: 'healthy' | 'warning' | 'failing' | 'setup_needed' | 'paused'
  // Run stats
  totalRuns?: number
  successCount?: number
  failCount?: number
}

// ── Health config ──────────────────────────────────────────────────────────────

const HEALTH_STYLES: Record<string, { dot: string; label: string; bg: string; text: string }> = {
  healthy:      { dot: 'bg-emerald-500',    label: 'Healthy',       bg: 'bg-emerald-50',     text: 'text-emerald-700'  },
  warning:      { dot: 'bg-orange-500',     label: 'Warning',       bg: 'bg-orange-50',      text: 'text-orange-700'   },
  failing:      { dot: 'bg-red-500',        label: 'Failing',       bg: 'bg-red-50',         text: 'text-red-700'      },
  setup_needed: { dot: 'bg-text-tertiary',  label: 'Setup needed',  bg: 'bg-surface-sunken', text: 'text-text-tertiary' },
  paused:       { dot: 'bg-amber-400',      label: 'Paused',        bg: 'bg-amber-50',       text: 'text-amber-700'    },
}

const HEALTH_ORDER: Record<string, number> = {
  failing: 0, warning: 1, setup_needed: 2, healthy: 3, paused: 4,
}

// ── Helper ─────────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return `${Math.floor(days / 30)}mo ago`
}

// ── Main component ─────────────────────────────────────────────────────────────

export function FlowsClient({
  flows,
  isDemo,
}: {
  flows: FlowItem[]
  isDemo: boolean
}) {
  const [search, setSearch]             = useState('')
  const [healthFilter, setHealthFilter] = useState('all')
  const [sortBy, setSortBy]             = useState<'updated' | 'name' | 'status'>('updated')
  const [pausedOverrides, setPausedOverrides] = useState<Record<string, boolean>>({})
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card')

  // ── Filter + sort ────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...flows]

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          (f.description ?? '').toLowerCase().includes(q)
      )
    }

    if (healthFilter !== 'all') {
      if (healthFilter === 'attention') {
        result = result.filter((f) => f.needsAttention)
      } else if (healthFilter === 'drafts') {
        result = result.filter((f) => f.status === 'draft')
      } else {
        result = result.filter((f) => f.health === healthFilter)
      }
    }

    if (sortBy === 'name') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortBy === 'status') {
      result = [...result].sort(
        (a, b) =>
          (HEALTH_ORDER[a.health ?? ''] ?? 5) - (HEALTH_ORDER[b.health ?? ''] ?? 5)
      )
    } else {
      result = [...result].sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      )
    }

    return result
  }, [flows, search, healthFilter, sortBy])

  const isFiltering = search.trim() !== '' || healthFilter !== 'all'

  // ── Empty state (no flows at all) ────────────────────────────────────────────
  if (flows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-default bg-surface py-20 px-8 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-accent/10">
          <RiFlashlightLine size={28} className="text-accent" />
        </div>
        <h2 className="text-base font-semibold text-text-primary mb-1">No flows yet</h2>
        <p className="text-sm text-text-secondary max-w-sm mb-6">
          Start from a template to set up your first automation in minutes.
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/templates"
            className="rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-4 py-2 text-sm font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg transition-colors"
          >
            Browse Automation Templates
          </Link>
          <Link
            href="/flows/new"
            className="rounded-lg shadow-sm bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
          >
            Create from Scratch
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        {/* Search */}
        <SearchWithSuggest
          value={search}
          onChange={setSearch}
          placeholder="Search workflows…"
          storageKey="flows"
          className="flex-1 min-w-[200px] max-w-sm"
          suggestions={flows.map((f) => ({
            id: f.id,
            label: f.name,
            sublabel: f.description ?? undefined,
            icon: <RiFlashlightLine size={12} />,
          }))}
        />

        {/* Status / health filter */}
        <select
          value={healthFilter}
          onChange={(e) => setHealthFilter(e.target.value)}
          className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="all">All statuses</option>
          <option value="healthy">Healthy</option>
          <option value="warning">Warning</option>
          <option value="failing">Failing</option>
          <option value="paused">Paused</option>
          <option value="attention">Needs Attention</option>
          <option value="drafts">Drafts</option>
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="updated">Sort: Recently updated</option>
          <option value="name">Sort: Name A→Z</option>
          <option value="status">Sort: By status</option>
        </select>

        {/* Clear + count */}
        {isFiltering && (
          <>
            <span className="text-[12px] text-text-tertiary">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={() => { setSearch(''); setHealthFilter('all') }}
              className="inline-flex items-center gap-1.5 text-[12px] text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-surface-sunken transition-colors"
            >
              <RiCloseLine size={13} /> Clear
            </button>
          </>
        )}

        {/* Flow count + demo badge */}
        {!isFiltering && (
          <span className="text-[12px] text-text-tertiary flex items-center gap-1.5">
            {flows.length} flow{flows.length !== 1 ? 's' : ''}
            {isDemo && (
              <span className="text-[10px] font-medium text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded-full leading-none">
                demo data
              </span>
            )}
          </span>
        )}

        {/* View toggle */}
        <div className="ml-auto flex items-center rounded-lg border border-border-default bg-surface p-0.5 gap-0.5">
          <Tooltip content="Card view" side="bottom">
            <button onClick={() => setViewMode('card')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'card' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
              <RiLayoutGridLine size={14} />
            </button>
          </Tooltip>
          <Tooltip content="List view" side="bottom">
            <button onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
              <RiListUnordered size={14} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* No search results */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-xl border border-dashed border-border-default bg-surface">
          <p className="text-[14px] font-medium text-text-secondary mb-1">No workflows match</p>
          <p className="text-[12px] text-text-tertiary">Try adjusting your search or filter.</p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 fw-stagger-cards">
          {filtered.map((flow) => {
            const health        = HEALTH_STYLES[flow.health ?? 'healthy'] ?? HEALTH_STYLES.healthy
            const hasRuns       = (flow.totalRuns ?? 0) > 0
            const successRate   = hasRuns ? Math.round(((flow.successCount ?? 0) / (flow.totalRuns ?? 1)) * 100) : 0
            const isSetupNeeded = flow.health === 'setup_needed'
            // Pause override: local state wins; fall back to flow.health
            const isPaused      = pausedOverrides[flow.id] !== undefined
              ? pausedOverrides[flow.id]
              : flow.health === 'paused'
            const isInactive    = isPaused || isSetupNeeded
            const stripeColor: Record<string, string> = {
              healthy: 'bg-emerald-400',
              warning: 'bg-orange-400',
              failing: 'bg-red-400',
            }

            return (
              <div
                key={flow.id}
                className={`app-card relative flex flex-col bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm hover:shadow-md hover:border-border-strong transition-all group ${isInactive ? 'opacity-70' : ''}`}
              >

                {/* Gear — absolute top right, visible on hover */}
                <Tooltip content="Edit workflow" side="left">
                  <Link
                    href={`/flows/${flow.id}/edit`}
                    className="absolute top-3.5 right-3.5 z-10 p-1.5 rounded-lg text-text-tertiary opacity-0 group-hover:opacity-100 hover:bg-surface-sunken hover:text-text-secondary transition-all"
                  >
                    <RiSettings4Line size={13} />
                  </Link>
                </Tooltip>

                {/* Main body → execution history */}
                <Link href={`/flows/${flow.id}/runs`} className="flex-1 px-5 pt-4 pb-3 block">
                  {flow.health && (
                    <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mb-2 ${health.bg} ${health.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${health.dot}`} />
                      {isPaused && flow.health !== 'paused' ? 'Paused' : health.label}
                    </span>
                  )}
                  <p className="card-title text-[20px] font-semibold text-text-primary group-hover:text-accent transition-colors leading-snug mb-1.5 pr-6">
                    {flow.name}
                  </p>
                  <p className="text-[12px] text-text-secondary leading-relaxed line-clamp-2">{flow.description}</p>
                </Link>

                {/* 4-stat strip */}
                {hasRuns && (
                  <div className="grid grid-cols-4 px-1 pt-1 pb-2">
                    <div className="px-3 py-1.5">
                      <p className="text-[10px] text-text-tertiary mb-0.5">Runs</p>
                      <p className="text-[13px] font-semibold text-text-primary">{flow.totalRuns}</p>
                    </div>
                    <div className="px-3 py-1.5">
                      <p className="text-[10px] text-text-tertiary mb-0.5">Success</p>
                      <p className="text-[13px] font-semibold text-text-primary">{successRate}%</p>
                    </div>
                    <div className="px-3 py-1.5">
                      <p className="text-[10px] text-text-tertiary mb-0.5">Last run</p>
                      <p className="text-[13px] font-medium text-text-primary">{timeAgo(flow.updated_at)}</p>
                    </div>
                    <div className="px-3 py-1.5">
                      <p className="text-[10px] text-text-tertiary mb-0.5">Errors</p>
                      <p className={`text-[13px] font-semibold ${(flow.failCount ?? 0) > 0 ? 'text-[var(--status-error)]' : 'text-text-primary'}`}>
                        {flow.failCount ?? 0}
                      </p>
                    </div>
                  </div>
                )}

                {/* Active / Paused toggle */}
                {!isSetupNeeded && (
                  <div className="px-4 pb-3 pt-2.5 flex items-center gap-2.5 border-t border-border-subtle">
                    <button
                      role="switch"
                      aria-checked={!isPaused}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setPausedOverrides(prev => ({ ...prev, [flow.id]: !isPaused }))
                      }}
                      className={`relative inline-flex h-[12px] w-[22px] flex-shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        !isPaused ? 'bg-teal-500' : 'bg-[#D5CFC8]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none absolute top-[2px] h-[8px] w-[8px] rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          !isPaused ? 'translate-x-[12px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </button>
                    <span className="text-[10px] text-text-tertiary uppercase tracking-wide">
                      {isPaused ? 'Paused' : 'Active'}
                    </span>
                  </div>
                )}

                {/* No runs yet — setup needed only */}
                {isSetupNeeded && (
                  <div className="px-5 pb-3">
                    <span className="text-[11px] text-text-tertiary">No runs yet · {timeAgo(flow.updated_at)}</span>
                  </div>
                )}
              </div>
            )
          })}

        </div>
      ) : (
        /* ── List view ─────────────────────────────────────────────────────── */
        <div className="bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm">
          <div className="px-5 h-10 border-b border-[#2C2824] bg-[#1C1917] grid gap-4 items-center"
               style={{ gridTemplateColumns: '1fr 60px 80px 110px 60px 52px 28px' }}>
            <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">Workflow</span>
            <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide text-right">Runs</span>
            <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide text-right">Success</span>
            <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">Last run</span>
            <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide text-right">Errors</span>
            <span />
            <span />
          </div>
          <div className="divide-y divide-border-subtle fw-stagger-cards">
            {filtered.map((flow) => {
              const health      = HEALTH_STYLES[flow.health ?? 'healthy'] ?? HEALTH_STYLES.healthy
              const hasRuns     = (flow.totalRuns ?? 0) > 0
              const successRate = hasRuns ? Math.round(((flow.successCount ?? 0) / (flow.totalRuns ?? 1)) * 100) : 0
              const isPaused    = pausedOverrides[flow.id] !== undefined
                ? pausedOverrides[flow.id]
                : flow.health === 'paused'
              return (
                <div key={flow.id} className="relative group hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transition-colors">
                  <Link href={`/flows/${flow.id}/runs`} className="absolute inset-0" aria-label={`View ${flow.name}`} />
                  <div className="px-5 py-3 grid gap-4 items-center" style={{ gridTemplateColumns: '1fr 60px 80px 110px 60px 52px 28px' }}>
                    <div className="min-w-0 relative">
                      {flow.health && (
                        <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full mb-1 ${health.bg} ${health.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${health.dot}`} />
                          {isPaused && flow.health !== 'paused' ? 'Paused' : health.label}
                        </span>
                      )}
                      <p className="text-[13px] font-semibold text-text-primary group-hover:text-accent transition-colors truncate">{flow.name}</p>
                    </div>
                    <p className="text-[13px] text-text-primary text-right relative">{hasRuns ? flow.totalRuns : '—'}</p>
                    <p className="text-[13px] text-text-primary text-right relative">{hasRuns ? `${successRate}%` : '—'}</p>
                    <p className="text-[13px] text-text-secondary relative">{timeAgo(flow.updated_at)}</p>
                    <p className={`text-[13px] text-right relative font-semibold ${(flow.failCount ?? 0) > 0 ? 'text-[var(--status-error)]' : 'text-text-primary'}`}>
                      {hasRuns ? (flow.failCount ?? 0) : '—'}
                    </p>
                    <div className="relative z-10 flex items-center gap-1.5">
                      <button
                        role="switch"
                        aria-checked={!isPaused}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPausedOverrides(prev => ({ ...prev, [flow.id]: !isPaused })) }}
                        className={`relative inline-flex h-[12px] w-[22px] flex-shrink-0 rounded-full transition-colors duration-200 ${!isPaused ? 'bg-teal-500' : 'bg-[#D5CFC8]'}`}
                      >
                        <span className={`pointer-events-none absolute top-[2px] h-[8px] w-[8px] rounded-full bg-white shadow-sm transition-transform duration-200 ${!isPaused ? 'translate-x-[12px]' : 'translate-x-[2px]'}`} />
                      </button>
                    </div>
                    <Tooltip content="Edit workflow" side="left">
                      <Link href={`/flows/${flow.id}/edit`} onClick={(e) => e.stopPropagation()}
                        className="relative z-10 flex items-center justify-center w-7 h-7 rounded-lg text-text-tertiary opacity-0 group-hover:opacity-100 hover:bg-surface-sunken hover:text-text-secondary transition-all">
                        <RiSettings4Line size={13} />
                      </Link>
                    </Tooltip>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="px-5 h-9 flex items-center border-t border-border-subtle bg-surface-sunken">
            <p className="text-[11px] text-text-tertiary">
              {filtered.length} flow{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
