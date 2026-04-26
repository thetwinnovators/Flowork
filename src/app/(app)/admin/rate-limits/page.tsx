import { createServerSupabaseClient } from '@/lib/supabase/server'
import { RiSpeedLine, RiAlertLine, RiBuildingLine } from '@remixicon/react'

const PLAN_THRESHOLDS = [
  { plan: 'Free',       runs_per_month: 10,   api_per_min: 10,  flows: 3 },
  { plan: 'Starter',    runs_per_month: 500,  api_per_min: 60,  flows: 20 },
  { plan: 'Pro',        runs_per_month: 5000, api_per_min: 300, flows: -1 },
  { plan: 'Enterprise', runs_per_month: -1,   api_per_min: -1,  flows: -1 },
]

const DEMO_TENANT_USAGE = [
  { id: '1', name: 'Acme Corp',         plan: 'pro',        runs_used: 1842, runs_limit: 5000, api_calls: 124, api_limit: 300 },
  { id: '2', name: 'Bright Realty LLC', plan: 'starter',    runs_used: 312,  runs_limit: 500,  api_calls: 48,  api_limit: 60 },
  { id: '3', name: 'Summit Legal',      plan: 'pro',        runs_used: 678,  runs_limit: 5000, api_calls: 56,  api_limit: 300 },
  { id: '4', name: 'BlueSky Logistics', plan: 'starter',    runs_used: 498,  runs_limit: 500,  api_calls: 57,  api_limit: 60 },
  { id: '5', name: 'Maple Financial',   plan: 'enterprise', runs_used: 8923, runs_limit: -1,   api_calls: 287, api_limit: -1 },
  { id: '6', name: 'Greenfield Dental', plan: 'starter',    runs_used: 189,  runs_limit: 500,  api_calls: 22,  api_limit: 60 },
  { id: '7', name: 'DataBridge Inc.',   plan: 'pro',        runs_used: 3210, runs_limit: 5000, api_calls: 201, api_limit: 300 },
  { id: '8', name: 'Ironwood Builders', plan: 'free',       runs_used: 9,    runs_limit: 10,   api_calls: 8,   api_limit: 10 },
]

const DEMO_VIOLATIONS = [
  { id: '1', tenant: 'Bright Realty LLC', type: 'Job runs exceeded', detail: 'Reached 500/500 job run limit', date: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
  { id: '2', tenant: 'BlueSky Logistics', type: 'API rate limit hit', detail: '57/60 API calls/min — near threshold', date: new Date(Date.now() - 1000 * 60 * 90).toISOString() },
  { id: '3', tenant: 'Ironwood Builders', type: 'Job runs exceeded', detail: 'Reached 10/10 free tier limit', date: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString() },
]

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function UsageBar({ used, limit, warn = 0.8 }: { used: number; limit: number; warn?: number }) {
  if (limit === -1) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-[#EBE6DF] rounded-full overflow-hidden">
          <div className="h-full bg-emerald-400 rounded-full" style={{ width: '30%' }} />
        </div>
        <span className="text-[11px] text-[#8B9193] w-14 text-right">{used.toLocaleString()} / ∞</span>
      </div>
    )
  }

  const pct = Math.min((used / limit) * 100, 100)
  const isWarn = pct >= warn * 100
  const isCrit = pct >= 100

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-[#EBE6DF] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${isCrit ? 'bg-red-500' : isWarn ? 'bg-amber-400' : 'bg-emerald-400'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-[11px] w-20 text-right font-medium ${isCrit ? 'text-red-500' : isWarn ? 'text-amber-600' : 'text-[#8B9193]'}`}>
        {used.toLocaleString()} / {limit.toLocaleString()}
      </span>
    </div>
  )
}

export default async function AdminRateLimitsPage() {
  const supabase = await createServerSupabaseClient()

  const { data: rawTenants } = await supabase
    .from('tenants')
    .select('id, name')
    .limit(20)

  const hasTenants = (rawTenants ?? []).length > 0
  const tenantUsage = hasTenants
    ? (rawTenants ?? []).map((t: { id: string; name: string }) => ({
        id: t.id,
        name: t.name,
        plan: 'starter',
        runs_used: 0,
        runs_limit: 500,
        api_calls: 0,
        api_limit: 60,
      }))
    : DEMO_TENANT_USAGE

  const nearLimitCount = tenantUsage.filter((t) =>
    t.runs_limit > 0 && t.runs_used / t.runs_limit >= 0.8
  ).length

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">Rate Limits</h1>
        <p className="mt-1 text-sm text-[#677174]">Per-tenant API usage and rate limit violations.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-[#D9D4CE] rounded-lg p-4">
          <p className="text-[#677174] text-xs font-medium uppercase tracking-wider">Tenants Tracked</p>
          <p className="text-2xl font-bold text-[#0D1112] mt-1">{tenantUsage.length}</p>
        </div>
        <div className="bg-white border border-[#D9D4CE] rounded-lg p-4">
          <p className="text-[#677174] text-xs font-medium uppercase tracking-wider">Near Limit</p>
          <p className={`text-2xl font-bold mt-1 ${nearLimitCount > 0 ? 'text-amber-600' : 'text-[#0D1112]'}`}>{nearLimitCount}</p>
          <p className="text-xs text-[#677174] mt-0.5">≥80% usage</p>
        </div>
        <div className="bg-white border border-[#D9D4CE] rounded-lg p-4">
          <p className="text-[#677174] text-xs font-medium uppercase tracking-wider">Violations (24h)</p>
          <p className="text-2xl font-bold text-red-500 mt-1">{DEMO_VIOLATIONS.length}</p>
        </div>
      </div>

      {/* Plan Thresholds */}
      <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-[#EBE6DF]">
          <h2 className="text-sm font-semibold text-[#0D1112]">Rate Limit Thresholds by Plan</h2>
        </div>
        <div className="grid grid-cols-4 divide-x divide-[#EBE6DF]">
          {PLAN_THRESHOLDS.map((p) => (
            <div key={p.plan} className="p-4">
              <p className="text-xs font-semibold text-[#177F86] uppercase tracking-wider mb-3">{p.plan}</p>
              <div className="space-y-2">
                <div>
                  <p className="text-[10px] text-[#8B9193] uppercase tracking-wider">Job Runs/mo</p>
                  <p className="text-[13px] font-semibold text-[#0D1112]">
                    {p.runs_per_month === -1 ? 'Unlimited' : p.runs_per_month.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#8B9193] uppercase tracking-wider">API Calls/min</p>
                  <p className="text-[13px] font-semibold text-[#0D1112]">
                    {p.api_per_min === -1 ? 'Unlimited' : p.api_per_min}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#8B9193] uppercase tracking-wider">Active Flows</p>
                  <p className="text-[13px] font-semibold text-[#0D1112]">
                    {p.flows === -1 ? 'Unlimited' : p.flows}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tenant usage table */}
      <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-[#EBE6DF]">
          <h2 className="text-sm font-semibold text-[#0D1112]">Per-Tenant API Usage</h2>
          <p className="text-xs text-[#8B9193] mt-0.5">Current billing period</p>
        </div>

        {/* Header */}
        <div className="grid grid-cols-[1fr_80px_1fr_1fr] gap-4 px-5 py-3 border-b border-[#EBE6DF] bg-[#F6F3EF]">
          {['Tenant', 'Plan', 'Job Runs / Month', 'API Calls / Min'].map((h) => (
            <span key={h} className="text-[11px] font-semibold text-[#8B9193] uppercase tracking-wider">{h}</span>
          ))}
        </div>

        <div className="divide-y divide-[#EBE6DF]">
          {tenantUsage.map((t) => {
            const atLimit = t.runs_limit > 0 && t.runs_used >= t.runs_limit
            return (
              <div key={t.id} className={`grid grid-cols-[1fr_80px_1fr_1fr] gap-4 px-5 py-3.5 items-center ${atLimit ? 'bg-red-50/30' : 'hover:bg-[#F6F3EF]'} transition-colors`}>
                {/* Name */}
                <div className="flex items-center gap-2.5 min-w-0">
                  {atLimit && <RiAlertLine size={13} className="text-red-500 flex-shrink-0" />}
                  {!atLimit && <RiBuildingLine size={13} className="text-[#8B9193] flex-shrink-0" />}
                  <p className="text-[13px] font-medium text-[#0D1112] truncate">{t.name}</p>
                </div>

                {/* Plan */}
                <span className="text-[11px] font-medium text-[#177F86] bg-[#EDF8FB] rounded-full px-2 py-0.5 capitalize w-fit">
                  {t.plan}
                </span>

                {/* Job runs */}
                <UsageBar used={t.runs_used} limit={t.runs_limit} />

                {/* API calls */}
                <UsageBar used={t.api_calls} limit={t.api_limit} warn={0.9} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent violations */}
      <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center gap-2">
          <RiSpeedLine size={14} className="text-red-500" />
          <h2 className="text-sm font-semibold text-[#0D1112]">Recent Limit Violations</h2>
        </div>
        <div className="divide-y divide-[#EBE6DF]">
          {DEMO_VIOLATIONS.map((v) => (
            <div key={v.id} className="flex items-center gap-4 px-5 py-3.5">
              <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                <RiAlertLine size={13} className="text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-[#0D1112]">{v.tenant}</p>
                <p className="text-[12px] text-[#8B9193]">{v.type} — {v.detail}</p>
              </div>
              <span className="text-[11px] text-[#8B9193] whitespace-nowrap">{timeAgo(v.date)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
