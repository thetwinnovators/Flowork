'use server'

import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function acknowledgeHealthAlert(alertId: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await (supabase
    .from('health_alerts') as any)
    .update({ acknowledged: true, acknowledged_at: new Date().toISOString() })
    .eq('id', alertId) as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}

export async function resolveFailedJob(jobRunId: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await (supabase
    .from('job_runs') as any)
    .update({ status: 'resolved', resolved_at: new Date().toISOString() })
    .eq('id', jobRunId) as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}

export async function retryDeadLetterJob(dlJobId: string) {
  const supabase = await createServerSupabaseClient()

  // Read the dead letter job
  const { data: dlJob, error: readError } = await supabase
    .from('dead_letter_jobs')
    .select('*')
    .eq('id', dlJobId)
    .single() as { data: { tenant_id: string; flow_id: string; job_type: string | null; payload: unknown } | null; error: { message: string } | null }

  if (readError || !dlJob) return { error: readError?.message ?? 'Job not found' }

  // Re-queue as a new job_run
  const { error: insertError } = await (supabase
    .from('job_runs') as any)
    .insert({
      tenant_id: dlJob.tenant_id,
      flow_id: dlJob.flow_id,
      job_type: dlJob.job_type ?? 'retry',
      status: 'queued',
      payload: dlJob.payload,
    }) as { error: { message: string } | null }

  if (insertError) return { error: insertError.message }

  // Remove from dead letter queue
  const { error: deleteError } = await (supabase
    .from('dead_letter_jobs') as any)
    .delete()
    .eq('id', dlJobId) as { error: { message: string } | null }

  if (deleteError) return { error: deleteError.message }
  return { success: true }
}
