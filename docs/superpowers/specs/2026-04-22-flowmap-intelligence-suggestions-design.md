# FlowMap Intelligence Suggestions — Design Spec
**Date:** 2026-04-22
**Sub-project:** 1 of N (FlowMap Knowledge Graph phase 1)

---

## Goal

Surface Flowerk's pattern observations as plain-English suggestions that appear in two places: a proactive nudge card on the Dashboard and a full System Requests inbox in the Workspaces page. Users can approve, dismiss, or act on each suggestion. The underlying data model is graph-ready so the full knowledge graph engine can populate the same table in a future phase without any UI changes.

---

## Architecture

### What this sub-project builds

1. **`intelligence_suggestions` table** — stores all suggestions the detection engine emits, with full lifecycle status tracking
2. **`intelligence_scan` BullMQ job** — a scheduled worker job that runs 6 SQL detection rules against existing tables and upserts suggestions hourly
3. **API routes** — authenticated endpoints to fetch, approve, and dismiss suggestions
4. **Dashboard nudge card** — shows the single highest-confidence pending suggestion above the existing metrics grid
5. **Workspaces "System Requests" section** — a collapsible inbox above the flows grid showing all pending suggestions

### What this sub-project does NOT build

- Full graph node/edge tables (sub-project 2)
- Statistical ML-based pattern detection (sub-project 2)
- MCP tool integration (sub-project 3)
- Permission scope management UI (sub-project 2)

### Stack alignment

- PostgreSQL (Supabase) for storage — no new external services
- BullMQ + existing `workers/` directory for the detection job
- Next.js App Router API routes for approve/dismiss
- `'use client'` React components for both UI surfaces

---

## Data Model

### Table: `intelligence_suggestions`

```sql
CREATE TABLE intelligence_suggestions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Classification
  type             text NOT NULL CHECK (type IN (
                     'pattern_observed',    -- repeated behaviour detected
                     'permission_request',  -- wants to act autonomously
                     'action_ready'         -- specific action queued, needs confirm
                   )),

  -- Display content (plain English, non-technical)
  title            text NOT NULL,            -- ≤ 12 words, e.g. "Invoice Approval runs weekly for the same client"
  description      text NOT NULL,            -- 1–2 sentences explaining what was observed
  explanation      text NOT NULL,            -- "Because you've done this 8 times in the last 30 days"
  suggested_action text NOT NULL,            -- "Schedule this flow to run automatically every Monday"

  -- Intelligence scores
  confidence       numeric NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  risk_level       text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),

  -- Lifecycle
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN (
                     'pending',    -- awaiting user action
                     'approved',   -- user clicked approve
                     'dismissed',  -- user dismissed (permanent)
                     'snoozed',    -- user said "not now" — re-surfaces after snoozed_until
                     'acted_on',   -- system has executed the suggested action
                     'expired'     -- past expires_at without action
                   )),

  -- Context links
  flow_id          uuid REFERENCES flows(id) ON DELETE SET NULL,
  related_entity   text,            -- human-readable, e.g. "Miller & Sons Plumbing"
  source_event_ids jsonb NOT NULL DEFAULT '[]',  -- array of job_run UUIDs supporting this pattern

  -- Timing
  snoozed_until    timestamptz,     -- set when status = 'snoozed'
  expires_at       timestamptz,     -- suggestions auto-expire after 30 days if not acted on
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_intelligence_suggestions_tenant
  ON intelligence_suggestions(tenant_id, status, confidence DESC);

CREATE INDEX idx_intelligence_suggestions_flow
  ON intelligence_suggestions(flow_id)
  WHERE flow_id IS NOT NULL;

-- Dedup index: one active suggestion per type + entity per tenant
CREATE UNIQUE INDEX idx_intelligence_suggestions_dedup
  ON intelligence_suggestions(tenant_id, type, related_entity)
  WHERE status IN ('pending', 'snoozed');
```

### RLS policies

```sql
ALTER TABLE intelligence_suggestions ENABLE ROW LEVEL SECURITY;

-- Tenants can read their own suggestions
CREATE POLICY "suggestions_select" ON intelligence_suggestions
  FOR SELECT USING (tenant_id = auth.tenant_id());

-- Tenants can update status fields (approve/dismiss/snooze) on their own rows
CREATE POLICY "suggestions_update" ON intelligence_suggestions
  FOR UPDATE USING (tenant_id = auth.tenant_id());

-- Only service role inserts (worker only — no user inserts)
```

### `updated_at` trigger

Reuse the existing `update_updated_at()` trigger function:

```sql
CREATE TRIGGER intelligence_suggestions_updated_at
  BEFORE UPDATE ON intelligence_suggestions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## Detection Engine

### Job type: `intelligence_scan`

Added to the existing BullMQ worker in `workers/`. Registered as a repeatable job that runs every 60 minutes. Each run executes all 6 detection rules in parallel, then upserts the results.

**File:** `workers/handlers/intelligenceScanHandler.ts`

The handler calls each rule function, collects `SuggestionDraft[]`, then for each draft:
- If a matching `(tenant_id, type, related_entity)` row exists with `status IN ('pending', 'snoozed')`: update `confidence`, `description`, `explanation`, `source_event_ids`, `updated_at`
- Otherwise: insert a new row
- Skip drafts with `confidence < 0.40` — below threshold, do not surface

```typescript
interface SuggestionDraft {
  tenantId: string
  type: 'pattern_observed' | 'permission_request' | 'action_ready'
  title: string
  description: string
  explanation: string
  suggestedAction: string
  confidence: number          // 0.00–1.00
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  flowId?: string
  relatedEntity?: string
  sourceEventIds: string[]
  expiresAt: string           // ISO — always now() + 30 days
}
```

### Detection rules

All 6 rules query the **service-role Supabase client** (RLS bypass) so they can scan all tenants in one worker process. Each rule receives a `tenantId` and returns `SuggestionDraft | null`.

The worker fetches all active tenant IDs once, then fans out.

#### Rule 1 — Repeated manual trigger

```
Source tables: job_runs, flows
Condition:     Same flow_id with job_type = 'api_task' and status = 'completed',
               run 5+ times in last 30 days, triggered manually (no schedule trigger card)
Confidence:    min(1.0, runCount / 10)
Risk:          low
Suggested:     "Schedule this flow to run automatically"
```

#### Rule 2 — Invoice approval pattern

```
Source tables: job_runs, invoices
Condition:     Completed invoice-related runs for the same client_name 3+ times,
               all with status = 'completed', no failures in last 30 days
Confidence:    min(1.0, successCount / 8)
Risk:          low
Suggested:     "Approve invoices from this client automatically going forward"
```

#### Rule 3 — Stalled document collection

```
Source tables: doc_collection_requests, doc_collection_submissions
Condition:     doc_collection_requests with status = 'open', created 7+ days ago,
               zero submissions against request_id
Confidence:    0.70 (flat — this is a clear actionable gap)
Risk:          low
Suggested:     "Send a follow-up reminder to the contact"
```

#### Rule 4 — Overdue invoice, no reminder sent

```
Source tables: invoices, payment_reminders
Condition:     invoice.status = 'overdue', no row in payment_reminders for that invoice_id
Confidence:    0.80 (flat — clear gap between desired and actual state)
Risk:          low
Suggested:     "Start the payment reminder sequence for this invoice"
```

#### Rule 5 — Subcontractor COI gap

```
Source tables: subcontractors, coi_requests
Condition:     subcontractor row exists with no linked coi_request,
               subcontractor created 3+ days ago
Confidence:    0.65
Risk:          low
Suggested:     "Request their certificate of insurance"
```

#### Rule 6 — Flow health degradation

```
Source tables: job_runs
Condition:     flow with 8+ runs in last 7 days, failure rate > 25%
Confidence:    min(1.0, failRate * 2)   -- 25% failure → 0.50, 50% → 1.00
Risk:          medium if failRate < 0.50, high if >= 0.50
Suggested:     "Review this flow — it's been failing more than usual"
```

### Cron registration

In `workers/index.ts`, register the repeatable job on startup:

```typescript
await queue.add('intelligence_scan', {}, {
  repeat: { every: 60 * 60 * 1000 },   // every 60 minutes
  jobId: 'intelligence_scan_repeatable',
})
```

---

## API Routes

### `GET /api/intelligence/suggestions`

Authenticated. Returns `pending` and `snoozed` (where `snoozed_until < now()`) suggestions for the session's tenant, ordered by `confidence DESC`.

Query params:
- `?status=pending|approved|dismissed|all` (default: `pending`)
- `?limit=20` (default: 20)

Response:
```json
{
  "suggestions": [IntelligenceSuggestion],
  "pendingCount": 3
}
```

### `POST /api/intelligence/suggestions/[id]/approve`

Authenticated. Sets `status = 'approved'`, records `updated_at`. Returns `{ ok: true }`.

If the suggestion has a `flow_id`, the response also includes `{ redirectTo: '/flows/{id}/edit' }` so the client can optionally navigate to the related flow.

### `POST /api/intelligence/suggestions/[id]/dismiss`

Authenticated. Body: `{ permanent?: boolean }`.
- `permanent: true` → sets `status = 'dismissed'`
- `permanent: false` (default, "not now") → sets `status = 'snoozed'`, `snoozed_until = now() + 7 days`

Returns `{ ok: true }`.

All three routes:
- Validate session via `createServerSupabaseClient().auth.getUser()`
- Verify the suggestion's `tenant_id` matches the session tenant before mutating
- Return 401 if unauthenticated, 403 if tenant mismatch, 404 if not found

---

## UI: Intelligence Chat Widget (global, floating)

**File:** `src/components/intelligence/IntelligenceChatWidget.tsx` (`'use client'`)

**Placement:** Added once in `src/app/(app)/layout.tsx`, directly before `</TourProvider>`. Renders on every authenticated page. Uses `position: fixed` — never affects page layout.

```tsx
// In src/app/(app)/layout.tsx
<TourGuide />
<IntelligenceChatWidget />   {/* ← added here */}
</TourProvider>
```

### Collapsed state (default)

A small pill anchored to `fixed bottom-6 right-6 z-50`. Renders nothing when `pendingCount === 0`.

```
╭───────────────────────────╮
│  🤖  Flowerk  ●3          │   ← pill, bg-[#0D1112], text-white
╰───────────────────────────╯
```

- `●3` is the pending count badge (accent color)
- Click anywhere on the pill → expands the chat window
- Pill uses a subtle `shadow-lg` and `hover:brightness-110` transition

### Expanded state

Chat window slides up from the pill using a CSS transition (`transform: translateY`, 200ms ease-out). Width: `w-[360px]`. Max height: `max-h-[520px]`.

```
╭─────────────────────────────────────────────────────╮
│  🤖 Flowerk Intelligence                         ✕  │  ← header, bg-[#0D1112], text-white
├─────────────────────────────────────────────────────┤
│                                            ↑ scroll │
│  ┌─ chat bubble ───────────────────────────────┐    │
│  │  Invoice Approval runs weekly               │    │
│  │  You've manually triggered this flow 9      │    │
│  │  times this month, always for the same      │    │
│  │  client. Want me to schedule it?            │    │
│  │                                             │    │
│  │  [✓ Approve]          [✕ Decline]           │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│  ┌─ chat bubble ───────────────────────────────┐    │
│  │  Stalled document collection                │    │
│  │  Q1 Compliance Audit has had 0 submissions  │    │
│  │  for 9 days. Should I send a reminder?      │    │
│  │                                             │    │
│  │  [✓ Approve]          [✕ Decline]           │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│  ──────── See all requests in Workspaces ────────   │
╰─────────────────────────────────────────────────────╯
```

**Chat bubble anatomy:**
- White background (`bg-surface`), `rounded-2xl rounded-tl-sm`, `border border-border-default`, `shadow-sm`
- Sender avatar: small 🤖 icon top-left of the bubble (like iMessage)
- Title line: `text-[13px] font-semibold text-text-primary`
- Body: `text-[12px] text-text-secondary leading-relaxed` — plain English, no jargon
- Confidence indicator: a small muted line below body — `"Confidence: 82% · Risk: Low"` in `text-[10px] text-text-tertiary`
- Action row: two buttons side by side

**Action buttons:**
- **Approve**: `bg-accent text-white rounded-xl px-4 py-1.5 text-[12px] font-semibold` — label is context-aware:
  - `pattern_observed` → "Allow this"
  - `permission_request` → "Grant permission"
  - `action_ready` → "Do this now"
- **Decline**: `border border-border-default text-text-secondary rounded-xl px-4 py-1.5 text-[12px]` → always "Decline"

**After acting on a bubble:**
- Optimistic UI: action buttons replaced immediately with a status line
  - Approved: `✓ Approved` in `text-emerald-600 text-[11px]`
  - Declined: `✗ Declined` in `text-text-tertiary text-[11px]`
- Bubble fades to `opacity-50` and becomes non-interactive
- 1.5 seconds later the bubble animates out (height collapses) and pending count decrements

**All caught up empty state:**
```
│  ╭──────────────────────────────────────────╮  │
│  │   ✓  You're all caught up                │  │
│  │      No pending requests from Flowerk.   │  │
│  ╰──────────────────────────────────────────╯  │
```

**Footer link:**
- "See all requests in Workspaces →" → `router.push('/flows#system-requests')`
- `text-[11px] text-accent hover:underline text-center`

### Data behaviour
- Fetches `GET /api/intelligence/suggestions?limit=10` on mount
- Only suggestions with `confidence ≥ 0.70` are shown in the chat widget (lower-confidence items are visible only in the Workspaces inbox)
- Ordered by `confidence DESC` — highest-confidence suggestion at top of chat
- Re-fetches every 5 minutes via `setInterval` to pick up new suggestions without a page reload
- Renders nothing (no pill, no window) when `pendingCount === 0` after the initial fetch completes

### Animation spec
- Collapsed → expanded: `transform translateY(100%) → translateY(0)` + `opacity 0 → 1`, 200ms ease-out
- Expanded → collapsed: reverse, 150ms ease-in
- New bubble appearing: `max-height 0 → auto` + `opacity 0 → 1`, 250ms ease-out
- Bubble dismissal: `max-height auto → 0` + `opacity 1 → 0`, 300ms ease-in, then removed from DOM

---

## UI: Workspaces System Requests Section

**File:** `src/app/(app)/flows/WorkspacesClient.tsx` (modified — new section added at top of main content area, above flows grid)

**Placement:** Above the department filter tabs and flows grid. Collapses when `pendingCount === 0`.

**Data source:** Same `GET /api/intelligence/suggestions` endpoint (fetched in `WorkspacesClient` on mount alongside existing data). Uses a local `useState` for optimistic updates.

**Filter tabs:** All · Pending · Approved · Dismissed — defaults to Pending

**Collapsed state (0 pending):**
```
┌── bg-surface-sunken, rounded-xl ─────────────────────────────────────┐
│  ✓ No pending system requests                                    ∨   │
└───────────────────────────────────────────────────────────────────────┘
```

**Expanded state:**
```
┌─ System Requests ──────────────── 3 pending ───── [All|Pending|...] ─┐
│                                                                       │
│  ┌── Suggestion card ──────────────────────────────────────────────┐  │
│  │  [type icon]  {title}                       ████████░░ 82%     │  │
│  │  {description}                                      Risk: Low  │  │
│  │  "{explanation}"                                               │  │
│  │  [Primary action button]                         [Dismiss ×]  │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌── Suggestion card ──────────────────────────────────────────────┐  │
│  │  ...                                                            │  │
│  └─────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────┘
```

**Card primary action buttons** — resolved in this priority order:
1. If `type = 'action_ready'` → **"Do this now →"** calls approve endpoint, then navigates to `/flows/{id}/edit` if `flow_id` present
2. If `type = 'permission_request'` → **"Grant permission →"** calls approve endpoint
3. If `type = 'pattern_observed'` AND `flow_id` present → **"Allow this →"** calls approve endpoint, then navigates to `/flows/{id}/edit`
4. If `type = 'pattern_observed'` AND no `flow_id` → **"Allow this →"** calls approve endpoint only

The `flow_id` navigation always happens *after* the approve call, never instead of it.

**Dismiss button:** always "×" in top-right of card. On click: shows a 2-option inline dropdown: "Dismiss for a week" / "Dismiss permanently"

**Section anchor:** `id="system-requests"` on the outer wrapper so the dashboard "See all requests →" link can scroll directly to it.

---

## File Map

### New files
| Path | Purpose |
|------|---------|
| `supabase/migrations/002_intelligence_suggestions.sql` | Table + RLS + trigger |
| `workers/handlers/intelligenceScanHandler.ts` | Detection rules + upsert logic |
| `src/app/api/intelligence/suggestions/route.ts` | GET endpoint |
| `src/app/api/intelligence/suggestions/[id]/approve/route.ts` | POST approve |
| `src/app/api/intelligence/suggestions/[id]/dismiss/route.ts` | POST dismiss |
| `src/components/intelligence/IntelligenceChatWidget.tsx` | Global floating chat widget (bottom-right, all pages) |
| `src/lib/intelligence/suggestions.ts` | Shared TypeScript types + fetch helpers |

### Modified files
| Path | Change |
|------|--------|
| `workers/index.ts` | Register `intelligence_scan` job type + repeatable cron |
| `src/app/(app)/layout.tsx` | Add `<IntelligenceChatWidget />` before `</TourProvider>` |
| `src/app/(app)/flows/WorkspacesClient.tsx` | Add System Requests section above flows grid |

---

## Confidence Thresholds

| Range | Behaviour |
|-------|-----------|
| 0.00 – 0.39 | Stored but not shown in UI |
| 0.40 – 0.69 | Shown in Workspaces System Requests inbox only |
| 0.70 – 1.00 | Shown in both the chat widget (bottom-right) and Workspaces inbox |

---

## Suggestion Expiry

At the **end of each `intelligence_scan` run** (not a separate job), the handler runs a single cleanup query:

```sql
UPDATE intelligence_suggestions
SET status = 'expired', updated_at = now()
WHERE status IN ('pending', 'snoozed')
  AND expires_at < now()
```

This runs once per scan cycle (hourly), keeps the inbox clean, and avoids registering a second repeatable job.

---

## Error Handling

- If `intelligence_scan` fails for a tenant, log the error with `maskRecord` and continue to the next tenant — a single tenant failure must not abort the whole scan
- If `GET /api/intelligence/suggestions` errors, the chat widget renders nothing (graceful degradation — no pill appears, all pages are unaffected)
- If `POST approve/dismiss` errors, the optimistic UI reverts and shows an inline error message on the card

---

## Future Phases (out of scope here)

- **Sub-project 2:** `graph_nodes`, `graph_edges` tables; pattern detection populates nodes and emits suggestions from graph traversal instead of direct SQL rules
- **Sub-project 3:** MCP server tool capability nodes; trusted patterns can trigger MCP-connected tool actions after approval
- **Pattern confidence decay:** reduce confidence on suggestions that are repeatedly dismissed
