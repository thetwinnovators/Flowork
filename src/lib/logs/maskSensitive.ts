const SENSITIVE_KEYS = /password|secret|token|ssn|ein|credential|key|api_key|apikey|authorization/i

export function maskRecord(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj
  if (typeof obj === 'string') return obj
  if (typeof obj === 'number' || typeof obj === 'boolean') return obj

  if (Array.isArray(obj)) {
    return obj.map(maskRecord)
  }

  if (typeof obj === 'object') {
    const masked: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.test(key)) {
        masked[key] = '***'
      } else {
        masked[key] = maskRecord(value)
      }
    }
    return masked
  }

  return obj
}

export function maskSteps(
  steps: Array<{
    inputs?: unknown
    outputs?: unknown
    detail?: string
    [key: string]: unknown
  }>
) {
  return steps.map((step) => ({
    ...step,
    inputs: step.inputs ? maskRecord(step.inputs) : step.inputs,
    outputs: step.outputs ? maskRecord(step.outputs) : step.outputs,
    detail: step.detail ? maskString(step.detail) : step.detail,
  }))
}

function maskString(str: string): string {
  // Mask SSN patterns (XXX-XX-XXXX)
  return str.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '***-**-****')
}
