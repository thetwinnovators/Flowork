import { createServerSupabaseClient } from '@/lib/supabase/server'
import { PLANS, type PlanKey } from '@/lib/billing/plans'

export async function canCreateFlow(
  tenantId: string
): Promise<{ allowed: boolean; reason?: string }> {
  const supabase = await createServerSupabaseClient()

  // Fetch tenant plan
  const { data: tenant, error: tenantError } = await supabase
    .from('tenants')
    .select('plan')
    .eq('id', tenantId)
    .single() as { data: { plan: string } | null; error: { message: string } | null }

  if (tenantError || !tenant) {
    return { allowed: false, reason: 'Tenant not found.' }
  }

  const planKey = tenant.plan as PlanKey
  const plan = PLANS[planKey]

  if (!plan) {
    return { allowed: false, reason: 'Unknown plan.' }
  }

  // Count active (non-archived) flows for this tenant
  const { count, error: countError } = await supabase
    .from('flows')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .neq('status', 'archived')

  if (countError) {
    return { allowed: false, reason: 'Could not verify flow count.' }
  }

  const currentCount = count ?? 0

  if (currentCount >= plan.maxFlows) {
    return {
      allowed: false,
      reason: `Your ${plan.name} plan allows up to ${plan.maxFlows} active flow${plan.maxFlows === 1 ? '' : 's'}. You have reached your limit. Upgrade to add more flows.`,
    }
  }

  return { allowed: true }
}
