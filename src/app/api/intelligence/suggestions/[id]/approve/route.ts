// src/app/api/intelligence/suggestions/[id]/approve/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Auth
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  const { id } = await params
  const serviceClient = createServiceClient()

  // Fetch to verify ownership and retrieve flow_id for optional redirect
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: suggestion } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .select('id, tenant_id, flow_id')
    .eq('id', id)
    .single()

  if (!suggestion) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (suggestion.tenant_id !== tenantId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .update({ status: 'approved', updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    console.error('[Intelligence] Approve error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  const response: { ok: boolean; redirectTo?: string } = { ok: true }
  if (suggestion.flow_id) {
    response.redirectTo = `/flows/${suggestion.flow_id}/edit`
  }

  return NextResponse.json(response)
}
