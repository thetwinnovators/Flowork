// workers/handlers/intelligenceScanHandler.ts
import type { Job } from 'bullmq'
import { createClient } from '@supabase/supabase-js'
import { maskRecord } from '../../src/lib/logs/maskSensitive'

// Service-role Supabase client — bypasses RLS to scan all tenants
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

// ── Types ─────────────────────────────────────────────────────────────────────

interface SuggestionDraft {
  tenantId: string
  type: 'pattern_observed' | 'permission_request' | 'action_ready'
  title: string
  description: string
  explanation: string
  suggestedAction: string
  confidence: number
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  flowId?: string
  relatedEntity?: string
  sourceEventIds: string[]
  expiresAt: string  // ISO — always now() + 30 days
}

const EXPIRES_IN_MS = 30 * 24 * 60 * 60 * 1000  // 30 days

function expiresAt(): string {
  return new Date(Date.now() + EXPIRES_IN_MS).toISOString()
}

// ── Rule 1: Repeated manual trigger ──────────────────────────────────────────
// Flow triggered 5+ times manually in 30 days with no schedule card

async function ruleRepeatedManualTrigger(tenantId: string): Promise<SuggestionDraft[]> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: runs } = await (supabase as any)
    .from('job_runs')
    .select('flow_id, id')
    .eq('tenant_id', tenantId)
    .eq('job_type', 'api_task')
    .eq('status', 'completed')
    .gte('created_at', thirtyDaysAgo)

  if (!runs?.length) return []

  // Group run IDs by flow
  const countByFlow = new Map<string, string[]>()
  for (const run of runs as { flow_id: string; id: string }[]) {
    if (!run.flow_id) continue
    const ids = countByFlow.get(run.flow_id) ?? []
    ids.push(run.id)
    countByFlow.set(run.flow_id, ids)
  }

  const drafts: SuggestionDraft[] = []

  for (const [flowId, runIds] of countByFlow.entries()) {
    if (runIds.length < 5) continue

    // Skip if flow already has a schedule trigger card
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: scheduleCards } = await (supabase as any)
      .from('flow_cards')
      .select('id')
      .eq('flow_id', flowId)
      .eq('type', 'trigger')
      .eq('card_kind', 'schedule')
      .limit(1)

    if (scheduleCards?.length) continue

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: flow } = await (supabase as any)
      .from('flows')
      .select('name')
      .eq('id', flowId)
      .single()

    const confidence = Math.min(1.0, runIds.length / 10)
    const flowName = (flow as { name: string } | null)?.name ?? 'A flow'

    drafts.push({
      tenantId,
      type: 'pattern_observed',
      title: 'Repeated manual trigger detected',
      description: `"${flowName}" has been triggered manually ${runIds.length} times in the last 30 days.`,
      explanation: `Because you've run this flow ${runIds.length} times manually this month, scheduling it could save you time.`,
      suggestedAction: 'Schedule this flow to run automatically',
      confidence,
      riskLevel: 'low',
      flowId,
      relatedEntity: flowId,
      sourceEventIds: runIds.slice(0, 10),
      expiresAt: expiresAt(),
    })
  }

  return drafts
}

// ── Rule 2: Invoice approval pattern ─────────────────────────────────────────
// Same client name appears on 3+ paid invoices in 30 days

async function ruleInvoiceApprovalPattern(tenantId: string): Promise<SuggestionDraft[]> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: invoices } = await (supabase as any)
    .from('invoices')
    .select('id, client_name')
    .eq('tenant_id', tenantId)
    .eq('status', 'paid')
    .gte('created_at', thirtyDaysAgo)

  if (!invoices?.length) return []

  const countByClient = new Map<string, string[]>()
  for (const inv of invoices as { id: string; client_name: string }[]) {
    const ids = countByClient.get(inv.client_name) ?? []
    ids.push(inv.id)
    countByClient.set(inv.client_name, ids)
  }

  const drafts: SuggestionDraft[] = []

  for (const [clientName, invoiceIds] of countByClient.entries()) {
    if (invoiceIds.length < 3) continue
    const confidence = Math.min(1.0, invoiceIds.length / 8)

    drafts.push({
      tenantId,
      type: 'pattern_observed',
      title: 'Recurring invoice pattern',
      description: `You've successfully processed ${invoiceIds.length} paid invoices for ${clientName} in the last 30 days.`,
      explanation: `Because invoices from ${clientName} have been completed ${invoiceIds.length} times without issues, you could automate approvals.`,
      suggestedAction: 'Approve invoices from this client automatically going forward',
      confidence,
      riskLevel: 'low',
      relatedEntity: clientName,
      sourceEventIds: invoiceIds.slice(0, 10),
      expiresAt: expiresAt(),
    })
  }

  return drafts
}

// ── Rule 3: Stalled document collection ──────────────────────────────────────
// doc_collection_request open 7+ days with zero submissions

async function ruleStalledDocCollection(tenantId: string): Promise<SuggestionDraft[]> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: requests } = await (supabase as any)
    .from('doc_collection_requests')
    .select('id, name')
    .eq('tenant_id', tenantId)
    .eq('status', 'open')
    .lt('created_at', sevenDaysAgo)

  if (!requests?.length) return []

  const drafts: SuggestionDraft[] = []

  for (const req of requests as { id: string; name: string }[]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count } = await (supabase as any)
      .from('doc_collection_submissions')
      .select('*', { count: 'exact', head: true })
      .eq('request_id', req.id)
      .eq('tenant_id', tenantId)

    if ((count ?? 0) > 0) continue

    drafts.push({
      tenantId,
      type: 'action_ready',
      title: 'Stalled document collection',
      description: `"${req.name}" has been open for over 7 days with no submissions received.`,
      explanation: `Because no documents have been submitted in 7+ days, a follow-up reminder may help.`,
      suggestedAction: 'Send a follow-up reminder to the contact',
      confidence: 0.70,
      riskLevel: 'low',
      relatedEntity: req.name,
      sourceEventIds: [req.id],
      expiresAt: expiresAt(),
    })
  }

  return drafts
}

// ── Rule 4: Overdue invoice, no reminder sent ─────────────────────────────────

async function ruleOverdueInvoiceNoReminder(tenantId: string): Promise<SuggestionDraft[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: overdueInvoices } = await (supabase as any)
    .from('invoices')
    .select('id, client_name')
    .eq('tenant_id', tenantId)
    .eq('status', 'overdue')

  if (!overdueInvoices?.length) return []

  const drafts: SuggestionDraft[] = []

  for (const invoice of overdueInvoices as { id: string; client_name: string }[]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count } = await (supabase as any)
      .from('payment_reminders')
      .select('*', { count: 'exact', head: true })
      .eq('invoice_id', invoice.id)
      .eq('tenant_id', tenantId)

    if ((count ?? 0) > 0) continue

    drafts.push({
      tenantId,
      type: 'action_ready',
      title: 'Overdue invoice, no reminder sent',
      description: `An invoice for ${invoice.client_name} is overdue and no payment reminder has been sent yet.`,
      explanation: `Because this invoice has been overdue with no follow-up, starting a reminder sequence now may help recover payment.`,
      suggestedAction: 'Start the payment reminder sequence for this invoice',
      confidence: 0.80,
      riskLevel: 'low',
      relatedEntity: invoice.client_name,
      sourceEventIds: [invoice.id],
      expiresAt: expiresAt(),
    })
  }

  return drafts
}

// ── Rule 5: Subcontractor COI gap ────────────────────────────────────────────
// Subcontractor added 3+ days ago with no linked COI request

async function ruleSubcontractorCoiGap(tenantId: string): Promise<SuggestionDraft[]> {
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: subs } = await (supabase as any)
    .from('subcontractors')
    .select('id, name')
    .eq('tenant_id', tenantId)
    .lt('created_at', threeDaysAgo)

  if (!subs?.length) return []

  const drafts: SuggestionDraft[] = []

  for (const sub of subs as { id: string; name: string }[]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count } = await (supabase as any)
      .from('coi_requests')
      .select('*', { count: 'exact', head: true })
      .eq('subcontractor_id', sub.id)
      .eq('tenant_id', tenantId)

    if ((count ?? 0) > 0) continue

    drafts.push({
      tenantId,
      type: 'permission_request',
      title: 'Missing COI for subcontractor',
      description: `${sub.name} was added 3+ days ago but has no Certificate of Insurance on file.`,
      explanation: `Because ${sub.name} has no COI request linked, you may be exposed to liability risk.`,
      suggestedAction: 'Request their certificate of insurance',
      confidence: 0.65,
      riskLevel: 'low',
      relatedEntity: sub.name,
      sourceEventIds: [sub.id],
      expiresAt: expiresAt(),
    })
  }

  return drafts
}

// ── Rule 6: Flow health degradation ──────────────────────────────────────────
// Flow with 8+ runs in 7 days and >25% failure rate

async function ruleFlowHealthDegradation(tenantId: string): Promise<SuggestionDraft[]> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: runs } = await (supabase as any)
    .from('job_runs')
    .select('flow_id, status, id')
    .eq('tenant_id', tenantId)
    .gte('created_at', sevenDaysAgo)
    .in('status', ['completed', 'failed'])

  if (!runs?.length) return []

  const byFlow = new Map<string, { total: number; failed: number; failedIds: string[] }>()

  for (const run of runs as { flow_id: string; status: string; id: string }[]) {
    if (!run.flow_id) continue
    const stats = byFlow.get(run.flow_id) ?? { total: 0, failed: 0, failedIds: [] }
    stats.total++
    if (run.status === 'failed') {
      stats.failed++
      stats.failedIds.push(run.id)
    }
    byFlow.set(run.flow_id, stats)
  }

  const drafts: SuggestionDraft[] = []

  for (const [flowId, stats] of byFlow.entries()) {
    if (stats.total < 8) continue
    const failRate = stats.failed / stats.total
    if (failRate <= 0.25) continue

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: flow } = await (supabase as any)
      .from('flows')
      .select('name')
      .eq('id', flowId)
      .single()

    const confidence = Math.min(1.0, failRate * 2)
    const riskLevel: 'medium' | 'high' = failRate < 0.50 ? 'medium' : 'high'
    const flowName = (flow as { name: string } | null)?.name ?? 'A flow'

    drafts.push({
      tenantId,
      type: 'pattern_observed',
      title: 'Flow health degradation detected',
      description: `"${flowName}" has failed ${stats.failed} of ${stats.total} runs in the last 7 days (${Math.round(failRate * 100)}% failure rate).`,
      explanation: `Because this flow has been failing more than 25% of the time, it may need attention before it gets worse.`,
      suggestedAction: "Review this flow — it's been failing more than usual",
      confidence,
      riskLevel,
      flowId,
      relatedEntity: flowId,
      sourceEventIds: stats.failedIds.slice(0, 10),
      expiresAt: expiresAt(),
    })
  }

  return drafts
}

// ── Upsert logic ──────────────────────────────────────────────────────────────

async function upsertSuggestion(draft: SuggestionDraft): Promise<void> {
  // Below threshold — store nothing
  if (draft.confidence < 0.40) return

  // Check for an existing pending/snoozed suggestion with the same dedup key
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existing } = await (supabase as any)
    .from('intelligence_suggestions')
    .select('id')
    .eq('tenant_id', draft.tenantId)
    .eq('type', draft.type)
    .eq('related_entity', draft.relatedEntity ?? '')
    .in('status', ['pending', 'snoozed'])
    .maybeSingle()

  if (existing) {
    // Update confidence + evidence — do not reset status or snoozed_until
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from('intelligence_suggestions')
      .update({
        confidence: draft.confidence,
        description: draft.description,
        explanation: draft.explanation,
        source_event_ids: draft.sourceEventIds,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)
  } else {
    // Insert new suggestion
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from('intelligence_suggestions')
      .insert({
        tenant_id: draft.tenantId,
        type: draft.type,
        title: draft.title,
        description: draft.description,
        explanation: draft.explanation,
        suggested_action: draft.suggestedAction,
        confidence: draft.confidence,
        risk_level: draft.riskLevel,
        flow_id: draft.flowId ?? null,
        related_entity: draft.relatedEntity ?? null,
        source_event_ids: draft.sourceEventIds,
        expires_at: draft.expiresAt,
      })
  }
}

// ── Main handler ──────────────────────────────────────────────────────────────

export async function intelligenceScanHandler(_job: Job) {
  console.log('[IntelligenceScan] Starting scan...')

  // Fetch all tenant IDs (service role — no RLS restriction)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: tenants, error: tenantsError } = await (supabase as any)
    .from('tenants')
    .select('id')

  if (tenantsError) {
    console.error(
      '[IntelligenceScan] Failed to fetch tenants:',
      maskRecord({ message: tenantsError.message })
    )
    throw tenantsError
  }

  const tenantIds: string[] = ((tenants ?? []) as { id: string }[]).map((t) => t.id)
  let totalDrafts = 0

  for (const tenantId of tenantIds) {
    try {
      // Run all 6 rules in parallel for this tenant
      const ruleResults = await Promise.all([
        ruleRepeatedManualTrigger(tenantId),
        ruleInvoiceApprovalPattern(tenantId),
        ruleStalledDocCollection(tenantId),
        ruleOverdueInvoiceNoReminder(tenantId),
        ruleSubcontractorCoiGap(tenantId),
        ruleFlowHealthDegradation(tenantId),
      ])

      const drafts = ruleResults.flat()
      totalDrafts += drafts.length

      // Upsert each qualifying draft (sequential to avoid unique index races)
      for (const draft of drafts) {
        await upsertSuggestion(draft)
      }
    } catch (err) {
      // One tenant failure must not abort the whole scan
      console.error(
        `[IntelligenceScan] Error scanning tenant ${tenantId}:`,
        maskRecord(err instanceof Error ? { message: err.message } : { error: String(err) })
      )
    }
  }

  // Expiry cleanup — mark stale suggestions as expired
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any)
    .from('intelligence_suggestions')
    .update({ status: 'expired', updated_at: new Date().toISOString() })
    .in('status', ['pending', 'snoozed'])
    .lt('expires_at', new Date().toISOString())

  console.log(
    `[IntelligenceScan] Scan complete. ${totalDrafts} drafts generated across ${tenantIds.length} tenants.`
  )

  return { totalDrafts, tenantCount: tenantIds.length }
}
