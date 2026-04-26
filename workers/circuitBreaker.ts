import { redis } from './redis'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

const FAILURE_THRESHOLD = 5
const WINDOW_SECONDS = 3600 // 1 hour

export async function recordFailure(flowId: string, tenantId: string): Promise<boolean> {
  const key = `cb:${flowId}:failures`

  const count = await redis.incr(key)
  if (count === 1) {
    await redis.expire(key, WINDOW_SECONDS)
  }

  if (count >= FAILURE_THRESHOLD) {
    await tripBreaker(flowId, tenantId, count)
    return true
  }

  return false
}

export async function recordSuccess(flowId: string): Promise<void> {
  const key = `cb:${flowId}:failures`
  await redis.del(key)
}

async function tripBreaker(flowId: string, tenantId: string, failureCount: number) {
  // Pause the flow
  await supabase
    .from('flows')
    .update({ status: 'paused' })
    .eq('id', flowId)

  // Log the event
  await supabase.from('circuit_breaker_events').insert({
    tenant_id: tenantId,
    flow_id: flowId,
    failure_count: failureCount,
    action: 'tripped',
  })

  // Get flow + tenant details for notification
  const { data: flow } = await supabase
    .from('flows')
    .select('name')
    .eq('id', flowId)
    .single()

  console.log(
    `[CircuitBreaker] Flow "${flow?.name}" (${flowId}) paused after ${failureCount} failures in 1 hour. Tenant: ${tenantId}`
  )

  // TODO: Send admin notification email via Resend when configured
}
