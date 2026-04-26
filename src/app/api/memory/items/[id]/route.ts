// GET /api/memory/items/[id]
// Returns a single knowledge item with its evidence summary and recent actions.

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import {
  mapKnowledgeItemRow,
  mapEvidenceRow,
  mapMemoryActionRow,
} from '@/lib/memory/types'
import type { KnowledgeItemRow, MemoryEvidenceRow, MemoryActionRow } from '@/lib/memory/types'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // ── Auth ────────────────────────────────────────────────────────────────────
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  const { id } = await params
  const service = createServiceClient()

  // ── Fetch item ───────────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: itemData, error: itemError } = await (service as any)
    .from('knowledge_items')
    .select('*')
    .eq('id',        id)
    .eq('tenant_id', tenantId)
    .single()

  if (itemError || !itemData) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const item = mapKnowledgeItemRow(itemData as KnowledgeItemRow)

  // ── Fetch evidence (latest 10) ───────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: evidenceData } = await (service as any)
    .from('memory_evidence')
    .select('*')
    .eq('knowledge_item_id', id)
    .eq('tenant_id',         tenantId)
    .order('observed_at',    { ascending: false })
    .limit(10)

  item.evidence = ((evidenceData ?? []) as MemoryEvidenceRow[]).map(mapEvidenceRow)

  // ── Fetch recent actions (latest 5) ─────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: actionData } = await (service as any)
    .from('memory_actions')
    .select('*')
    .eq('knowledge_item_id', id)
    .eq('tenant_id',         tenantId)
    .order('created_at',     { ascending: false })
    .limit(5)

  item.recentActions = ((actionData ?? []) as MemoryActionRow[]).map(mapMemoryActionRow)

  return NextResponse.json({ item })
}
