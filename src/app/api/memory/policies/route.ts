// GET  /api/memory/policies — list active trust policies for tenant + user
// POST /api/memory/policies — create or update a trust policy

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { mapTrustPolicyRow } from '@/lib/memory/types'
import type { TrustPolicyRow } from '@/lib/memory/types'

const PolicySchema = z.object({
  memoryKind:          z.string().min(1),
  actionScope:         z.enum(['remember', 'suggest', 'use', 'auto_apply']),
  approvalRequired:    z.boolean().default(true),
  autoApplyThreshold:  z.number().min(0).max(1).nullable().optional(),
  retentionDays:       z.number().int().positive().nullable().optional(),
  enabled:             z.boolean().default(true),
})

async function resolveAuth(req: NextRequest) {
  const supabase  = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined

  return tenantId ? { user, tenantId } : null
}

export async function GET(req: NextRequest) {
  const auth = await resolveAuth(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user, tenantId } = auth

  const service = createServiceClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (service as any)
    .from('trust_policies')
    .select('*')
    .eq('tenant_id', tenantId)
    .or(`user_id.is.null,user_id.eq.${user.id}`)
    .eq('enabled', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[Memory] GET /policies error:', error.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  const policies = ((data ?? []) as TrustPolicyRow[]).map(mapTrustPolicyRow)
  return NextResponse.json({ policies })
}

export async function POST(req: NextRequest) {
  const auth = await resolveAuth(req)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { user, tenantId } = auth

  const body   = await req.json().catch(() => ({}))
  const parsed = PolicySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const d   = parsed.data
  const now = new Date().toISOString()

  const service = createServiceClient()
  // Upsert by (tenant_id, user_id, memory_kind, action_scope)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (service as any)
    .from('trust_policies')
    .upsert({
      tenant_id:            tenantId,
      user_id:              user.id,
      memory_kind:          d.memoryKind,
      action_scope:         d.actionScope,
      approval_required:    d.approvalRequired,
      auto_apply_threshold: d.autoApplyThreshold ?? null,
      retention_days:       d.retentionDays      ?? null,
      enabled:              d.enabled,
      updated_at:           now,
    }, { onConflict: 'tenant_id,user_id,memory_kind,action_scope' })
    .select('*')
    .single()

  if (error || !data) {
    console.error('[Memory] POST /policies error:', error?.message)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }

  return NextResponse.json(
    { policy: mapTrustPolicyRow(data as TrustPolicyRow) },
    { status: 201 }
  )
}
