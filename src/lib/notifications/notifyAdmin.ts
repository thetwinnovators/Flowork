import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

interface NotifyOptions {
  tenantId: string
  subject: string
  body: string
  flowId?: string
}

export async function notifyAdmin({ tenantId, subject, body, flowId }: NotifyOptions) {
  // Get admin user email
  const { data: admin } = await supabase
    .from('users')
    .select('id, full_name')
    .eq('tenant_id', tenantId)
    .eq('role', 'admin')
    .limit(1)
    .single()

  if (!admin) {
    console.warn(`[Notify] No admin found for tenant ${tenantId}`)
    return
  }

  // Get admin auth email
  const { data: { user: authUser } } = await supabase.auth.admin.getUserById(admin.id)
  const email = authUser?.email

  if (!email) {
    console.warn(`[Notify] No email found for admin ${admin.id}`)
    return
  }

  // TODO: Send via Resend when configured
  // For now, log to console
  console.log(`[Notify] To: ${email}`)
  console.log(`[Notify] Subject: ${subject}`)
  console.log(`[Notify] Body: ${body}`)

  // Also insert a health alert if flow-related
  if (flowId) {
    await supabase.from('health_alerts').insert({
      tenant_id: tenantId,
      flow_id: flowId,
      error_rate: null,
    })
  }
}
