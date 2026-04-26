-- ─────────────────────────────────────────────────────────────────────────────
-- 003_trusted_memory.sql
-- Phase 1: Persisted memory foundation
--
-- Adds five tables that back the Flowerk Trusted Memory system.
-- The existing intelligence_suggestions table continues to serve as the
-- proposal inbox; these tables hold durable, evidence-backed knowledge items
-- and the audit trail around them.
--
-- Open v1 decision: workspaces table does not yet exist, so workspace-level
-- scoping is handled via tenant_id. A workspace_id FK can be added in a
-- later migration once the workspaces table is introduced.
-- ─────────────────────────────────────────────────────────────────────────────


-- ── knowledge_items ──────────────────────────────────────────────────────────
-- Source of truth for every persisted trusted memory item.
-- Each row represents a durable fact, preference, entity relationship,
-- routing rule, or flow-specific pattern that Flowerk may reference later.

create table if not exists knowledge_items (
  id               uuid        primary key default gen_random_uuid(),
  tenant_id        uuid        not null references tenants(id) on delete cascade,
  user_id          uuid        null     references users(id)   on delete set null,
  flow_id          uuid        null     references flows(id)   on delete set null,

  scope            text        not null check (scope in ('user', 'workspace', 'flow')),
  kind             text        not null check (kind in (
                     'preference', 'entity', 'relationship', 'routing_rule',
                     'approval_rule', 'field_mapping', 'notification_preference',
                     'document_destination', 'drafting_preference'
                   )),

  title            text        not null,
  normalized_key   text        not null,
  value_json       jsonb       not null default '{}'::jsonb,

  confidence       numeric(5,4) not null default 0.0
                     check (confidence >= 0 and confidence <= 1),

  trust_state      text        not null default 'observed'
                     check (trust_state in (
                       'observed', 'proposed', 'approved', 'active',
                       'stale', 'revoked', 'expired'
                     )),

  permission_mode  text        not null default 'suggest_only'
                     check (permission_mode in (
                       'observe_only', 'suggest_only', 'use_with_approval',
                       'auto_apply_low_risk', 'workspace_managed'
                     )),

  risk_level       text        not null default 'low'
                     check (risk_level in ('low', 'medium', 'high')),

  first_observed_at timestamptz not null default now(),
  last_observed_at  timestamptz not null default now(),
  activated_at      timestamptz null,
  expires_at        timestamptz null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Dedup index: one memory item per (tenant + key + scope + user + flow)
create unique index if not exists knowledge_items_dedup_idx
  on knowledge_items (
    tenant_id,
    normalized_key,
    scope,
    coalesce(user_id,  '00000000-0000-0000-0000-000000000000'::uuid),
    coalesce(flow_id,  '00000000-0000-0000-0000-000000000000'::uuid)
  );

create index if not exists knowledge_items_tenant_state_idx
  on knowledge_items (tenant_id, trust_state);

create index if not exists knowledge_items_tenant_kind_idx
  on knowledge_items (tenant_id, kind);

alter table knowledge_items enable row level security;

create policy "knowledge_items_tenant_isolation"
  on knowledge_items
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);


-- ── memory_evidence ──────────────────────────────────────────────────────────
-- Links each knowledge item to the concrete events that support it.
-- Evidence is essential for explainability — users can inspect why a
-- preference or rule exists.

create table if not exists memory_evidence (
  id                  uuid        primary key default gen_random_uuid(),
  knowledge_item_id   uuid        not null references knowledge_items(id) on delete cascade,
  tenant_id           uuid        not null references tenants(id)         on delete cascade,

  source_event_id     uuid        null,   -- job_runs.id or similar
  source_table        text        not null,
  source_type         text        not null,

  -- Compact explainability payload (not raw full-content)
  excerpt_json        jsonb       not null default '{}'::jsonb,
  weight              numeric(5,4) not null default 1.0,

  observed_at         timestamptz not null,
  created_at          timestamptz not null default now()
);

create index if not exists memory_evidence_item_idx
  on memory_evidence (knowledge_item_id, observed_at desc);

alter table memory_evidence enable row level security;

create policy "memory_evidence_tenant_isolation"
  on memory_evidence
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);


-- ── pattern_observations ─────────────────────────────────────────────────────
-- Accumulation layer for repeated behaviors before they are promoted into
-- approved knowledge items. The inference worker writes here; the
-- memory-promote worker reads here and emits intelligence_suggestions rows.

create table if not exists pattern_observations (
  id               uuid        primary key default gen_random_uuid(),
  tenant_id        uuid        not null references tenants(id) on delete cascade,
  user_id          uuid        null     references users(id)   on delete set null,
  flow_id          uuid        null     references flows(id)   on delete set null,

  pattern_type     text        not null,
  fingerprint      text        not null,   -- deterministic hash for dedup

  evidence_count   integer     not null default 0,
  confidence       numeric(5,4) not null default 0.0
                     check (confidence >= 0 and confidence <= 1),

  status           text        not null default 'collecting'
                     check (status in (
                       'collecting', 'suggested', 'promoted', 'rejected', 'stale'
                     )),

  first_observed_at timestamptz not null default now(),
  last_observed_at  timestamptz not null default now(),

  source_event_ids  jsonb       not null default '[]'::jsonb,
  metadata_json     jsonb       not null default '{}'::jsonb,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  unique (tenant_id, fingerprint)
);

create index if not exists pattern_observations_tenant_status_idx
  on pattern_observations (tenant_id, status);

alter table pattern_observations enable row level security;

create policy "pattern_observations_tenant_isolation"
  on pattern_observations
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);


-- ── trust_policies ───────────────────────────────────────────────────────────
-- Rules that govern what Flowerk is permitted to remember, suggest, or
-- auto-apply per memory kind and action scope.

create table if not exists trust_policies (
  id                   uuid        primary key default gen_random_uuid(),
  tenant_id            uuid        not null references tenants(id) on delete cascade,
  user_id              uuid        null     references users(id)   on delete set null,

  memory_kind          text        not null,
  action_scope         text        not null
                         check (action_scope in ('remember', 'suggest', 'use', 'auto_apply')),

  approval_required    boolean     not null default true,
  auto_apply_threshold numeric(5,4) null
                         check (auto_apply_threshold >= 0 and auto_apply_threshold <= 1),
  retention_days       integer     null,
  enabled              boolean     not null default true,

  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table trust_policies enable row level security;

create policy "trust_policies_tenant_isolation"
  on trust_policies
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);


-- ── memory_actions ───────────────────────────────────────────────────────────
-- Immutable audit log for every memory lifecycle change and runtime usage.
-- Answers: who approved this? when was it last used? why was it revoked?

create table if not exists memory_actions (
  id                uuid        primary key default gen_random_uuid(),
  knowledge_item_id uuid        not null references knowledge_items(id) on delete cascade,
  tenant_id         uuid        not null references tenants(id)          on delete cascade,

  actor_type        text        not null
                      check (actor_type in ('user', 'system', 'admin', 'worker')),
  actor_id          uuid        null,

  action            text        not null
                      check (action in (
                        'observed', 'suggested', 'approved', 'activated',
                        'used', 'edited', 'revoked', 'expired', 'merged', 'dismissed'
                      )),

  reason            text        null,
  metadata_json     jsonb       not null default '{}'::jsonb,
  created_at        timestamptz not null default now()
);

create index if not exists memory_actions_item_idx
  on memory_actions (knowledge_item_id, created_at desc);

create index if not exists memory_actions_tenant_idx
  on memory_actions (tenant_id, created_at desc);

alter table memory_actions enable row level security;

create policy "memory_actions_tenant_isolation"
  on memory_actions
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
