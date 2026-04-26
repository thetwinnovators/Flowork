import type { Job } from 'bullmq'
import { chromium } from 'playwright'
import { getCredential } from '../../src/lib/credentials/store'
import { maskRecord } from '../../src/lib/logs/maskSensitive'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

interface BrowserTaskPayload {
  tenantId: string
  flowId: string
  workflowId: string
  portalUrl: string
  credentialId?: string
  params: Record<string, string>
  jobRunId: string
}

interface StepResult {
  step: string
  status: 'ok' | 'fail' | 'skip'
  durationMs: number
  screenshotUrl?: string
  detail?: string
}

export async function browserTaskHandler(job: Job<BrowserTaskPayload>) {
  const { tenantId, workflowId, portalUrl, credentialId, params, jobRunId } = job.data
  const steps: StepResult[] = []

  let credentials: { username: string; password: string } | null = null
  if (credentialId) {
    // tenantId from the job payload is set by the server when the job is enqueued.
    // The getCredential call enforces ownership at the DB level as well.
    credentials = await getCredential(credentialId, tenantId)
  }

  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    // Isolated context per job — no shared state between tenants
    viewport: { width: 1280, height: 720 },
  })
  const page = await context.newPage()

  async function captureScreenshot(stepName: string): Promise<string | undefined> {
    try {
      const buffer = await page.screenshot({ type: 'png' })
      const fileName = `portal-screenshots/${tenantId}/${jobRunId}/${stepName}.png`

      const { error } = await supabase.storage
        .from('screenshots')
        .upload(fileName, buffer, { contentType: 'image/png' })

      if (error) {
        console.error(`[Screenshot] Failed to upload ${stepName}:`, maskRecord(error))
        return undefined
      }

      const { data } = supabase.storage.from('screenshots').getPublicUrl(fileName)
      return data.publicUrl
    } catch (e) {
      console.error(`[Screenshot] Failed to capture ${stepName}:`, maskRecord(e instanceof Error ? { message: e.message } : e))
      return undefined
    }
  }

  try {
    // Step 1: Navigate to portal
    const navStart = Date.now()
    await page.goto(portalUrl, { waitUntil: 'networkidle', timeout: 30000 })
    const navScreenshot = await captureScreenshot('01_navigate')
    steps.push({
      step: 'navigate',
      status: 'ok',
      durationMs: Date.now() - navStart,
      screenshotUrl: navScreenshot,
    })

    // Step 2: Login if credentials provided
    if (credentials) {
      const loginStart = Date.now()
      // Generic login attempt — workflows will override this with specific selectors
      try {
        await page.fill('input[type="email"], input[name="email"], input[name="username"]', credentials.username)
        await page.fill('input[type="password"]', credentials.password)
        await page.click('button[type="submit"], input[type="submit"]')
        await page.waitForNavigation({ timeout: 15000 })
      } catch (e) {
        // Login selectors are workflow-specific; log but continue
        console.warn('[Browser] Generic login attempt failed, workflow may handle login differently')
      }
      const loginScreenshot = await captureScreenshot('02_login')
      steps.push({
        step: 'login',
        status: 'ok',
        durationMs: Date.now() - loginStart,
        screenshotUrl: loginScreenshot,
      })
    }

    // Step 3: Load and execute workflow
    const workflowStart = Date.now()
    const WorkflowClass = await loadWorkflow(workflowId)
    if (!WorkflowClass) {
      steps.push({
        step: 'load_workflow',
        status: 'fail',
        durationMs: Date.now() - workflowStart,
        detail: `Workflow '${workflowId}' not found`,
      })
      throw new Error(`Workflow '${workflowId}' not found`)
    }

    const workflow = new WorkflowClass()
    const result = await workflow.run(page, credentials, params, captureScreenshot)

    steps.push(...(result.steps ?? []))

    return {
      steps,
      success: result.success,
      data: result.data,
    }
  } catch (error) {
    // Capture error screenshot
    const errorScreenshot = await captureScreenshot('error_state')
    steps.push({
      step: 'error',
      status: 'fail',
      durationMs: 0,
      screenshotUrl: errorScreenshot,
      detail: error instanceof Error ? error.message : 'Unknown error',
    })

    throw Object.assign(error instanceof Error ? error : new Error(String(error)), {
      steps,
      errorScreenshot,
    })
  } finally {
    await context.close()
    await browser.close()
  }
}

async function loadWorkflow(workflowId: string) {
  const workflows: Record<string, () => Promise<unknown>> = {
    'wh347': () => import('../portals/wh347/Wh347PortalWorkflow').then(m => m.Wh347PortalWorkflow),
    'permit_submission': () => import('../portals/permits/PermitSubmissionWorkflow').then(m => m.PermitSubmissionWorkflow),
  }

  const loader = workflows[workflowId]
  if (!loader) return null

  return await loader() as new () => { run: Function }
}
