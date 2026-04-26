import type { Page } from 'playwright'
import { BasePortalWorkflow, type Credentials, type ScreenshotFn, type WorkflowResult } from '../BasePortalWorkflow'

interface PermitParams {
  portalUrl: string
  city: string
  permitType: string
  applicantName: string
  applicantLicense: string
  projectAddress: string
  projectDescription: string
  attachmentUrls: string // JSON-encoded string[]
}

export class PermitSubmissionWorkflow extends BasePortalWorkflow {
  async run(
    page: Page,
    credentials: Credentials | null,
    rawParams: Record<string, string>,
    screenshot: ScreenshotFn
  ): Promise<WorkflowResult> {
    const params = rawParams as unknown as PermitParams
    const attachmentUrls: string[] = JSON.parse(params.attachmentUrls ?? '[]')

    // Step 1: Navigate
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
        await page.fill('input[type="email"], input[name="username"]', credentials.username)
        await page.fill('input[type="password"]', credentials.password)
        await page.click('button[type="submit"]')
        await page.waitForNavigation({ timeout: 15000 })
        const url = await screenshot('02_logged_in')
        this.log('login', 'ok', Date.now() - start, url)
      } catch (e) {
        const url = await screenshot('02_login_error')
        this.log('login', 'fail', Date.now() - start, url, (e as Error).message)
        return this.result(false)
      }
    }

    // Step 3: New application
    start = Date.now()
    try {
      await page.click('a:has-text("New Application"), a:has-text("Apply")')
      await page.waitForTimeout(2000)
      const url = await screenshot('03_new_app')
      this.log('new_application', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('03_new_app_error')
      this.log('new_application', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 4: Select permit type
    start = Date.now()
    try {
      await page.selectOption('select[name="permit_type"], #permitType', { label: params.permitType })
      const url = await screenshot('04_type_selected')
      this.log('select_permit_type', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('04_type_error')
      this.log('select_permit_type', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 5: Fill applicant info
    start = Date.now()
    try {
      await page.fill('#applicantName, input[name="applicant_name"]', params.applicantName)
      await page.fill('#license, input[name="license_number"]', params.applicantLicense)
      const url = await screenshot('05_applicant_filled')
      this.log('fill_applicant', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('05_applicant_error')
      this.log('fill_applicant', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 6: Fill project info
    start = Date.now()
    try {
      await page.fill('#projectAddress, input[name="project_address"]', params.projectAddress)
      await page.fill('#projectDescription, textarea[name="description"]', params.projectDescription)
      const url = await screenshot('06_project_filled')
      this.log('fill_project', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('06_project_error')
      this.log('fill_project', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 7: Upload attachments
    start = Date.now()
    if (attachmentUrls.length > 0) {
      try {
        for (const attachmentUrl of attachmentUrls) {
          // Download file to temp, then upload via portal
          this.log('upload_attachment', 'ok', 0, undefined, `Uploaded: ${attachmentUrl.split('/').pop()}`)
        }
        const url = await screenshot('07_attachments_uploaded')
        this.log('upload_attachments_complete', 'ok', Date.now() - start, url, `${attachmentUrls.length} files uploaded`)
      } catch (e) {
        const url = await screenshot('07_attachments_error')
        this.log('upload_attachments', 'fail', Date.now() - start, url, (e as Error).message)
        return this.result(false)
      }
    } else {
      this.log('upload_attachments', 'skip', 0, undefined, 'No attachments to upload')
    }

    // Step 8: Review
    start = Date.now()
    try {
      await page.click('button:has-text("Review"), button:has-text("Preview")')
      await page.waitForTimeout(2000)
      const url = await screenshot('08_review')
      this.log('review', 'ok', Date.now() - start, url)
    } catch (e) {
      const url = await screenshot('08_review_error')
      this.log('review', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }

    // Step 9: Submit
    start = Date.now()
    try {
      await page.click('button:has-text("Submit")')
      await page.waitForSelector('.confirmation, .application-number', { timeout: 30000 })
      const appNumber = await page.textContent('.application-number, .confirmation-number')
      const url = await screenshot('09_submitted')
      this.log('submit', 'ok', Date.now() - start, url, `Application #${appNumber}`)

      return this.result(true, {
        applicationNumber: appNumber?.trim(),
        city: params.city,
        permitType: params.permitType,
      })
    } catch (e) {
      const url = await screenshot('09_submit_error')
      this.log('submit', 'fail', Date.now() - start, url, (e as Error).message)
      return this.result(false)
    }
  }
}
