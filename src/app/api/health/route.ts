import { createServiceClient } from '@/lib/supabase/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  // This endpoint returns per-tenant flow health data.
  // Require an authenticated session and scope results to that tenant only.
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Resolve the caller's tenant from their JWT claims
  const tenantId = (user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id) as string | undefined
  if (!tenantId) {
    return NextResponse.json({ error: 'Tenant not resolved' }, { status: 403 })
  }

  const serviceClient = createServiceClient()
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

  const { data: flowsRaw } = await serviceClient
    .from('flows')
    .select('id, name')
    .eq('status', 'active')
    .eq('tenant_id', tenantId) // scoped to the authenticated tenant only

  const flows = (flowsRaw ?? []) as { id: string; name: string }[]

  if (flows.length === 0) {
    return NextResponse.json({
      status: 'healthy',
      modules: [],
      generatedAt: new Date().toISOString(),
    })
  }

  const modules = await Promise.all(
    flows.map(async (flow) => {
      const { count: totalRuns } = await serviceClient
        .from('job_runs')
        .select('*', { count: 'exact', head: true })
        .eq('flow_id', flow.id)
        .gte('created_at', twentyFourHoursAgo)

      const { count: failedRuns } = await serviceClient
        .from('job_runs')
        .select('*', { count: 'exact', head: true })
        .eq('flow_id', flow.id)
        .eq('status', 'failed')
        .gte('created_at', twentyFourHoursAgo)

      const total = totalRuns ?? 0
      const failed = failedRuns ?? 0
      const errorRate = total > 0 ? failed / total : 0

      let status: 'healthy' | 'degraded' | 'down'
      if (errorRate > 0.4) status = 'down'
      else if (errorRate > 0.2) status = 'degraded'
      else status = 'healthy'

      return {
        flowId: flow.id,
        flowName: flow.name,
        errorRate24h: Math.round(errorRate * 100) / 100,
        totalRuns24h: total,
        failedRuns24h: failed,
        status,
      }
    })
  )

  const overallStatus = modules.some(m => m.status === 'down')
    ? 'down'
    : modules.some(m => m.status === 'degraded')
      ? 'degraded'
      : 'healthy'

  return NextResponse.json({
    status: overallStatus,
    modules,
    generatedAt: new Date().toISOString(),
  })
}
