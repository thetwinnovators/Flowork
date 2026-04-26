import type { Job } from 'bullmq'

interface ApiTaskPayload {
  tenantId: string
  flowId: string
  url: string
  method: string
  headers?: Record<string, string>
  body?: unknown
}

export async function apiTaskHandler(job: Job<ApiTaskPayload>) {
  const { url, method, headers, body } = job.data

  const steps: Array<{
    step: string
    status: 'ok' | 'fail'
    durationMs: number
    detail?: string
  }> = []

  const start = Date.now()

  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    })

    const responseBody = await response.text()
    const durationMs = Date.now() - start

    if (!response.ok) {
      steps.push({
        step: 'api_call',
        status: 'fail',
        durationMs,
        detail: `HTTP ${response.status}: ${responseBody.slice(0, 500)}`,
      })
      throw new Error(`API call failed with status ${response.status}`)
    }

    steps.push({
      step: 'api_call',
      status: 'ok',
      durationMs,
      detail: `HTTP ${response.status}`,
    })

    let parsed: unknown
    try {
      parsed = JSON.parse(responseBody)
    } catch {
      parsed = responseBody
    }

    return { steps, data: parsed }
  } catch (error) {
    const durationMs = Date.now() - start
    if (steps.length === 0) {
      steps.push({
        step: 'api_call',
        status: 'fail',
        durationMs,
        detail: error instanceof Error ? error.message : 'Unknown error',
      })
    }
    throw Object.assign(error instanceof Error ? error : new Error(String(error)), { steps })
  }
}
