// GET /api/memory/items/[id]/evidence
// Returns linked evidence rows in reverse chronological order.

import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapEvidenceRow } from '@/lib/memory/types'
import type { MemoryEvidenceRow } from '@/lib/memory/types'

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

  // ── Verify item ownership ───────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: item, error: itemError } = await (service as any)
    .from('knowledge_items')
    .select('id')
    .eq('id',        id)
    .eq('tenant_id', tenantId)
    .single()

  if (itemError || !item) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // ── Fetch evidence ───────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (service as any)
    .from('memory_evidence')
    .select('*')
    .eq('knowledge_item_id', id)
    .eq('tenant_id',         tenantId)
    .order('observed_at',    { ascending: false })
    .limit(50)

  if (error) {
    console.error('[Memory] GET /evidence error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  const evidence = ((data ?? []) as MemoryEvidenceRow[]).map(mapEvidenceRow)
  return NextResponse.json({ evidence })
}
