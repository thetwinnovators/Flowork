// ─── Trusted Memory — Client-side fetch helpers ───────────────────────────────
// All functions call the /api/memory/* routes and return typed app objects.

import type {
  KnowledgeItem,
  MemoryEvidence,
  MemoryAction,
  MemoryGraph,
  TrustPolicy,
  MemoryScope,
  MemoryKind,
  TrustState,
  PermissionMode,
} from './types'

export type {
  KnowledgeItem,
  MemoryEvidence,
  MemoryAction,
  MemoryGraph,
  TrustPolicy,
  MemoryScope,
  MemoryKind,
  TrustState,
  PermissionMode,
}

// ── List ──────────────────────────────────────────────────────────────────────

export interface FetchItemsOptions {
  scope?: MemoryScope
  kind?: MemoryKind
  /** Single state or comma-joined list */
  trustState?: TrustState | TrustState[]
  flowId?: string
  /** Full-text search against title */
  q?: string
  limit?: number
}

export async function fetchMemoryItems(
  opts: FetchItemsOptions = {}
): Promise<{ items: KnowledgeItem[]; total: number }> {
  const params = new URLSearchParams()
  if (opts.scope)      params.set('scope',       opts.scope)
  if (opts.kind)       params.set('kind',        opts.kind)
  if (opts.flowId)     params.set('flow_id',     opts.flowId)
  if (opts.q)          params.set('q',           opts.q)
  if (opts.limit)      params.set('limit',       String(opts.limit))
  if (opts.trustState) {
    const val = Array.isArray(opts.trustState)
      ? opts.trustState.join(',')
      : opts.trustState
    params.set('trust_state', val)
  }

  const res = await fetch(`/api/memory/items?${params.toString()}`)
  if (!res.ok) throw new Error(`[memory] GET /items failed: ${res.status}`)
  return res.json() as Promise<{ items: KnowledgeItem[]; total: number }>
}

// ── Single item ───────────────────────────────────────────────────────────────

export async function fetchMemoryItem(id: string): Promise<KnowledgeItem> {
  const res = await fetch(`/api/memory/items/${id}`)
  if (!res.ok) throw new Error(`[memory] GET /items/${id} failed: ${res.status}`)
  const { item } = await res.json()
  return item as KnowledgeItem
}

// ── Approve ───────────────────────────────────────────────────────────────────

export async function approveMemoryItem(id: string): Promise<KnowledgeItem> {
  const res = await fetch(`/api/memory/items/${id}/approve`, { method: 'POST' })
  if (!res.ok) throw new Error(`[memory] POST /items/${id}/approve failed: ${res.status}`)
  const { item } = await res.json()
  return item as KnowledgeItem
}

// ── Revoke ────────────────────────────────────────────────────────────────────

export async function revokeMemoryItem(
  id: string,
  reason?: string
): Promise<KnowledgeItem> {
  const res = await fetch(`/api/memory/items/${id}/revoke`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ reason }),
  })
  if (!res.ok) throw new Error(`[memory] POST /items/${id}/revoke failed: ${res.status}`)
  const { item } = await res.json()
  return item as KnowledgeItem
}

// ── Edit ──────────────────────────────────────────────────────────────────────

export interface EditItemPayload {
  title?:          string
  valueJson?:      Record<string, unknown>
  permissionMode?: PermissionMode
}

export async function editMemoryItem(
  id: string,
  patch: EditItemPayload
): Promise<KnowledgeItem> {
  const res = await fetch(`/api/memory/items/${id}/edit`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(patch),
  })
  if (!res.ok) throw new Error(`[memory] POST /items/${id}/edit failed: ${res.status}`)
  const { item } = await res.json()
  return item as KnowledgeItem
}

// ── Evidence ──────────────────────────────────────────────────────────────────

export async function fetchMemoryEvidence(id: string): Promise<MemoryEvidence[]> {
  const res = await fetch(`/api/memory/items/${id}/evidence`)
  if (!res.ok) throw new Error(`[memory] GET /items/${id}/evidence failed: ${res.status}`)
  const { evidence } = await res.json()
  return evidence as MemoryEvidence[]
}

// ── Graph ─────────────────────────────────────────────────────────────────────

export async function fetchMemoryGraph(): Promise<MemoryGraph> {
  const res = await fetch('/api/memory/graph')
  if (!res.ok) throw new Error(`[memory] GET /graph failed: ${res.status}`)
  return res.json() as Promise<MemoryGraph>
}

// ── Policies ──────────────────────────────────────────────────────────────────

export async function fetchTrustPolicies(): Promise<TrustPolicy[]> {
  const res = await fetch('/api/memory/policies')
  if (!res.ok) throw new Error(`[memory] GET /policies failed: ${res.status}`)
  const { policies } = await res.json()
  return policies as TrustPolicy[]
}
