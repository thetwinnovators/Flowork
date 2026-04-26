import { createServerSupabaseClient } from '@/lib/supabase/server'
import { WorkspacesClient } from './WorkspacesClient'
import type { FlowItem } from './FlowsClient'

// ── Rich demo flows ───────────────────────────────────────────────────────────

const DEMO_FLOWS: FlowItem[] = [
  {
    id: 'df-1', name: 'Invoice Approval',
    description: 'Approves incoming invoices and posts them to QuickBooks automatically.',
    status: 'active', version: 3, created_at: '2026-03-15T10:00:00Z',
    updated_at: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    trigger: 'Click to run', tools: ['Email', 'QuickBooks'], entity: 'All vendors',
    lastRunStatus: 'success', lastRunSummary: 'Approved $4,250 invoice for Miller & Sons',
    nextRun: 'When triggered', deliverable: 'Approved invoice',
    needsAttention: false, health: 'healthy',
    totalRuns: 14, successCount: 13, failCount: 1,
  },
  {
    id: 'df-2', name: 'New Client Onboarding',
    description: 'Sends welcome emails, collects documents, and updates your CRM for each new client.',
    status: 'active', version: 2, created_at: '2026-03-18T14:00:00Z',
    updated_at: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    trigger: 'Click to run', tools: ['Email', 'CRM'], entity: 'New clients',
    lastRunStatus: 'success', lastRunSummary: 'Onboarded Greenfield Dental',
    nextRun: 'When triggered', deliverable: 'Welcome packet + CRM record',
    needsAttention: false, health: 'healthy',
    totalRuns: 9, successCount: 9, failCount: 0,
  },
  {
    id: 'df-3', name: 'Document Review & Sign',
    description: 'Sends contracts for e-signature, tracks signing status, and files completed copies.',
    status: 'active', version: 1, created_at: '2026-03-20T09:00:00Z',
    updated_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    trigger: 'Click to run', tools: ['Email', 'DocuSign'], entity: 'Legal documents',
    lastRunStatus: 'pending', lastRunSummary: 'Waiting for signature from Apex Ventures',
    nextRun: 'When triggered', deliverable: 'Signed agreement',
    needsAttention: true, health: 'warning',
    totalRuns: 6, successCount: 4, failCount: 1,
  },
  {
    id: 'df-4', name: 'Timesheet Approval',
    description: 'Collects weekly timesheets every Monday, flags overtime, and routes for manager approval.',
    status: 'paused', version: 1, created_at: '2026-03-22T11:00:00Z',
    updated_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    trigger: 'Every Monday 9 AM', tools: ['Email'], entity: 'All employees',
    lastRunStatus: 'success', lastRunSummary: 'Approved 8 timesheets, 0 overtime',
    nextRun: 'Paused', deliverable: 'Approved timesheets',
    needsAttention: false, health: 'paused',
    totalRuns: 12, successCount: 12, failCount: 0,
  },
  {
    id: 'df-5', name: 'Lease Renewal',
    description: 'Sends renewal reminders 60 days before lease expiry and collects updated agreements.',
    status: 'active', version: 2, created_at: '2026-03-25T08:00:00Z',
    updated_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    trigger: 'Monthly on the 1st', tools: ['Email', 'Calendar'], entity: 'Tenants with expiring leases',
    lastRunStatus: 'success', lastRunSummary: 'Sent renewal to Sarah Chen (Unit 4B)',
    nextRun: 'May 1, 9 AM', deliverable: 'Renewal agreement',
    needsAttention: false, health: 'healthy',
    totalRuns: 7, successCount: 7, failCount: 0,
  },
  {
    id: 'df-6', name: 'Supplier Onboarding',
    description: 'Collects W-9, insurance certificates, and compliance documents from new suppliers.',
    status: 'draft', version: 0, created_at: '2026-04-02T16:00:00Z',
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    trigger: 'Not configured', tools: ['Email'], entity: 'New vendors',
    lastRunStatus: null, lastRunSummary: 'Never run — finish setup to activate',
    nextRun: null, deliverable: 'Compliance packet',
    needsAttention: true, health: 'setup_needed',
  },
  {
    id: 'df-7', name: 'Maintenance Request',
    description: 'Logs tenant repair requests, assigns the right vendor, and tracks until resolution.',
    status: 'active', version: 1, created_at: '2026-04-05T10:00:00Z',
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    trigger: 'Click to run', tools: ['Email'], entity: 'Tenants & vendors',
    lastRunStatus: 'failed', lastRunSummary: "Couldn't reach vendor portal — will retry",
    nextRun: 'When triggered', deliverable: 'Work order',
    needsAttention: true, health: 'failing',
    totalRuns: 5, successCount: 4, failCount: 1,
  },
  {
    id: 'df-8', name: 'Returns Processing',
    description: 'Processes return requests, issues refunds, and notifies the warehouse to restock.',
    status: 'draft', version: 0, created_at: '2026-04-08T12:00:00Z',
    updated_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    trigger: 'Not configured', tools: ['Email'], entity: 'Customers',
    lastRunStatus: null, lastRunSummary: 'Never run — finish setup to activate',
    nextRun: null, deliverable: 'Refund confirmation',
    needsAttention: true, health: 'setup_needed',
  },
]

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function FlowsPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>
}) {
  const params = await searchParams
  const isDemo = params.demo === '1'

  let flows: FlowItem[]

  if (isDemo) {
    flows = DEMO_FLOWS
  } else {
    const supabase = await createServerSupabaseClient()
    const { data: rawFlows } = await supabase
      .from('flows')
      .select('id, name, description, status, version, created_at, updated_at')
      .neq('status', 'archived')
      .order('updated_at', { ascending: false })
    flows = (rawFlows ?? []) as FlowItem[]
  }

  return <WorkspacesClient flows={flows} isDemo={isDemo} />
}
