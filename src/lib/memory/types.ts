// ─── Trusted Memory — Type Definitions ───────────────────────────────────────

// ── Enumerations ──────────────────────────────────────────────────────────────

export type MemoryScope =
  | 'user'
  | 'workspace'
  | 'flow'

export type MemoryKind =
  | 'preference'
  | 'entity'
  | 'relationship'
  | 'routing_rule'
  | 'approval_rule'
  | 'field_mapping'
  | 'notification_preference'
  | 'document_destination'
  | 'drafting_preference'

export type TrustState =
  | 'observed'
  | 'proposed'
  | 'approved'
  | 'active'
  | 'stale'
  | 'revoked'
  | 'expired'

export type PermissionMode =
  | 'observe_only'
  | 'suggest_only'
  | 'use_with_approval'
  | 'auto_apply_low_risk'
  | 'workspace_managed'

export type MemoryRiskLevel = 'low' | 'medium' | 'high'

export type PatternObservationStatus =
  | 'collecting'
  | 'suggested'
  | 'promoted'
  | 'rejected'
  | 'stale'

export type MemoryActorType = 'user' | 'system' | 'admin' | 'worker'

export type MemoryActionType =
  | 'observed'
  | 'suggested'
  | 'approved'
  | 'activated'
  | 'used'
  | 'edited'
  | 'revoked'
  | 'expired'
  | 'merged'
  | 'dismissed'

// ── DB row shapes (snake_case) ────────────────────────────────────────────────

export interface KnowledgeItemRow {
  id: string
  tenant_id: string
  user_id: string | null
  flow_id: string | null
  scope: MemoryScope
  kind: MemoryKind
  title: string
  normalized_key: string
  value_json: Record<string, unknown>
  confidence: number
  trust_state: TrustState
  permission_mode: PermissionMode
  risk_level: MemoryRiskLevel
  first_observed_at: string
  last_observed_at: string
  activated_at: string | null
  expires_at: string | null
  created_at: string
  updated_at: string
}

export interface MemoryEvidenceRow {
  id: string
  knowledge_item_id: string
  tenant_id: string
  source_event_id: string | null
  source_table: string
  source_type: string
  excerpt_json: Record<string, unknown>
  weight: number
  observed_at: string
  created_at: string
}

export interface PatternObservationRow {
  id: string
  tenant_id: string
  user_id: string | null
  flow_id: string | null
  pattern_type: string
  fingerprint: string
  evidence_count: number
  confidence: number
  status: PatternObservationStatus
  first_observed_at: string
  last_observed_at: string
  source_event_ids: string[]
  metadata_json: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface TrustPolicyRow {
  id: string
  tenant_id: string
  user_id: string | null
  memory_kind: string
  action_scope: 'remember' | 'suggest' | 'use' | 'auto_apply'
  approval_required: boolean
  auto_apply_threshold: number | null
  retention_days: number | null
  enabled: boolean
  created_at: string
  updated_at: string
}

export interface MemoryActionRow {
  id: string
  knowledge_item_id: string
  tenant_id: string
  actor_type: MemoryActorType
  actor_id: string | null
  action: MemoryActionType
  reason: string | null
  metadata_json: Record<string, unknown>
  created_at: string
}

// ── App types (camelCase) ─────────────────────────────────────────────────────

export interface KnowledgeItem {
  id: string
  tenantId: string
  userId: string | null
  flowId: string | null
  scope: MemoryScope
  kind: MemoryKind
  title: string
  normalizedKey: string
  valueJson: Record<string, unknown>
  confidence: number
  trustState: TrustState
  permissionMode: PermissionMode
  riskLevel: MemoryRiskLevel
  firstObservedAt: string
  lastObservedAt: string
  activatedAt: string | null
  expiresAt: string | null
  createdAt: string
  updatedAt: string
  // Optional enrichment — populated by detail endpoints
  evidence?: MemoryEvidence[]
  recentActions?: MemoryAction[]
}

export interface MemoryEvidence {
  id: string
  knowledgeItemId: string
  sourceEventId: string | null
  sourceTable: string
  sourceType: string
  excerptJson: Record<string, unknown>
  weight: number
  observedAt: string
  createdAt: string
}

export interface PatternObservation {
  id: string
  tenantId: string
  userId: string | null
  flowId: string | null
  patternType: string
  fingerprint: string
  evidenceCount: number
  confidence: number
  status: PatternObservationStatus
  firstObservedAt: string
  lastObservedAt: string
  sourceEventIds: string[]
  metadataJson: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export interface TrustPolicy {
  id: string
  tenantId: string
  userId: string | null
  memoryKind: string
  actionScope: 'remember' | 'suggest' | 'use' | 'auto_apply'
  approvalRequired: boolean
  autoApplyThreshold: number | null
  retentionDays: number | null
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export interface MemoryAction {
  id: string
  knowledgeItemId: string
  actorType: MemoryActorType
  actorId: string | null
  action: MemoryActionType
  reason: string | null
  metadataJson: Record<string, unknown>
  createdAt: string
}

// ── Graph read model ──────────────────────────────────────────────────────────

export interface GraphNode {
  id: string
  type: 'user' | 'flow' | 'vendor' | 'client' | 'invoice' | 'document' | 'approver' | 'destination' | 'channel'
  label: string
  confidence: number
  trustState: TrustState
  sourceItemId: string
}

export interface GraphEdge {
  id: string
  sourceId: string
  targetId: string
  label: 'sends_to' | 'approved_by' | 'stored_in' | 'mapped_to' | 'notifies' | 'belongs_to' | 'starts_from'
  sourceItemId: string
}

export interface MemoryGraph {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

// ── Row mappers ───────────────────────────────────────────────────────────────

export function mapKnowledgeItemRow(row: KnowledgeItemRow): KnowledgeItem {
  return {
    id:              row.id,
    tenantId:        row.tenant_id,
    userId:          row.user_id,
    flowId:          row.flow_id,
    scope:           row.scope,
    kind:            row.kind,
    title:           row.title,
    normalizedKey:   row.normalized_key,
    valueJson:       row.value_json,
    confidence:      row.confidence,
    trustState:      row.trust_state,
    permissionMode:  row.permission_mode,
    riskLevel:       row.risk_level,
    firstObservedAt: row.first_observed_at,
    lastObservedAt:  row.last_observed_at,
    activatedAt:     row.activated_at,
    expiresAt:       row.expires_at,
    createdAt:       row.created_at,
    updatedAt:       row.updated_at,
  }
}

export function mapEvidenceRow(row: MemoryEvidenceRow): MemoryEvidence {
  return {
    id:               row.id,
    knowledgeItemId:  row.knowledge_item_id,
    sourceEventId:    row.source_event_id,
    sourceTable:      row.source_table,
    sourceType:       row.source_type,
    excerptJson:      row.excerpt_json,
    weight:           row.weight,
    observedAt:       row.observed_at,
    createdAt:        row.created_at,
  }
}

export function mapPatternObservationRow(row: PatternObservationRow): PatternObservation {
  return {
    id:               row.id,
    tenantId:         row.tenant_id,
    userId:           row.user_id,
    flowId:           row.flow_id,
    patternType:      row.pattern_type,
    fingerprint:      row.fingerprint,
    evidenceCount:    row.evidence_count,
    confidence:       row.confidence,
    status:           row.status,
    firstObservedAt:  row.first_observed_at,
    lastObservedAt:   row.last_observed_at,
    sourceEventIds:   row.source_event_ids,
    metadataJson:     row.metadata_json,
    createdAt:        row.created_at,
    updatedAt:        row.updated_at,
  }
}

export function mapTrustPolicyRow(row: TrustPolicyRow): TrustPolicy {
  return {
    id:                  row.id,
    tenantId:            row.tenant_id,
    userId:              row.user_id,
    memoryKind:          row.memory_kind,
    actionScope:         row.action_scope,
    approvalRequired:    row.approval_required,
    autoApplyThreshold:  row.auto_apply_threshold,
    retentionDays:       row.retention_days,
    enabled:             row.enabled,
    createdAt:           row.created_at,
    updatedAt:           row.updated_at,
  }
}

export function mapMemoryActionRow(row: MemoryActionRow): MemoryAction {
  return {
    id:               row.id,
    knowledgeItemId:  row.knowledge_item_id,
    actorType:        row.actor_type,
    actorId:          row.actor_id,
    action:           row.action,
    reason:           row.reason,
    metadataJson:     row.metadata_json,
    createdAt:        row.created_at,
  }
}
