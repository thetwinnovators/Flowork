// ─── Humanize Utilities ──────────────────────────────────────────────────────
// Converts internal field names and technical error messages into
// plain-English text that non-technical business owners can understand.

// ─── Job type humanization ───────────────────────────────────────────────────

const JOB_TYPE_MAP: Record<string, string> = {
  invoice_approval:     'Invoice Approval',
  client_onboarding:    'Client Onboarding',
  permit_filing:        'Permit Filing',
  supplier_onboard:     'Supplier Onboarding',
  w9_collection:        'W-9 Collection',
  doc_review:           'Document Review',
  lease_renewal:        'Lease Renewal',
  timesheet:            'Timesheet Review',
  maintenance_request:  'Maintenance Request',
  returns_processing:   'Returns Processing',
  tax_filing:           'Tax Filing',
  expense_review:       'Expense Review',
  payroll_approval:     'Payroll Approval',
  deadline_reminder:    'Deadline Reminder',
  browser_automation:   'Website Auto-fill',
}

export function humanizeJobType(jobType: string): string {
  return JOB_TYPE_MAP[jobType] ?? jobType
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

// ─── Error message humanization ──────────────────────────────────────────────

const ERROR_PATTERNS: [RegExp | string, string][] = [
  ['Credential decryption failed', "Can't access your saved login, update it in Settings"],
  ['credential decryption', "Can't access your saved login, update it in Settings"],
  [/[Pp]ortal timeout/,          'The website was slow to respond, we\'ll retry soon'],
  [/timeout after \d+s/,         'The website was slow to respond, we\'ll retry soon'],
  [/[Rr]ate limit/,              'Sending too fast, waiting a moment before retrying'],
  [/[Ff]ile size exceeds/,       'File too large, try a smaller version (max 10MB)'],
  [/[Dd]uplicate invoice/,       'This invoice number already exists, check for duplicates'],
  [/ECONNREFUSED/,               'Can\'t reach the service, check your internet connection'],
  [/ENOTFOUND/,                  'Can\'t find the service, the address may have changed'],
  [/401|[Uu]nauthorized/,        'Access denied, your login credentials may have expired'],
  [/403|[Ff]orbidden/,           'You don\'t have permission to do this, check your account access'],
  [/404|[Nn]ot [Ff]ound/,        'The page or record couldn\'t be found, it may have been moved or deleted'],
  [/500|[Ii]nternal [Ss]erver/,  'Something went wrong on our end, we\'re looking into it'],
  [/[Ee]xhausted retries/,       'We tried multiple times but couldn\'t complete this, it needs your attention'],
]

export function humanizeError(error: string | null | undefined): string {
  if (!error) return 'Something went wrong'

  for (const [pattern, friendly] of ERROR_PATTERNS) {
    if (typeof pattern === 'string') {
      if (error.includes(pattern)) return friendly
    } else {
      if (pattern.test(error)) return friendly
    }
  }

  // Fallback: if it's a short technical string, just return a generic message
  if (error.length < 80) return error
  return 'Something went wrong, check the details below'
}

// ─── Step type humanization ──────────────────────────────────────────────────

const STEP_TYPE_MAP: Record<string, string> = {
  trigger: 'Starts when...',
  input:   'Collect information',
  rule:    'Make a decision',
  action:  'Then do this',
}

export function humanizeStepType(type: string): string {
  return STEP_TYPE_MAP[type] ?? type.charAt(0).toUpperCase() + type.slice(1)
}

// ─── Card kind humanization ──────────────────────────────────────────────────

const CARD_KIND_MAP: Record<string, string> = {
  ManualTrigger:      'Click to Run',
  ScheduleTrigger:    'Run on a Schedule',
  EmailTrigger:       'When Email Arrives',
  WebhookTrigger:     'When Notified by Another App',
  FileUploadInput:    'Collect Documents',
  ConditionRule:      'If/Then Decision',
  EmailAction:        'Send an Email',
  BrowserAction:      'Auto-fill a Website',
  GeneratePdfAction:  'Create a PDF',
  WebhookAction:      'Notify Another App',
  InvoiceAction:      'Create an Invoice',
}

export function humanizeCardKind(cardKind: string): string {
  return CARD_KIND_MAP[cardKind] ?? cardKind
    .replace(/([A-Z])/g, ' $1')
    .replace(/^\s/, '')
    .trim()
}

// ─── Triage category humanization ────────────────────────────────────────────

const TRIAGE_CATEGORY_MAP: Record<string, string> = {
  failed_job:      'Failed',
  health_alert:    'Alerts',
  expired_coi:     'Expired Documents',
  overdue_invoice: 'Overdue Payments',
  dead_letter:     'Needs Attention',
}

export function humanizeTriageCategory(category: string): string {
  return TRIAGE_CATEGORY_MAP[category] ?? category
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
