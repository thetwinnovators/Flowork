// GET /api/memory/items
// Returns persisted knowledge_items visible to the authenticated tenant.

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapKnowledgeItemRow } from '@/lib/memory/types'
import type { KnowledgeItemRow, MemoryScope, MemoryKind, TrustState } from '@/lib/memory/types'

export async function GET(req: NextRequest) {
  // ── Auth ────────────────────────────────────────────────────────────────────
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  // ── Query params ─────────────────────────────────────────────────────────────
  const { searchParams } = new URL(req.url)
  const scope       = searchParams.get('scope')       as MemoryScope | null
  const kind        = searchParams.get('kind')        as MemoryKind  | null
  const flowId      = searchParams.get('flow_id')
  const q           = searchParams.get('q')
  const limit       = Math.min(parseInt(searchParams.get('limit') ?? '50', 10), 200)
  const trustStates = searchParams.get('trust_state')?.split(',').filter(Boolean) as TrustState[] | undefined

  // ── Query ────────────────────────────────────────────────────────────────────
  const service = createServiceClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (service as any)
    .from('knowledge_items')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('confidence',      { ascending: false })
    .order('last_observed_at', { ascending: false })
    .limit(limit)

  if (scope)               query = query.eq('scope',       scope)
  if (kind)                query = query.eq('kind',        kind)
  if (flowId)              query = query.eq('flow_id',     flowId)
  if (trustStates?.length) query = query.in('trust_state', trustStates)
  if (q)                   query = query.ilike('title',    `%${q}%`)

  const { data, error } = await query

  if (error) {
    console.error('[Memory] GET /items error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  const items = (data ?? []).map((row: KnowledgeItemRow) => mapKnowledgeItemRow(row))
  return NextResponse.json({ items, total: items.length })
}
