import Link from 'next/link'
import {
  RiMoneyDollarCircleLine,
  RiArrowUpLine,
  RiArrowDownLine,
  RiRefreshLine,
  RiPieChartLine,
  RiBarChartBoxLine,
} from '@remixicon/react'

// ── Static demo data ───────────────────────────────────────────────────────────

const PLAN_DISTRIBUTION = [
  { label: 'Pro',        count: 9,  pct: 37.5, color: '#177F86' },
  { label: 'Starter',    count: 11, pct: 45.8, color: '#7C3AED' },
  { label: 'Enterprise', count: 2,  pct: 8.3,  color: '#059669' },
  { label: 'Free',       count: 2,  pct: 8.4,  color: '#8B9193' },
]

const STRIPE_EVENTS = [
  { id: 'evt_1', type: 'invoice.payment_succeeded',      customer: 'Acme Corp',         amount: '$149.00', date: '2026-04-12T14:23:00Z' },
  { id: 'evt_2', type: 'customer.subscription.updated',  customer: 'Summit Legal',       amount: '$149.00', date: '2026-04-11T09:14:00Z' },
  { id: 'evt_3', type: 'invoice.payment_succeeded',      customer: 'Maple Financial',    amount: 'Custom',  date: '2026-04-10T16:05:00Z' },
  { id: 'evt_4', type: 'invoice.payment_succeeded',      customer: 'Bright Realty LLC',  amount: '$49.00',  date: '2026-04-09T11:30:00Z' },
  { id: 'evt_5', type: 'customer.subscription.deleted',  customer: 'OldCo Inc.',         amount: '-$49.00', date: '2026-04-08T08:20:00Z' },
]

const CHURN_EVENTS = [
  { type: 'upgrade',   tenant: 'DataBridge Inc.',   from: 'Starter', to: 'Pro',        date: '2026-04-11' },
  { type: 'upgrade',   tenant: 'Acme Corp',          from: 'Pro',     to: 'Enterprise', date: '2026-04-03' },
  { type: 'downgrade', tenant: 'Ironwood Builders',  from: 'Starter', to: 'Free',       date: '2026-04-01' },
  { type: 'churn',     tenant: 'OldCo Inc.',         from: 'Starter', to: '',           date: '2026-03-28' },
  { type: 'new',       tenant: 'TerraFirma LLC',     from: '',        to: 'Free',       date: '2026-04-09' },
]

// Revenue splits — plan × revenue breakdown
const REVENUE_SPLITS = [
  { plan: 'Enterprise', customers: 2, mrr: 2800, pct: 31.7, mom: +1400, momPct: +100.0, color: '#059669' },
  { plan: 'Pro',        customers: 9, mrr: 4041, pct: 45.8, mom:  +449, momPct:  +12.5, color: '#177F86' },
  { plan: 'Starter',    customers: 11, mrr: 1969, pct: 22.3, mom:  -179, momPct:   -8.3, color: '#7C3AED' },
  { plan: 'Free',       customers: 2, mrr:    0, pct:  0.0, mom:     0, momPct:    0.0, color: '#8B9193' },
]

const TOP_CONTRIBUTORS = [
  { company: 'Maple Financial',    plan: 'Enterprise', mrr: 1400, change: 'new',  badge: 'Enterprise' },
  { company: 'Acme Corp',          plan: 'Enterprise', mrr: 1400, change: null,   badge: 'Enterprise' },
  { company: 'DataBridge Inc.',    plan: 'Pro',        mrr:  449, change: 'up',   badge: 'Pro' },
  { company: 'Summit Legal',       plan: 'Pro',        mrr:  449, change: null,   badge: 'Pro' },
  { company: 'Bright Realty LLC',  plan: 'Pro',        mrr:  449, change: null,   badge: 'Pro' },
  { company: 'TerraFirma LLC',     plan: 'Pro',        mrr:  449, change: 'new',  badge: 'Pro' },
  { company: 'Ironwood Builders',  plan: 'Starter',    mrr:  179, change: 'down', badge: 'Starter' },
  { company: 'Cedar Creek Co.',    plan: 'Starter',    mrr:  179, change: null,   badge: 'Starter' },
]

const EVENT_STYLES: Record<string, { icon: React.ReactNode; bg: string; text: string; label: string }> = {
  upgrade:   { icon: <RiArrowUpLine size={12} />,   bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Upgrade' },
  downgrade: { icon: <RiArrowDownLine size={12} />, bg: 'bg-amber-50',   text: 'text-amber-700',   label: 'Downgrade' },
  churn:     { icon: <RiArrowDownLine size={12} />, bg: 'bg-red-50',     text: 'text-red-600',     label: 'Churned' },
  new:       { icon: <RiArrowUpLine size={12} />,   bg: 'bg-blue-50',    text: 'text-blue-700',    label: 'New' },
}

const PLAN_BADGE_COLORS: Record<string, string> = {
  Enterprise: 'bg-emerald-50 text-emerald-700',
  Pro:        'bg-[#EDF8FB] text-[#177F86]',
  Starter:    'bg-violet-50 text-violet-700',
  Free:       'bg-[#F5F3F0] text-[#8B9193]',
}

const MRR       = 8820
const ARR       = MRR * 12
const CUSTOMERS = 22

function formatUSD(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// CSS donut chart using conic-gradient
function DonutChart({ segments }: { segments: { label: string; pct: number; color: string; count: number }[] }) {
  let cumulative = 0
  const gradient = segments
    .map((s) => {
      const start = cumulative
      cumulative += s.pct
      return `${s.color} ${start}% ${cumulative}%`
    })
    .join(', ')

  return (
    <div className="flex items-center gap-8">
      <div className="relative flex-shrink-0">
        <div className="w-28 h-28 rounded-full" style={{ background: `conic-gradient(${gradient})` }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white flex flex-col items-center justify-center">
            <span className="text-[11px] font-bold text-[#0D1112]">{CUSTOMERS}</span>
            <span className="text-[9px] text-[#8B9193]">customers</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
            <span className="text-[12px] text-[#677174]">{s.label}</span>
            <span className="text-[12px] font-semibold text-[#0D1112] ml-auto pl-4">{s.count}</span>
            <span className="text-[11px] text-[#8B9193]">{s.pct.toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

interface PageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function AdminRevenuePage({ searchParams }: PageProps) {
  const { tab } = await searchParams
  const activeTab = tab === 'splits' ? 'splits' : 'overview'

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">Revenue</h1>
        <p className="mt-1 text-sm text-[#677174]">Billing metrics and subscription health.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-[#EBE6DF]">
        <Link
          href="/admin/revenue"
          className={[
            'flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium transition-colors border-b-2 -mb-px',
            activeTab === 'overview'
              ? 'border-[#177F86] text-[#177F86]'
              : 'border-transparent text-[#677174] hover:text-[#0D1112]',
          ].join(' ')}
        >
          <RiBarChartBoxLine size={14} />
          Overview
        </Link>
        <Link
          href="/admin/revenue?tab=splits"
          className={[
            'flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium transition-colors border-b-2 -mb-px',
            activeTab === 'splits'
              ? 'border-[#177F86] text-[#177F86]'
              : 'border-transparent text-[#677174] hover:text-[#0D1112]',
          ].join(' ')}
        >
          <RiPieChartLine size={14} />
          Revenue Splits
        </Link>
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border border-[#D9D4CE] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#677174] text-xs font-medium uppercase tracking-wider">MRR</span>
                <RiMoneyDollarCircleLine size={16} className="text-[#8B9193]" />
              </div>
              <p className="text-3xl font-bold text-[#0D1112]">{formatUSD(MRR)}</p>
              <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                <RiArrowUpLine size={11} /> +12.4% vs last month
              </p>
            </div>

            <div className="bg-white border border-[#D9D4CE] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#677174] text-xs font-medium uppercase tracking-wider">ARR</span>
                <RiMoneyDollarCircleLine size={16} className="text-[#8B9193]" />
              </div>
              <p className="text-3xl font-bold text-[#0D1112]">{formatUSD(ARR)}</p>
              <p className="text-xs text-[#677174] mt-1">Annualized from MRR</p>
            </div>

            <div className="bg-white border border-[#D9D4CE] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#677174] text-xs font-medium uppercase tracking-wider">Paying Customers</span>
                <RiMoneyDollarCircleLine size={16} className="text-[#8B9193]" />
              </div>
              <p className="text-3xl font-bold text-[#0D1112]">{CUSTOMERS}</p>
              <p className="text-xs text-[#677174] mt-1">Excluding free tier</p>
            </div>
          </div>

          {/* Plan distribution + Stripe events */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-lg border border-[#D9D4CE] p-5">
              <h2 className="text-sm font-semibold text-[#0D1112] mb-4">Plan Distribution</h2>
              <DonutChart segments={PLAN_DISTRIBUTION} />
            </div>

            <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#0D1112]">Recent Stripe Events</h2>
                <span className="text-[11px] text-[#8B9193] flex items-center gap-1">
                  <RiRefreshLine size={11} /> Demo data
                </span>
              </div>
              <div className="divide-y divide-[#EBE6DF]">
                {STRIPE_EVENTS.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[#0D1112] truncate">{e.customer}</p>
                      <p className="text-[11px] text-[#8B9193] truncate">{e.type}</p>
                    </div>
                    <span className={`text-[12px] font-semibold ${e.amount.startsWith('-') ? 'text-red-500' : 'text-emerald-600'}`}>
                      {e.amount}
                    </span>
                    <span className="text-[11px] text-[#8B9193] whitespace-nowrap ml-2">
                      {formatDate(e.date)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subscription events */}
          <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EBE6DF]">
              <h2 className="text-sm font-semibold text-[#0D1112]">Subscription Events</h2>
              <p className="text-xs text-[#8B9193] mt-0.5">Upgrades, downgrades, churn, and new sign-ups</p>
            </div>
            <div className="divide-y divide-[#EBE6DF]">
              {CHURN_EVENTS.map((e, i) => {
                const style = EVENT_STYLES[e.type] ?? EVENT_STYLES.new
                return (
                  <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${style.bg} ${style.text}`}>
                      {style.icon}
                      {style.label}
                    </span>
                    <p className="text-[13px] font-medium text-[#0D1112] flex-1">{e.tenant}</p>
                    <p className="text-[12px] text-[#8B9193]">
                      {e.from && e.to ? `${e.from} → ${e.to}` : e.from ? `from ${e.from}` : e.to ? `joined ${e.to}` : ''}
                    </p>
                    <p className="text-[12px] text-[#8B9193] whitespace-nowrap">{formatDate(e.date)}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      ) : (
        /* ── Revenue Splits tab ──────────────────────────────────────────── */
        <div className="space-y-6">
          {/* MRR breakdown by plan */}
          <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EBE6DF]">
              <h2 className="text-sm font-semibold text-[#0D1112]">MRR by Plan</h2>
              <p className="text-xs text-[#8B9193] mt-0.5">Revenue contribution per tier with month-over-month movement</p>
            </div>

            {/* Stacked bar */}
            <div className="px-5 pt-5 pb-3">
              <div className="flex h-3 rounded-full overflow-hidden gap-px">
                {REVENUE_SPLITS.filter((r) => r.mrr > 0).map((r) => (
                  <div
                    key={r.plan}
                    style={{ width: `${r.pct}%`, background: r.color }}
                    title={`${r.plan}: ${r.pct}%`}
                  />
                ))}
              </div>
              <div className="flex gap-4 mt-2.5 flex-wrap">
                {REVENUE_SPLITS.filter((r) => r.mrr > 0).map((r) => (
                  <div key={r.plan} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                    <span className="text-[11px] text-[#677174]">{r.plan} {r.pct.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-t border-[#EBE6DF] bg-[#FDFCFA]">
                    <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B9193]">Plan</th>
                    <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B9193]">Customers</th>
                    <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B9193]">MRR</th>
                    <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B9193]">% of Total</th>
                    <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B9193]">MoM Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE6DF]">
                  {REVENUE_SPLITS.map((r) => (
                    <tr key={r.plan} className="hover:bg-[#FDFCFA] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: r.color }} />
                          <span className="font-medium text-[#0D1112]">{r.plan}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right text-[#677174]">{r.customers}</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-[#0D1112]">
                        {r.mrr > 0 ? formatUSD(r.mrr) : <span className="text-[#8B9193] font-normal">—</span>}
                      </td>
                      <td className="px-5 py-3.5 text-right text-[#677174]">
                        {r.pct > 0 ? `${r.pct.toFixed(1)}%` : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {r.mom === 0 ? (
                          <span className="text-[#8B9193]">—</span>
                        ) : r.mom > 0 ? (
                          <span className="text-emerald-600 font-medium flex items-center justify-end gap-0.5">
                            <RiArrowUpLine size={11} />
                            {formatUSD(r.mom)} <span className="text-[11px] font-normal ml-1">({r.momPct > 0 ? '+' : ''}{r.momPct.toFixed(1)}%)</span>
                          </span>
                        ) : (
                          <span className="text-red-500 font-medium flex items-center justify-end gap-0.5">
                            <RiArrowDownLine size={11} />
                            {formatUSD(Math.abs(r.mom))} <span className="text-[11px] font-normal ml-1">({r.momPct.toFixed(1)}%)</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#D9D4CE] bg-[#FDFCFA]">
                    <td className="px-5 py-3 text-[12px] font-semibold text-[#0D1112]">Total</td>
                    <td className="px-5 py-3 text-right text-[12px] font-semibold text-[#0D1112]">{CUSTOMERS}</td>
                    <td className="px-5 py-3 text-right text-[12px] font-bold text-[#0D1112]">{formatUSD(MRR)}</td>
                    <td className="px-5 py-3 text-right text-[12px] font-semibold text-[#0D1112]">100%</td>
                    <td className="px-5 py-3 text-right">
                      <span className="text-emerald-600 text-[12px] font-semibold flex items-center justify-end gap-0.5">
                        <RiArrowUpLine size={11} />
                        {formatUSD(1670)} <span className="text-[11px] font-normal ml-1">(+23.3%)</span>
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Top contributors */}
          <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EBE6DF]">
              <h2 className="text-sm font-semibold text-[#0D1112]">Top Revenue Contributors</h2>
              <p className="text-xs text-[#8B9193] mt-0.5">Ranked by monthly recurring revenue</p>
            </div>
            <div className="divide-y divide-[#EBE6DF]">
              {TOP_CONTRIBUTORS.map((c, i) => (
                <div key={c.company} className="flex items-center gap-4 px-5 py-3.5">
                  <span className="w-5 text-[12px] font-semibold text-[#8B9193] flex-shrink-0 text-right">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#0D1112] truncate">{c.company}</p>
                  </div>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${PLAN_BADGE_COLORS[c.badge] ?? ''}`}>
                    {c.badge}
                  </span>
                  <span className="text-[13px] font-semibold text-[#0D1112] w-20 text-right">
                    {formatUSD(c.mrr)}<span className="text-[11px] font-normal text-[#8B9193]">/mo</span>
                  </span>
                  <span className="w-16 flex justify-end">
                    {c.change === 'new' && (
                      <span className="text-[11px] font-medium text-blue-600 bg-blue-50 rounded-full px-2 py-0.5">New</span>
                    )}
                    {c.change === 'up' && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-600 bg-emerald-50 rounded-full px-2 py-0.5">
                        <RiArrowUpLine size={10} /> Up
                      </span>
                    )}
                    {c.change === 'down' && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-amber-600 bg-amber-50 rounded-full px-2 py-0.5">
                        <RiArrowDownLine size={10} /> Down
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ARPU by plan */}
          <div className="bg-white rounded-lg border border-[#D9D4CE] p-5">
            <h2 className="text-sm font-semibold text-[#0D1112] mb-4">Average Revenue Per User (ARPU)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {REVENUE_SPLITS.map((r) => (
                <div key={r.plan} className="rounded-lg bg-[#FDFCFA] border border-[#EBE6DF] p-3.5 text-center">
                  <div className="w-2 h-2 rounded-full mx-auto mb-2" style={{ background: r.color }} />
                  <p className="text-[11px] text-[#8B9193] mb-1">{r.plan}</p>
                  <p className="text-[18px] font-bold text-[#0D1112]">
                    {r.customers > 0 && r.mrr > 0 ? formatUSD(Math.round(r.mrr / r.customers)) : '—'}
                  </p>
                  <p className="text-[10px] text-[#8B9193] mt-0.5">per customer/mo</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
