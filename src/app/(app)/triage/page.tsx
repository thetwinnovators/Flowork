import { createServerSupabaseClient } from '@/lib/supabase/server'
import { type TriageItemData, type TriageCategory } from '@/components/triage/TriageItem'
import { TriageFeedClient } from '@/components/triage/TriageFeedClient'
import { humanizeTriageCategory } from '@/lib/utils/humanize'
import Link from 'next/link'
import { RiCheckboxCircleLine, RiInformationLine, RiRefreshLine, RiAlertLine } from '@remixicon/react'
import { PillNav } from '@/components/ui/PillNav'

const TABS: { key: 'all' | TriageCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'failed_job', label: 'Failed' },
  { key: 'health_alert', label: 'Alerts' },
  { key: 'expired_coi', label: 'Expired Documents' },
  { key: 'overdue_invoice', label: 'Overdue Payments' },
  { key: 'dead_letter', label: 'Needs Attention' },
]


// ── Demo triage items ─────────────────────────────────────────────────────────
const DEMO_TRIAGE: TriageItemData[] = [
  { id: 't1', category: 'failed_job',      title: 'Invoice Approval failed',              description: 'The website was slow to respond, we\'ll retry soon.',                        date: new Date(Date.now() - 15*60*1000).toISOString(), linkHref: '/flows/df-1/runs', linkLabel: 'View run history' },
  { id: 't2', category: 'failed_job',      title: 'Client Onboarding failed',             description: 'Can\'t access your saved login, update it in Settings.',                      date: new Date(Date.now() - 45*60*1000).toISOString(), linkHref: '/flows/df-2/runs', linkLabel: 'View run history' },
  { id: 't3', category: 'health_alert',    title: 'High error rate detected',             description: '23% error rate on "Document Review" flow in the last 24 hours.',               date: new Date(Date.now() - 2*60*60*1000).toISOString() },
  { id: 't4', category: 'overdue_invoice', title: 'Overdue payment: Bright Realty LLC',   description: '$6,750.00 due Mar 30',                                                        date: '2026-03-30T00:00:00Z', linkHref: '/invoices/d5' },
  { id: 't5', category: 'expired_coi',     title: 'Expired document: Highway 12 Project', description: 'Subcontractor certificate has expired, notify vendor for renewal.',           date: new Date(Date.now() - 5*24*60*60*1000).toISOString() },
  { id: 't6', category: 'dead_letter',     title: 'Needs attention: Timesheet Review',    description: 'We tried multiple times but couldn\'t complete this, it needs your attention.', date: new Date(Date.now() - 6*60*60*1000).toISOString() },
  { id: 't7', category: 'failed_job',      title: 'Document Review failed',               description: 'File too large, try a smaller version (max 10MB).',                           date: new Date(Date.now() - 60*60*1000).toISOString(), linkHref: '/flows/df-3/runs', linkLabel: 'View run history' },
  { id: 't8', category: 'overdue_invoice', title: 'Overdue payment: Summit Legal Group',  description: '$3,200.00 due Apr 1',                                                         date: '2026-04-01T00:00:00Z', linkHref: '/invoices/d3' },
]

export default async function TriagePage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; demo?: string }>
}) {
  const params = await searchParams
  const isDemo = params.demo === '1'
  const activeFilter = (params.filter ?? 'all') as 'all' | TriageCategory

  let items: TriageItemData[]

  if (isDemo) {
    items = [...DEMO_TRIAGE].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  } else {
    const supabase = await createServerSupabaseClient()

    const failedJobsRes = await supabase
      .from('job_runs')
      .select('id, job_type, error, created_at, flow_id')
      .eq('status', 'failed')
      .order('created_at', { ascending: false })
      .limit(20) as unknown as { data: { id: string; job_type: string; error: string | null; created_at: string; flow_id: string | null }[] | null }

    const alertsRes = await supabase
      .from('health_alerts')
      .select('id, flow_id, error_rate, created_at')
      .eq('acknowledged', false)
      .order('created_at', { ascending: false })
      .limit(20) as unknown as { data: { id: string; flow_id: string | null; error_rate: number | null; created_at: string }[] | null }

    const expiredCoisRes = await supabase
      .from('coi_requests')
      .select('id, project_name, expiry_date, subcontractor_id')
      .eq('status', 'expired')
      .order('expiry_date', { ascending: false })
      .limit(20) as unknown as { data: { id: string; project_name: string; expiry_date: string | null; subcontractor_id: string | null }[] | null }

    const overdueInvoicesRes = await supabase
      .from('invoices')
      .select('id, client_name, total, due_date')
      .eq('status', 'overdue')
      .order('due_date', { ascending: true })
      .limit(20) as unknown as { data: { id: string; client_name: string; total: number; due_date: string | null }[] | null }

    const deadLetterRes = await supabase
      .from('dead_letter_jobs')
      .select('id, flow_id, job_type, error, dlq_reason, failed_at')
      .order('failed_at', { ascending: false })
      .limit(20) as unknown as { data: { id: string; flow_id: string | null; job_type: string | null; error: string | null; dlq_reason: string | null; failed_at: string }[] | null }

    items = []

    for (const job of failedJobsRes.data ?? []) {
      items.push({ id: job.id, category: 'failed_job', title: `Failed: ${job.job_type}`, description: job.error ?? `Job type: ${job.job_type}`, date: job.created_at, linkHref: job.flow_id ? `/flows/${job.flow_id}/runs` : undefined })
    }
    for (const alert of alertsRes.data ?? []) {
      items.push({ id: alert.id, category: 'health_alert', title: `High error rate detected`, description: `${(alert.error_rate ?? 0).toFixed(0)}% error rate`, date: alert.created_at, linkHref: alert.flow_id ? `/flows/${alert.flow_id}/runs` : undefined })
    }
    for (const coi of expiredCoisRes.data ?? []) {
      items.push({ id: coi.id, category: 'expired_coi', title: `Expired COI: ${coi.project_name}`, description: `Subcontractor COI has expired`, date: coi.expiry_date ?? new Date().toISOString() })
    }
    for (const inv of overdueInvoicesRes.data ?? []) {
      items.push({ id: inv.id, category: 'overdue_invoice', title: `Overdue: ${inv.client_name}`, description: `$${Number(inv.total).toFixed(2)} due ${inv.due_date ? new Date(inv.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}`, date: inv.due_date ?? new Date().toISOString(), linkHref: `/invoices/${inv.id}` })
    }
    for (const dl of deadLetterRes.data ?? []) {
      items.push({ id: dl.id, category: 'dead_letter', title: `Dead letter: ${dl.job_type ?? 'Unknown job'}`, description: dl.dlq_reason ?? dl.error ?? 'Exhausted retries', date: dl.failed_at })
    }

    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  const filtered = activeFilter === 'all' ? items : items.filter((i) => i.category === activeFilter)

  const counts: Record<string, number> = {}
  for (const item of items) counts[item.category] = (counts[item.category] ?? 0) + 1

  // Separate urgent from non-urgent
  const urgentItems = filtered.filter((i) => i.category === 'failed_job' || i.category === 'overdue_invoice')
  const otherItems = filtered.filter((i) => i.category !== 'failed_job' && i.category !== 'overdue_invoice')

  return (
    <div className="min-h-screen page-gradient">
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Triage</h1>
        <p className="text-[13px] text-text-secondary mt-1">
          {items.length > 0
            ? `Flowerk.io detected ${items.length} item${items.length !== 1 ? 's' : ''} that need${items.length === 1 ? 's' : ''} your attention`
            : 'Nothing needs your attention right now'
          }
        </p>
      </div>

      {/* Tab bar + feed + sidebar */}
      <div className="flex gap-6 items-start">

        {/* ── Left: tab bar + feed ─────────────────────────────────────── */}
        <div className="flex-1 min-w-0 space-y-4">

          {/* Tab bar — dropdown on mobile, pills on desktop */}
          <PillNav
            activeKey={activeFilter}
            items={TABS.map((tab) => ({
              key: tab.key,
              label: tab.label,
              count: tab.key === 'all' ? items.length : (counts[tab.key] ?? 0),
              href: tab.key === 'all'
                ? `/triage${isDemo ? '?demo=1' : ''}`
                : `/triage?filter=${tab.key}${isDemo ? '&demo=1' : ''}`,
            }))}
          />

          {/* Feed */}
          {filtered.length > 0 ? (
            <TriageFeedClient urgentItems={urgentItems} otherItems={otherItems} />
          ) : (
            <div className="bg-surface rounded-xl border border-[#D9D4CE] flex flex-col items-center justify-center py-20 px-8 text-center">
              <div className="w-12 h-12 rounded-xl bg-[var(--status-success-bg)] flex items-center justify-center mb-3">
                <RiCheckboxCircleLine size={24} className="text-[var(--status-success)]" />
              </div>
              <h2 className="text-[14px] font-semibold text-text-primary mb-1">All clear</h2>
              <p className="text-[12px] text-text-secondary max-w-xs">
                Nothing needs attention right now. Keep up the good work!
              </p>
            </div>
          )}
        </div>

        {/* ── Right: How Triage works sidebar ──────────────────────────── */}
        <div className="hidden lg:block w-[260px] flex-shrink-0">
          <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#F2EDE8]">
              <p className="text-[14px] font-semibold text-text-primary">How Triage works</p>
            </div>
            <div className="divide-y divide-[#F2EDE8]">
              {[
                {
                  icon: <RiRefreshLine size={14} />,
                  color: 'text-[var(--accent)] bg-[var(--accent-light)]',
                  title: 'Auto-detected',
                  body: 'Flowerk.io monitors your automations around the clock, you don\'t need to check anything manually.',
                },
                {
                  icon: <RiAlertLine size={14} />,
                  color: 'text-red-600 bg-red-50',
                  title: 'Urgent = action needed',
                  body: 'Failed jobs are retried up to 3× automatically. If all retries fail, you\'ll see it here.',
                },
                {
                  icon: <RiCheckboxCircleLine size={14} />,
                  color: 'text-[var(--accent)] bg-[var(--accent-light)]',
                  title: 'Others are lower priority',
                  body: 'Alerts and expired documents won\'t block your workflows, review when you\'re ready.',
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 px-4 py-3.5">
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${item.color}`}>
                    {item.icon}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-semibold text-text-primary">{item.title}</p>
                    <p className="text-[11px] text-text-secondary leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
    </div>
  )
}
