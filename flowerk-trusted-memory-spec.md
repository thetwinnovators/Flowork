# Flowerk Trusted Memory Specification

## Overview

Flowerk should evolve from a suggestion-only intelligence layer into a persisted, permission-aware memory system that stores user- and workspace-specific knowledge with clear evidence, trust controls, and auditability.[cite:13][cite:4][cite:5] The current `intelligence_suggestions` table is a strong starting point because it already supports typed suggestions, confidence, risk levels, lifecycle states, and approval flows, but it is not yet a true knowledge base.[cite:13]

The recommended design is a relational source of truth in Postgres, with graph views generated as read models for the Intelligence page rather than using client-side derived demo nodes.[cite:13] This approach aligns with Postgres row-level security capabilities for multi-tenant isolation and supports a controlled trust model in which memory is observed, proposed, approved, activated, and eventually expired or revoked.[cite:13][cite:21][cite:22][cite:25][cite:29][cite:35]

## Goals

The memory system should create a trusted per-user knowledge base that helps Flowerk personalize automations, reduce repetitive setup, and make better suggestions without becoming opaque or overreaching.[cite:4][cite:5][cite:29][cite:35] Each memory item must be attributable to evidence, scoped correctly, and subject to explicit permission or policy before Flowerk uses it for autonomous actions.[cite:13][cite:29][cite:35]

### Primary goals

- Persist knowledge learned from user behavior, workflow runs, approvals, and repeated patterns.[cite:13]
- Keep memory isolated by user and workspace using strict tenant-aware access controls.[cite:21][cite:22][cite:25]
- Make every learned fact explainable through linked evidence and action history.[cite:29][cite:35]
- Allow Flowerk to suggest, not silently assume, higher-risk memory or action behavior.[cite:13][cite:29][cite:35]
- Support graph-style UI views without making the graph the primary storage model.[cite:13]

### Non-goals for v1

- A native graph database as the source of truth.[cite:13]
- Arbitrary long-term storage of all raw events or all user data.[cite:26][cite:35]
- Fully autonomous action execution without permission guardrails.[cite:29][cite:35]

## Design principles

### 1. Memory is evidence-backed

Flowerk should only persist a memory when it can point to the events, job runs, approvals, or user actions that support it.[cite:13][cite:29] This keeps memory explainable and gives users a way to inspect why a preference, rule, or relationship exists.[cite:29]

### 2. Memory is scoped

Every memory item must belong to one of three scopes: `user`, `workspace`, or `flow`.[cite:13] This allows Flowerk to distinguish between an individual preference, a team-level operating rule, and a flow-specific learned behavior.[cite:4][cite:5][cite:13]

### 3. Memory is permission-aware

Not every memory should be auto-applied. Flowerk should support permission modes such as observe-only, suggest-only, use-with-approval, and auto-apply-low-risk so that trust increases in a controlled way.[cite:29][cite:35]

### 4. Memory is reviewable

Users must be able to see what Flowerk has learned, why it learned it, whether it is active, and how to revoke or edit it.[cite:26][cite:29] Trust depends on transparent controls, not just good inference quality.[cite:29][cite:35]

## Current state

Today, only `intelligence_suggestions` is truly persisted.[cite:13] It stores `type`, `confidence`, `risk_level`, `status`, `flow_id`, and `source_event_ids`, and it supports a suggestion lifecycle through the existing API routes for listing, approving, and dismissing suggestions.[cite:13]

The following pieces are still demo-only and should not be treated as the system of record:

- SurfaceReality on the Intelligence page.[cite:13]
- FlowMap and the knowledge graph UI, which are derived client-side from `JOB_NODE_MAP`.[cite:13]
- Memory and Patterns in Settings, which currently rely on hardcoded arrays.[cite:13]
- Scenario strings such as “Edge added: invoice → client,” which are narrative only and not database writes.[cite:13]

## Proposed architecture

The architecture should separate **observation**, **proposal**, **approval**, **persistence**, and **usage** into distinct layers.[cite:13][cite:29] The existing `intelligence_suggestions` table should become the proposal inbox, while durable learned memory moves into dedicated persisted tables.[cite:13]

### Logical flow

1. User actions, job runs, workflow events, and approvals generate behavioral evidence.[cite:13]
2. A BullMQ worker analyzes repeated patterns and updates pattern observations.[cite:27][cite:33]
3. When confidence crosses a threshold, Flowerk creates an `intelligence_suggestions` row.[cite:13]
4. On approval, Flowerk materializes a durable memory item with linked evidence and trust metadata.[cite:13]
5. The Intelligence page reads persisted memory APIs instead of demo arrays or client-only graph derivation.[cite:13]

## Data model

### Table summary

| Table | Purpose | Notes |
|---|---|---|
| `intelligence_suggestions` | Proposal inbox for learned patterns and action recommendations | Existing table; remains in use.[cite:13] |
| `knowledge_items` | Source of truth for persisted trusted memory | New table.[cite:13] |
| `memory_evidence` | Evidence records linked to each memory item | New table.[cite:13][cite:29] |
| `pattern_observations` | Repeated behavior candidates before promotion | New table.[cite:13] |
| `trust_policies` | Rules that govern remembering and auto-application | New table.[cite:29][cite:35] |
| `memory_actions` | Audit trail for approval, revocation, expiry, and use | New table.[cite:29][cite:35] |

### `knowledge_items`

This table is the main persisted memory ledger.[cite:13] Each row represents a durable fact, learned preference, entity relationship, routing rule, or flow-specific pattern that Flowerk may use later.[cite:4][cite:5][cite:13]

Suggested columns:

```sql
create table knowledge_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  workspace_id uuid not null references workspaces(id),
  user_id uuid null references users(id),
  flow_id uuid null references flows(id),
  scope text not null check (scope in ('user','workspace','flow')),
  kind text not null,
  title text not null,
  normalized_key text not null,
  value_json jsonb not null default '{}'::jsonb,
  confidence numeric(5,4) not null check (confidence >= 0 and confidence <= 1),
  trust_state text not null check (trust_state in ('observed','proposed','approved','active','stale','revoked','expired')),
  permission_mode text not null check (permission_mode in ('observe_only','suggest_only','use_with_approval','auto_apply_low_risk','workspace_managed')),
  risk_level text not null check (risk_level in ('low','medium','high')),
  first_observed_at timestamptz not null default now(),
  last_observed_at timestamptz not null default now(),
  activated_at timestamptz null,
  expires_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, normalized_key, scope, coalesce(user_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(flow_id, '00000000-0000-0000-0000-000000000000'::uuid))
);
```

Recommended `kind` values for v1:

- `preference`
- `entity`
- `relationship`
- `routing_rule`
- `approval_rule`
- `field_mapping`
- `notification_preference`
- `document_destination`
- `drafting_preference`[cite:13]

### `memory_evidence`

This table links each knowledge item to the concrete evidence that supports it.[cite:13][cite:29] Evidence is essential for explainability and trust review.[cite:29][cite:35]

```sql
create table memory_evidence (
  id uuid primary key default gen_random_uuid(),
  knowledge_item_id uuid not null references knowledge_items(id) on delete cascade,
  tenant_id uuid not null references tenants(id),
  workspace_id uuid not null references workspaces(id),
  source_event_id uuid null,
  source_table text not null,
  source_type text not null,
  excerpt_json jsonb not null default '{}'::jsonb,
  weight numeric(5,4) not null default 1.0,
  observed_at timestamptz not null,
  created_at timestamptz not null default now()
);
```

`excerpt_json` should contain a compact explanation payload such as extracted fields, event metadata, run outcome, or observed user choice, rather than raw full documents.[cite:26][cite:35]

### `pattern_observations`

This table stores repeated behaviors before they become approved memory.[cite:13] It acts as the accumulation layer used by the inference worker.

```sql
create table pattern_observations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  workspace_id uuid not null references workspaces(id),
  user_id uuid null references users(id),
  flow_id uuid null references flows(id),
  pattern_type text not null,
  fingerprint text not null,
  evidence_count integer not null default 0,
  confidence numeric(5,4) not null check (confidence >= 0 and confidence <= 1),
  status text not null check (status in ('collecting','suggested','promoted','rejected','stale')),
  first_observed_at timestamptz not null,
  last_observed_at timestamptz not null,
  source_event_ids jsonb not null default '[]'::jsonb,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, fingerprint)
);
```

Examples of `pattern_type`:

- `approver_selection`
- `recipient_preference`
- `storage_destination`
- `field_extraction_pattern`
- `notification_channel_choice`
- `repeat_follow_up_behavior`[cite:13]

### `trust_policies`

This table defines what Flowerk is allowed to remember, suggest, or auto-apply.[cite:29][cite:35] It should support both per-user and workspace-managed trust rules.

```sql
create table trust_policies (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  workspace_id uuid not null references workspaces(id),
  user_id uuid null references users(id),
  memory_kind text not null,
  action_scope text not null check (action_scope in ('remember','suggest','use','auto_apply')),
  approval_required boolean not null default true,
  auto_apply_threshold numeric(5,4) null check (auto_apply_threshold >= 0 and auto_apply_threshold <= 1),
  retention_days integer null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### `memory_actions`

This table is the audit log for memory lifecycle changes and runtime usage.[cite:29][cite:35] It should answer questions like “who approved this?”, “when was it last used?”, and “why was it revoked?”.[cite:29]

```sql
create table memory_actions (
  id uuid primary key default gen_random_uuid(),
  knowledge_item_id uuid not null references knowledge_items(id) on delete cascade,
  tenant_id uuid not null references tenants(id),
  workspace_id uuid not null references workspaces(id),
  actor_type text not null check (actor_type in ('user','system','admin','worker')),
  actor_id uuid null,
  action text not null,
  reason text null,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
```

Recommended `action` values:

- `observed`
- `suggested`
- `approved`
- `activated`
- `used`
- `edited`
- `revoked`
- `expired`
- `merged`
- `dismissed`[cite:13][cite:29]

## Row-level security

Postgres row-level security should be enabled on all new tables so user and workspace memory is isolated at the database layer.[cite:21][cite:22][cite:25] PostgreSQL supports policies that constrain `select`, `insert`, `update`, and `delete` operations based on session context, which is important for multi-tenant systems and especially important for personalized memory data.[cite:21]

### Example RLS approach

Use session variables set by the application, such as:

- `app.current_tenant_id`
- `app.current_workspace_id`
- `app.current_user_id`
- `app.current_user_role`[cite:21][cite:22][cite:25]

Example policy pattern:

```sql
alter table knowledge_items enable row level security;

create policy knowledge_items_select_policy
on knowledge_items
for select
using (
  tenant_id = current_setting('app.current_tenant_id')::uuid
  and workspace_id = current_setting('app.current_workspace_id')::uuid
  and (
    scope = 'workspace'
    or (scope = 'user' and user_id = current_setting('app.current_user_id')::uuid)
    or (scope = 'flow')
  )
);
```

Admin and worker roles may need broader access, but those exceptions should be explicit and policy-driven rather than bypassing isolation in application code.[cite:21][cite:25]

## Memory lifecycle

Memory should follow a strict trust lifecycle rather than jumping from observation to silent usage.[cite:29][cite:35]

### States

| State | Meaning |
|---|---|
| `observed` | Flowerk has seen a pattern but has not suggested it yet. |
| `proposed` | Flowerk has enough evidence to ask whether it should save or use this memory. |
| `approved` | A user or policy has allowed this memory. |
| `active` | Flowerk may use this memory in suggestions or low-risk actions. |
| `stale` | The memory has not been reaffirmed recently. |
| `revoked` | A user or admin disabled the memory. |
| `expired` | The memory aged out automatically. |

### Promotion rules

A simple v1 rule is to promote a pattern into a suggestion when the same user or workspace repeats the same behavior 3 to 5 times within a configurable time window and no contradiction is observed.[cite:13] Confidence should increase based on repeat count, consistency, recency, and confirmation from explicit approvals.[cite:13][cite:29]

### Decay rules

- Lower confidence when a previously repeated behavior stops appearing over time.[cite:29]
- Mark memory as `stale` if it has not been reconfirmed within `retention_days` or a default interval.[cite:29]
- Mark memory as `expired` if it remains stale beyond a second interval and is not policy-pinned.[cite:29]

## Inference worker design

BullMQ is a strong fit for the asynchronous worker layer because pattern detection and memory promotion are background tasks rather than request-time interactions.[cite:27][cite:33] The worker should process evidence incrementally and avoid heavy ad hoc recomputation on every API request.[cite:27]

### Recommended jobs

#### `pattern-detect`

Reads recent `job_runs`, workflow events, approvals, and user choices, then updates or creates `pattern_observations` rows.[cite:13][cite:27][cite:33]

#### `memory-promote`

Scans `pattern_observations` and creates `intelligence_suggestions` rows when confidence thresholds are met.[cite:13] This preserves the current proposal-review pattern already present in Flowerk.[cite:13]

#### `memory-materialize`

When a suggestion is approved, creates or updates a `knowledge_items` row, links its evidence, and writes to `memory_actions`.[cite:13]

#### `memory-refresh`

Handles confidence decay, expiry, duplicate merges, and stale-state transitions.[cite:29]

### Worker inputs

The worker should consume:

- `job_runs`
- event logs
- user approvals and dismissals
- runtime action selections
- flow execution outcomes
- integration choice history[hide if unavailable in current schema][cite:13]

### Worker outputs

The worker should write:

- `pattern_observations`
- `intelligence_suggestions`
- `knowledge_items`
- `memory_evidence`
- `memory_actions`[cite:13]

## API specification

The Intelligence page and Settings → Memory views should read persisted memory from server APIs instead of relying on hardcoded arrays or client-side derivation.[cite:13]

### Existing APIs to keep

- `GET /api/intelligence/suggestions`
- `POST /api/intelligence/suggestions/:id/approve`
- `POST /api/intelligence/suggestions/:id/dismiss`[cite:13]

### New memory APIs

#### `GET /api/memory/items`

Returns persisted memory items visible to the current user within workspace scope rules.[cite:13][cite:21]

Query params:

- `scope=user|workspace|flow`
- `kind=...`
- `trust_state=...`
- `flow_id=...`
- `q=...`

#### `GET /api/memory/items/:id`

Returns a single memory item with evidence summary and recent actions.[cite:29]

#### `POST /api/memory/items/:id/approve`

Transitions memory from `proposed` to `approved` or `active`, depending on policy.[cite:13]

#### `POST /api/memory/items/:id/revoke`

Marks the memory as `revoked` and prevents future usage until reapproved.[cite:29][cite:35]

#### `POST /api/memory/items/:id/edit`

Allows safe correction of value payloads, labels, or permission modes by the user or admin.[cite:29]

#### `GET /api/memory/items/:id/evidence`

Returns linked evidence rows in reverse chronological order with compact explainability payloads.[cite:29]

#### `GET /api/memory/graph`

Returns a graph read model derived from approved `knowledge_items` and typed relationships for the Intelligence page.[cite:13] This should not be the system of record.[cite:13]

#### `GET /api/memory/policies`

Returns active trust policies for the current user and workspace.[cite:29][cite:35]

#### `POST /api/memory/policies`

Creates or updates trust policies for a memory kind or scope.[cite:29][cite:35]

## Graph read model

The graph UI should be generated from approved memory rather than written directly as primary storage.[cite:13] This avoids making graph nodes and edges the canonical record before the product has proven its memory model.[cite:13]

### Node types

- user
- flow
- vendor
- client
- invoice
- document
- approver
- destination
- channel[derive from active memory rows][cite:13]

### Edge types

- `sends_to`
- `approved_by`
- `stored_in`
- `mapped_to`
- `notifies`
- `belongs_to`
- `starts_from`[cite:13]

The graph endpoint should assemble these edges from `knowledge_items` where `kind = 'relationship'` or from other memory kinds with explicit relational payloads in `value_json`.[cite:13]

## Recommended memory types for v1

Start with memory that has clear user value, low ambiguity, and strong explainability.[cite:13][cite:29]

| Memory type | Example | Scope | Risk |
|---|---|---|---|
| Recipient preference | Send invoice reminders to billing@client.com | User / workspace | Low |
| Approval rule | Invoices above 500 go to finance manager | Workspace | Medium |
| Storage destination | Save signed contracts to Google Drive folder X | Flow / workspace | Low |
| Field mapping | Invoice email usually contains vendor name and amount | Flow | Low |
| Notification preference | Alert Slack #operations for overdue invoice events | Workspace | Low |
| Drafting preference | Save outbound vendor emails as drafts before sending | User | Medium |

Avoid broad freeform semantic memory in v1 because it is harder to govern, harder to explain, and more likely to accumulate stale or privacy-sensitive content.[cite:26][cite:29][cite:35]

## UI and product behavior

The feature should be presented as **Trusted Memory** or **What Flowerk has learned**, not as a raw technical memory system.[cite:4][cite:5] The product is aimed at non-technical operators, so trust depends on plain language, clear review states, and reversible controls.[cite:4][cite:5][cite:29]

### Memory card fields

Each memory item in the UI should show:

- What Flowerk learned.[cite:29]
- Why it believes it.[cite:29]
- Confidence level.[cite:13]
- Scope: user, workspace, or flow.[cite:13]
- Permission mode.[cite:29][cite:35]
- Last confirmed date.[cite:29]
- Actions: approve, revoke, edit, dismiss.[cite:13][cite:29]

### Suggested copy examples

- “Flowerk noticed that invoice reminders are usually sent to billing@acme.com.”[cite:13][cite:4]
- “This pattern was seen in 4 recent workflow runs.”[cite:13]
- “Use this automatically for future invoice reminders?”[cite:13][cite:29]
- “This memory is active for this workspace.”[cite:13]

## Security and privacy

The memory system should store compact structured evidence, not raw full-content archives, unless explicitly required for the workflow domain.[cite:26][cite:35] Retention windows should be configurable, and administrators should be able to disable memory categories for compliance-sensitive workspaces.[cite:29][cite:35]

### Required controls

- RLS on all memory tables.[cite:21][cite:22][cite:25]
- Audit log for all approvals, edits, revocations, and usage.[cite:29][cite:35]
- Per-kind retention rules.[cite:29]
- Policy-based auto-apply only for low-risk memory categories.[cite:29][cite:35]
- Clear user-visible controls for deleting or revoking memory.[cite:26][cite:29]

## Rollout plan

### Phase 1: Persisted memory foundation

- Keep `intelligence_suggestions` as the proposal layer.[cite:13]
- Add `knowledge_items`, `memory_evidence`, `pattern_observations`, and `memory_actions`.[cite:13]
- Enable RLS and workspace-aware API access.[cite:21][cite:22][cite:25]
- Replace demo memory arrays with real API-backed lists.[cite:13]

### Phase 2: Policy and trust controls

- Add `trust_policies`.[cite:29][cite:35]
- Introduce approval thresholds and low-risk auto-apply modes.[cite:29][cite:35]
- Add stale/expiry refresh jobs.[cite:29]

### Phase 3: Intelligence graph read model

- Build `/api/memory/graph` from active memory.[cite:13]
- Replace client-side graph derivation on the Intelligence page.[cite:13]
- Add evidence drill-down in graph node detail views.[cite:29]

### Phase 4: Personalization and actioning

- Use active memory to prefill builder fields and suggestions.[cite:4][cite:5][cite:13]
- Offer contextual recommendations during workflow creation and editing.[cite:4][cite:5]
- Expand memory types once trust and governance patterns are validated.[cite:29][cite:35]

## Open implementation decisions

These decisions should be finalized before build:

- Whether `workspace_id` alone is sufficient or whether all memory tables also need direct `tenant_id` for consistency and RLS efficiency.[cite:13][cite:21]
- Whether to use soft deletion for revoked memory versus keeping immutable action history and active-state filtering only.[cite:29]
- How to compute confidence scores consistently across pattern types.[cite:13]
- Whether approval can be delegated by role for workspace-level memories.[cite:29][cite:35]
- What the default retention period should be by memory kind.[cite:29][cite:35]

## Recommendation

The best v1 is not a full graph platform. It is a trust-led persisted memory ledger with evidence, review states, policy controls, and graph projection as a read model.[cite:13][cite:29][cite:35] That gives Flowerk a durable per-user and per-workspace knowledge base while keeping the system explainable, governable, and aligned with the existing suggestion-based architecture already present in the product.[cite:13][cite:4][cite:5]
