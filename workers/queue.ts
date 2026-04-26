import { Queue, type JobsOptions } from 'bullmq'
import { redis } from './redis'
import { createHash } from 'crypto'

export const flowQueue = new Queue('flowstate-jobs', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: { count: 1000 },
    removeOnFail: { count: 5000 },
  },
})

export const dlqQueue = new Queue('flowstate-dlq', {
  connection: redis,
})

// Idempotency key generation
function generateIdempotencyKey(flowId: string, triggerType: string, windowStart: Date): string {
  const input = `${flowId}:${triggerType}:${windowStart.toISOString()}`
  return createHash('sha256').update(input).digest('hex')
}

function getWindowStart(triggerType: string): Date {
  const now = new Date()
  if (triggerType === 'schedule' || triggerType === 'cron') {
    // Hourly window
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0)
  }
  // Daily window for other triggers
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
}

export async function enqueueJob(
  jobType: string,
  payload: Record<string, unknown>,
  options?: JobsOptions & { isManual?: boolean; flowId?: string; triggerType?: string }
) {
  const { isManual, flowId, triggerType, ...jobOptions } = options ?? {}

  // Deduplication for non-manual triggers
  if (!isManual && flowId && triggerType) {
    const windowStart = getWindowStart(triggerType)
    const key = generateIdempotencyKey(flowId, triggerType, windowStart)
    const redisKey = `idempotency:${key}`

    const existing = await redis.get(redisKey)
    if (existing) {
      console.log(`[Dedup] Skipping duplicate job for flow ${flowId}, key ${key}`)
      return null
    }

    // Set key with TTL of 2x the window
    const ttlSeconds = triggerType === 'schedule' ? 7200 : 172800
    await redis.set(redisKey, 'pending', 'EX', ttlSeconds)
  }

  const job = await flowQueue.add(jobType, payload, jobOptions)
  return job
}
