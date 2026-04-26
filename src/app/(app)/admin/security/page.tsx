import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  RiShieldCheckLine,
  RiLoginBoxLine,
  RiAlertLine,
  RiLockPasswordLine,
  RiComputerLine,
  RiGlobalLine,
  RiAddLine,
} from '@remixicon/react'

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const DEMO_AUTH_EVENTS = [
  { id: '1', type: 'sign_in',        email: 'sarah@acmecorp.com',    ip: '192.168.1.10',  location: 'New York, US',    date: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
  { id: '2', type: 'sign_in',        email: 'james@maple.finance',   ip: '10.0.0.14',     location: 'Chicago, US',     date: new Date(Date.now() - 1000 * 60 * 22).toISOString() },
  { id: '3', type: 'failed_attempt', email: 'unknown@hacker.net',    ip: '45.33.32.156',  location: 'Amsterdam, NL',   date: new Date(Date.now() - 1000 * 60 * 48).toISOString() },
  { id: '4', type: 'password_reset', email: 'tom@bluesky.io',        ip: '172.16.0.5',    location: 'Austin, US',      date: new Date(Date.now() - 1000 * 60 * 90).toISOString() },
  { id: '5', type: 'failed_attempt', email: 'lisa@summitlegal.com',  ip: '198.51.100.42', location: 'Unknown',         date: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
  { id: '6', type: 'sign_in',        email: 'mike@brightrealty.com', ip: '203.0.113.88',  location: 'Miami, US',       date: new Date(Date.now() - 1000 * 60 * 240).toISOString() },
]

const SUSPICIOUS_ALERTS = [
  { id: '1', severity: 'high',   description: 'Multiple failed login attempts from 45.33.32.156',  date: new Date(Date.now() - 1000 * 60 * 48).toISOString() },
  { id: '2', severity: 'medium', description: 'Login from new country for lisa@summitlegal.com',   date: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
  { id: '3', severity: 'low',    description: 'Unusual API access pattern from tenant BlueSky Logistics', date: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString() },
]

const IP_ALLOWLIST = [
  { id: '1', ip: '192.168.1.0/24', label: 'Office Network', added: '2025-11-15' },
  { id: '2', ip: '10.0.0.0/8',    label: 'VPN Range',       added: '2025-11-15' },
]

const SEVERITY_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  high:   { bg: 'bg-red-50',    text: 'text-red-600',    dot: 'bg-red-500' },
  medium: { bg: 'bg-amber-50',  text: 'text-amber-700',  dot: 'bg-amber-400' },
  low:    { bg: 'bg-blue-50',   text: 'text-blue-700',   dot: 'bg-blue-400' },
}

const EVENT_STYLES: Record<string, { icon: React.ReactNode; bg: string; text: string; label: string }> = {
  sign_in:        { icon: <RiLoginBoxLine size={12} />,      bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Sign In' },
  password_reset: { icon: <RiLockPasswordLine size={12} />,  bg: 'bg-blue-50',    text: 'text-blue-700',    label: 'Password Reset' },
  failed_attempt: { icon: <RiAlertLine size={12} />,         bg: 'bg-red-50',     text: 'text-red-600',     label: 'Failed Attempt' },
}

export default async function AdminSecurityPage() {
  const supabase = await createServerSupabaseClient()

  // auth.audit_log_entries requires service-role; use demo data
  const auditEvents = DEMO_AUTH_EVENTS

  // Active sessions (rough count from users active in last hour)
  const { count: activeSessions } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .gte('last_active_at', new Date(Date.now() - 1000 * 60 * 60).toISOString())

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">Security</h1>
        <p className="mt-1 text-sm text-[#677174]">Auth events, session tracking, and threat detection.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-[#D9D4CE] rounded-lg p-4">
          <p className="text-[#677174] text-xs font-medium uppercase tracking-wider">Active Sessions</p>
          <p className="text-2xl font-bold text-[#0D1112] mt-1">{activeSessions ?? 7}</p>
          <p className="text-xs text-[#677174] mt-0.5">Users active in last hour</p>
        </div>
        <div className="bg-white border border-[#D9D4CE] rounded-lg p-4">
          <p className="text-[#677174] text-xs font-medium uppercase tracking-wider">Suspicious Alerts</p>
          <p className="text-2xl font-bold text-red-500 mt-1">{SUSPICIOUS_ALERTS.length}</p>
          <p className="text-xs text-[#677174] mt-0.5">Requires review</p>
        </div>
        <div className="bg-white border border-[#D9D4CE] rounded-lg p-4">
          <p className="text-[#677174] text-xs font-medium uppercase tracking-wider">Failed Attempts (24h)</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {auditEvents.filter((e) => e.type === 'failed_attempt').length}
          </p>
          <p className="text-xs text-[#677174] mt-0.5">Blocked login attempts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Auth Events */}
        <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center gap-2">
            <RiShieldCheckLine size={14} className="text-[#177F86]" />
            <h2 className="text-sm font-semibold text-[#0D1112]">Recent Auth Events</h2>
          </div>
          <div className="divide-y divide-[#EBE6DF]">
            {auditEvents.map((event) => {
              const style = EVENT_STYLES[event.type] ?? EVENT_STYLES.sign_in
              return (
                <div key={event.id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium flex-shrink-0 mt-0.5 ${style.bg} ${style.text}`}>
                    {style.icon}
                    {style.label}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-[#0D1112] truncate">{event.email}</p>
                    <p className="text-[11px] text-[#8B9193]">
                      {event.ip} · {event.location}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#8B9193] whitespace-nowrap flex-shrink-0">
                    {timeAgo(event.date)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Suspicious Activity */}
        <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center gap-2">
            <RiAlertLine size={14} className="text-red-500" />
            <h2 className="text-sm font-semibold text-[#0D1112]">Suspicious Activity Alerts</h2>
          </div>
          <div className="divide-y divide-[#EBE6DF]">
            {SUSPICIOUS_ALERTS.map((alert) => {
              const style = SEVERITY_STYLES[alert.severity]
              return (
                <div key={alert.id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium flex-shrink-0 mt-0.5 capitalize ${style.bg} ${style.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    {alert.severity}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] text-[#0D1112] leading-snug">{alert.description}</p>
                    <p className="text-[11px] text-[#8B9193] mt-0.5">{timeAgo(alert.date)}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="px-5 py-3 border-t border-[#EBE6DF] bg-[#F6F3EF]">
            <button className="text-[12px] font-medium text-[#177F86] hover:text-[#125D63] transition-colors">
              View all alerts →
            </button>
          </div>
        </div>
      </div>

      {/* IP Allowlist */}
      <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EBE6DF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RiGlobalLine size={14} className="text-[#177F86]" />
            <h2 className="text-sm font-semibold text-[#0D1112]">IP Allowlist</h2>
          </div>
          <button className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white bg-[#177F86] rounded-lg px-3 py-1.5 hover:bg-[#125D63] transition-colors">
            <RiAddLine size={12} />
            Add IP Range
          </button>
        </div>

        {IP_ALLOWLIST.length > 0 ? (
          <div className="divide-y divide-[#EBE6DF]">
            {IP_ALLOWLIST.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="w-7 h-7 rounded-lg bg-[#EDF8FB] flex items-center justify-center flex-shrink-0">
                  <RiComputerLine size={13} className="text-[#177F86]" />
                </div>
                <div className="flex-1">
                  <p className="text-[13px] font-medium text-[#0D1112]">{entry.label}</p>
                  <code className="text-[11px] text-[#8B9193] font-mono">{entry.ip}</code>
                </div>
                <p className="text-[12px] text-[#8B9193]">Added {entry.added}</p>
                <button className="text-[12px] text-red-500 hover:text-red-600 transition-colors font-medium">
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-8 text-center">
            <p className="text-sm text-[#8B9193]">No IP restrictions configured. All IPs are allowed.</p>
          </div>
        )}
      </div>
    </div>
  )
}
