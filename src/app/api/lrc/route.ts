import { timingSafeEqual, createHash } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

// External webhook for IDE-driven task status updates
export async function POST(request: NextRequest) {
  const body = await request.json()
  const { taskId, status, apiKey } = body

  // Timing-safe key comparison — prevents timing-oracle attacks.
  // We hash both sides to SHA-256 so lengths always match regardless of input.
  const expected = createHash('sha256').update(process.env.LRC_API_KEY ?? '').digest()
  const provided = createHash('sha256').update(typeof apiKey === 'string' ? apiKey : '').digest()
  if (!timingSafeEqual(expected, provided)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!taskId || !status) {
    return NextResponse.json({ error: 'taskId and status are required' }, { status: 400 })
  }

  const validStatuses = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETE', 'NEEDS_REWORK']
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }, { status: 400 })
  }

  const supabase = createServiceClient()

  // Get current status
  const { data: task } = await supabase
    .from('lrc_tasks')
    .select('status')
    .eq('id', taskId)
    .single() as { data: { status: string } | null }

  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 })
  }

  // Update status
  await (supabase
    .from('lrc_tasks') as any)
    .update({ status, reviewed_by_admin: false })
    .eq('id', taskId)

  // Log history
  await (supabase.from('lrc_task_history') as any).insert({
    task_id: taskId,
    status_from: task.status,
    status_to: status,
    actor: 'api',
    reason: 'Updated via API webhook',
  })

  return NextResponse.json({ success: true, taskId, status })
}
