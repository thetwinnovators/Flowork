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
