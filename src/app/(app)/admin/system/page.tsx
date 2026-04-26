import {
  RiServerLine,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiStackLine,
  RiDatabaseLine,
  RiCodeLine,
  RiTimeLine,
} from '@remixicon/react'

const REQUIRED_ENV_VARS = [
  { key: 'NEXT_PUBLIC_SUPABASE_URL',   label: 'Supabase URL',          group: 'Database' },
  { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', label: 'Supabase Anon Key', group: 'Database' },
  { key: 'SUPABASE_SERVICE_KEY',       label: 'Supabase Service Key',  group: 'Database' },
  { key: 'REDIS_URL',                  label: 'Redis URL',             group: 'Queue' },
  { key: 'ANTHROPIC_API_KEY',          label: 'Anthropic API Key',     group: 'AI' },
  { key: 'RESEND_API_KEY',             label: 'Resend API Key',        group: 'Email' },
  { key: 'STRIPE_SECRET_KEY',          label: 'Stripe Secret Key',     group: 'Payments' },
  { key: 'STRIPE_WEBHOOK_SECRET',      label: 'Stripe Webhook Secret', group: 'Payments' },
  { key: 'CREDENTIAL_ENCRYPTION_KEY',  label: 'Encryption Key',        group: 'Security' },
  { key: 'NEXT_PUBLIC_APP_URL',        label: 'App URL',               group: 'App' },
]

const QUEUE_STATS = [
  { queue: 'browser-jobs',   waiting: 3,  active: 1, completed: 1842, failed: 12, delayed: 0 },
  { queue: 'email-jobs',     waiting: 0,  active: 0, completed: 456,  failed: 2,  delayed: 0 },
  { queue: 'pdf-jobs',       waiting: 1,  active: 0, completed: 234,  failed: 1,  delayed: 1 },
  { queue: 'webhook-jobs',   waiting: 8,  active: 2, completed: 3201, failed: 5,  delayed: 2 },
]

const MIGRATIONS = [
  { name: '20250301_initial_schema',           applied: true,  date: '2025-03-01' },
  { name: '20250315_add_flows_table',          applied: true,  date: '2025-03-15' },
  { name: '20250401_add_job_runs',             applied: true,  date: '2025-04-01' },
  { name: '20250415_add_credentials',          applied: true,  date: '2025-04-15' },
  { name: '20250501_rls_policies',             applied: true,  date: '2025-05-01' },
  { name: '20250601_add_health_alerts',        applied: true,  date: '2025-06-01' },
  { name: '20260101_add_invoices',             applied: true,  date: '2026-01-01' },
  { name: '20260201_add_feature_flags',        applied: false, date: null },
]

const WORKER_STATUS = {
  online: true,
  workers: 2,
  uptime: '14d 6h 32m',
  lastPing: new Date(Date.now() - 1000 * 15).toISOString(),
  version: '1.2.0',
}

const DEPLOYMENT = {
  environment: 'production',
  version: 'v1.2.0',
  commit: '7a3f9b2',
  branch: 'main',
  deployedAt: '2026-04-10T08:00:00Z',
  platform: 'Vercel',
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default async function AdminSystemPage() {
  // Check which env vars are set (server-side only)
  const envStatus = REQUIRED_ENV_VARS.map((v) => ({
    ...v,
    isSet: !!process.env[v.key],
  }))

  const setCount = envStatus.filter((v) => v.isSet).length
  const groups = [...new Set(envStatus.map((v) => v.group))]

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">System</h1>
        <p className="mt-1 text-sm text-[#677174]">Worker health, environment, queues, and deployment info.</p>
      </div>

      {/* Top row: Worker + Deployment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Worker Health */}
        <div className="bg-white border border-[#D9D4CE] rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <RiServerLine size={16} className="text-[#677174]" />
            <h2 className="text-sm font-semibold text-[#0D1112]">Worker Health</h2>
            <span className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
              WORKER_STATUS.online ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${WORKER_STATUS.online ? 'bg-emerald-400' : 'bg-red-400'}`} />
              {WORKER_STATUS.online ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Active Workers', value: WORKER_STATUS.workers },
              { label: 'Version', value: WORKER_STATUS.version },
              { label: 'Uptime', value: WORKER_STATUS.uptime },
              { label: 'Last Ping', value: timeAgo(WORKER_STATUS.lastPing) },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#F6F3EF] rounded-lg p-3">
                <p className="text-[10px] text-[#677174] uppercase tracking-wider">{stat.label}</p>
                <p className="text-[13px] font-semibold text-[#0D1112] mt-1">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Deployment Info */}
        <div className="bg-white rounded-lg border border-[#D9D4CE] p-5">
          <div className="flex items-center gap-2 mb-4">
            <RiCodeLine size={14} className="text-[#177F86]" />
            <h2 className="text-sm font-semibold text-[#0D1112]">Deployment Info</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Environment', value: DEPLOYMENT.environment, badge: true },
              { label: 'Version', value: DEPLOYMENT.version },
              { label: 'Commit', value: DEPLOYMENT.commit },
              { label: 'Branch', value: DEPLOYMENT.branch },
              { label: 'Platform', value: DEPLOYMENT.platform },
              { label: 'Deployed', value: formatDate(DEPLOYMENT.deployedAt) },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-[12px] text-[#8B9193]">{item.label}</span>
                {item.badge ? (
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 rounded-full px-2 py-0.5 capitalize">
                    {item.value}
                  </span>
                ) : (
                  <span className="text-[12px] font-medium text-[#0D1112] font-mono">{item.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Queue Stats */}
      <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center gap-2">
          <RiStackLine size={14} className="text-[#177F86]" />
          <h2 className="text-sm font-semibold text-[#0D1112]">BullMQ Queue Stats</h2>
          <span className="text-[11px] text-[#8B9193] ml-auto">Demo data</span>
        </div>
        <div className="grid grid-cols-[1fr_80px_80px_100px_80px_80px] gap-4 px-5 py-3 border-b border-[#EBE6DF] bg-[#F6F3EF]">
          {['Queue', 'Waiting', 'Active', 'Completed', 'Failed', 'Delayed'].map((h) => (
            <span key={h} className="text-[11px] font-semibold text-[#8B9193] uppercase tracking-wider">{h}</span>
          ))}
        </div>
        <div className="divide-y divide-[#EBE6DF]">
          {QUEUE_STATS.map((q) => (
            <div key={q.queue} className="grid grid-cols-[1fr_80px_80px_100px_80px_80px] gap-4 px-5 py-3.5 items-center hover:bg-[#F6F3EF] transition-colors">
              <code className="text-[12px] font-mono text-[#0D1112]">{q.queue}</code>
              <span className={`text-[12px] font-medium ${q.waiting > 0 ? 'text-amber-600' : 'text-[#8B9193]'}`}>{q.waiting}</span>
              <span className={`text-[12px] font-medium ${q.active > 0 ? 'text-blue-600' : 'text-[#8B9193]'}`}>{q.active}</span>
              <span className="text-[12px] font-medium text-emerald-600">{q.completed.toLocaleString()}</span>
              <span className={`text-[12px] font-medium ${q.failed > 0 ? 'text-red-500' : 'text-[#8B9193]'}`}>{q.failed}</span>
              <span className={`text-[12px] font-medium ${q.delayed > 0 ? 'text-purple-600' : 'text-[#8B9193]'}`}>{q.delayed}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Env vars + Migrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Environment Variables */}
        <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RiCodeLine size={14} className="text-[#177F86]" />
              <h2 className="text-sm font-semibold text-[#0D1112]">Environment Variables</h2>
            </div>
            <span className={`text-[12px] font-semibold ${setCount === REQUIRED_ENV_VARS.length ? 'text-emerald-600' : 'text-amber-600'}`}>
              {setCount}/{REQUIRED_ENV_VARS.length} set
            </span>
          </div>
          <div className="divide-y divide-[#EBE6DF]">
            {groups.map((group) => (
              <div key={group}>
                <p className="px-5 py-2 text-[10px] font-semibold text-[#8B9193] uppercase tracking-wider bg-[#F6F3EF]">
                  {group}
                </p>
                {envStatus.filter((v) => v.group === group).map((v) => (
                  <div key={v.key} className="flex items-center gap-3 px-5 py-2.5 hover:bg-[#F6F3EF] transition-colors">
                    {v.isSet ? (
                      <RiCheckboxCircleLine size={14} className="text-emerald-500 flex-shrink-0" />
                    ) : (
                      <RiCloseCircleLine size={14} className="text-red-400 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[#0D1112]">{v.label}</p>
                      <code className="text-[10px] text-[#8B9193] font-mono">{v.key}</code>
                    </div>
                    <span className={`text-[11px] font-medium ${v.isSet ? 'text-emerald-600' : 'text-red-500'}`}>
                      {v.isSet ? 'Set' : 'Missing'}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Migrations */}
        <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center gap-2">
            <RiDatabaseLine size={14} className="text-[#177F86]" />
            <h2 className="text-sm font-semibold text-[#0D1112]">Database Migrations</h2>
          </div>
          <div className="divide-y divide-[#EBE6DF]">
            {MIGRATIONS.map((m) => (
              <div key={m.name} className="flex items-center gap-3 px-5 py-3 hover:bg-[#F6F3EF] transition-colors">
                {m.applied ? (
                  <RiCheckboxCircleLine size={14} className="text-emerald-500 flex-shrink-0" />
                ) : (
                  <RiTimeLine size={14} className="text-amber-400 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <code className="text-[12px] font-mono text-[#0D1112] break-all">{m.name}</code>
                </div>
                <span className="text-[11px] text-[#8B9193] whitespace-nowrap flex-shrink-0">
                  {m.date ? formatDate(m.date) : 'Pending'}
                </span>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 border-t border-[#EBE6DF] bg-[#F6F3EF]">
            <p className="text-xs text-[#8B9193]">
              {MIGRATIONS.filter((m) => m.applied).length} applied · {MIGRATIONS.filter((m) => !m.applied).length} pending
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
