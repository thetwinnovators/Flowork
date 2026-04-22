# FlowMap Intelligence Suggestions — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `intelligence_suggestions` table, a BullMQ detection worker with 6 SQL rules, three API routes (GET/approve/dismiss), a global floating chat widget that slides up from the bottom-right on all authenticated pages, and a System Requests inbox section in the Workspaces page.

**Architecture:** PostgreSQL table stores suggestions with full lifecycle status. A BullMQ repeatable job runs 6 SQL detection rules hourly across all tenants and upserts suggestions. Three API routes (GET, approve, dismiss) gate all mutations behind session auth. Two UI surfaces consume the same endpoint: a fixed-position chat widget in `(app)/layout.tsx` and a collapsible inbox section above the tab bar in `WorkspacesClient.tsx`.

**Tech Stack:** Next.js 15 App Router, TypeScript, Supabase (PostgreSQL + RLS), BullMQ, Tailwind CSS v4, `@remixicon/react`

**Spec:** `docs/superpowers/specs/2026-04-22-flowmap-intelligence-suggestions-design.md`

---

## File Map

### New files
| Path | Purpose |
|------|---------|
| `supabase/migrations/002_intelligence_suggestions.sql` | Table DDL, indexes, RLS policies, updated_at trigger |
| `src/lib/intelligence/suggestions.ts` | Shared TS types + client-side fetch helpers |
| `src/app/api/intelligence/suggestions/route.ts` | GET endpoint |
| `src/app/api/intelligence/suggestions/[id]/approve/route.ts` | POST approve |
| `src/app/api/intelligence/suggestions/[id]/dismiss/route.ts` | POST dismiss |
| `workers/handlers/intelligenceScanHandler.ts` | Detection rules + upsert logic |
| `src/components/intelligence/IntelligenceChatWidget.tsx` | Global fixed-position chat widget |

### Modified files
| Path | Change |
|------|--------|
| `workers/index.ts` | Add `intelligence_scan` case + repeatable cron registration |
| `src/app/(app)/layout.tsx` | Mount `<IntelligenceChatWidget />` before `</TourProvider>` |
| `src/app/(app)/flows/WorkspacesClient.tsx` | Add System Requests section above tab bar |

---

## Task 1: Database Migration

**Files:**
- Create: `supabase/migrations/002_intelligence_suggestions.sql`

- [ ] **Step 1: Create the migration file**

```sql
-- supabase/migrations/002_intelligence_suggestions.sql
-- ============================================================================
-- Intelligence Suggestions
-- ============================================================================

CREATE TABLE intelligence_suggestions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Classification
  type             text NOT NULL CHECK (type IN (
                     'pattern_observed',
                     'permission_request',
                     'action_ready'
                   )),

  -- Display content (plain English)
  title            text NOT NULL,
  description      text NOT NULL,
  explanation      text NOT NULL,
  suggested_action text NOT NULL,

  -- Intelligence scores
  confidence       numeric NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  risk_level       text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),

  -- Lifecycle
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN (
                     'pending',
                     'approved',
                     'dismissed',
                     'snoozed',
                     'acted_on',
                     'expired'
                   )),

  -- Context links
  flow_id          uuid REFERENCES flows(id) ON DELETE SET NULL,
  related_entity   text,
  source_event_ids jsonb NOT NULL DEFAULT '[]',

  -- Timing
  snoozed_until    timestamptz,
  expires_at       timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Covering index: fetch pending suggestions sorted by confidence per tenant
CREATE INDEX idx_intelligence_suggestions_tenant
  ON intelligence_suggestions(tenant_id, status, confidence DESC);

-- Index for flow-scoped lookups
CREATE INDEX idx_intelligence_suggestions_flow
  ON intelligence_suggestions(flow_id)
  WHERE flow_id IS NOT NULL;

-- Dedup: one active suggestion per (tenant, type, entity)
CREATE UNIQUE INDEX idx_intelligence_suggestions_dedup
  ON intelligence_suggestions(tenant_id, type, related_entity)
  WHERE status IN ('pending', 'snoozed');

-- RLS
ALTER TABLE intelligence_suggestions ENABLE ROW LEVEL SECURITY;

-- Tenants can read their own suggestions
CREATE POLICY "suggestions_select" ON intelligence_suggestions
  FOR SELECT USING (tenant_id = auth.tenant_id());

-- Tenants can update status fields (approve/dismiss/snooze) on their own rows
-- Service role bypasses RLS for worker inserts
CREATE POLICY "suggestions_update" ON intelligence_suggestions
  FOR UPDATE USING (tenant_id = auth.tenant_id());

-- updated_at trigger (reuses existing function from 001_foundation.sql)
CREATE TRIGGER intelligence_suggestions_updated_at
  BEFORE UPDATE ON intelligence_suggestions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

- [ ] **Step 2: Verify TypeScript compiles (no schema-aware errors yet — just confirm no syntax errors)**

```bash
cd C:\Users\JenoU\Desktop\AutoFlow
npx tsc --noEmit --pretty 2>&1 | head -30
```

Expected: zero new errors (pre-existing errors in other files are fine — look only for new ones)

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/002_intelligence_suggestions.sql
git commit -m "feat: add intelligence_suggestions table with RLS and dedup index"
```

---

## Task 2: Shared TypeScript Types + Fetch Helpers

**Files:**
- Create: `src/lib/intelligence/suggestions.ts`

This module provides: camelCase TypeScript types, a mapping function from DB snake_case rows, and three client-side fetch helpers used by both UI components.

- [ ] **Step 1: Create the file**

```typescript
// src/lib/intelligence/suggestions.ts

export type SuggestionType = 'pattern_observed' | 'permission_request' | 'action_ready'
export type SuggestionStatus = 'pending' | 'approved' | 'dismissed' | 'snoozed' | 'acted_on' | 'expired'
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

export interface IntelligenceSuggestion {
  id: string
  tenantId: string
  type: SuggestionType
  title: string
  description: string
  explanation: string
  suggestedAction: string
  confidence: number
  riskLevel: RiskLevel
  status: SuggestionStatus
  flowId: string | null
  relatedEntity: string | null
  sourceEventIds: string[]
  snoozedUntil: string | null
  expiresAt: string | null
  createdAt: string
  updatedAt: string
}

// DB row shape as returned by Supabase (snake_case)
interface SuggestionRow {
  id: string
  tenant_id: string
  type: SuggestionType
  title: string
  description: string
  explanation: string
  suggested_action: string
  confidence: number
  risk_level: RiskLevel
  status: SuggestionStatus
  flow_id: string | null
  related_entity: string | null
  source_event_ids: string[]
  snoozed_until: string | null
  expires_at: string | null
  created_at: string
  updated_at: string
}

export function mapSuggestionRow(row: SuggestionRow): IntelligenceSuggestion {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    type: row.type,
    title: row.title,
    description: row.description,
    explanation: row.explanation,
    suggestedAction: row.suggested_action,
    confidence: row.confidence,
    riskLevel: row.risk_level,
    status: row.status,
    flowId: row.flow_id,
    relatedEntity: row.related_entity,
    sourceEventIds: row.source_event_ids ?? [],
    snoozedUntil: row.snoozed_until,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// ── Client-side fetch helpers ─────────────────────────────────────────────────

export async function fetchSuggestions(
  status: 'pending' | 'approved' | 'dismissed' | 'all' = 'pending',
  limit = 20
): Promise<{ suggestions: IntelligenceSuggestion[]; pendingCount: number }> {
  const res = await fetch(`/api/intelligence/suggestions?status=${status}&limit=${limit}`)
  if (!res.ok) throw new Error('Failed to fetch suggestions')
  return res.json()
}

export async function approveSuggestion(
  id: string
): Promise<{ ok: boolean; redirectTo?: string }> {
  const res = await fetch(`/api/intelligence/suggestions/${id}/approve`, {
    method: 'POST',
  })
  if (!res.ok) throw new Error('Failed to approve suggestion')
  return res.json()
}

export async function dismissSuggestion(
  id: string,
  permanent = false
): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/intelligence/suggestions/${id}/dismiss`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ permanent }),
  })
  if (!res.ok) throw new Error('Failed to dismiss suggestion')
  return res.json()
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "intelligence/suggestions"
```

Expected: no output (no errors in this file)

- [ ] **Step 3: Commit**

```bash
git add src/lib/intelligence/suggestions.ts
git commit -m "feat: add IntelligenceSuggestion types and client fetch helpers"
```

---

## Task 3: GET Suggestions API Route

**Files:**
- Create: `src/app/api/intelligence/suggestions/route.ts`

Auth pattern: same as `src/app/api/health/route.ts` — session client for auth, service client for data query.

- [ ] **Step 1: Create the directory and file**

```bash
mkdir -p "C:\Users\JenoU\Desktop\AutoFlow\src\app\api\intelligence\suggestions"
```

- [ ] **Step 2: Write the route**

```typescript
// src/app/api/intelligence/suggestions/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapSuggestionRow } from '@/lib/intelligence/suggestions'

export async function GET(req: NextRequest) {
  // Auth
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  // Parse query params
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') ?? 'pending'
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '20', 10), 100)

  const serviceClient = createServiceClient()
  const now = new Date().toISOString()

  // Build query
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (serviceClient as any)
    .from('intelligence_suggestions')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('confidence', { ascending: false })
    .limit(limit)

  if (status === 'pending') {
    // Include snoozed suggestions whose snooze period has elapsed
    query = query.or(`status.eq.pending,and(status.eq.snoozed,snoozed_until.lt.${now})`)
  } else if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data, error } = await query

  if (error) {
    console.error('[Intelligence] GET suggestions error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const suggestions = (data ?? []).map((row: any) => mapSuggestionRow(row))
  const pendingCount = suggestions.filter(
    (s) => s.status === 'pending' || s.status === 'snoozed'
  ).length

  return NextResponse.json({ suggestions, pendingCount })
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "api/intelligence"
```

Expected: no output

- [ ] **Step 4: Commit**

```bash
git add src/app/api/intelligence/suggestions/route.ts
git commit -m "feat: add GET /api/intelligence/suggestions endpoint"
```

---

## Task 4: Approve API Route

**Files:**
- Create: `src/app/api/intelligence/suggestions/[id]/approve/route.ts`

- [ ] **Step 1: Create directories and file**

```bash
mkdir -p "C:\Users\JenoU\Desktop\AutoFlow\src\app\api\intelligence\suggestions\[id]\approve"
```

- [ ] **Step 2: Write the route**

```typescript
// src/app/api/intelligence/suggestions/[id]/approve/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Auth
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  const { id } = await params
  const serviceClient = createServiceClient()

  // Fetch to verify ownership and retrieve flow_id for redirect
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: suggestion } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .select('id, tenant_id, flow_id')
    .eq('id', id)
    .single()

  if (!suggestion) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (suggestion.tenant_id !== tenantId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .update({ status: 'approved', updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    console.error('[Intelligence] Approve error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  const response: { ok: boolean; redirectTo?: string } = { ok: true }
  if (suggestion.flow_id) {
    response.redirectTo = `/flows/${suggestion.flow_id}/edit`
  }

  return NextResponse.json(response)
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "intelligence"
```

Expected: no new errors

- [ ] **Step 4: Commit**

```bash
git add "src/app/api/intelligence/suggestions/[id]/approve/route.ts"
git commit -m "feat: add POST /api/intelligence/suggestions/[id]/approve endpoint"
```

---

## Task 5: Dismiss API Route

**Files:**
- Create: `src/app/api/intelligence/suggestions/[id]/dismiss/route.ts`

Body: `{ permanent?: boolean }`. `permanent: true` → `status = 'dismissed'`. `permanent: false` (default) → snooze for 7 days.

- [ ] **Step 1: Create directories and file**

```bash
mkdir -p "C:\Users\JenoU\Desktop\AutoFlow\src\app\api\intelligence\suggestions\[id]\dismiss"
```

- [ ] **Step 2: Write the route**

```typescript
// src/app/api/intelligence/suggestions/[id]/dismiss/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Auth
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  const { id } = await params

  // Parse body safely — permanent defaults to false (snooze)
  const body = await req.json().catch(() => ({}))
  const permanent = body.permanent === true

  const serviceClient = createServiceClient()

  // Verify ownership
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: suggestion } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .select('id, tenant_id')
    .eq('id', id)
    .single()

  if (!suggestion) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (suggestion.tenant_id !== tenantId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const updatePayload = permanent
    ? { status: 'dismissed', updated_at: new Date().toISOString() }
    : { status: 'snoozed', snoozed_until: sevenDaysFromNow, updated_at: new Date().toISOString() }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .update(updatePayload)
    .eq('id', id)

  if (error) {
    console.error('[Intelligence] Dismiss error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "intelligence"
```

Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add "src/app/api/intelligence/suggestions/[id]/dismiss/route.ts"
git commit -m "feat: add POST /api/intelligence/suggestions/[id]/dismiss endpoint"
```

---

## Task 6: Intelligence Scan BullMQ Handler

**Files:**
- Create: `workers/handlers/intelligenceScanHandler.ts`

This handler uses a raw Supabase client (NOT the Next.js SSR client — workers have no cookie context). It fans out across all tenants, runs 6 detection rules per tenant in parallel, upserts qualifying drafts, then runs expiry cleanup. A failure for one tenant must not abort the scan for others.

- [ ] **Step 1: Write the handler file**

```typescript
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
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "intelligenceScanHandler"
```

Expected: no output

- [ ] **Step 3: Commit**

```bash
git add workers/handlers/intelligenceScanHandler.ts
git commit -m "feat: add intelligence scan BullMQ handler with 6 detection rules"
```

---

## Task 7: Register Worker Job Type + Repeatable Cron

**Files:**
- Modify: `workers/index.ts`

Three changes: add import, add `case` to the switch, add startup cron registration after the health server.

- [ ] **Step 1: Add the import** — insert after the existing handler imports (after line 7 `import { previewHandler }...`)

```typescript
import { intelligenceScanHandler } from './handlers/intelligenceScanHandler'
```

- [ ] **Step 2: Add the case to the switch** — in `processJob`, after `case 'preview':` and before `default:`

```typescript
    case 'intelligence_scan':
      return intelligenceScanHandler(job)
```

- [ ] **Step 3: Add cron registration** — after the `healthServer.listen(...)` block, before the graceful shutdown section

```typescript
// Register repeatable jobs on startup
async function registerRepeatableJobs() {
  await flowQueue.add('intelligence_scan', {}, {
    repeat: { every: 60 * 60 * 1000 },  // every 60 minutes
    jobId: 'intelligence_scan_repeatable',
  })
  console.log('[Worker] Registered intelligence_scan repeatable job (every 60 min)')
}
registerRepeatableJobs().catch(console.error)
```

- [ ] **Step 4: Verify the full workers/index.ts compiles**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "workers"
```

Expected: no output (pre-existing errors in unrelated files are fine)

- [ ] **Step 5: Commit**

```bash
git add workers/index.ts
git commit -m "feat: register intelligence_scan job handler and repeatable hourly cron"
```

---

## Task 8: IntelligenceChatWidget Component

**Files:**
- Create: `src/components/intelligence/IntelligenceChatWidget.tsx`

`'use client'`. Fixed-position pill + expandable chat window. Only shows suggestions with `confidence >= 0.70`. Optimistic UI on approve/decline. Fetches on mount, re-fetches every 5 minutes.

- [ ] **Step 1: Create the component file**

```typescript
// src/components/intelligence/IntelligenceChatWidget.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { RiRobot2Line, RiCloseLine, RiCheckLine } from '@remixicon/react'
import {
  fetchSuggestions,
  approveSuggestion,
  dismissSuggestion,
  type IntelligenceSuggestion,
} from '@/lib/intelligence/suggestions'

// ── Types ─────────────────────────────────────────────────────────────────────

type BubbleState = 'idle' | 'approved' | 'declined'

interface BubbleStatus {
  state: BubbleState
  removing: boolean
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getApproveLabel(type: IntelligenceSuggestion['type']): string {
  if (type === 'permission_request') return 'Grant permission'
  if (type === 'action_ready') return 'Do this now'
  return 'Allow this'
}

function formatConfidence(n: number): string {
  return `${Math.round(n * 100)}%`
}

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// ── Component ─────────────────────────────────────────────────────────────────

export function IntelligenceChatWidget() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<IntelligenceSuggestion[]>([])
  const [bubbleStates, setBubbleStates] = useState<Record<string, BubbleStatus>>({})
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)

  const loadSuggestions = useCallback(async () => {
    try {
      const { suggestions: data } = await fetchSuggestions('pending', 10)
      // Widget only shows high-confidence suggestions (≥ 0.70)
      setSuggestions(data.filter((s) => s.confidence >= 0.70))
    } catch {
      // Graceful degradation — widget renders nothing on network failure
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSuggestions()
    // Re-fetch every 5 minutes to pick up new suggestions
    const interval = setInterval(loadSuggestions, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [loadSuggestions])

  // Count bubbles that have not been acted on yet
  const pendingCount = suggestions.filter((s) => {
    const bs = bubbleStates[s.id]
    return !bs || (bs.state === 'idle' && !bs.removing)
  }).length

  // ── Action handlers ───────────────────────────────────────────────────────

  async function handleApprove(suggestion: IntelligenceSuggestion) {
    // Optimistic: show approved state immediately
    setBubbleStates((prev) => ({
      ...prev,
      [suggestion.id]: { state: 'approved', removing: false },
    }))
    setActionErrors((prev) => {
      const next = { ...prev }
      delete next[suggestion.id]
      return next
    })

    try {
      const result = await approveSuggestion(suggestion.id)

      // After 1.5s, start collapse animation, then remove from DOM
      setTimeout(() => {
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'approved', removing: true },
        }))
        setTimeout(() => {
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 1500)

      // Navigate to related flow if provided
      if (result.redirectTo) {
        setTimeout(() => router.push(result.redirectTo!), 200)
      }
    } catch {
      // Revert on API failure
      setBubbleStates((prev) => ({
        ...prev,
        [suggestion.id]: { state: 'idle', removing: false },
      }))
      setActionErrors((prev) => ({
        ...prev,
        [suggestion.id]: 'Failed to approve. Try again.',
      }))
    }
  }

  async function handleDecline(suggestion: IntelligenceSuggestion) {
    setBubbleStates((prev) => ({
      ...prev,
      [suggestion.id]: { state: 'declined', removing: false },
    }))
    setActionErrors((prev) => {
      const next = { ...prev }
      delete next[suggestion.id]
      return next
    })

    try {
      await dismissSuggestion(suggestion.id, false)  // snooze for 7 days

      setTimeout(() => {
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'declined', removing: true },
        }))
        setTimeout(() => {
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 1500)
    } catch {
      setBubbleStates((prev) => ({
        ...prev,
        [suggestion.id]: { state: 'idle', removing: false },
      }))
      setActionErrors((prev) => ({
        ...prev,
        [suggestion.id]: 'Failed to decline. Try again.',
      }))
    }
  }

  // ── Render guard ──────────────────────────────────────────────────────────

  // Render nothing while the initial fetch is running or if no pending items
  if (isLoading || pendingCount === 0) return null

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Slide-up keyframe */}
      <style>{`
        @keyframes intel-slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

        {/* ── Expanded chat window ───────────────────────────────────────── */}
        {isOpen && (
          <div
            className="w-[360px] max-h-[520px] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-border-default"
            style={{ animation: 'intel-slide-up 200ms ease-out' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#0D1112] flex-shrink-0">
              <div className="flex items-center gap-2">
                <RiRobot2Line size={15} className="text-white" />
                <span className="text-[13px] font-semibold text-white">Flowerk Intelligence</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Close"
              >
                <RiCloseLine size={16} />
              </button>
            </div>

            {/* Bubble list */}
            <div className="flex-1 overflow-y-auto bg-[#F8F7F5] p-3 space-y-3">
              {suggestions.length === 0 ? (
                /* All caught up empty state */
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center mb-2">
                    <RiCheckLine size={16} className="text-emerald-600" />
                  </div>
                  <p className="text-[13px] font-semibold text-text-primary">You&apos;re all caught up</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">No pending requests from Flowerk.</p>
                </div>
              ) : (
                suggestions.map((suggestion) => {
                  const bs = bubbleStates[suggestion.id]
                  const isActed = bs?.state === 'approved' || bs?.state === 'declined'
                  const isRemoving = bs?.removing === true
                  const actionError = actionErrors[suggestion.id]

                  return (
                    <div
                      key={suggestion.id}
                      className="transition-all duration-300"
                      style={{
                        opacity: isRemoving ? 0 : isActed ? 0.5 : 1,
                        maxHeight: isRemoving ? '0px' : undefined,
                        overflow: 'hidden',
                      }}
                    >
                      <div className="bg-surface rounded-2xl rounded-tl-sm border border-border-default shadow-sm p-3">
                        {/* Avatar + title row */}
                        <div className="flex items-start gap-2 mb-1.5">
                          <div className="w-5 h-5 rounded-full bg-[#0D1112] flex items-center justify-center flex-shrink-0 mt-0.5">
                            <RiRobot2Line size={10} className="text-white" />
                          </div>
                          <p className="text-[13px] font-semibold text-text-primary leading-snug">
                            {suggestion.title}
                          </p>
                        </div>

                        {/* Body */}
                        <p className="text-[12px] text-text-secondary leading-relaxed mb-1 pl-7">
                          {suggestion.description}
                        </p>

                        {/* Confidence + risk */}
                        <p className="text-[10px] text-text-tertiary pl-7 mb-2.5">
                          Confidence: {formatConfidence(suggestion.confidence)} · Risk: {capitalise(suggestion.riskLevel)}
                        </p>

                        {/* Action row */}
                        {isActed ? (
                          <div className="pl-7">
                            {bs?.state === 'approved' ? (
                              <span className="text-[11px] text-emerald-600 font-medium">✓ Approved</span>
                            ) : (
                              <span className="text-[11px] text-text-tertiary">✗ Declined</span>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 pl-7">
                            <button
                              onClick={() => handleApprove(suggestion)}
                              className="bg-accent text-white rounded-xl px-4 py-1.5 text-[12px] font-semibold hover:brightness-110 transition-all"
                            >
                              {getApproveLabel(suggestion.type)}
                            </button>
                            <button
                              onClick={() => handleDecline(suggestion)}
                              className="border border-border-default text-text-secondary rounded-xl px-4 py-1.5 text-[12px] hover:bg-surface-sunken transition-colors"
                            >
                              Decline
                            </button>
                          </div>
                        )}

                        {/* Inline error */}
                        {actionError && (
                          <p className="text-[11px] text-red-600 pl-7 mt-1">{actionError}</p>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 border-t border-border-default bg-surface px-4 py-2.5 text-center">
              <button
                onClick={() => {
                  setIsOpen(false)
                  router.push('/flows#system-requests')
                }}
                className="text-[11px] text-accent hover:underline"
              >
                See all requests in Workspaces →
              </button>
            </div>
          </div>
        )}

        {/* ── Collapsed pill (always visible when pendingCount > 0) ─────── */}
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0D1112] text-white shadow-lg hover:brightness-110 transition-all"
        >
          <RiRobot2Line size={16} />
          <span className="text-[13px] font-semibold">Flowerk</span>
          <span
            className="text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none text-white"
            style={{ background: 'var(--accent)' }}
          >
            {pendingCount}
          </span>
        </button>
      </div>
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "IntelligenceChatWidget"
```

Expected: no output

- [ ] **Step 3: Commit**

```bash
git add src/components/intelligence/IntelligenceChatWidget.tsx
git commit -m "feat: add IntelligenceChatWidget global floating suggestion UI"
```

---

## Task 9: Wire Widget into App Layout

**Files:**
- Modify: `src/app/(app)/layout.tsx`

Add one import and mount the widget directly before `</TourProvider>`. The fixed-position CSS means it never affects page layout.

- [ ] **Step 1: Add the import** — after the existing imports (before `export default function AppLayout`)

```typescript
import { IntelligenceChatWidget } from '@/components/intelligence/IntelligenceChatWidget'
```

- [ ] **Step 2: Add the widget** — insert `<IntelligenceChatWidget />` between `<TourGuide />` and `</TourProvider>`

The relevant section in the file currently reads:

```tsx
      <TourGuide />
      </TourProvider>
```

Change it to:

```tsx
      <TourGuide />
      <IntelligenceChatWidget />
      </TourProvider>
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "layout"
```

Expected: no new errors in `(app)/layout.tsx`

- [ ] **Step 4: Manual smoke test**

```bash
npm run dev
```

Navigate to `/dashboard`. Confirm no console errors. If there are no pending suggestions the pill should not appear (correct behaviour — the widget renders null when `pendingCount === 0`).

- [ ] **Step 5: Commit**

```bash
git add src/app/(app)/layout.tsx
git commit -m "feat: mount IntelligenceChatWidget in app layout"
```

---

## Task 10: Workspaces System Requests Section

**Files:**
- Modify: `src/app/(app)/flows/WorkspacesClient.tsx`

Add: three new imports to the `react` import line (`useEffect`, `useCallback`), `useRouter` from `next/navigation`, and the intelligence helpers. Add state for suggestions + filter tab. Add a `useEffect` to fetch on mount. Add an inline `SystemRequestsSection` component. Render it between the page header and the tab bar.

The System Requests section shows ALL suggestions (confidence 0.40+, all statuses) with a local filter tab. This is the full inbox vs. the widget which only shows ≥ 0.70.

- [ ] **Step 1: Update the imports at the top of WorkspacesClient.tsx**

Current `react` import line:
```typescript
import { useState, useMemo } from 'react'
```

Change to:
```typescript
import { useState, useMemo, useEffect, useCallback } from 'react'
```

Current `next/link` import:
```typescript
import Link from 'next/link'
```

Add after it:
```typescript
import { useRouter } from 'next/navigation'
```

Add after the existing remixicon imports block:
```typescript
import {
  fetchSuggestions,
  approveSuggestion,
  dismissSuggestion,
  type IntelligenceSuggestion,
} from '@/lib/intelligence/suggestions'
```

- [ ] **Step 2: Add state and fetch in the WorkspacesClient function body**

Add these lines right after the existing `useState` declarations (after `const [activeTab, setActiveTab] = useState(...)` or equivalent):

```typescript
  // ── Intelligence suggestions ──────────────────────────────────────────────
  const [suggestions, setSuggestions] = useState<IntelligenceSuggestion[]>([])
  const [suggestionFilter, setSuggestionFilter] = useState<'pending' | 'approved' | 'dismissed' | 'all'>('pending')

  useEffect(() => {
    fetchSuggestions('all', 100)
      .then(({ suggestions: data }) => setSuggestions(data))
      .catch(console.error)
  }, [])
```

- [ ] **Step 3: Add approve/dismiss handlers** (add after the useEffect above)

```typescript
  const handleSuggestionApprove = useCallback(async (id: string) => {
    // Optimistic update
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'approved' as const } : s))
    )
    try {
      const result = await approveSuggestion(id)
      if (result.redirectTo) {
        router.push(result.redirectTo)
      }
    } catch {
      // Revert on failure — re-fetch to get authoritative state
      fetchSuggestions('all', 100)
        .then(({ suggestions: data }) => setSuggestions(data))
        .catch(console.error)
    }
  }, [router])

  const handleSuggestionDismiss = useCallback(async (id: string, permanent: boolean) => {
    const newStatus = permanent ? 'dismissed' as const : 'snoozed' as const
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
    )
    try {
      await dismissSuggestion(id, permanent)
    } catch {
      fetchSuggestions('all', 100)
        .then(({ suggestions: data }) => setSuggestions(data))
        .catch(console.error)
    }
  }, [])
```

- [ ] **Step 4: Add `const router = useRouter()` near the top of the function body** (alongside the other hook calls)

```typescript
  const router = useRouter()
```

- [ ] **Step 5: Add the SystemRequestsSection inline component** — add before the `export function WorkspacesClient` declaration (or at the bottom of the file, but before the closing brace if you add it inside — keep it outside the main component function for clarity):

```typescript
// ─── System Requests Section ───────────────────────────────────────────────

type SuggestionFilter = 'pending' | 'approved' | 'dismissed' | 'all'

const SUGGESTION_FILTER_TABS: { key: SuggestionFilter; label: string }[] = [
  { key: 'all',       label: 'All'       },
  { key: 'pending',   label: 'Pending'   },
  { key: 'approved',  label: 'Approved'  },
  { key: 'dismissed', label: 'Dismissed' },
]

function suggestionTypeIcon(type: IntelligenceSuggestion['type']) {
  if (type === 'permission_request') return <RiShieldLine size={14} className="text-accent flex-shrink-0 mt-0.5" />
  if (type === 'action_ready')       return <RiAlertLine  size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
  return                                    <RiFlashlightLine size={14} className="text-accent flex-shrink-0 mt-0.5" />
}

function getWorkspaceApproveLabel(type: IntelligenceSuggestion['type']): string {
  if (type === 'permission_request') return 'Grant permission →'
  if (type === 'action_ready')       return 'Do this now →'
  return 'Allow this →'
}

function SystemRequestsSection({
  suggestions,
  filter,
  onFilterChange,
  onApprove,
  onDismiss,
}: {
  suggestions: IntelligenceSuggestion[]
  filter: SuggestionFilter
  onFilterChange: (f: SuggestionFilter) => void
  onApprove: (id: string) => void
  onDismiss: (id: string, permanent: boolean) => void
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [dismissMenuId, setDismissMenuId] = useState<string | null>(null)

  const pendingCount = suggestions.filter(
    (s) => s.status === 'pending' || s.status === 'snoozed'
  ).length

  const filtered = suggestions.filter((s) => {
    if (filter === 'all') return true
    if (filter === 'pending') return s.status === 'pending' || s.status === 'snoozed'
    return s.status === filter
  })

  // Don't render if there's nothing at all
  if (suggestions.length === 0) return null

  return (
    <div id="system-requests" className="mb-5 rounded-xl border border-border-default bg-surface overflow-hidden">
      {/* Section header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-default">
        <div className="flex items-center gap-2">
          <RiRobot2Line size={14} className="text-text-tertiary" />
          <span className="text-[13px] font-semibold text-text-primary">System Requests</span>
          {pendingCount > 0 && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-accent text-white text-[10px] font-bold leading-none">
              {pendingCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Filter tabs */}
          <div className="flex items-center gap-0.5">
            {SUGGESTION_FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => onFilterChange(tab.key)}
                className={[
                  'px-3 py-1 rounded-lg text-[12px] font-medium transition-colors',
                  filter === tab.key
                    ? 'bg-accent/10 text-accent'
                    : 'text-text-tertiary hover:text-text-secondary hover:bg-surface-sunken',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {/* Collapse toggle */}
          <button
            onClick={() => setIsCollapsed((p) => !p)}
            className="text-text-tertiary hover:text-text-secondary transition-colors"
            aria-label={isCollapsed ? 'Expand' : 'Collapse'}
          >
            <RiArrowRightSLine
              size={16}
              className={['transition-transform duration-200', isCollapsed ? '' : 'rotate-90'].join(' ')}
            />
          </button>
        </div>
      </div>

      {/* Card list */}
      {!isCollapsed && (
        <div className="divide-y divide-border-default">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-[13px] text-text-tertiary">No {filter === 'all' ? '' : filter} requests.</p>
            </div>
          ) : (
            filtered.map((suggestion) => {
              const isActed = suggestion.status === 'approved' || suggestion.status === 'dismissed' || suggestion.status === 'snoozed'

              return (
                <div key={suggestion.id} className={['px-4 py-3 flex items-start gap-3', isActed ? 'opacity-60' : ''].join(' ')}>
                  {/* Type icon */}
                  {suggestionTypeIcon(suggestion.type)}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-0.5">
                      <p className="text-[13px] font-semibold text-text-primary leading-snug">{suggestion.title}</p>
                      {/* Confidence bar */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <div className="w-16 h-1 rounded-full bg-border-default overflow-hidden">
                          <div
                            className="h-full bg-accent rounded-full"
                            style={{ width: `${Math.round(suggestion.confidence * 100)}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-text-tertiary">
                          {Math.round(suggestion.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                    <p className="text-[12px] text-text-secondary mb-0.5">{suggestion.description}</p>
                    <p className="text-[11px] text-text-tertiary italic mb-2">{suggestion.explanation}</p>

                    {/* Actions */}
                    {!isActed && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onApprove(suggestion.id)}
                          className="text-[12px] font-semibold text-accent hover:underline"
                        >
                          {getWorkspaceApproveLabel(suggestion.type)}
                        </button>

                        {/* Dismiss with dropdown */}
                        <div className="relative">
                          <button
                            onClick={() =>
                              setDismissMenuId((prev) => (prev === suggestion.id ? null : suggestion.id))
                            }
                            className="text-[12px] text-text-tertiary hover:text-text-secondary px-2 py-0.5 rounded transition-colors"
                          >
                            <RiCloseLine size={14} />
                          </button>
                          {dismissMenuId === suggestion.id && (
                            <div className="absolute left-0 top-6 z-10 w-44 rounded-lg border border-border-default bg-surface shadow-md overflow-hidden">
                              <button
                                onClick={() => { onDismiss(suggestion.id, false); setDismissMenuId(null) }}
                                className="w-full text-left px-3 py-2 text-[12px] text-text-secondary hover:bg-surface-sunken transition-colors"
                              >
                                Dismiss for a week
                              </button>
                              <button
                                onClick={() => { onDismiss(suggestion.id, true); setDismissMenuId(null) }}
                                className="w-full text-left px-3 py-2 text-[12px] text-red-600 hover:bg-red-50 transition-colors"
                              >
                                Dismiss permanently
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Status badge for acted-on suggestions */}
                    {isActed && (
                      <span className={[
                        'text-[11px] font-medium capitalize',
                        suggestion.status === 'approved' ? 'text-emerald-600' : 'text-text-tertiary',
                      ].join(' ')}>
                        {suggestion.status === 'snoozed' ? 'Snoozed' : suggestion.status.charAt(0).toUpperCase() + suggestion.status.slice(1)}
                      </span>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 6: Render the SystemRequestsSection** — in the JSX return, between the page header `</div>` and `{/* ── Horizontal tab bar */}`:

Find this block in the JSX:
```tsx
        </div>  {/* closes page header flex */}

        {/* ── Horizontal tab bar ────────────────────────────────────────────── */}
```

Insert between them:
```tsx
        {/* ── System Requests ─────────────────────────────────────────────── */}
        <SystemRequestsSection
          suggestions={suggestions}
          filter={suggestionFilter}
          onFilterChange={setSuggestionFilter}
          onApprove={handleSuggestionApprove}
          onDismiss={handleSuggestionDismiss}
        />
```

- [ ] **Step 7: Verify TypeScript**

```bash
npx tsc --noEmit --pretty 2>&1 | grep "WorkspacesClient"
```

Expected: no new errors

- [ ] **Step 8: Manual smoke test**

```bash
npm run dev
```

1. Navigate to `/flows` (Workspaces page)
2. Confirm the System Requests section renders above the tab bar (or is absent if no suggestions exist in DB yet)
3. Navigate to `/dashboard` — confirm the Intelligence Chat Widget pill is absent (no suggestions yet, so `pendingCount === 0`)
4. The app should not throw any runtime errors

- [ ] **Step 9: Commit**

```bash
git add src/app/(app)/flows/WorkspacesClient.tsx
git commit -m "feat: add System Requests inbox section to Workspaces page"
```

---

## Final Verification

- [ ] **Full TypeScript check**

```bash
npx tsc --noEmit --pretty 2>&1 | head -50
```

Any errors listed should be pre-existing (not in files touched by this plan). If new errors appear in files this plan modified, fix them before marking complete.

- [ ] **Build check**

```bash
npm run build 2>&1 | tail -30
```

Expected: build completes successfully. No new errors in the intelligence-related files.

- [ ] **Final commit (if any cleanup needed)**

```bash
git add -p  # stage only what's needed
git commit -m "chore: fix any TypeScript issues in intelligence suggestions feature"
```

---

## Verification Checklist (manual, `npm run dev`)

1. `/flows` (Workspaces) — System Requests section appears above tab bar
2. Section header shows "System Requests" with pending count badge
3. Filter tabs (All / Pending / Approved / Dismissed) work correctly
4. Dismiss button shows 2-option dropdown ("Dismiss for a week" / "Dismiss permanently")
5. Approve button calls API and updates local state optimistically
6. Section has `id="system-requests"` anchor
7. All authenticated pages — Intelligence Chat Widget pill visible only when `pendingCount > 0`
8. Pill click expands chat window with slide-up animation
9. Chat bubbles show title, description, confidence + risk, approve/decline buttons
10. Approve action: bubble shows "✓ Approved", fades + collapses after 1.5s, navigates to flow if applicable
11. Decline action: bubble shows "✗ Declined", fades + collapses after 1.5s
12. "See all requests in Workspaces →" footer navigates to `/flows#system-requests`
13. Chat widget renders nothing when no pending items (no pill, no window)
14. Worker startup logs: `[Worker] Registered intelligence_scan repeatable job (every 60 min)`
15. `npm run build` completes without errors
