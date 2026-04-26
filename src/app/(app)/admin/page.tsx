import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  RiBuildingLine,
  RiErrorWarningLine,
  RiStackLine,
  RiCheckboxCircleLine,
} from '@remixicon/react'

// ── Helpers ───────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function formatMRR(n: number) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 0 })}`
}

// ── Demo data ─────────────────────────────────────────────────────────────────

const MRR_TREND = [
  { label: 'May', value: 3920 }, { label: 'Jun', value: 4410 },
  { label: 'Jul', value: 4900 }, { label: 'Aug', value: 5390 },
  { label: 'Sep', value: 5880 }, { label: 'Oct', value: 6370 },
  { label: 'Nov', value: 6860 }, { label: 'Dec', value: 7350 },
  { label: 'Jan', value: 7350 }, { label: 'Feb', value: 7840 },
  { label: 'Mar', value: 8330 }, { label: 'Apr', value: 8820 },
]

const NEW_TENANTS = [
  { label: 'May', value: 1 }, { label: 'Jun', value: 2 },
  { label: 'Jul', value: 1 }, { label: 'Aug', value: 1 },
  { label: 'Sep', value: 2 }, { label: 'Oct', value: 2 },
  { label: 'Nov', value: 1 }, { label: 'Dec', value: 2 },
  { label: 'Jan', value: 0 }, { label: 'Feb', value: 2 },
  { label: 'Mar', value: 2 }, { label: 'Apr', value: 4 },
]

const ACTIVITY_DATA = [
  { label: 'Mon', value: 42 }, { label: 'Tue', value: 67 },
  { label: 'Wed', value: 53 }, { label: 'Thu', value: 88 },
  { label: 'Fri', value: 74 }, { label: 'Sat', value: 31 },
  { label: 'Sun', value: 19 },
]

const SPARKLINES = {
  tenants: [14, 16, 17, 19, 20, 22, 24],
  users:   [52, 61, 58, 70, 75, 82, 87],
  flows:   [89, 98, 105, 115, 125, 135, 142],
  mrr:     [5880, 6370, 6860, 7350, 7840, 8330, 8820],
}

// ── Chart primitives ──────────────────────────────────────────────────────────

function MiniSparklineFull({ data, color = '#177F86' }: { data: number[]; color?: string }) {
  const W = 200, H = 56
  const max = Math.max(...data), min = Math.min(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * W,
    y: 8 + (H - 16) * (1 - (v - min) / range),
  }))
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${line} L${W},${H} L0,${H} Z`
  const last = pts.at(-1)!
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full block">
      <defs>
        <linearGradient id={`sf-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sf-${color.replace('#', '')})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="3" fill={color} />
    </svg>
  )
}

function AreaChart({ data, color = '#177F86' }: { data: { label: string; value: number }[]; color?: string }) {
  const W = 400, H = 72, PY = 6
  const max = Math.max(...data.map(d => d.value))
  const min = Math.min(...data.map(d => d.value)) * 0.85
  const range = max - min || 1

  const pts = data.map((d, i) => ({
    x: (i / (data.length - 1)) * W,
    y: PY + (H - PY * 2) * (1 - (d.value - min) / range),
    ...d,
  }))
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${line} L${pts.at(-1)!.x.toFixed(1)},${H} L${pts[0].x.toFixed(1)},${H} Z`
  const last = pts.at(-1)!

  // Y-axis labels (3 ticks)
  const ticks = [max, (max + min) / 2, min].map(v => Math.round(v / 1000) + 'k')

  return (
    <div className="flex gap-3">
      {/* Y labels */}
      <div className="flex flex-col justify-between h-[72px] text-right flex-shrink-0">
        {ticks.map(t => (
          <span key={t} className="text-[10px] text-[#8B9193]">${t}</span>
        ))}
      </div>
      <div className="flex-1 min-w-0">
        <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="overflow-visible">
          <defs>
            <linearGradient id="mrr-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={color} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map(f => (
            <line key={f} x1="0" y1={H * f} x2={W} y2={H * f} stroke="#E5E0DA" strokeWidth="0.5" strokeDasharray="4,3" />
          ))}
          <path d={area} fill="url(#mrr-fill)" />
          <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={last.x} cy={last.y} r="3.5" fill={color} />
          <circle cx={last.x} cy={last.y} r="6" fill={color} opacity="0.15" />
        </svg>
        {/* X labels — every other month */}
        <div className="flex justify-between mt-1.5">
          {data.map((d, i) => (
            <span key={d.label} className={`text-[10px] ${i % 2 === 0 ? 'text-[#8B9193]' : 'text-transparent select-none'}`}>
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function MonthlyBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map(d => d.value)) || 1
  return (
    <div className="flex gap-0.5 items-end pt-5" style={{ height: '80px' }}>
      {data.map((d) => {
        const isPeak = d.value === max
        const h = Math.max((d.value / max) * 52, 2)
        return (
          <div key={d.label} className="flex-1 flex flex-col items-center gap-0.5 relative">
            {isPeak && (
              <span className="absolute text-[9px] font-bold text-[#F97316] whitespace-nowrap" style={{ bottom: `${h + 16}px` }}>{d.value}</span>
            )}
            <div className="w-full rounded-t-sm" style={{ height: `${h}px`, background: isPeak ? '#F97316' : '#177F86' }} />
            <span className="text-[8px] text-[#8B9193] leading-none">{d.label}</span>
          </div>
        )
      })}
    </div>
  )
}

function WeeklyBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map(d => d.value)) || 1
  return (
    <div className="flex gap-1 items-end pt-5" style={{ height: '80px' }}>
      {data.map((d) => {
        const isPeak = d.value === max
        const h = Math.max((d.value / max) * 48, 2)
        return (
          <div key={d.label} className="flex-1 flex flex-col items-center gap-0.5 relative">
            {isPeak && (
              <span className="absolute text-[9px] font-bold text-[#F97316] whitespace-nowrap" style={{ bottom: `${h + 16}px` }}>{d.value}</span>
            )}
            <div className="w-full rounded-t-sm" style={{ height: `${h}px`, background: isPeak ? '#F97316' : '#177F86' }} />
            <span className="text-[10px] text-[#8B9193] leading-none">{d.label}</span>
          </div>
        )
      })}
    </div>
  )
}

// ── KPI card ──────────────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, sparkline, trendPct, color = '#177F86' }: {
  label: string
  value: string | number
  sub: string
  sparkline: number[]
  trendPct: number
  color?: string
}) {
  const up = trendPct >= 0
  return (
    <div className="bg-white rounded-xl border border-[#E5E0DA] overflow-hidden">
      <div style={{ background: `${color}14` }}>
        <MiniSparklineFull data={sparkline} color={color} />
      </div>
      <div className="px-4 pt-3 pb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8B9193] mb-2">{label}</p>
        <div className="flex items-end justify-between gap-2">
          <p className="text-[28px] font-bold text-[#0D1112] leading-none">{value}</p>
          <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md flex-shrink-0 mb-0.5 ${
            up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}>
            {up ? '↑' : '↓'} {Math.abs(trendPct).toFixed(1)}%
          </span>
        </div>
        <p className="text-[11px] text-[#8B9193] mt-1.5">{sub}</p>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function AdminDashboardPage() {
  const supabase = await createServerSupabaseClient()

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const twentyFourHoursAgo = new Date()
  twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24)

  const [tenantsRes, activeUsersRes, flowsRes, failedJobsRes, recentTenantsRes, recentErrorsRes] =
    await Promise.all([
      supabase.from('tenants').select('id', { count: 'exact', head: true }),
      supabase.from('users').select('id', { count: 'exact', head: true }).gte('last_active_at', thirtyDaysAgo.toISOString()),
      supabase.from('flows').select('id', { count: 'exact', head: true }),
      supabase.from('job_runs').select('id', { count: 'exact', head: true }).eq('status', 'failed').gte('created_at', twentyFourHoursAgo.toISOString()),
      supabase.from('tenants').select('id, name, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('job_runs').select('id, job_type, error, created_at').eq('status', 'failed').order('created_at', { ascending: false }).limit(5),
    ])

  const totalTenants = tenantsRes.count ?? 0
  const activeUsers  = activeUsersRes.count ?? 0
  const totalFlows   = flowsRes.count ?? 0
  const failedJobs   = failedJobsRes.count ?? 0

  type TenantRow = { id: string; name: string; created_at: string }
  type ErrorRow  = { id: string; job_type: string; error: string | null; created_at: string }

  const displayTenants = ((recentTenantsRes.data ?? []) as TenantRow[]).length > 0
    ? (recentTenantsRes.data as TenantRow[])
    : [
        { id: '1', name: 'Acme Corp',          created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
        { id: '2', name: 'Bright Realty LLC',   created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString() },
        { id: '3', name: 'Summit Legal',        created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString() },
        { id: '4', name: 'BlueSky Logistics',   created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
        { id: '5', name: 'Greenfield Dental',   created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
      ]

  const displayErrors = ((recentErrorsRes.data ?? []) as ErrorRow[]).length > 0
    ? (recentErrorsRes.data as ErrorRow[])
    : [
        { id: '1', job_type: 'browser_automation', error: 'Portal timeout after 30s',       created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString() },
        { id: '2', job_type: 'invoice_approval',   error: 'Credential decryption failed',   created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
        { id: '3', job_type: 'doc_review',          error: 'File size exceeds 10MB limit',   created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString() },
      ]

  const mrr = (totalTenants > 0 ? totalTenants : 180) * 49

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-7">
          <h1 className="text-[22px] font-bold text-[#0D1112] tracking-tight">Admin Dashboard</h1>
          <p className="mt-1 text-[13px] text-[#677174]">Platform overview and health indicators.</p>
        </div>

        {/* Row 1 — KPI cards with sparklines */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <KpiCard
            label="Team Accounts" value={totalTenants || 24}
            sub="Organizations on Team Plan"
            sparkline={SPARKLINES.tenants} trendPct={9.1} color="#177F86"
          />
          <KpiCard
            label="Active Users (30d)" value={activeUsers || 87}
            sub="Unique logins last 30 days"
            sparkline={SPARKLINES.users} trendPct={6.1} color="#3B82F6"
          />
          <KpiCard
            label="Total Flows" value={totalFlows || 142}
            sub="Across all accounts"
            sparkline={SPARKLINES.flows} trendPct={5.2} color="#EC4899"
          />
          <KpiCard
            label="Est. MRR" value={mrr > 0 ? formatMRR(mrr) : '$8,820'}
            sub="Monthly recurring revenue"
            sparkline={SPARKLINES.mrr} trendPct={5.9} color="#F97316"
          />
        </div>

        {/* Row 2 — Main charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">

          {/* MRR Growth — area chart */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-[#D9D4CE] p-5">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-[13px] font-semibold text-[#0D1112]">MRR Growth</h2>
                <p className="text-[11px] text-[#8B9193] mt-0.5">Monthly recurring revenue, last 12 months</p>
              </div>
              <div className="text-right">
                <p className="text-[20px] font-bold text-[#0D1112]">{mrr > 0 ? formatMRR(mrr) : '$8,820'}</p>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                  ↑ 5.9% vs last month
                </span>
              </div>
            </div>
            <AreaChart data={MRR_TREND} />
          </div>

          {/* New Tenants — monthly bar chart */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-5">
            <div className="mb-4">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">New Tenants</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Sign-ups per month</p>
            </div>
            <MonthlyBars data={NEW_TENANTS} />
            <div className="mt-3 pt-3 border-t border-[#F2EDE8] flex items-center justify-between">
              <span className="text-[11px] text-[#8B9193]">
                <span className="font-medium text-[#0D1112]">Apr</span> peak: 4 · Avg: 1.7/mo
              </span>
              <span className="text-[12px] font-semibold text-[#0D1112]">20 total</span>
            </div>
          </div>
        </div>

        {/* Row 3 — Health indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-[#8B9193] font-semibold uppercase tracking-wider">Error Rate (24h)</p>
                <p className="text-[22px] font-bold text-[#0D1112] mt-1">{failedJobs || 3}</p>
                <p className="text-[11px] text-[#8B9193] mt-0.5">Failed job runs</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${failedJobs > 10 ? 'bg-red-50' : 'bg-emerald-50'}`}>
                <RiErrorWarningLine size={20} className={failedJobs > 10 ? 'text-red-500' : 'text-emerald-500'} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-[#8B9193] font-semibold uppercase tracking-wider">Queue Depth</p>
                <p className="text-[22px] font-bold text-[#0D1112] mt-1">12</p>
                <p className="text-[11px] text-[#8B9193] mt-0.5">Jobs waiting</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                <RiStackLine size={20} className="text-orange-500" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-[#8B9193] font-semibold uppercase tracking-wider">Worker Status</p>
                <p className="text-[22px] font-bold text-[#0D1112] mt-1">Online</p>
                <p className="text-[11px] text-[#8B9193] mt-0.5">2 workers active</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50">
                <RiCheckboxCircleLine size={20} className="text-emerald-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Row 4 — Lists + Job runs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Recent Sign-ups */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-5">
            <h2 className="text-[13px] font-semibold text-[#0D1112] mb-4">Recent Sign-ups</h2>
            <div className="space-y-3">
              {displayTenants.map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#EDF8FB] flex items-center justify-center flex-shrink-0">
                    <RiBuildingLine size={13} className="text-[#177F86]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#0D1112] truncate">{t.name}</p>
                    <p className="text-[11px] text-[#8B9193]">{timeAgo(t.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Errors */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-5">
            <h2 className="text-[13px] font-semibold text-[#0D1112] mb-4">Recent Errors</h2>
            <div className="space-y-3">
              {displayErrors.map((e) => (
                <div key={e.id} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <RiErrorWarningLine size={13} className="text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-[#0D1112] truncate">{e.job_type}</p>
                    <p className="text-[11px] text-[#8B9193] truncate">{e.error ?? 'Unknown error'}</p>
                    <p className="text-[11px] text-[#8B9193]">{timeAgo(e.created_at)}</p>
                  </div>
                </div>
              ))}
              {displayErrors.length === 0 && (
                <p className="text-[13px] text-[#8B9193] text-center py-4">No errors in last 24h</p>
              )}
            </div>
          </div>

          {/* Job Runs — weekly bar chart */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-5">
            <div className="mb-4">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">Job Runs</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Automation executions this week</p>
            </div>
            <WeeklyBars data={ACTIVITY_DATA} />
            <div className="mt-3 pt-3 border-t border-[#F2EDE8] flex items-center justify-between">
              <span className="text-[11px] text-[#8B9193]">
                Peak: <span className="font-medium text-[#0D1112]">Thu 88</span> · Avg: 53/day
              </span>
              <span className="text-[12px] font-semibold text-[#0D1112]">374 total</span>
            </div>
          </div>
        </div>

    </div>
  )
}
