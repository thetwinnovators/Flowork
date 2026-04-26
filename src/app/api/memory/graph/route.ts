// GET /api/memory/graph
// Derives a graph read model from approved/active knowledge_items.
// This is NOT the source of truth — it is a projection for the Intelligence
// page. Nodes come from 'entity' kind items; edges from 'relationship' kind.

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import type { KnowledgeItemRow, GraphNode, GraphEdge, MemoryGraph } from '@/lib/memory/types'

const ACTIVE_STATES = ['approved', 'active']

export async function GET(_req: NextRequest) {
  // ── Auth ────────────────────────────────────────────────────────────────────
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  const service = createServiceClient()

  // ── Fetch all active memory items ────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (service as any)
    .from('knowledge_items')
    .select('*')
    .eq('tenant_id', tenantId)
    .in('trust_state', ACTIVE_STATES)
    .limit(500)

  if (error) {
    console.error('[Memory] GET /graph error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  const rows = (data ?? []) as KnowledgeItemRow[]

  // ── Derive nodes from entity/relationship items ──────────────────────────────
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []

  // Map of normalized_key → node id for edge resolution
  const keyToNodeId = new Map<string, string>()

  for (const row of rows) {
    if (row.kind === 'entity') {
      // value_json expected shape: { entityType, label }
      const val = row.value_json as Record<string, string>
      const nodeType = (val.entity_type ?? 'client') as GraphNode['type']
      const node: GraphNode = {
        id:           row.id,
        type:         nodeType,
        label:        val.label ?? row.title,
        confidence:   Number(row.confidence),
        trustState:   row.trust_state,
        sourceItemId: row.id,
      }
      nodes.push(node)
      keyToNodeId.set(row.normalized_key, row.id)
    }
  }

  for (const row of rows) {
    if (row.kind === 'relationship') {
      // value_json expected shape: { source_key, target_key, edge_label }
      const val = row.value_json as Record<string, string>
      const sourceId = keyToNodeId.get(val.source_key)
      const targetId = keyToNodeId.get(val.target_key)

      if (sourceId && targetId) {
        edges.push({
          id:           row.id,
          sourceId,
          targetId,
          label:        (val.edge_label ?? 'belongs_to') as GraphEdge['label'],
          sourceItemId: row.id,
        })
      }
    }
  }

  // ── Derive implicit nodes from other active memory kinds ─────────────────────
  // For items that aren't explicit entity/relationship kinds, surface their
  // subjects as lightweight attribute nodes so the graph stays populated.
  for (const row of rows) {
    if (row.kind !== 'entity' && row.kind !== 'relationship') {
      if (keyToNodeId.has(row.normalized_key)) continue
      nodes.push({
        id:           row.id,
        type:         'destination',   // generic fallback type
        label:        row.title,
        confidence:   Number(row.confidence),
        trustState:   row.trust_state,
        sourceItemId: row.id,
      })
      keyToNodeId.set(row.normalized_key, row.id)
    }
  }

  const graph: MemoryGraph = { nodes, edges }
  return NextResponse.json(graph)
}
