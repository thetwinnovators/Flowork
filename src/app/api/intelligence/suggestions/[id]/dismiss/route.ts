import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'

export async function POST(
  req: NextRequest,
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

  // Parse body safely — permanent defaults to false (snooze for 7 days)
  const body = await req.json().catch(() => ({}))
  const permanent = body.permanent === true

  const serviceClient = createServiceClient()

  // Verify ownership
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: suggestion } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .select('id, tenant_id')
    .eq('id', id)
    .single()

  if (!suggestion) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (suggestion.tenant_id !== tenantId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const updatePayload = permanent
    ? { status: 'dismissed', updated_at: new Date().toISOString() }
    : { status: 'snoozed', snoozed_until: sevenDaysFromNow, updated_at: new Date().toISOString() }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (serviceClient as any)
    .from('intelligence_suggestions')
    .update(updatePayload)
    .eq('id', id)

  if (error) {
    console.error('[Intelligence] Dismiss error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
