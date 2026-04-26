import { createServerSupabaseClient } from '@/lib/supabase/server'
import { RiSearchLine } from '@remixicon/react'

function timeAgo(dateStr: string): string {
  if (!dateStr) return 'never'
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Individual Plan users — solo small business owners (no team/tenant)
const DEMO_USERS = [
  { id: '1', email: 'alex.chen@protonmail.com',   business: 'Alex Chen Consulting',     plan: 'starter', last_active_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),    created_at: '2025-10-14T10:00:00Z' },
  { id: '2', email: 'sarah.m@gmail.com',           business: 'Sarah Mitchell CPA',       plan: 'free',    last_active_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),  created_at: '2025-11-03T10:00:00Z' },
  { id: '3', email: 'r.johnson@outlook.com',       business: 'RJ Electrical Services',   plan: 'pro',     last_active_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),  created_at: '2025-11-20T10:00:00Z' },
  { id: '4', email: 'priya.nair@gmail.com',        business: 'Priya Nair Photography',   plan: 'starter', last_active_at: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(), created_at: '2025-12-08T10:00:00Z' },
  { id: '5', email: 'marcus.law@icloud.com',       business: 'Marcus Law Practice',      plan: 'pro',     last_active_at: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(), created_at: '2026-01-05T10:00:00Z' },
  { id: '6', email: 'tanya.b@yahoo.com',           business: 'Tanya Brooks Bookkeeping', plan: 'free',    last_active_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), created_at: '2026-01-18T10:00:00Z' },
  { id: '7', email: 'david.kim@fastmail.com',      business: 'Kim Realty Services',      plan: 'starter', last_active_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), created_at: '2026-02-01T10:00:00Z' },
  { id: '8', email: 'olivia.n@gmail.com',          business: 'Olivia Nguyen Design',     plan: 'free',    last_active_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(), created_at: '2026-02-22T10:00:00Z' },
]

const PLAN_BADGE: Record<string, { bg: string; text: string }> = {
  free:    { bg: 'bg-gray-100',  text: 'text-gray-600'   },
  starter: { bg: 'bg-blue-50',  text: 'text-blue-700'   },
  pro:     { bg: 'bg-[#EDF8FB]', text: 'text-[#177F86]' },
}

function UsersTable({ users, activeTab }: { users: typeof DEMO_USERS; activeTab: string }) {
  const filtered = activeTab === 'paid'
    ? users.filter((u) => u.plan !== 'free')
    : activeTab === 'active'
    ? users.filter((u) => {
        const diff = Date.now() - new Date(u.last_active_at).getTime()
        return diff < 30 * 24 * 60 * 60 * 1000
      })
    : users

  return (
    <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
      {/* Header row */}
      <div className="grid grid-cols-[1fr_180px_80px_120px_120px_80px] gap-4 px-5 py-3 border-b border-[#EBE6DF] bg-[#F6F3EF]">
        {['Email', 'Business', 'Plan', 'Last Active', 'Joined', 'Actions'].map((h) => (
          <span key={h} className="text-[11px] font-semibold text-[#8B9193] uppercase tracking-wider">{h}</span>
        ))}
      </div>

      <div className="divide-y divide-[#EBE6DF]">
        {filtered.map((u) => (
          <div key={u.id} className="grid grid-cols-[1fr_180px_80px_120px_120px_80px] gap-4 px-5 py-3.5 items-center hover:bg-[#F6F3EF] transition-colors">
            {/* Email */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#EDF8FB] flex items-center justify-center flex-shrink-0 text-[11px] font-bold text-[#177F86]">
                {u.email[0].toUpperCase()}
              </div>
              <p className="text-[13px] text-[#0D1112] truncate">{u.email}</p>
            </div>

            {/* Business name */}
            <p className="text-[12px] text-[#677174] truncate">{u.business}</p>

            {/* Plan */}
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
              PLAN_BADGE[u.plan]?.bg ?? 'bg-gray-100'} ${PLAN_BADGE[u.plan]?.text ?? 'text-gray-600'
            }`}>
              {u.plan}
            </span>

            {/* Last active */}
            <p className="text-[12px] text-[#8B9193]">{timeAgo(u.last_active_at)}</p>

            {/* Created */}
            <p className="text-[12px] text-[#8B9193]">{formatDate(u.created_at)}</p>

            {/* Actions */}
            <button className="text-[12px] font-medium text-[#177F86] hover:text-[#125D63] transition-colors">
              View
            </button>
          </div>
        ))}
      </div>

      <div className="px-5 py-3 border-t border-[#EBE6DF] bg-[#F6F3EF]">
        <p className="text-xs text-[#8B9193]">{filtered.length} user{filtered.length !== 1 ? 's' : ''}</p>
      </div>
    </div>
  )
}

interface PageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const { tab } = await searchParams
  const activeTab = tab ?? 'all'

  const supabase = await createServerSupabaseClient()

  const { data: rawUsers } = await supabase
    .from('users')
    .select('id, email, role, last_active_at, created_at, tenant_id')
    .order('created_at', { ascending: false })
    .limit(50)

  const dbUsers = (rawUsers ?? []) as {
    id: string
    email: string
    role: string
    last_active_at: string | null
    created_at: string
    tenant_id: string | null
  }[]

  const users = dbUsers.length > 0
    ? dbUsers.map((u) => ({
        id: u.id,
        email: u.email,
        business: u.email.split('@')[0].replace(/[._]/g, ' '),
        plan: 'free' as string,
        last_active_at: u.last_active_at ?? u.created_at,
        created_at: u.created_at,
      }))
    : DEMO_USERS

  const tabs = [
    { id: 'all',    label: 'All Users',    count: users.length },
    { id: 'paid',   label: 'Paid Plans',   count: users.filter((u) => u.plan !== 'free').length },
    { id: 'active', label: 'Active (30d)', count: users.filter((u) => {
      const diff = Date.now() - new Date(u.last_active_at).getTime()
      return diff < 30 * 24 * 60 * 60 * 1000
    }).length },
  ]

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">Users</h1>
          <p className="mt-1 text-sm text-[#677174]">Individual Plan accounts — solo small business owners.</p>
        </div>
      </div>

      {/* Search bar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <RiSearchLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B9193]" />
          <input
            type="text"
            placeholder="Search users…"
            className="w-full pl-8 pr-3 py-2 text-sm bg-white border border-[#D9D4CE] rounded-lg text-[#0D1112] placeholder:text-[#8B9193] focus:outline-none focus:ring-2 focus:ring-[#177F86]/20 focus:border-[#177F86]"
          />
        </div>
        <select className="px-3 py-2 text-sm text-[#677174] bg-white border border-[#D9D4CE] rounded-lg focus:outline-none hover:bg-[#FDFCFA] transition-colors">
          <option>All Roles</option>
          <option>Admin</option>
          <option>Member</option>
        </select>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5 bg-white rounded-lg border border-[#D9D4CE] p-1 w-fit">
        {tabs.map((t) => (
          <a
            key={t.id}
            href={`?tab=${t.id}`}
            className={[
              'flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-colors',
              activeTab === t.id
                ? 'bg-[#177F86] text-white shadow-sm'
                : 'text-[#677174] hover:bg-[#FDFCFA]',
            ].join(' ')}
          >
            {t.label}
            <span className={[
              'text-[11px] rounded-full px-1.5 py-0.5 font-bold',
              activeTab === t.id ? 'bg-white/20 text-white' : 'bg-[#EBE6DF] text-[#8B9193]',
            ].join(' ')}>
              {t.count}
            </span>
          </a>
        ))}
      </div>

      {/* Table */}
      <UsersTable users={users} activeTab={activeTab} />
    </div>
  )
}
