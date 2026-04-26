import type { Page } from 'playwright'

export interface WorkflowResult {
  success: boolean
  data?: Record<string, unknown>
  steps: Array<{
    step: string
    status: 'ok' | 'fail' | 'skip'
    durationMs: number
    screenshotUrl?: string
    detail?: string
  }>
}

export type ScreenshotFn = (stepName: string) => Promise<string | undefined>

export interface Credentials {
  username: string
  password: string
}

export abstract class BasePortalWorkflow {
  protected steps: WorkflowResult['steps'] = []

  abstract run(
    page: Page,
    credentials: Credentials | null,
    params: Record<string, string>,
    screenshot: ScreenshotFn
  ): Promise<WorkflowResult>

  protected log(
    step: string,
    status: 'ok' | 'fail' | 'skip',
    durationMs: number,
    screenshotUrl?: string,
    detail?: string
  ) {
    this.steps.push({ step, status, durationMs, screenshotUrl, detail })
  }

  protected result(success: boolean, data?: Record<string, unknown>): WorkflowResult {
    return { success, data, steps: this.steps }
  }
}
