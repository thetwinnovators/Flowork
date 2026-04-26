import { createServerSupabaseClient } from '@/lib/supabase/server'
import Link from 'next/link'
import {
  RiSettings4Line,
  RiArrowRightLine,
} from '@remixicon/react'
import { BackLink } from '@/components/ui/BackLink'
import { PageLabel } from '@/components/ui/PageLabel'

// ── Types ──────────────────────────────────────────────────────────────────────

type RunEntry = {
  id: string
  date: string
  entity: string
  summary: string
  status: 'completed' | 'failed' | 'active' | 'pending' | 'queued' | 'overdue'
  duration: string
}

type FlowHealth = 'healthy' | 'warning' | 'failing' | 'setup_needed' | 'paused'

type FlowInfo = {
  name: string
  description: string
  health: FlowHealth
  totalRuns: number
  successCount: number
  failCount: number
  lastRunAt: string
}

// ── Style configs ──────────────────────────────────────────────────────────────

const HEALTH_STYLES: Record<FlowHealth, { dot: string; label: string; bg: string; text: string }> = {
  healthy:      { dot: 'bg-emerald-500', label: 'Healthy',      bg: 'bg-emerald-50',     text: 'text-emerald-700'   },
  warning:      { dot: 'bg-orange-500',  label: 'Warning',      bg: 'bg-orange-50',      text: 'text-orange-700'    },
  failing:      { dot: 'bg-red-500',     label: 'Failing',      bg: 'bg-red-50',         text: 'text-red-700'       },
  setup_needed: { dot: 'bg-[#A8A09A]',   label: 'Setup needed', bg: 'bg-surface-sunken', text: 'text-text-tertiary' },
  paused:       { dot: 'bg-amber-400',   label: 'Paused',       bg: 'bg-amber-50',       text: 'text-amber-700'     },
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  completed: { label: 'Completed', bg: 'bg-emerald-50',     text: 'text-emerald-700',   dot: 'bg-emerald-500'  },
  failed:    { label: 'Failed',    bg: 'bg-red-50',         text: 'text-red-700',       dot: 'bg-red-500'      },
  active:    { label: 'Running',   bg: 'bg-blue-50',        text: 'text-blue-700',      dot: 'bg-blue-500'     },
  pending:   { label: 'Pending',   bg: 'bg-amber-50',       text: 'text-amber-700',     dot: 'bg-amber-400'    },
  queued:    { label: 'Queued',    bg: 'bg-surface-sunken', text: 'text-text-tertiary', dot: 'bg-[#A8A09A]'    },
  overdue:   { label: 'Overdue',  bg: 'bg-red-50',         text: 'text-red-700',       dot: 'bg-red-500'      },
}

// ── Demo data ──────────────────────────────────────────────────────────────────

const DEMO_FLOWS: Record<string, FlowInfo> = {
  'df-1': {
    name: 'Invoice Approval', health: 'healthy',
    description: 'Approves incoming invoices and posts them to QuickBooks automatically.',
    totalRuns: 14, successCount: 13, failCount: 1,
    lastRunAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  },
  'df-2': {
    name: 'New Client Onboarding', health: 'healthy',
    description: 'Sends welcome emails, collects documents, and updates your CRM for each new client.',
    totalRuns: 9, successCount: 9, failCount: 0,
    lastRunAt: new Date(Date.now() - 22 * 60_000).toISOString(),
  },
  'df-3': {
    name: 'Document Review & Sign', health: 'warning',
    description: 'Sends contracts for e-signature, tracks signing status, and files completed copies.',
    totalRuns: 6, successCount: 4, failCount: 1,
    lastRunAt: new Date(Date.now() - 45 * 60_000).toISOString(),
  },
  'df-4': {
    name: 'Timesheet Approval', health: 'paused',
    description: 'Collects weekly timesheets every Monday, flags overtime, and routes for manager approval.',
    totalRuns: 14, successCount: 12, failCount: 0,
    lastRunAt: new Date(Date.now() - 3 * 3_600_000).toISOString(),
  },
  'df-5': {
    name: 'Lease Renewal', health: 'healthy',
    description: 'Sends renewal reminders 60 days before lease expiry and collects updated agreements.',
    totalRuns: 7, successCount: 7, failCount: 0,
    lastRunAt: new Date(Date.now() - 5 * 3_600_000).toISOString(),
  },
  'df-6': {
    name: 'Supplier Onboarding', health: 'setup_needed',
    description: 'Collects W-9, insurance certificates, and compliance documents from new suppliers.',
    totalRuns: 0, successCount: 0, failCount: 0, lastRunAt: '',
  },
  'df-7': {
    name: 'Maintenance Request', health: 'failing',
    description: 'Logs tenant repair requests, assigns the right vendor, and tracks until resolution.',
    totalRuns: 5, successCount: 4, failCount: 1,
    lastRunAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
  },
  'df-8': {
    name: 'Returns Processing', health: 'setup_needed',
    description: 'Processes return requests, issues refunds, and notifies the warehouse to restock.',
    totalRuns: 0, successCount: 0, failCount: 0, lastRunAt: '',
  },
}

const DEMO_RUNS: Record<string, RunEntry[]> = {
  'df-1': [
    { id: 'df1-r0',  date: new Date(Date.now() - 1 * 60_000).toISOString(),           entity: 'Summit Corp',          summary: 'Fetching invoice from email — matching vendor record…', status: 'active',    duration: '—'   },
    { id: 'df1-r1',  date: new Date(Date.now() - 5 * 60_000).toISOString(),           entity: 'Miller & Sons',        summary: 'Approved $4,250 — INV-0092 posted to QuickBooks',  status: 'completed', duration: '2.3s' },
    { id: 'df1-r2',  date: new Date(Date.now() - 2 * 3_600_000).toISOString(),        entity: 'Apex Tech',            summary: 'Approved $12,500 — INV-0091 posted to QuickBooks', status: 'completed', duration: '1.8s' },
    { id: 'df1-r3',  date: new Date(Date.now() - 5 * 3_600_000).toISOString(),        entity: 'Summit Corp',          summary: 'Approved $3,200 — INV-0090 posted to QuickBooks',  status: 'completed', duration: '2.1s' },
    { id: 'df1-r4',  date: new Date(Date.now() - 1 * 86_400_000).toISOString(),       entity: 'Harbor View LLC',      summary: 'Approved $8,900 — INV-0089 posted to QuickBooks',  status: 'completed', duration: '1.9s' },
    { id: 'df1-r5',  date: new Date(Date.now() - 1.5 * 86_400_000).toISOString(),     entity: 'Riverside Properties', summary: 'Approved $2,800 — INV-0088 posted to QuickBooks',  status: 'completed', duration: '2.5s' },
    { id: 'df1-r6',  date: new Date(Date.now() - 2 * 86_400_000).toISOString(),       entity: 'Northgate Supply',     summary: 'Flagged duplicate — sent to inbox for manual review', status: 'failed',    duration: '3.1s' },
    { id: 'df1-r7',  date: new Date(Date.now() - 3 * 86_400_000).toISOString(),       entity: 'Miller & Sons',        summary: 'Approved $6,700 — INV-0087 posted to QuickBooks',  status: 'completed', duration: '1.7s' },
    { id: 'df1-r8',  date: new Date(Date.now() - 4 * 86_400_000).toISOString(),       entity: 'Apex Tech',            summary: 'Approved $4,100 — INV-0086 posted to QuickBooks',  status: 'completed', duration: '2.0s' },
    { id: 'df1-r9',  date: new Date(Date.now() - 5 * 86_400_000).toISOString(),       entity: 'Summit Corp',          summary: 'Approved $9,400 — INV-0085 posted to QuickBooks',  status: 'completed', duration: '1.6s' },
    { id: 'df1-r10', date: new Date(Date.now() - 6 * 86_400_000).toISOString(),       entity: 'Harbor View LLC',      summary: 'Approved $1,200 — INV-0084 posted to QuickBooks',  status: 'completed', duration: '2.2s' },
    { id: 'df1-r11', date: new Date(Date.now() - 7 * 86_400_000).toISOString(),       entity: 'Northgate Supply',     summary: 'Approved $5,600 — INV-0083 posted to QuickBooks',  status: 'completed', duration: '1.9s' },
    { id: 'df1-r12', date: new Date(Date.now() - 8 * 86_400_000).toISOString(),       entity: 'Riverside Properties', summary: 'Approved $3,800 — INV-0082 posted to QuickBooks',  status: 'completed', duration: '2.1s' },
    { id: 'df1-r13', date: new Date(Date.now() - 10 * 86_400_000).toISOString(),      entity: 'Miller & Sons',        summary: 'Approved $7,200 — INV-0081 posted to QuickBooks',  status: 'completed', duration: '1.8s' },
    { id: 'df1-r14', date: new Date(Date.now() - 12 * 86_400_000).toISOString(),      entity: 'Apex Tech',            summary: 'Approved $4,900 — INV-0080 posted to QuickBooks',  status: 'completed', duration: '2.3s' },
  ],
  'df-2': [
    { id: 'df2-r0', date: new Date(Date.now() - 30 * 1_000).toISOString(),            entity: 'Clearwater Corp',     summary: 'Queued — waiting to start onboarding sequence',     status: 'pending',   duration: '—'   },
    { id: 'df2-r1', date: new Date(Date.now() - 22 * 60_000).toISOString(),           entity: 'Greenfield Dental',   summary: 'Sending welcome email — collecting W-9 and documents…', status: 'active', duration: '—'   },
    { id: 'df2-r2', date: new Date(Date.now() - 3 * 86_400_000).toISOString(),        entity: 'Harbor Realty Co.',   summary: 'Welcome email sent, CRM record created',            status: 'completed', duration: '3.8s' },
    { id: 'df2-r3', date: new Date(Date.now() - 5 * 86_400_000).toISOString(),        entity: 'Apex Ventures',       summary: 'Welcome email sent, document request pending',      status: 'completed', duration: '3.1s' },
    { id: 'df2-r4', date: new Date(Date.now() - 7 * 86_400_000).toISOString(),        entity: 'Summit Medical',      summary: 'Welcome email sent, CRM record created',            status: 'completed', duration: '4.0s' },
    { id: 'df2-r5', date: new Date(Date.now() - 9 * 86_400_000).toISOString(),        entity: 'Northbridge LLC',     summary: 'Welcome email sent, insurance certificate collected', status: 'completed', duration: '3.5s' },
    { id: 'df2-r6', date: new Date(Date.now() - 11 * 86_400_000).toISOString(),       entity: 'Riverside Auto',      summary: 'Welcome email sent, CRM record created',            status: 'completed', duration: '3.9s' },
    { id: 'df2-r7', date: new Date(Date.now() - 15 * 86_400_000).toISOString(),       entity: 'Pacific Services',    summary: 'Welcome email sent, documents collected',           status: 'completed', duration: '4.1s' },
    { id: 'df2-r8', date: new Date(Date.now() - 18 * 86_400_000).toISOString(),       entity: 'Metro Consulting',    summary: 'Welcome email sent, CRM record created',            status: 'completed', duration: '3.7s' },
    { id: 'df2-r9', date: new Date(Date.now() - 22 * 86_400_000).toISOString(),       entity: 'Harbor Legal',        summary: 'Welcome email sent, NDA and W-9 collected',         status: 'completed', duration: '4.3s' },
  ],
  'df-3': [
    { id: 'df3-r0', date: new Date(Date.now() - 2 * 60_000).toISOString(),            entity: 'Summit Corp',              summary: 'Sending NDA via DocuSign — tracking delivery…',          status: 'active',    duration: '—'   },
    { id: 'df3-r1', date: new Date(Date.now() - 45 * 60_000).toISOString(),           entity: 'Apex Ventures',            summary: 'Contract sent — awaiting signature (reminder scheduled)', status: 'pending',   duration: '—'   },
    { id: 'df3-r2', date: new Date(Date.now() - 1 * 86_400_000).toISOString(),        entity: 'Miller & Sons',            summary: 'MSA signed and filed to /Contracts/2026',               status: 'completed', duration: '5.2s' },
    { id: 'df3-r3', date: new Date(Date.now() - 2 * 86_400_000).toISOString(),        entity: 'Harbor View LLC',          summary: 'Signature reminder #3 sent — no response after 7 days',  status: 'failed',    duration: '2.1s' },
    { id: 'df3-r4', date: new Date(Date.now() - 5 * 86_400_000).toISOString(),        entity: 'Summit Corp',              summary: 'Service agreement signed and filed',                     status: 'completed', duration: '4.8s' },
    { id: 'df3-r5', date: new Date(Date.now() - 8 * 86_400_000).toISOString(),        entity: 'Northgate Supply',         summary: 'NDA signed and filed to /Contracts/2026',               status: 'completed', duration: '3.9s' },
    { id: 'df3-r6', date: new Date(Date.now() - 12 * 86_400_000).toISOString(),       entity: 'Riverside Properties',    summary: 'Lease agreement signed and filed',                      status: 'completed', duration: '4.3s' },
  ],
  'df-4': [
    { id: 'df4-r0a', date: new Date(Date.now() - 2 * 86_400_000).toISOString(),       entity: 'Dave Mitchell',      summary: 'Awaiting manager approval — 2 days overdue',   status: 'overdue',   duration: '—'   },
    { id: 'df4-r0b', date: new Date(Date.now() - 2 * 86_400_000).toISOString(),       entity: 'Marcus Torres',      summary: 'Awaiting manager approval — overtime flagged, 2 days overdue', status: 'overdue', duration: '—' },
    { id: 'df4-r1', date: new Date(Date.now() - 3 * 3_600_000).toISOString(),         entity: 'All employees (12)', summary: 'Approved 8 timesheets, 0 overtime',             status: 'completed', duration: '6.1s' },
    { id: 'df4-r2', date: new Date(Date.now() - 7 * 86_400_000).toISOString(),        entity: 'All employees (12)', summary: 'Approved 11 timesheets, 2 overtime flagged',    status: 'completed', duration: '7.3s' },
    { id: 'df4-r3', date: new Date(Date.now() - 14 * 86_400_000).toISOString(),       entity: 'All employees (11)', summary: 'Approved 10 timesheets, 0 overtime',            status: 'completed', duration: '5.9s' },
    { id: 'df4-r4', date: new Date(Date.now() - 21 * 86_400_000).toISOString(),       entity: 'All employees (11)', summary: 'Approved 9 timesheets, 1 overtime flagged',     status: 'completed', duration: '6.4s' },
    { id: 'df4-r5', date: new Date(Date.now() - 28 * 86_400_000).toISOString(),       entity: 'All employees (10)', summary: 'Approved 10 timesheets, 0 overtime',            status: 'completed', duration: '5.7s' },
  ],
  'df-5': [
    { id: 'df5-r1', date: new Date(Date.now() - 5 * 3_600_000).toISOString(),         entity: 'Sarah Chen (Unit 4B)',      summary: 'Reminder sent 60 days out, renewal agreement collected',   status: 'completed', duration: '3.2s' },
    { id: 'df5-r2', date: new Date(Date.now() - 4 * 86_400_000).toISOString(),        entity: 'James Wu (Unit 7A)',        summary: 'Reminder sent 60 days out, renewal agreement collected',   status: 'completed', duration: '2.9s' },
    { id: 'df5-r3', date: new Date(Date.now() - 8 * 86_400_000).toISOString(),        entity: 'Maria Santos (Unit 2C)',    summary: 'Reminder sent 60 days out, renewal agreement collected',   status: 'completed', duration: '3.4s' },
    { id: 'df5-r4', date: new Date(Date.now() - 12 * 86_400_000).toISOString(),       entity: 'David Park (Unit 1A)',      summary: 'Reminder sent, renewal agreement collected',               status: 'completed', duration: '3.1s' },
    { id: 'df5-r5', date: new Date(Date.now() - 18 * 86_400_000).toISOString(),       entity: 'Emma Chen (Unit 3D)',       summary: 'Reminder sent, renewal agreement collected',               status: 'completed', duration: '2.8s' },
    { id: 'df5-r6', date: new Date(Date.now() - 22 * 86_400_000).toISOString(),       entity: 'Tom Rivera (Unit 5B)',      summary: 'Reminder sent, renewal agreement collected',               status: 'completed', duration: '3.5s' },
    { id: 'df5-r7', date: new Date(Date.now() - 28 * 86_400_000).toISOString(),       entity: 'Lisa Johnson (Unit 6C)',    summary: 'Reminder sent, renewal agreement collected',               status: 'completed', duration: '3.0s' },
  ],
  'df-7': [
    { id: 'df7-r1', date: new Date(Date.now() - 2 * 3_600_000).toISOString(),         entity: 'Unit 4B — Plumbing',       summary: "Vendor portal unreachable — retry scheduled in 1h",       status: 'failed',    duration: '8.1s' },
    { id: 'df7-r2', date: new Date(Date.now() - 1 * 86_400_000).toISOString(),        entity: 'Unit 2A — HVAC',           summary: 'Work order #WO-0041 sent to Fix-It Fast HVAC',            status: 'completed', duration: '3.3s' },
    { id: 'df7-r3', date: new Date(Date.now() - 3 * 86_400_000).toISOString(),        entity: 'Unit 7C — Electrical',     summary: 'Work order #WO-0040 sent to Bright Spark Electric',       status: 'completed', duration: '2.9s' },
    { id: 'df7-r4', date: new Date(Date.now() - 5 * 86_400_000).toISOString(),        entity: 'Common Area — Lobby',      summary: 'Work order #WO-0039 sent to ProClean Services',           status: 'completed', duration: '3.1s' },
    { id: 'df7-r5', date: new Date(Date.now() - 9 * 86_400_000).toISOString(),        entity: 'Unit 1D — Appliance',      summary: 'Work order #WO-0038 sent to Apex Appliance Repair',       status: 'completed', duration: '2.7s' },
  ],
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string) {
  if (!dateStr) return '—'
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return `${Math.floor(days / 30)}mo ago`
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function FlowRunsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: flowId } = await params
  const isDemo = flowId.startsWith('df-')

  let flowInfo: FlowInfo
  let runs: RunEntry[]

  if (isDemo) {
    const demo = DEMO_FLOWS[flowId]
    if (!demo) {
      return (
        <div className="min-h-screen page-gradient">
          <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
            <BackLink defaultHref="/flows" defaultLabel="Workspaces" className="inline-flex items-center gap-1 text-[13px] text-text-tertiary hover:text-text-primary mb-6 transition-colors" />
            <p className="text-text-secondary">Flow not found.</p>
          </div>
        </div>
      )
    }
    flowInfo = demo
    runs = DEMO_RUNS[flowId] ?? []
  } else {
    const supabase = await createServerSupabaseClient()

    const { data: flow } = await supabase
      .from('flows')
      .select('name, description, status')
      .eq('id', flowId)
      .single() as { data: { name: string; description: string | null; status: string } | null }

    if (!flow) {
      return (
        <div className="min-h-screen page-gradient">
          <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
            <BackLink defaultHref="/flows" defaultLabel="Workspaces" className="inline-flex items-center gap-1 text-[13px] text-text-tertiary hover:text-text-primary mb-6 transition-colors" />
            <p className="text-text-secondary">Flow not found.</p>
          </div>
        </div>
      )
    }

    type RunRow = import('@/lib/supabase/types').Database['public']['Tables']['job_runs']['Row']
    const { data: rawRuns } = await supabase
      .from('job_runs')
      .select('*')
      .eq('flow_id', flowId)
      .order('created_at', { ascending: false })
      .limit(50)
    const dbRuns = (rawRuns ?? []) as RunRow[]

    const successCount = dbRuns.filter(r => r.status === 'completed').length
    const failCount    = dbRuns.filter(r => r.status === 'failed').length

    flowInfo = {
      name:         flow.name,
      description:  flow.description ?? '',
      health:       flow.status === 'active' ? 'healthy' : flow.status === 'paused' ? 'paused' : 'setup_needed',
      totalRuns:    dbRuns.length,
      successCount,
      failCount,
      lastRunAt:    dbRuns[0]?.created_at ?? '',
    }

    runs = dbRuns.map(r => ({
      id:       r.id,
      date:     r.created_at,
      entity:   (r.payload as Record<string, unknown>)?.entity as string ?? r.job_type,
      summary:  r.error ?? ((r.result as Record<string, unknown>)?.summary as string) ?? '',
      status:   r.status as RunEntry['status'],
      duration: r.started_at && r.completed_at
        ? ((new Date(r.completed_at).getTime() - new Date(r.started_at).getTime()) / 1000).toFixed(1) + 's'
        : '—',
    }))
  }

  const { totalRuns, successCount, failCount, lastRunAt } = flowInfo
  const successRate = totalRuns > 0 ? Math.round((successCount / totalRuns) * 100) : 0
  const health = HEALTH_STYLES[flowInfo.health] ?? HEALTH_STYLES.healthy

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">

        {/* Back nav */}
        <PageLabel label={flowInfo.name} />
        <BackLink defaultHref="/flows" defaultLabel="Workspaces" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <h1 className="text-2xl font-semibold text-text-primary">{flowInfo.name}</h1>
              <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${health.bg} ${health.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${health.dot}`} />
                {health.label}
              </span>
            </div>
            <p className="text-sm text-text-secondary">{flowInfo.description}</p>
          </div>
          <Link
            href={`/flows/${flowId}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-sunken transition-colors flex-shrink-0 shadow-sm"
          >
            <RiSettings4Line size={14} />
            Edit workflow
          </Link>
        </div>

        {/* Stats strip */}
        {totalRuns > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-surface rounded-xl border border-border-default px-4 py-3">
              <p className="text-[11px] text-text-tertiary mb-1">Total runs</p>
              <p className="text-[22px] font-semibold text-text-primary leading-none">{totalRuns}</p>
            </div>
            <div className="bg-surface rounded-xl border border-border-default px-4 py-3">
              <p className="text-[11px] text-text-tertiary mb-1">Success rate</p>
              <p className="text-[22px] font-semibold text-text-primary leading-none">{successRate}%</p>
            </div>
            <div className="bg-surface rounded-xl border border-border-default px-4 py-3">
              <p className="text-[11px] text-text-tertiary mb-1">Last run</p>
              <p className="text-[15px] font-medium text-text-primary leading-none mt-1">{timeAgo(lastRunAt)}</p>
            </div>
            <div className="bg-surface rounded-xl border border-border-default px-4 py-3">
              <p className="text-[11px] text-text-tertiary mb-1">Errors</p>
              <p className={`text-[22px] font-semibold leading-none ${failCount > 0 ? 'text-[var(--status-error)]' : 'text-text-primary'}`}>
                {failCount}
              </p>
            </div>
          </div>
        )}

        {/* Run list */}
        {runs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-default bg-surface py-20 px-8 text-center">
            <p className="text-[14px] font-medium text-text-secondary mb-1">No runs yet</p>
            <p className="text-[12px] text-text-tertiary mb-5">
              {flowInfo.health === 'setup_needed'
                ? 'Finish setting up this workflow to activate it.'
                : "This workflow hasn't been triggered yet."}
            </p>
            {flowInfo.health === 'setup_needed' && (
              <Link
                href={`/flows/${flowId}/edit`}
                className="rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-4 py-2 text-sm font-medium text-white shadow-md hover:brightness-110 transition-all"
              >
                Complete setup
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-surface rounded-xl border border-border-default overflow-hidden">
            {/* Table header */}
            <div className="px-5 h-10 border-b border-[#2C2824] bg-[#1C1917] grid gap-4 items-center"
                 style={{ gridTemplateColumns: '172px 1fr 150px 106px 28px' }}>
              <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">Date</span>
              <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">Details</span>
              <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">For</span>
              <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">Status</span>
              <span />
            </div>

            {/* Rows */}
            <div className="divide-y divide-border-subtle">
              {runs.map((run) => {
                const s = STATUS_CONFIG[run.status] ?? STATUS_CONFIG.queued
                const rowContent = (
                  <div
                    className="px-5 py-4 grid gap-4 items-center hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transition-colors group"
                    style={{ gridTemplateColumns: '172px 1fr 150px 106px 28px' }}
                  >
                    {/* Date */}
                    <div>
                      <p className="text-[13px] text-text-primary whitespace-nowrap">{formatDate(run.date)}</p>
                      <p className="text-[11px] text-text-tertiary mt-0.5">{timeAgo(run.date)}</p>
                    </div>

                    {/* Details / summary */}
                    <p className="text-[13px] text-text-secondary truncate">{run.summary}</p>

                    {/* Entity */}
                    <p className="text-[12px] text-text-tertiary truncate">{run.entity}</p>

                    {/* Status */}
                    <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full w-fit ${s.bg} ${s.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>

                    {/* Arrow */}
                    <RiArrowRightLine size={13} className="text-text-tertiary group-hover:text-text-primary transition-colors" />
                  </div>
                )

                return (
                  <Link key={run.id} href={`/flows/${flowId}/runs/${run.id}`}>
                    {rowContent}
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {isDemo && (
          <p className="text-[12px] text-text-tertiary mt-4">
            <span className="text-orange-600">Demo data</span> — showing sample execution history.
          </p>
        )}

      </div>
    </div>
  )
}
