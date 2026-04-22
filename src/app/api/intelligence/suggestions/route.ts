// src/app/api/intelligence/suggestions/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapSuggestionRow } from '@/lib/intelligence/suggestions'

export async function GET(req: NextRequest) {
  // Auth
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })

  // Parse query params
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') ?? 'pending'
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '20', 10), 100)

  const serviceClient = createServiceClient()
  const now = new Date().toISOString()

  // Build query
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (serviceClient as any)
    .from('intelligence_suggestions')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('confidence', { ascending: false })
    .limit(limit)

  if (status === 'pending') {
    // Include snoozed suggestions whose snooze period has elapsed
    query = query.or(`status.eq.pending,and(status.eq.snoozed,snoozed_until.lt.${now})`)
  } else if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data, error } = await query

  if (error) {
    console.error('[Intelligence] GET suggestions error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const suggestions = (data ?? []).map((row: any) => mapSuggestionRow(row))
  const pendingCount = suggestions.filter(
    (s: any) => s.status === 'pending' || s.status === 'snoozed'
  ).length

  return NextResponse.json({ suggestions, pendingCount })
}
