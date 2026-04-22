import { Worker, type Job } from 'bullmq'
import { redis } from './redis'
import { flowQueue, dlqQueue } from './queue'
import { recordFailure, recordSuccess } from './circuitBreaker'
import { apiTaskHandler } from './handlers/apiTaskHandler'
import { browserTaskHandler } from './handlers/browserTaskHandler'
import { previewHandler } from './handlers/previewHandler'
import { intelligenceScanHandler } from './handlers/intelligenceScanHandler'
import { createClient } from '@supabase/supabase-js'
import { maskRecord } from '../src/lib/logs/maskSensitive'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

const CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY ?? '5', 10)

async function processJob(job: Job) {
  switch (job.name) {
    case 'api_task':
      return apiTaskHandler(job)
    case 'browser_task':
      return browserTaskHandler(job)
    case 'preview':
      return previewHandler(job)
    case 'intelligence_scan':
      return intelligenceScanHandler(job)
    default:
      throw new Error(`Unknown job type: ${job.name}`)
  }
}

const worker = new Worker('flowstate-jobs', processJob, {
  connection: redis,
  concurrency: CONCURRENCY,
})

// Lifecycle hooks — mirror job state to Supabase
worker.on('active', async (job) => {
  console.log(`[Worker] Job ${job.id} (${job.name}) started`)
  if (job.data.jobRunId) {
    await supabase
      .from('job_runs')
      .update({ status: 'active', started_at: new Date().toISOString() })
      .eq('id', job.data.jobRunId)
  }
})

worker.on('completed', async (job) => {
  console.log(`[Worker] Job ${job.id} (${job.name}) completed`)
  if (job.data.jobRunId) {
    await supabase
      .from('job_runs')
      .update({
        status: 'completed',
        result: job.returnvalue,
        completed_at: new Date().toISOString(),
      })
      .eq('id', job.data.jobRunId)
  }
  if (job.data.flowId) {
    await recordSuccess(job.data.flowId)
  }
})

worker.on('failed', async (job, error) => {
  if (!job) return
  console.error('[Worker] Job failed:', maskRecord({ id: job.id, name: job.name, message: error.message }))

  if (job.data.jobRunId) {
    await supabase
      .from('job_runs')
      .update({
        status: 'failed',
        error: error.message,
        result: (error as unknown as { steps?: unknown }).steps ?? null,
        completed_at: new Date().toISOString(),
      })
      .eq('id', job.data.jobRunId)
  }

  // Circuit breaker
  if (job.data.flowId && job.data.tenantId) {
    await recordFailure(job.data.flowId, job.data.tenantId)
  }

  // Dead letter queue
  if (job.attemptsMade >= (job.opts.attempts ?? 3)) {
    console.log(`[Worker] Job ${job.id} exhausted retries, sending to DLQ`)
    await dlqQueue.add('dead_letter', {
      originalJobId: job.id,
      flowId: job.data.flowId,
      tenantId: job.data.tenantId,
      payload: job.data,
      error: error.message,
    })

    await supabase.from('dead_letter_jobs').insert({
      tenant_id: job.data.tenantId,
      flow_id: job.data.flowId,
      original_job_id: job.id,
      job_type: job.name,
      payload: job.data,
      error: error.message,
      dlq_reason: `Exhausted ${job.attemptsMade} retry attempts`,
    })
  }
})

worker.on('error', (error) => {
  console.error('[Worker] Worker error:', error)
})

// Health check server
import { createServer } from 'http'

const healthServer = createServer(async (_req, res) => {
  const counts = await flowQueue.getJobCounts()
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({
    status: 'ok',
    activeJobs: counts.active,
    waitingJobs: counts.waiting,
    completedJobs: counts.completed,
    failedJobs: counts.failed,
  }))
})

const HEALTH_PORT = parseInt(process.env.WORKER_HEALTH_PORT ?? '3001', 10)
healthServer.listen(HEALTH_PORT, () => {
  console.log(`[Worker] Health check listening on port ${HEALTH_PORT}`)
  console.log(`[Worker] Processing jobs with concurrency ${CONCURRENCY}`)
})

// Register repeatable jobs on startup
async function registerRepeatableJobs() {
  const repeatables = await flowQueue.getRepeatableJobs()
  const alreadyRegistered = repeatables.some((r) => r.name === 'intelligence_scan')
  if (alreadyRegistered) return
  await flowQueue.add('intelligence_scan', {}, {
    repeat: { every: 60 * 60 * 1000 },  // every 60 minutes
    jobId: 'intelligence_scan_repeatable',
  })
  console.log('[Worker] Registered intelligence_scan repeatable job (every 60 min)')
}
registerRepeatableJobs().catch(console.error)

// Graceful shutdown
async function shutdown() {
  console.log('[Worker] Shutting down...')
  await worker.close()
  healthServer.close()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
