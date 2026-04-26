'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  RiRobot2Line, RiShieldLine, RiFlashlightLine,
  RiCheckLine, RiCloseLine, RiAlertLine, RiTimeLine,
  RiDatabase2Line, RiArrowRightSLine, RiRefreshLine,
  RiLoader4Line,
} from '@remixicon/react'
import {
  fetchMemoryItems,
  revokeMemoryItem,
  approveMemoryItem,
} from '@/lib/memory/items'
import type { KnowledgeItem, TrustState, MemoryRiskLevel } from '@/lib/memory/types'

// ── Types ──────────────────────────────────────────────────────────────────────

type Tab = 'permissions' | 'patterns' | 'actions'

// ── Helpers ────────────────────────────────────────────────────────────────────

const TRUST_STATE_COLORS: Record<TrustState, { label: string; bg: string; text: string }> = {
  observed:  { label: 'Observed',  bg: 'bg-blue-50',    text: 'text-blue-600'   },
  proposed:  { label: 'Proposed',  bg: 'bg-violet-50',  text: 'text-violet-600' },
  approved:  { label: 'Approved',  bg: 'bg-teal-50',    text: 'text-teal-700'   },
  active:    { label: 'Active',    bg: 'bg-emerald-50', text: 'text-emerald-700'},
  stale:     { label: 'Stale',     bg: 'bg-amber-50',   text: 'text-amber-700'  },
  revoked:   { label: 'Revoked',   bg: 'bg-red-50',     text: 'text-red-600'    },
  expired:   { label: 'Expired',   bg: 'bg-gray-50',    text: 'text-gray-500'   },
}

const RISK_DOT: Record<MemoryRiskLevel, string> = {
  low:    'bg-emerald-500',
  medium: 'bg-amber-400',
  high:   'bg-red-500',
}

const KIND_LABELS: Record<string, string> = {
  preference:               'Preference',
  entity:                   'Entity',
  relationship:             'Relationship',
  routing_rule:             'Routing rule',
  approval_rule:            'Approval rule',
  field_mapping:            'Field mapping',
  notification_preference:  'Notification',
  document_destination:     'Document destination',
  drafting_preference:      'Drafting preference',
}

const PERMISSION_MODE_LABELS: Record<string, string> = {
  observe_only:        'Observe only',
  suggest_only:        'Suggest only',
  use_with_approval:   'Use with approval',
  auto_apply_low_risk: 'Auto-apply (low risk)',
  workspace_managed:   'Workspace managed',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const color = pct >= 85 ? 'bg-emerald-500' : pct >= 70 ? 'bg-accent' : 'bg-amber-400'
  return (
    <div className="flex items-center gap-2">
      <div className="w-28 h-1.5 rounded-full bg-border-default overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[11px] text-text-tertiary">{pct}% confidence</span>
    </div>
  )
}

// ── Empty state ────────────────────────────────────────────────────────────────

function EmptyState({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="w-12 h-12 rounded-2xl bg-surface-sunken flex items-center justify-center text-text-tertiary mb-4">
        {icon}
      </div>
      <p className="text-[14px] font-semibold text-text-primary mb-1">{title}</p>
      <p className="text-[12px] text-text-secondary max-w-xs leading-relaxed">{body}</p>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function MemorySettingsPage() {
  const [activeTab,  setActiveTab]  = useState<Tab>('patterns')
  const [items,      setItems]      = useState<KnowledgeItem[]>([])
  const [loading,    setLoading]    = useState(true)
  const [actionBusy, setActionBusy] = useState<string | null>(null)
  const [error,      setError]      = useState<string | null>(null)

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { items: fetched } = await fetchMemoryItems({
        trustState: ['observed', 'proposed', 'approved', 'active', 'stale'],
        limit: 100,
      })
      setItems(fetched)
    } catch {
      setError('Could not load memory data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // ── Derived counts ─────────────────────────────────────────────────────────

  const activeItems      = items.filter(i => i.trustState === 'active')
  const permissionItems  = items.filter(i =>
    i.trustState === 'active' &&
    i.permissionMode !== 'observe_only' &&
    i.permissionMode !== 'suggest_only'
  )
  const trustedPatterns  = items.filter(i =>
    i.trustState === 'active' || i.trustState === 'approved'
  ).length
  const pendingItems     = items.filter(i =>
    i.trustState === 'observed' || i.trustState === 'proposed'
  )

  // ── Actions ────────────────────────────────────────────────────────────────

  async function handleApprove(id: string) {
    setActionBusy(id)
    try {
      const updated = await approveMemoryItem(id)
      setItems(prev => prev.map(i => i.id === id ? updated : i))
    } catch {
      // silent — item stays in list
    } finally {
      setActionBusy(null)
    }
  }

  async function handleRevoke(id: string) {
    setActionBusy(id)
    try {
      const updated = await revokeMemoryItem(id)
      setItems(prev => prev.map(i => i.id === id ? updated : i))
    } catch {
      // silent
    } finally {
      setActionBusy(null)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <RiRobot2Line size={18} className="text-accent" />
            <h2 className="text-[18px] font-bold text-text-primary">Intelligence</h2>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-text-secondary transition-colors disabled:opacity-40"
          >
            <RiRefreshLine size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
        <p className="text-[13px] text-text-secondary leading-relaxed">
          Review what Flowerk has learned about your account, control what it can do autonomously,
          and see the actions it has already taken on your behalf.
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-[13px] text-red-700">
          {error}
        </div>
      )}

      {/* Stat tiles */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          {
            label: 'Active permissions',
            value: loading ? '—' : permissionItems.length,
            sub:   'granted by you',
            icon:  <RiShieldLine size={14} className="text-accent" />,
          },
          {
            label: 'Learned patterns',
            value: loading ? '—' : trustedPatterns,
            sub:   'approved or active',
            icon:  <RiDatabase2Line size={14} className="text-violet-500" />,
          },
          {
            label: 'Awaiting review',
            value: loading ? '—' : pendingItems.length,
            sub:   'observed or proposed',
            icon:  <RiAlertLine size={14} className="text-amber-500" />,
          },
        ].map(({ label, value, sub, icon }) => (
          <div key={label} className="bg-white border border-border-subtle rounded-lg px-4 py-3">
            <div className="flex items-center gap-1.5 mb-1">{icon}
              <p className="text-[11px] text-text-tertiary">{label}</p>
            </div>
            <p className="text-[22px] font-bold text-text-primary" style={{ letterSpacing: '-0.03em' }}>
              {value}
            </p>
            <p className="text-[11px] text-text-tertiary mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-1 border-b border-border-subtle mb-5">
        {([
          { key: 'patterns',    label: 'Learned Patterns',   icon: <RiDatabase2Line size={13} /> },
          { key: 'permissions', label: 'Active Permissions', icon: <RiShieldLine    size={13} /> },
          { key: 'actions',     label: 'Autonomous Actions', icon: <RiFlashlightLine size={13} /> },
        ] as { key: Tab; label: string; icon: React.ReactNode }[]).map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={[
              'relative flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium transition-colors',
              activeTab === key ? 'text-text-primary' : 'text-text-tertiary hover:text-text-secondary',
            ].join(' ')}
          >
            {activeTab === key && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-t" />
            )}
            {icon}{label}
          </button>
        ))}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="flex items-center justify-center py-16 text-text-tertiary gap-2">
          <RiLoader4Line size={18} className="animate-spin" />
          <span className="text-[13px]">Loading memory data…</span>
        </div>
      )}

      {/* ── Tab: Learned Patterns ─────────────────────────────────────────────── */}
      {!loading && activeTab === 'patterns' && (
        <div className="space-y-3">
          <p className="text-[12px] text-text-tertiary mb-1">
            Flowerk builds operational understanding by detecting patterns in how your account works.
            Trusted patterns can power autonomous actions.
          </p>

          {items.filter(i => i.trustState !== 'revoked' && i.trustState !== 'expired').length === 0 ? (
            <EmptyState
              icon={<RiDatabase2Line size={22} />}
              title="No patterns yet"
              body="Flowerk will start detecting patterns as your workflows run. Check back after a few days of activity."
            />
          ) : (
            items
              .filter(i => i.trustState !== 'revoked' && i.trustState !== 'expired')
              .map((item) => {
                const stateStyle = TRUST_STATE_COLORS[item.trustState]
                const isBusy     = actionBusy === item.id
                const canApprove = item.trustState === 'observed' || item.trustState === 'proposed'
                const canRevoke  = item.trustState === 'active'   || item.trustState === 'approved'

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-border-subtle rounded-xl p-4 hover:border-border-default transition-all"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-start gap-2 flex-1 min-w-0">
                        <span className={[
                          'flex-shrink-0 w-1.5 h-1.5 rounded-full mt-1.5',
                          RISK_DOT[item.riskLevel],
                        ].join(' ')} />
                        <p className="text-[14px] font-semibold text-text-primary leading-snug">
                          {item.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] font-medium text-text-tertiary bg-surface-sunken px-2 py-0.5 rounded-full">
                          {KIND_LABELS[item.kind] ?? item.kind}
                        </span>
                        <span className={[
                          'text-[10px] font-semibold px-2 py-0.5 rounded-full',
                          stateStyle.bg, stateStyle.text,
                        ].join(' ')}>
                          {stateStyle.label}
                        </span>
                      </div>
                    </div>

                    {/* Confidence */}
                    <div className="pl-4 mb-2">
                      <ConfidenceBar value={item.confidence} />
                    </div>

                    {/* Permission mode */}
                    <p className="text-[11px] text-text-tertiary pl-4 mb-2">
                      Mode: <span className="font-medium text-text-secondary">
                        {PERMISSION_MODE_LABELS[item.permissionMode] ?? item.permissionMode}
                      </span>
                    </p>

                    <div className="flex items-center justify-between pl-4 mt-2">
                      <span className="text-[11px] text-text-tertiary flex items-center gap-1">
                        <RiTimeLine size={11} />
                        Last observed {formatDate(item.lastObservedAt)}
                      </span>
                      <div className="flex items-center gap-2">
                        {canApprove && (
                          <button
                            onClick={() => handleApprove(item.id)}
                            disabled={isBusy}
                            className="flex items-center gap-1 text-[12px] font-medium text-accent hover:underline disabled:opacity-40"
                          >
                            {isBusy
                              ? <RiLoader4Line size={12} className="animate-spin" />
                              : <RiCheckLine size={12} />
                            }
                            Approve
                          </button>
                        )}
                        {canRevoke && (
                          <button
                            onClick={() => handleRevoke(item.id)}
                            disabled={isBusy}
                            className="flex items-center gap-1 text-[12px] font-medium text-red-500 hover:text-red-700 disabled:opacity-40"
                          >
                            {isBusy
                              ? <RiLoader4Line size={12} className="animate-spin" />
                              : <RiCloseLine size={12} />
                            }
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
          )}
        </div>
      )}

      {/* ── Tab: Active Permissions ───────────────────────────────────────────── */}
      {!loading && activeTab === 'permissions' && (
        <div className="space-y-2">
          <p className="text-[12px] text-text-tertiary mb-3">
            These are the memory items Flowerk is actively permitted to use.
            Revoking a scope stops autonomous execution immediately.
          </p>

          {permissionItems.length === 0 ? (
            <EmptyState
              icon={<RiShieldLine size={22} />}
              title="No active permissions yet"
              body="Permissions are granted when you approve a pattern with a non-observe mode. Approve patterns above to create permission scopes."
            />
          ) : (
            permissionItems.map((item) => {
              const isBusy = actionBusy === item.id
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 px-4 py-3.5 rounded-xl border bg-white border-border-subtle hover:border-border-default transition-all"
                >
                  <span className={[
                    'flex-shrink-0 w-1.5 h-1.5 rounded-full mt-2',
                    RISK_DOT[item.riskLevel],
                  ].join(' ')} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[14px] font-semibold text-text-primary leading-snug">
                        {item.title}
                      </p>
                      <span className="flex-shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                        {PERMISSION_MODE_LABELS[item.permissionMode] ?? item.permissionMode}
                      </span>
                    </div>
                    <p className="text-[12px] text-text-secondary mt-0.5">
                      {KIND_LABELS[item.kind] ?? item.kind} · {item.scope} scope
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[11px] text-text-tertiary">
                        Activated {item.activatedAt ? formatDate(item.activatedAt) : '—'}
                      </span>
                      <span className="text-text-tertiary">·</span>
                      <span className="text-[11px] text-text-tertiary">
                        {Math.round(item.confidence * 100)}% confidence
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRevoke(item.id)}
                    disabled={isBusy}
                    className="flex-shrink-0 text-[12px] text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded-lg transition-colors disabled:opacity-30"
                  >
                    {isBusy
                      ? <RiLoader4Line size={12} className="animate-spin" />
                      : 'Revoke'
                    }
                  </button>
                </div>
              )
            })
          )}

          <p className="text-[11px] text-text-tertiary pt-2 pl-1">
            To grant new permissions, approve patterns in the{' '}
            <button
              onClick={() => setActiveTab('patterns')}
              className="text-accent hover:underline"
            >
              Learned Patterns tab →
            </button>
          </p>
        </div>
      )}

      {/* ── Tab: Autonomous Actions ───────────────────────────────────────────── */}
      {!loading && activeTab === 'actions' && (
        <div className="space-y-3">
          <p className="text-[12px] text-text-tertiary mb-1">
            Every action Flowerk took on your behalf — with the memory evidence and permission
            basis that supported it.
          </p>

          {activeItems.length === 0 ? (
            <EmptyState
              icon={<RiFlashlightLine size={22} />}
              title="No autonomous actions yet"
              body="Actions will appear here once Flowerk has active memory items and begins acting on them autonomously."
            />
          ) : (
            /* Actions come from memory_actions table — shown as recent activity on active items */
            activeItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-border-subtle rounded-xl p-4 hover:border-border-default transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <p className="text-[14px] font-semibold text-text-primary leading-snug">
                    {item.title}
                  </p>
                  <span className="flex-shrink-0 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <RiCheckLine size={10} />
                    Active
                  </span>
                </div>
                <p className="text-[12px] text-text-secondary mb-3">
                  {KIND_LABELS[item.kind] ?? item.kind} · {item.scope} scope
                </p>
                <div className="bg-surface-sunken rounded-lg px-3 py-2.5 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <RiShieldLine size={12} className="text-accent flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-text-secondary leading-snug">
                      <span className="font-semibold text-text-primary">Mode:</span>{' '}
                      {PERMISSION_MODE_LABELS[item.permissionMode] ?? item.permissionMode}
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <RiDatabase2Line size={12} className="text-violet-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-text-secondary leading-snug">
                      <span className="font-semibold text-text-primary">Confidence:</span>{' '}
                      {Math.round(item.confidence * 100)}%
                    </p>
                  </div>
                  <p className="text-[10px] text-text-tertiary pl-5">
                    Activated {item.activatedAt ? formatDate(item.activatedAt) : '—'}
                  </p>
                </div>
                <div className="flex items-center justify-end mt-3">
                  <a
                    href={`/api/memory/items/${item.id}/evidence`}
                    className="flex items-center gap-1 text-[12px] text-accent font-medium hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View evidence <RiArrowRightSLine size={13} />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
