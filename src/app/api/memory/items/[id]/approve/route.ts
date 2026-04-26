// POST /api/memory/items/[id]/approve
// Transitions a knowledge item from proposed → approved → active.
// Also writes an audit record to memory_actions.

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapKnowledgeItemRow } from '@/lib/memory/types'
import type { KnowledgeItemRow, TrustState } from '@/lib/memory/types'

export async function POST(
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
  const now     = new Date().toISOString()

  // ── Verify item belongs to tenant ───────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existing, error: fetchError } = await (service as any)
    .from('knowledge_items')
    .select('id, trust_state, risk_level')
    .eq('id',        id)
    .eq('tenant_id', tenantId)
    .single()

  if (fetchError || !existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Low-risk items go straight to active; others land at approved pending policy
  const nextState: TrustState =
    existing.risk_level === 'low' ? 'active' : 'approved'

  // ── Update item ──────────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: updated, error: updateError } = await (service as any)
    .from('knowledge_items')
    .update({
      trust_state:  nextState,
      activated_at: nextState === 'active' ? now : null,
      updated_at:   now,
    })
    .eq('id',        id)
    .eq('tenant_id', tenantId)
    .select('*')
    .single()

  if (updateError || !updated) {
    console.error('[Memory] POST /approve error:', updateError?.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  // ── Audit record ─────────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (service as any).from('memory_actions').insert({
    knowledge_item_id: id,
    tenant_id:         tenantId,
    actor_type:        'user',
    actor_id:          user.id,
    action:            nextState === 'active' ? 'activated' : 'approved',
    created_at:        now,
  })

  return NextResponse.json({ item: mapKnowledgeItemRow(updated as KnowledgeItemRow) })
}
