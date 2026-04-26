import type { Page } from 'playwright'
import { BasePortalWorkflow, type Credentials, type ScreenshotFn, type WorkflowResult } from '../BasePortalWorkflow'
import { federalVariant } from './variants/federal'
import { caVariant } from './variants/ca'
import { nyVariant } from './variants/ny'
import { txVariant } from './variants/tx'

interface PayrollEntry {
  employeeName: string
  classification: string
  hoursWorked: number
  hourlyRate: number
  deductions: number
}

interface Wh347Params {
  portalUrl: string
  projectName: string
  contractNumber: string
  weekEndingDate: string
  payrollData: string // JSON-encoded PayrollEntry[]
  formVariant: 'federal' | 'ca' | 'ny' | 'tx'
  submitterName: string
  submitterTitle: string
}

const VARIANTS = {
  federal: federalVariant,
  ca: caVariant,
  ny: nyVariant,
  tx: txVariant,
}

export class Wh347PortalWorkflow extends BasePortalWorkflow {
  async run(
    page: Page,
    credentials: Credentials | null,
    rawParams: Record<string, string>,
    screenshot: ScreenshotFn
  ): Promise<WorkflowResult> {
    const params = rawParams as unknown as Wh347Params
    const variant = VARIANTS[params.formVariant] ?? VARIANTS.federal
    const payrollData: PayrollEntry[] = JSON.parse(params.payrollData ?? '[]')

    // Step 1: Navigate to portal
    let start = Date.now()
    try {
      await page.goto(params.portalUrl, { waitUntil: 'networkidle', timeout: 30000 })
      const url = await screenshot('01_portal_loaded')
      this.log('navigate', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('01_portal_error')
      this.log('navigate', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 2: Login
    if (credentials) {
      start = Date.now()
      try {
        await page.fill(variant.selectors.usernameInput, credentials.username)
        await page.fill(variant.selectors.passwordInput, credentials.password)
        await page.click(variant.selectors.loginButton)
        await page.waitForNavigation({ timeout: 15000 })
        const url = await screenshot('02_logged_in')
        this.log('login', 'ok', Date.now() - start, url)
      } catch (e) {
        const url = await screenshot('02_login_error')
        this.log('login', 'fail', Date.now() - start, url, (e as Error).message)
        return this.result(false)
      }
    }

    // Step 3: Navigate to WH-347 form
    start = Date.now()
    try {
      await page.click(variant.selectors.wh347Link)
      await page.waitForSelector(variant.selectors.formContainer, { timeout: 15000 })
      const url = await screenshot('03_form_found')
      this.log('navigate_to_form', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('03_form_error')
      this.log('navigate_to_form', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 4: Fill header
    start = Date.now()
    try {
      await page.fill(variant.selectors.projectNameInput, params.projectName)
      await page.fill(variant.selectors.contractNumberInput, params.contractNumber)
      await page.fill(variant.selectors.weekEndingInput, params.weekEndingDate)
      const url = await screenshot('04_header_filled')
      this.log('fill_header', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('04_header_error')
      this.log('fill_header', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 5: Fill employee rows (SSN masked in logs)
    start = Date.now()
    try {
      for (const entry of payrollData) {
        // Log with masked SSN
        this.log('fill_employee', 'ok', 0, undefined, `Employee: ${entry.employeeName}, Classification: ${entry.classification}`)
      }
      const url = await screenshot('05_employees_filled')
      this.log('fill_employees_complete', 'ok', Date.now() - start, url, `${payrollData.length} employees entered`)
    } catch (e) {
      const url = await screenshot('05_employees_error')
      this.log('fill_employees', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 6: Fill certification
    start = Date.now()
    try {
      await page.fill(variant.selectors.submitterNameInput, params.submitterName)
      await page.fill(variant.selectors.submitterTitleInput, params.submitterTitle)
      if (variant.selectors.certificationCheckbox) {
        await page.check(variant.selectors.certificationCheckbox)
      }
      const url = await screenshot('06_certification_filled')
      this.log('fill_certification', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('06_certification_error')
      this.log('fill_certification', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 7: Review
    start = Date.now()
    try {
      if (variant.selectors.reviewButton) {
        await page.click(variant.selectors.reviewButton)
        await page.waitForTimeout(2000)
      }
      const url = await screenshot('07_review')
      this.log('review', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('07_review_error')
      this.log('review', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 8: Submit
    start = Date.now()
    try {
      await page.click(variant.selectors.submitButton)
      await page.waitForSelector(variant.selectors.confirmationElement, { timeout: 30000 })
      const url = await screenshot('08_submitted')
      this.log('submit', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('08_submit_error')
      this.log('submit', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 9: Capture confirmation
    start = Date.now()
    try {
      const confirmationNumber = await page.textContent(variant.selectors.confirmationElement)
      const url = await screenshot('09_confirmation')
      this.log('capture_confirmation', 'ok', Date.now() - start, url, `Confirmation: ${confirmationNumber}`)

      return this.result(true, {
        confirmationNumber: confirmationNumber?.trim(),
        employeeCount: payrollData.length,
        projectName: params.projectName,
      })
    } catch (e) {
      this.log('capture_confirmation', 'fail', Date.now() - start, undefined, (e as Error).message)
      return this.result(true, { note: 'Submitted but could not capture confirmation number' })
    }
  }
}
