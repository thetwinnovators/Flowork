import { createServerSupabaseClient } from '@/lib/supabase/server'
import Link from 'next/link'
import {
  RiBuildingLine,
  RiSearchLine,
  RiArrowRightSLine,
  RiFilterLine,
} from '@remixicon/react'

const PLAN_STYLES: Record<string, { bg: string; text: string }> = {
  free:       { bg: 'bg-gray-100',    text: 'text-gray-600' },
  starter:    { bg: 'bg-blue-50',     text: 'text-blue-700' },
  pro:        { bg: 'bg-indigo-50',   text: 'text-indigo-700' },
  enterprise: { bg: 'bg-purple-50',   text: 'text-purple-700' },
}

const STATUS_STYLES: Record<string, { dot: string; label: string; bg: string; text: string }> = {
  active:   { dot: 'bg-emerald-500', label: 'Active',   bg: 'bg-emerald-50',  text: 'text-emerald-700' },
  trial:    { dot: 'bg-amber-400',   label: 'Trial',    bg: 'bg-amber-50',    text: 'text-amber-700' },
  inactive: { dot: 'bg-gray-400',    label: 'Inactive', bg: 'bg-gray-100',    text: 'text-gray-600' },
  churned:  { dot: 'bg-red-400',     label: 'Churned',  bg: 'bg-red-50',      text: 'text-red-600' },
}

// Demo tenants for fallback
const DEMO_TENANTS = [
  { id: '1', name: 'Acme Corp',         sector: 'Professional Services', plan: 'pro',        users: 8,  flows: 18, created_at: '2025-11-01T10:00:00Z', status: 'active' },
  { id: '2', name: 'Bright Realty LLC', sector: 'Real Estate',           plan: 'starter',    users: 4,  flows: 14, created_at: '2025-12-15T10:00:00Z', status: 'active' },
  { id: '3', name: 'Summit Legal',      sector: 'Legal',                 plan: 'pro',        users: 6,  flows: 11, created_at: '2026-01-08T10:00:00Z', status: 'active' },
  { id: '4', name: 'BlueSky Logistics', sector: 'Logistics',             plan: 'starter',    users: 3,  flows: 9,  created_at: '2026-01-22T10:00:00Z', status: 'trial' },
  { id: '5', name: 'Greenfield Dental', sector: 'Healthcare',            plan: 'starter',    users: 2,  flows: 7,  created_at: '2026-02-10T10:00:00Z', status: 'active' },
  { id: '6', name: 'Maple Financial',   sector: 'Finance',               plan: 'enterprise', users: 12, flows: 6,  created_at: '2026-02-28T10:00:00Z', status: 'active' },
  { id: '7', name: 'Ironwood Builders', sector: 'Construction',          plan: 'free',       users: 1,  flows: 2,  created_at: '2026-03-05T10:00:00Z', status: 'trial' },
  { id: '8', name: 'Cascade Spa',       sector: 'Wellness',              plan: 'starter',    users: 2,  flows: 5,  created_at: '2026-03-18T10:00:00Z', status: 'active' },
  { id: '9', name: 'DataBridge Inc.',   sector: 'Technology',            plan: 'pro',        users: 5,  flows: 9,  created_at: '2026-04-01T10:00:00Z', status: 'active' },
  { id: '10', name: 'TerraFirma LLC',   sector: 'Agriculture',           plan: 'free',       users: 1,  flows: 1,  created_at: '2026-04-09T10:00:00Z', status: 'inactive' },
]

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default async function AdminTenantsPage() {
  const supabase = await createServerSupabaseClient()

  const { data: rawTenants } = await supabase
    .from('tenants')
    .select('id, name, created_at')
    .order('created_at', { ascending: false })
    .limit(50)

  const tenants = (rawTenants ?? []) as { id: string; name: string; created_at: string }[]

  // Use demo data if DB is empty or returns no results
  const displayTenants = tenants.length > 0
    ? tenants.map((t) => ({
        id: t.id,
        name: t.name,
        sector: 'Unknown',
        plan: 'starter',
        users: 0,
        flows: 0,
        created_at: t.created_at,
        status: 'active',
      }))
    : DEMO_TENANTS

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">Tenants</h1>
          <p className="mt-1 text-sm text-[#677174]">
            Team Plan organizations — each has admins and team members.
          </p>
        </div>
        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-sm font-medium text-[#677174] bg-white border border-[#D9D4CE] rounded-lg px-3 py-2">
            {displayTenants.length} tenants
          </span>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <RiSearchLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B9193]" />
          <input
            type="text"
            placeholder="Search tenants…"
            className="w-full pl-8 pr-3 py-2 text-sm bg-white border border-[#D9D4CE] rounded-lg text-[#0D1112] placeholder:text-[#8B9193] focus:outline-none focus:ring-2 focus:ring-[#177F86]/20 focus:border-[#177F86]"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#677174] bg-white border border-[#D9D4CE] rounded-lg hover:bg-[#FDFCFA] transition-colors">
          <RiFilterLine size={14} />
          Filter
        </button>
        <select className="px-3 py-2 text-sm text-[#677174] bg-white border border-[#D9D4CE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#177F86]/20 hover:bg-[#FDFCFA] transition-colors">
          <option>All Plans</option>
          <option>Free</option>
          <option>Starter</option>
          <option>Pro</option>
          <option>Enterprise</option>
        </select>
        <select className="px-3 py-2 text-sm text-[#677174] bg-white border border-[#D9D4CE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#177F86]/20 hover:bg-[#FDFCFA] transition-colors">
          <option>All Statuses</option>
          <option>Active</option>
          <option>Trial</option>
          <option>Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-[1fr_140px_100px_60px_60px_110px_90px_40px] gap-4 px-5 py-3 border-b border-[#EBE6DF] bg-[#F6F3EF]">
          {['Name', 'Sector', 'Plan', 'Users', 'Flows', 'Created', 'Status', ''].map((h) => (
            <span key={h} className="text-[11px] font-semibold text-[#8B9193] uppercase tracking-wider">{h}</span>
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-[#EBE6DF]">
          {displayTenants.map((t) => {
            const planStyle = PLAN_STYLES[t.plan] ?? PLAN_STYLES.free
            const statusStyle = STATUS_STYLES[t.status] ?? STATUS_STYLES.active
            return (
              <div
                key={t.id}
                className="grid grid-cols-[1fr_140px_100px_60px_60px_110px_90px_40px] gap-4 px-5 py-3.5 items-center hover:bg-[#F6F3EF] transition-colors group"
              >
                {/* Name */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#EDF8FB] flex items-center justify-center flex-shrink-0">
                    <RiBuildingLine size={13} className="text-[#177F86]" />
                  </div>
                  <p className="text-[13px] font-medium text-[#0D1112] truncate">{t.name}</p>
                </div>

                {/* Sector */}
                <p className="text-[12px] text-[#677174] truncate">{t.sector}</p>

                {/* Plan */}
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${planStyle.bg} ${planStyle.text}`}>
                  {t.plan}
                </span>

                {/* Users */}
                <p className="text-[13px] text-[#677174]">{t.users}</p>

                {/* Flows */}
                <p className="text-[13px] text-[#677174]">{t.flows}</p>

                {/* Created */}
                <p className="text-[12px] text-[#8B9193]">{formatDate(t.created_at)}</p>

                {/* Status */}
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                  {statusStyle.label}
                </span>

                {/* Action */}
                <Link
                  href={`/admin/tenants/${t.id}`}
                  className="flex items-center justify-center text-[#8B9193] hover:text-[#177F86] transition-colors"
                >
                  <RiArrowRightSLine size={18} />
                </Link>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#EBE6DF] bg-[#F6F3EF]">
          <p className="text-xs text-[#8B9193]">
            Showing {displayTenants.length} tenant{displayTenants.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </div>
  )
}
