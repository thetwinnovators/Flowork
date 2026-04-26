// POST /api/memory/items/[id]/edit
// Safe correction of title, value_json, or permission_mode.
// Body: { title?: string; valueJson?: object; permissionMode?: string }

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapKnowledgeItemRow } from '@/lib/memory/types'
import type { KnowledgeItemRow } from '@/lib/memory/types'

const EditSchema = z.object({
  title:          z.string().min(1).max(300).optional(),
  valueJson:      z.record(z.unknown()).optional(),
  permissionMode: z.enum([
    'observe_only', 'suggest_only', 'use_with_approval',
    'auto_apply_low_risk', 'workspace_managed',
  ]).optional(),
})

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

  // ── Validate body ───────────────────────────────────────────────────────────
  const body = await req.json().catch(() => ({}))
  const parsed = EditSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const { title, valueJson, permissionMode } = parsed.data

  if (!title && !valueJson && !permissionMode) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  const { id } = await params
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

  // ── Build patch ──────────────────────────────────────────────────────────────
  const patch: Record<string, unknown> = { updated_at: now }
  if (title)          patch.title           = title
  if (valueJson)      patch.value_json      = valueJson
  if (permissionMode) patch.permission_mode = permissionMode

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: updated, error: updateError } = await (service as any)
    .from('knowledge_items')
    .update(patch)
    .eq('id',        id)
    .eq('tenant_id', tenantId)
    .select('*')
    .single()

  if (updateError || !updated) {
    console.error('[Memory] POST /edit error:', updateError?.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  // ── Audit record ─────────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (service as any).from('memory_actions').insert({
    knowledge_item_id: id,
    tenant_id:         tenantId,
    actor_type:        'user',
    actor_id:          user.id,
    action:            'edited',
    metadata_json:     { fields: Object.keys(patch).filter(k => k !== 'updated_at') },
    created_at:        now,
  })

  return NextResponse.json({ item: mapKnowledgeItemRow(updated as KnowledgeItemRow) })
}
