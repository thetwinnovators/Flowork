// POST /api/memory/items/[id]/revoke
// Marks a knowledge item as revoked — prevents future usage until re-approved.
// Body: { reason?: string }

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapKnowledgeItemRow } from '@/lib/memory/types'
import type { KnowledgeItemRow } from '@/lib/memory/types'

export async function POST(
  req: NextRequest,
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
  const body = await req.json().catch(() => ({}))
  const reason = typeof body.reason === 'string' ? body.reason.trim() : null

  const service = createServiceClient()
  const now     = new Date().toISOString()

  // ── Verify item belongs to tenant ───────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existing, error: fetchError } = await (service as any)
    .from('knowledge_items')
    .select('id')
    .eq('id',        id)
    .eq('tenant_id', tenantId)
    .single()

  if (fetchError || !existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // ── Update item ──────────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: updated, error: updateError } = await (service as any)
    .from('knowledge_items')
    .update({ trust_state: 'revoked', updated_at: now })
    .eq('id',        id)
    .eq('tenant_id', tenantId)
    .select('*')
    .single()

  if (updateError || !updated) {
    console.error('[Memory] POST /revoke error:', updateError?.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  // ── Audit record ─────────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (service as any).from('memory_actions').insert({
    knowledge_item_id: id,
    tenant_id:         tenantId,
    actor_type:        'user',
    actor_id:          user.id,
    action:            'revoked',
    reason:            reason,
    created_at:        now,
  })

  return NextResponse.json({ item: mapKnowledgeItemRow(updated as KnowledgeItemRow) })
}
