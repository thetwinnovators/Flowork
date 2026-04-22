import { createServerSupabaseClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { RiAddLine, RiArrowLeftLine, RiBillLine } from '@remixicon/react'
import { InvoicesClient } from './InvoicesClient'
import { PillNav } from '@/components/ui/PillNav'
import { InvoiceSparkline as Sparkline } from './InvoiceSparkline'

function TrendBadge({ values, inverted = false }: { values: number[]; inverted?: boolean }) {
  if (values.length < 2) return null
  const prev = values[values.length - 2]
  const curr = values[values.length - 1]
  if (prev === 0) return null
  const pct = ((curr - prev) / prev) * 100
  const isPositive = inverted ? pct <= 0 : pct >= 0
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
      <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
        {pct >= 0
          ? <path d="M4 1L7 6H1L4 1Z"/>
          : <path d="M4 7L1 2H7L4 7Z"/>
        }
      </svg>
      {Math.abs(pct).toFixed(0)}%
    </span>
  )
}

function weeklyTotals(invs: { total: number; status: string; created_at: string }[], status?: string): number[] {
  const result: number[] = Array(7).fill(0)
  const now = Date.now()
  const weekMs = 7 * 24 * 60 * 60 * 1000
  for (const inv of invs) {
    if (status && inv.status !== status) continue
    const weeksAgo = Math.floor((now - new Date(inv.created_at).getTime()) / weekMs)
    if (weeksAgo >= 0 && weeksAgo < 7) result[6 - weeksAgo] += Number(inv.total)
  }
  return result.every(v => v === 0) ? [1, 2, 1, 3, 2, 4, 3] : result
}

const TABS = ['all', 'draft', 'sent', 'paid', 'overdue'] as const

const TAB_LABELS: Record<string, string> = {
  all: 'All',
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
}

// ── Demo invoices ─────────────────────────────────────────────────────────────
const DEMO_INVOICES = [
  { id: 'd1', client_name: 'Miller & Sons Plumbing',  client_email: 'accounts@millersons.com',    total: 4250.00, status: 'paid',    due_date: '2026-04-05', created_at: '2026-03-28T10:00:00Z' },
  { id: 'd2', client_name: 'Greenfield Dental',       client_email: 'billing@greenfielddental.com', total: 1875.50, status: 'paid',    due_date: '2026-04-01', created_at: '2026-03-25T14:30:00Z' },
  { id: 'd3', client_name: 'Summit Legal Group',      client_email: 'ap@summitlegal.com',          total: 12500.00,status: 'sent',    due_date: '2026-04-18', created_at: '2026-04-02T09:15:00Z' },
  { id: 'd4', client_name: 'BlueSky Logistics',       client_email: 'invoices@bluesky.co',         total: 3200.00, status: 'sent',    due_date: '2026-04-20', created_at: '2026-04-05T11:00:00Z' },
  { id: 'd5', client_name: 'Bright Realty LLC',        client_email: 'finance@brightrealty.com',    total: 6750.00, status: 'overdue', due_date: '2026-03-30', created_at: '2026-03-15T16:45:00Z' },
  { id: 'd6', client_name: 'Acme Contractor',          client_email: 'admin@acmecontractor.test',   total: 980.00,  status: 'draft',   due_date: null,         created_at: '2026-04-10T08:00:00Z' },
  { id: 'd7', client_name: 'Maple Financial',          client_email: 'ap@maplefinancial.com',       total: 2340.00, status: 'paid',    due_date: '2026-03-22', created_at: '2026-03-12T13:20:00Z' },
  { id: 'd8', client_name: 'Riverside Construction',   client_email: 'billing@riverside.build',     total: 18900.00,status: 'sent',    due_date: '2026-04-25', created_at: '2026-04-08T10:30:00Z' },
]

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; demo?: string; period?: string }>
}) {
  const params = await searchParams
  const isDemo = params.demo === '1'
  const activeTab = TABS.includes(params.status as (typeof TABS)[number])
    ? (params.status as (typeof TABS)[number])
    : 'all'
  const activePeriod = (['7d', '30d', '90d', 'all'] as const).includes(params.period as any)
    ? (params.period as '7d' | '30d' | '90d' | 'all')
    : '30d'

  type InvListRow = {
    id: string
    client_name: string
    client_email: string
    total: number
    status: string
    due_date: string | null
    created_at: string
  }

  let invoices: InvListRow[]

  if (isDemo) {
    // Demo mode — use hardcoded sample data
    invoices = activeTab === 'all'
      ? DEMO_INVOICES
      : DEMO_INVOICES.filter((inv) => inv.status === activeTab)
  } else {
    // Live mode — query Supabase
    const supabase = await createServerSupabaseClient()
    let query = supabase
      .from('invoices')
      .select('id, client_name, client_email, total, status, due_date, created_at')
      .order('created_at', { ascending: false })

    if (activeTab !== 'all') {
      query = query.eq('status', activeTab)
    }

    const { data: rawInvoices } = await query
    invoices = (rawInvoices ?? []) as InvListRow[]
  }

  const hasInvoices = invoices.length > 0

  // Filter invoices by period for summary stats
  const periodDays = activePeriod === '7d' ? 7 : activePeriod === '30d' ? 30 : activePeriod === '90d' ? 90 : 9999
  const periodCutoff = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000).toISOString()
  const periodInvoices = activePeriod === 'all' ? invoices : invoices.filter((inv) => inv.created_at >= periodCutoff)
  const totalAmount    = periodInvoices.reduce((sum, inv) => sum + Number(inv.total), 0)
  const paidAmount     = periodInvoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.total), 0)
  const awaitingAmount = periodInvoices.filter(i => i.status === 'sent').reduce((s, i) => s + Number(i.total), 0)
  const overdueAmount  = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + Number(i.total), 0)
  const paidCount      = periodInvoices.filter((i) => i.status === 'paid').length
  const overdueCount   = invoices.filter((i) => i.status === 'overdue').length
  const sentCount      = periodInvoices.filter((i) => i.status === 'sent').length

  const sparklines = {
    invoiced:  isDemo ? [14800, 18200, 15600, 21500, 19800, 24200, totalAmount]    : weeklyTotals(invoices),
    paid:      isDemo ? [5200,  7800,  8500,  9100,  10800, 11500, paidAmount]     : weeklyTotals(invoices, 'paid'),
    awaiting:  isDemo ? [7500,  9200,  6800,  11000, 9500,  13200, awaitingAmount] : weeklyTotals(invoices, 'sent'),
    overdue:   isDemo ? [500,   1800,  3200,  4500,  5800,  6200,  overdueAmount]  : weeklyTotals(invoices, 'overdue'),
  }

  const PERIOD_LABELS: Record<string, string> = { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', 'all': 'All time' }

  return (
    <div className="min-h-screen page-gradient">
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">
      {/* Back to Records */}
      <Link href="/records" className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-accent transition-colors mb-4">
        <RiArrowLeftLine size={12} />
        Records
      </Link>

      {/* Page header */}
      <div className="flex items-start justify-between gap-4 mb-7">
        <div>
          <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Invoices</h1>
          <p className="text-[13px] text-text-secondary mt-1">Create and manage client invoices.</p>
        </div>
        <Link href="/invoices/new" className="btn-primary shrink-0">
          <RiAddLine size={15} />
          New Invoice
        </Link>
      </div>

      {/* Summary — Overview cards */}
      {hasInvoices && (
        <>
          {/* Section header + period picker */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <p className="text-[14px] font-semibold text-text-primary tracking-tight shrink-0">Overview</p>
            <PillNav
              compact
              activeKey={activePeriod}
              items={(['7d', '30d', '90d', 'all'] as const).map((p) => ({
                key: p,
                label: PERIOD_LABELS[p],
                href: `/invoices?period=${p}${activeTab !== 'all' ? `&status=${activeTab}` : ''}${isDemo ? '&demo=1' : ''}`,
              }))}
            />
          </div>

          {/* KPI cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 fw-stagger-cards">
            {/* Invoiced */}
            <div className="bg-surface rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Invoiced</p>
                <Sparkline values={sparklines.invoiced} color="#0891B2" />
              </div>
              <p className="text-[22px] font-bold text-text-primary tabular-nums leading-tight mb-1">
                ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </p>
              <TrendBadge values={sparklines.invoiced} />
              <span className="inline-flex mt-2 px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-sunken text-text-secondary">
                {periodInvoices.length} Invoice{periodInvoices.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Paid */}
            <div className="bg-surface rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Paid</p>
                <Sparkline values={sparklines.paid} color="#10b981" />
              </div>
              <p className="text-[22px] font-bold text-text-primary tabular-nums leading-tight mb-1">
                ${periodInvoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.total), 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </p>
              <TrendBadge values={sparklines.paid} />
              <span className="inline-flex mt-2 px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-sunken text-text-secondary">
                {paidCount} Invoice{paidCount !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Awaiting Payment */}
            <div className="bg-surface rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Awaiting Payment</p>
                <Sparkline values={sparklines.awaiting} color="#0891B2" />
              </div>
              <p className="text-[22px] font-bold text-text-primary tabular-nums leading-tight mb-1">
                ${periodInvoices.filter(i => i.status === 'sent').reduce((s, i) => s + Number(i.total), 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </p>
              <TrendBadge values={sparklines.awaiting} />
              <span className="inline-flex mt-2 px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-sunken text-text-secondary">
                {sentCount} Invoice{sentCount !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Overdue */}
            <div className="bg-surface rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Overdue</p>
                <Sparkline values={sparklines.overdue} color="#ef4444" />
              </div>
              <p className="text-[22px] font-bold text-text-primary tabular-nums leading-tight mb-1">
                ${invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + Number(i.total), 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </p>
              <TrendBadge values={sparklines.overdue} inverted={true} />
              <span className="inline-flex mt-2 px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-sunken text-text-secondary">
                {overdueCount} Invoice{overdueCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </>
      )}

      <div className="h-px bg-border-subtle mb-6" />

      {/* Status tab bar — dropdown on mobile, pills on desktop */}
      <PillNav
        activeKey={activeTab}
        className="mb-6"
        items={TABS.map((tab) => {
          const base = tab === 'all' ? '/invoices' : `/invoices?status=${tab}`
          const suffix = isDemo ? (tab === 'all' ? '?demo=1' : '&demo=1') : ''
          const count = isDemo
            ? (tab === 'all' ? DEMO_INVOICES.length : DEMO_INVOICES.filter(i => i.status === tab).length)
            : undefined
          return { key: tab, label: TAB_LABELS[tab], count, href: `${base}${suffix}` }
        })}
      />

      {hasInvoices ? (
        <InvoicesClient invoices={invoices} isDemo={isDemo} />
      ) : (
        /* Empty state */
        <div className="card flex flex-col items-center justify-center py-20 px-8 text-center border-dashed">
          <div className="w-14 h-14 rounded-xl bg-[var(--accent-light)] flex items-center justify-center mb-4">
            <RiBillLine size={26} className="text-[var(--accent)]" />
          </div>
          <h2 className="text-[15px] font-semibold text-text-primary mb-1.5">No invoices yet</h2>
          <p className="text-[13px] text-text-secondary max-w-xs mb-6">
            Create your first invoice to start tracking payments from clients.
          </p>
          <Link href="/invoices/new" className="btn-primary">
            <RiAddLine size={15} />
            Create Invoice
          </Link>
        </div>
      )}
    </div>
    </div>
  )
}
