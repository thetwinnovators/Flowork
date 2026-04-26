'use server'

import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Database } from '@/lib/supabase/types'

type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETE' | 'NEEDS_REWORK'
type LrcTask = Database['public']['Tables']['lrc_tasks']['Row']

async function getActorEmail(): Promise<string> {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user?.email ?? 'admin'
}

async function logHistory(
  taskId: string,
  statusFrom: string | null,
  statusTo: string | null,
  actor: string,
  reason?: string | null,
) {
  const db = createServiceClient()
  await (db.from('lrc_task_history') as any).insert({
    task_id: taskId,
    status_from: statusFrom,
    status_to: statusTo,
    actor,
    reason: reason ?? null,
  })
}

export async function markReviewed(taskId: string) {
  const actor = await getActorEmail()
  const db = createServiceClient()

  const { data: task } = await db
    .from('lrc_tasks')
    .select('status, reviewed_by_admin')
    .eq('id', taskId)
    .single()

  if (!task) throw new Error('Task not found')

  await (db
    .from('lrc_tasks') as any)
    .update({ reviewed_by_admin: true })
    .eq('id', taskId)

  await logHistory(taskId, (task as LrcTask).status, (task as LrcTask).status, actor, 'Marked as reviewed by admin')

  revalidatePath('/admin/launch-checklist')
}

export async function submitRedo(taskId: string, reason: string) {
  const actor = await getActorEmail()
  const db = createServiceClient()

  const { data: task } = await db
    .from('lrc_tasks')
    .select('status, title, ai_prompt')
    .eq('id', taskId)
    .single()

  if (!task) throw new Error('Task not found')

  const t = task as LrcTask

  const reworkPrompt = t.ai_prompt
    ? `REWORK REQUEST for "${t.title}":\nReason: ${reason}\n\nOriginal prompt:\n${t.ai_prompt}\n\nPlease address the rework reason and resubmit for review.`
    : `REWORK REQUEST for "${t.title}":\nReason: ${reason}\n\nPlease address the rework reason and resubmit for review.`

  await (db
    .from('lrc_tasks') as any)
    .update({
      status: 'NEEDS_REWORK' as TaskStatus,
      reviewed_by_admin: false,
      last_scan_result: { rework_prompt: reworkPrompt, requested_at: new Date().toISOString() },
      last_scan_at: new Date().toISOString(),
    })
    .eq('id', taskId)

  await logHistory(taskId, t.status, 'NEEDS_REWORK', actor, reason)

  revalidatePath('/admin/launch-checklist')

  return { reworkPrompt }
}

export async function updateTaskStatus(taskId: string, newStatus: TaskStatus) {
  const actor = await getActorEmail()
  const db = createServiceClient()

  const { data: task } = await db
    .from('lrc_tasks')
    .select('status')
    .eq('id', taskId)
    .single()

  if (!task) throw new Error('Task not found')

  const t = task as LrcTask

  const updates: Record<string, unknown> = { status: newStatus }
  if (newStatus !== 'COMPLETE') {
    updates.reviewed_by_admin = false
  }

  await (db.from('lrc_tasks') as any).update(updates).eq('id', taskId)

  await logHistory(taskId, t.status, newStatus, actor, `Status changed to ${newStatus}`)

  revalidatePath('/admin/launch-checklist')
}

export async function scanTask(taskId: string) {
  const actor = await getActorEmail()
  const db = createServiceClient()

  const { data: task } = await db
    .from('lrc_tasks')
    .select('*')
    .eq('id', taskId)
    .single()

  if (!task) throw new Error('Task not found')

  const t = task as LrcTask
  const now = new Date().toISOString()

  // Determine recommendation based on current state
  let recommendation: string
  let confidence: 'high' | 'medium' | 'low'
  let flags: string[] = []

  switch (t.status) {
    case 'COMPLETE':
      recommendation = t.reviewed_by_admin
        ? 'Task is complete and reviewed. No action required.'
        : 'Task is complete but pending admin review. Please review and mark as reviewed.'
      confidence = t.reviewed_by_admin ? 'high' : 'medium'
      if (!t.reviewed_by_admin) flags.push('Pending admin review')
      break
    case 'IN_PROGRESS':
      recommendation = 'Task is in progress. Ensure acceptance criteria are being addressed.'
      confidence = 'medium'
      if (t.acceptance_criteria && t.acceptance_criteria.length > 0) {
        flags.push(`${t.acceptance_criteria.length} acceptance criteria to satisfy`)
      }
      break
    case 'NEEDS_REWORK':
      recommendation = 'Task requires rework. Review the rework prompt and make necessary changes.'
      confidence = 'high'
      flags.push('Rework requested')
      if (
        t.last_scan_result &&
        typeof t.last_scan_result === 'object' &&
        !Array.isArray(t.last_scan_result) &&
        'rework_prompt' in t.last_scan_result
      ) {
        flags.push('Rework prompt available')
      }
      break
    case 'NOT_STARTED':
    default:
      recommendation = 'Task has not been started. Consider beginning work on this item.'
      confidence = 'low'
      flags.push('Not yet started')
      if (t.ai_prompt) flags.push('AI prompt available to assist')
      break
  }

  const scanResult = {
    scanned_at: now,
    recommendation,
    confidence,
    flags,
    task_status: t.status,
    has_acceptance_criteria: (t.acceptance_criteria?.length ?? 0) > 0,
    has_ai_prompt: !!t.ai_prompt,
    reviewed_by_admin: t.reviewed_by_admin,
  }

  await (db
    .from('lrc_tasks') as any)
    .update({
      last_scan_result: scanResult,
      last_scan_at: now,
    })
    .eq('id', taskId)

  await logHistory(taskId, t.status, t.status, actor, 'Task scanned')

  revalidatePath('/admin/launch-checklist')

  return scanResult
}

export async function scanAll() {
  const db = createServiceClient()

  const { data: tasks } = await db
    .from('lrc_tasks')
    .select('id')
    .order('sort_order')

  if (!tasks) return { scanned: 0 }

  const results = []
  for (const task of tasks as Array<{ id: string }>) {
    const result = await scanTask(task.id)
    results.push({ taskId: task.id, result })
  }

  revalidatePath('/admin/launch-checklist')

  return { scanned: results.length, results }
}
