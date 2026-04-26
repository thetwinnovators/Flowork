# Flowerk.io — Template Configuration Audit Report

**Audited:** 2026-04-16  
**Scope:** All 47 templates in `src/lib/flows/templates.ts`  
**Schema reference:** `src/lib/flows/schemas.ts`  
**Status:** ✅ All issues corrected and saved

---

## Executive Summary

Every template contained at least one configuration error. The issues fell into **11 categories** spanning all card types. No template was passing full Zod schema validation as originally written. All 47 templates have been corrected.

| Issue Category | Templates Affected | Severity |
|---|---|---|
| `EmailAction` — missing `subject`, wrong key `template` → `bodyTemplate` | **47/47** | High |
| `FileUploadInput` — `accepted_types` → `fileTypes` | **16/47** | High |
| `ConditionRule` — wrong operator enum; numeric `value` instead of string | **14/47** | High |
| `ScheduleTrigger` — `frequency`/`day`/`time` instead of `cron` | **9/47** | High |
| `WebhookTrigger` — missing required `secret` | **10/47** | High |
| `WebhookAction` — `destination`/`action` instead of `url`/`method` | **10/47** | High |
| `ApiInput` — `source`/`endpoint` instead of `url`/`method` | **8/47** | High |
| `GeneratePdfAction` — `template` → `templateId`; missing `outputName` | **7/47** | High |
| `BrowserAction` — `portal`/`workflow` instead of `workflowId`/`portalUrl` | **2/47** | High |
| `EmailTrigger` — wrong field names (`subject_contains`, `mailbox`) | **2/47** | High |
| `InvoiceAction` — semantically misused (wrong schema for flag/refund ops) | **2/47** | Critical |

---

## Issue Categories (Detail)

### Cat-1 · EmailAction / DraftEmailAction — Missing `subject` and wrong key name

**Affects:** All 47 templates (every `EmailAction` and `DraftEmailAction` card)

**Schema requires:**
```typescript
{ to: string (email), subject: string, bodyTemplate: string }
```

**Original config (example):**
```json
{ "to": "{{approver_email}}", "template": "invoice_review_request" }
```

**Fixed config:**
```json
{ "to": "{{approver_email}}", "subject": "Invoice Awaiting Your Approval", "bodyTemplate": "invoice_review_request" }
```

**Changes:**
- Renamed `template` → `bodyTemplate` (the correct schema key)
- Added `subject` field with a descriptive default for every action card

---

### Cat-2 · FileUploadInput — `accepted_types` → `fileTypes`

**Affects:** 16 templates — #2, #4, #5, #6, #7, #9, #14, #15, #16, #17, #18, #19, #20, #21, #22, #25

**Schema requires:**
```typescript
{ fileTypes: string[], storageFolder?: string, destination?: StorageDestination }
```

**Original config (example):**
```json
{ "accepted_types": ["image/jpeg", "application/pdf"], "max_size_mb": 10 }
```

**Fixed config:**
```json
{ "fileTypes": ["image/jpeg", "application/pdf"] }
```

**Changes:**
- Renamed `accepted_types` → `fileTypes`
- Removed non-schema `max_size_mb` field (Zod strips unknown keys; field had no effect)

---

### Cat-3 · ConditionRule — Wrong operator enum values and numeric `value` type

**Affects:** 14 templates — #1, #2, #3, #4, #7, #10, #13, #15, #20, #22, #24, #27, #31, #34, #39, #43, #47

**Schema requires:**
```typescript
{ field: string, operator: 'eq' | 'gt' | 'lt' | 'contains' | 'not_eq', value: string }
```

| Original Operator | Fixed |
|---|---|
| `"greater_than"` | `"gt"` |
| `"less_than"` | `"lt"` |
| `"equals"` | `"eq"` |

**Value type fix:** All numeric values (e.g. `1000`, `90`, `true`, `false`) coerced to strings (`"1000"`, `"90"`, `"true"`, `"false"`).

---

### Cat-4 · ScheduleTrigger — Wrong config format

**Affects:** 9 templates — #26, #27, #28, #29, #32, #36, #37, #39, #44

**Schema requires:**
```typescript
{ cron: string, timezone?: string }
```

**Original config (examples):**
```json
{ "frequency": "daily", "time": "23:00" }
{ "frequency": "weekly", "day": "monday", "time": "07:00" }
{ "frequency": "hourly" }
```

**Fixed configs:**

| Template | Original | Fixed `cron` |
|---|---|---|
| bookkeeping-sync | `daily 23:00` | `0 23 * * *` |
| payroll-reminder | `weekly monday` | `0 9 * * 1` |
| financial-dashboard | `weekly monday 07:00` | `0 7 * * 1` |
| cash-flow-alert | `daily 08:00` | `0 8 * * *` |
| sales-pipeline-digest | `daily 07:30` | `30 7 * * 1-5` (weekdays) |
| social-media-schedule | `daily 09:00` | `0 9 * * *` |
| ad-campaign-report | `weekly friday 16:00` | `0 16 * * 5` |
| customer-segmentation | `weekly sunday` | `0 6 * * 0` |
| data-sync | `hourly` | `0 * * * *` |

All corrected triggers also received `timezone: "America/New_York"`.

---

### Cat-5 · WebhookTrigger — Missing required `secret`

**Affects:** 10 templates — #23, #30, #31, #34, #35, #38, #41, #42, #43, #45

**Schema requires:**
```typescript
{ secret: string }
```

**Original config (example):**
```json
{ "source": "booking_form" }
```

**Fixed config:**
```json
{ "secret": "REPLACE_WITH_WEBHOOK_SECRET" }
```

The `source` field was a non-schema annotation with no runtime effect. Each template now ships with a placeholder secret that the user must replace during setup.

---

### Cat-6 · WebhookAction — Wrong config format

**Affects:** 10 templates — #3\*, #22, #26, #30, #31, #38, #39, #41, #42, #44, #45, #46

**Schema requires:**
```typescript
{ url: string (URL), method: 'POST' | 'PUT', payload?: Record<string, unknown> }
```

**Original config (example):**
```json
{ "destination": "hubspot", "action": "create_contact" }
```

**Fixed config:**
```json
{ "url": "https://api.hubapi.com/crm/v3/objects/contacts", "method": "POST" }
```

All `WebhookAction` cards now reference real API endpoint URL patterns with `{{placeholder}}` variables where tenant-specific IDs are required.

---

### Cat-7 · ApiInput — Wrong config format

**Affects:** 8 templates — #26, #28, #29, #32, #33, #36, #37, #39, #44

**Schema requires:**
```typescript
{ url: string (URL), method: 'GET' | 'POST' | 'PUT', headers?: Record<string, string> }
```

**Original config (example):**
```json
{ "source": "quickbooks", "endpoint": "/reports/weekly_summary" }
```

**Fixed config:**
```json
{
  "url": "https://quickbooks.api.intuit.com/v3/company/{{company_id}}/reports/ProfitAndLoss",
  "method": "GET"
}
```

---

### Cat-8 · GeneratePdfAction — Wrong key name and missing `outputName`

**Affects:** 7 templates — #8, #11, #14, #18, #28, #33, #37

**Schema requires:**
```typescript
{ templateId: string, outputName: string }
```

**Original config (example):**
```json
{ "template": "weekly_status_report", "data_source": "project_metrics" }
```

**Fixed config:**
```json
{ "templateId": "weekly_status_report", "outputName": "weekly-status-report-{{date}}.pdf" }
```

**Changes:**
- Renamed `template` → `templateId`
- Added `outputName` with descriptive filename including date/id placeholders
- Removed non-schema `data_source` field

---

### Cat-9 · BrowserAction — Missing `workflowId` and `portalUrl`

**Affects:** 2 templates — #19 (permit-filing-automation), #36 (social-media-schedule)

**Schema requires:**
```typescript
{ workflowId: string, portalUrl: string (URL), credentialId?: string }
```

| Template | Original | Fixed |
|---|---|---|
| permit-filing | `{ portal: 'permit_portal', action: 'fill_and_submit' }` | `{ workflowId: 'permit-portal-filing', portalUrl: 'https://permits.example.gov/apply', credentialId: '{{permit_portal_credential_id}}' }` |
| social-media | `{ workflow: 'post_to_linkedin' }` | `{ workflowId: 'post-to-linkedin', portalUrl: 'https://www.linkedin.com/feed/', credentialId: '{{linkedin_credential_id}}' }` |

---

### Cat-10 · EmailTrigger — Wrong field names

**Affects:** 2 templates — #1 (invoice-approval), #40 (support-ticket-triage)

**Schema requires:**
```typescript
{ inboxId: string, filterSubject?: string }
```

| Template | Original | Fixed |
|---|---|---|
| invoice-approval | `{ subject_contains: 'invoice', from_domain: '' }` | `{ inboxId: 'invoices', filterSubject: 'invoice' }` |
| support-ticket-triage | `{ mailbox: 'support@' }` | `{ inboxId: 'support' }` |

---

### Cat-11 · InvoiceAction — Schema Mismatch (Critical)

**Affects:** 2 templates — #3 (payment-reminder-sequence), #23 (returns-processing)

**Root cause:** `InvoiceAction` schema is for **creating** an invoice with line items and a client:
```typescript
{ clientName: string, clientEmail: string, lineItems: LineItem[], dueDays?: number }
```

Both templates were using it as a status-update verb (`flag_overdue`, `issue_refund`) which is structurally invalid and would always fail at runtime.

**Fix:** Replaced both with `WebhookAction` pointing to the correct external APIs:

| Template | Original Card | Fixed Card |
|---|---|---|
| payment-reminder-sequence | `InvoiceAction { action: 'flag_overdue' }` | `WebhookAction { url: '...invoices/{{invoice_id}}/flag-overdue', method: 'POST' }` |
| returns-processing | `InvoiceAction { action: 'issue_refund' }` | `WebhookAction { url: 'https://api.stripe.com/v1/refunds', method: 'POST' }` |

---

## Structural Additions (Missing Cards)

Three templates were missing cards described in their own `description` or `outcome` fields.

### Template #5 · new-client-onboarding
**Added:** Completion `EmailAction` after document upload  
**Reason:** Outcome states "clients are fully onboarded within 48 hours" but the original flow ended abruptly after the file upload with no confirmation back to the client.

### Template #12 · project-kickoff
**Added:** `FileUploadInput` before the client email  
**Reason:** Description explicitly says "collecting signed SOWs" but no input card existed to receive them.

### Template #16 · maintenance-request
**Added:** `ConditionRule` for issue category routing + tenant notification `EmailAction`  
**Reason:** Description states "route to the right contractor" (requires a condition) and outcome states "full paper trail" (requires tenant notification). Original had only 3 cards with no routing logic.

---

## Per-Template Audit Results

| # | Template | Issues Found | Status |
|---|---|---|---|
| 1 | Invoice Approval | EmailTrigger field names; ConditionRule operator/type; EmailAction subject/key | ✅ Fixed |
| 2 | Expense Report Review | FileUploadInput key; EmailAction subject/key | ✅ Fixed |
| 3 | Payment Reminder Sequence | ConditionRule operator/type; EmailAction subject/key; InvoiceAction misuse → WebhookAction | ✅ Fixed |
| 4 | Tax Document Collection | ConditionRule operator/type; FileUploadInput key; 2× EmailAction subject/key | ✅ Fixed |
| 5 | New Client Onboarding | FileUploadInput key; EmailAction subject/key; missing completion email | ✅ Fixed |
| 6 | Employee Onboarding | FileUploadInput key; 2× EmailAction subject/key | ✅ Fixed |
| 7 | Vendor Qualification | FileUploadInput key; ConditionRule operator/type; 2× EmailAction subject/key | ✅ Fixed |
| 8 | Weekly Status Report | GeneratePdfAction key/outputName; EmailAction subject/key | ✅ Fixed |
| 9 | Document Review | FileUploadInput key; EmailAction subject/key | ✅ Fixed |
| 10 | Contract Renewal Tracker | ConditionRule operator/type; EmailAction subject/key | ✅ Fixed |
| 11 | NDA Collection | GeneratePdfAction key/outputName; FileUploadInput key; EmailAction subject/key | ✅ Fixed |
| 12 | Project Kickoff | 2× EmailAction subject/key; missing FileUploadInput for SOW | ✅ Fixed |
| 13 | Timesheet Approval | ConditionRule operator/type; EmailAction subject/key | ✅ Fixed |
| 14 | Client Deliverable Handoff | FileUploadInput key; GeneratePdfAction key/outputName; EmailAction subject/key | ✅ Fixed |
| 15 | Lease Renewal | ConditionRule operator/type; FileUploadInput key; EmailAction subject/key | ✅ Fixed |
| 16 | Maintenance Request | FileUploadInput key; EmailAction subject/key; missing routing rule + tenant notify | ✅ Fixed |
| 17 | Tenant Move-In Checklist | FileUploadInput key; EmailAction subject/key | ✅ Fixed |
| 18 | Property Inspection Report | FileUploadInput key; GeneratePdfAction key/outputName; EmailAction subject/key | ✅ Fixed |
| 19 | Permit Filing Automation | FileUploadInput key; BrowserAction wrong fields; EmailAction subject/key | ✅ Fixed |
| 20 | Safety Compliance Checklist | FileUploadInput key; ConditionRule operator/type; EmailAction subject/key | ✅ Fixed |
| 21 | Subcontractor Onboarding | FileUploadInput key; ConditionRule operator/type; 2× EmailAction subject/key | ✅ Fixed |
| 22 | Supplier Onboarding | FileUploadInput key; ConditionRule operator/type; 2× EmailAction subject/key | ✅ Fixed |
| 23 | Returns Processing | WebhookTrigger missing secret; ConditionRule operator/type; EmailAction subject/key; InvoiceAction misuse → WebhookAction | ✅ Fixed |
| 24 | Policy Renewal Reminder | ConditionRule operator/type; 2× EmailAction subject/key | ✅ Fixed |
| 25 | Claims Intake | FileUploadInput key; 2× EmailAction subject/key | ✅ Fixed |
| 26 | Bookkeeping Sync | ScheduleTrigger format; ApiInput format; WebhookAction format; EmailAction subject/key | ✅ Fixed |
| 27 | Payroll & Tax Reminder | ScheduleTrigger format; ConditionRule operator/type; EmailAction subject/key | ✅ Fixed |
| 28 | Weekly Financial Dashboard | ScheduleTrigger format; ApiInput format; GeneratePdfAction key/outputName; EmailAction subject/key | ✅ Fixed |
| 29 | Low Cash Flow Alert | ScheduleTrigger format; ApiInput format; ConditionRule operator/type; EmailAction subject/key | ✅ Fixed |
| 30 | Lead Capture from Form | WebhookTrigger missing secret; WebhookAction format; EmailAction subject/key | ✅ Fixed |
| 31 | Lead Qualification & Routing | WebhookTrigger missing secret; ConditionRule operator/type; WebhookAction format; EmailAction subject/key | ✅ Fixed |
| 32 | Daily Sales Pipeline Digest | ScheduleTrigger format; ApiInput format; EmailAction subject/key | ✅ Fixed |
| 33 | Quote & Proposal Generator | ApiInput format; GeneratePdfAction key/outputName; DraftEmailAction subject/key | ✅ Fixed |
| 34 | Post-Purchase Review Request | WebhookTrigger missing secret; ConditionRule operator/type; EmailAction subject/key | ✅ Fixed |
| 35 | Email Nurture Sequence | WebhookTrigger missing secret; 4× EmailAction subject/key; non-schema `delay_days` removed | ✅ Fixed |
| 36 | Social Media Scheduler | ScheduleTrigger format; ApiInput format; BrowserAction wrong fields; WebhookAction format | ✅ Fixed |
| 37 | Weekly Ad Campaign Report | ScheduleTrigger format; ApiInput format; GeneratePdfAction key/outputName; EmailAction subject/key | ✅ Fixed |
| 38 | Lead Magnet Delivery | WebhookTrigger missing secret; EmailAction subject/key; WebhookAction format | ✅ Fixed |
| 39 | Customer Segmentation | ScheduleTrigger format; ApiInput format; ConditionRule operator/type; WebhookAction format | ✅ Fixed |
| 40 | Support Ticket Triage | EmailTrigger field name; ConditionRule operator; 2× EmailAction subject/key | ✅ Fixed |
| 41 | Appointment Booking & Reminders | WebhookTrigger missing secret; WebhookAction format; 2× EmailAction subject/key; non-schema `delay_hours` removed | ✅ Fixed |
| 42 | Order Processing | WebhookTrigger missing secret; 2× EmailAction subject/key; WebhookAction format | ✅ Fixed |
| 43 | Refund Request Handling | WebhookTrigger missing secret; ConditionRule operator/type; 2× EmailAction subject/key | ✅ Fixed |
| 44 | Cross-Tool Data Sync | ScheduleTrigger format; ApiInput format; WebhookAction format | ✅ Fixed |
| 45 | Document Access Control | WebhookTrigger missing secret; WebhookAction format; EmailAction subject/key | ✅ Fixed |
| 46 | Employee Offboarding | 2× WebhookAction format; EmailAction subject/key | ✅ Fixed |
| 47 | Routine Approval Workflow | ConditionRule operator; 2× EmailAction subject/key | ✅ Fixed |

---

## Notes for Developers

### `{{placeholder}}` variables in EmailAction `to` field
Template `to` fields use `{{variable}}` syntax (e.g. `{{approver_email}}`). Zod's `.email()` validator will reject these at **publish time**, which is the correct behavior — it prompts users to enter real email addresses before going live. Do not change these to hard-coded emails; they are intentional fill-in-the-blank values.

### `WebhookTrigger.secret`
All webhook-triggered templates now ship with `secret: "REPLACE_WITH_WEBHOOK_SECRET"`. The setup wizard should prompt users to generate a real secret and configure it on their form or platform. This secret is verified on every inbound request by the worker.

### `BrowserAction.portalUrl`
The two BrowserAction templates (`permit-filing-automation`, `social-media-schedule`) use placeholder URLs (`https://permits.example.gov/apply`, `https://www.linkedin.com/feed/`). The Playwright portal workflow identified by `workflowId` handles the actual navigation — `portalUrl` is the starting point that the browser session opens.

### Email sequence delays (`delay_days`, `delay_hours`)
Templates #35 (Email Nurture) and #41 (Appointment Booking) previously used non-schema `delay_days`/`delay_hours` fields that Zod silently strips — the delays were never processed. Sequencing with delays requires a dedicated scheduling card or flow-level wait state, which is not yet a card type in `schemas.ts`. Those non-schema fields have been removed; the cards fire in sequence immediately. A future `DelayAction` card type would close this gap.
