// ---------------------------------------------------------------------------
// SentenceBuilder — sentenceMap.ts
// Maps each card_kind to a human-readable sentence with editable slot definitions.
// ---------------------------------------------------------------------------

export type SlotType = 'text' | 'textarea' | 'select' | 'time' | 'integration'

export interface SlotOption {
  value: string
  label: string
  /** Short context line shown beneath the label in suggestion pickers */
  description?: string
  /** Whether this integration account is currently connected */
  connected?: boolean
  /** Favicon / brand logo URL shown in the picker and inline button */
  logo?: string
}

export interface SlotDef {
  key: string
  label: string
  type: SlotType
  /** Plain-English explanation shown beneath the label in the popover */
  description?: string
  placeholder?: string
  options?: SlotOption[]
  /** If true, a "Required" badge is shown and a blank-field warning is displayed */
  required?: boolean
  /** Custom note shown when the field is left empty (overrides the default warning) */
  emptyWarning?: string
  /**
   * Quick-pick options shown above the text input for text-type slots.
   * Clicking one immediately commits the value. A "Enter manually" toggle
   * reveals the raw input for custom values.
   */
  suggestions?: SlotOption[]
  /** Optional link shown beneath the description — e.g. "View portals →" */
  helpLink?: { label: string; href: string }
  /**
   * Label for the "enter manually" toggle shown at the bottom of a suggestions list.
   * Defaults to "Enter a custom value" when not set.
   */
  manualLabel?: string
}

export interface SentenceKindDef {
  /** Pill label shown on the left of each block */
  role: string
  /** Tailwind bg class for the role pill */
  roleColor: string
  /** Tailwind text class for the role pill text */
  roleTextColor: string
  /** Plain-English sentence with {{slot_key}} placeholders */
  sentenceTemplate: string
  /** Ordered slot definitions for every {{slot_key}} in the template */
  slots: SlotDef[]
  /** Returns a one-liner for the WorkflowSummary panel */
  summaryText: (config: Record<string, unknown>) => string
}

type CardKind =
  | 'ManualTrigger'
  | 'ScheduleTrigger'
  | 'EmailTrigger'
  | 'WebhookTrigger'
  | 'ReadEmailInput'
  | 'FileUploadInput'
  | 'ApiInput'
  | 'ConditionRule'
  | 'ThenBranchMarker'
  | 'ElseBranchAction'
  | 'EmailAction'
  | 'DraftEmailAction'
  | 'BrowserAction'
  | 'GeneratePdfAction'
  | 'WebhookAction'
  | 'InvoiceAction'
  | 'TriggerWorkflowAction'
  | 'SocialPostAction'
  | 'UpdateRecordAction'

// ── Shared integration option lists ──────────────────────────────────────────

const G = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=32`

const EMAIL_INTEGRATIONS: SlotOption[] = [
  { value: 'resend',        label: 'Resend',                  description: 'Default Flowerk email provider', connected: true,  logo: G('resend.com')          },
  { value: 'sendgrid',      label: 'SendGrid',                description: 'Twilio SendGrid delivery',       connected: false, logo: G('sendgrid.com')        },
  { value: 'gmail',         label: 'Gmail',                   connected: true,  logo: G('gmail.com')         },
  { value: 'outlook',       label: 'Outlook / Microsoft 365', connected: false, logo: G('outlook.com')       },
  { value: 'apple_mail',    label: 'Apple Mail (iCloud)',      connected: false, logo: G('icloud.com')        },
  { value: 'yahoo',         label: 'Yahoo Mail',              connected: false, logo: G('yahoo.com')         },
  { value: 'other_email',   label: 'Other email account',     connected: false                               },
]

const STORAGE_INTEGRATIONS: SlotOption[] = [
  { value: 'google_drive',  label: 'Google Drive', connected: true,  logo: G('drive.google.com') },
  { value: 'dropbox',       label: 'Dropbox',       connected: false, logo: G('dropbox.com')      },
  { value: 'onedrive',      label: 'OneDrive',      connected: false, logo: G('onedrive.live.com') },
  { value: 'local',         label: 'Local storage', connected: false                              },
]

const NOTIFY_INTEGRATIONS: SlotOption[] = [
  { value: 'slack',         label: 'Slack',              connected: true,  logo: G('slack.com')              },
  { value: 'teams',         label: 'Microsoft Teams',    connected: true,  logo: G('teams.microsoft.com')    },
  { value: 'custom_url',    label: 'Custom webhook URL', connected: false                                    },
]

/** Re-usable "via" slot — which connected account to use */
function viaSlot(
  label: string,
  description: string,
  options: SlotOption[],
): SlotDef {
  return {
    key: 'via',
    label,
    description,
    type: 'integration',
    options,
  }
}

/** Convert "HH:MM" (24-hour) to "9:30 AM" display format */
function formatTime(value: string): string {
  const [hStr, mStr] = value.split(':')
  const h = parseInt(hStr, 10)
  const m = parseInt(mStr, 10)
  if (isNaN(h) || isNaN(m)) return value
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

// ── Summary-text helpers ──────────────────────────────────────────────────────

/** Maps raw {{variable_key}} tokens to friendly labels */
function humaniseVar(key: string): string {
  const MAP: Record<string, string> = {
    owner_email: 'you', client_email: 'client', vendor_email: 'vendor',
    sender_email: 'sender', lead_email: 'lead', billing_email: 'billing contact',
    invoice_number: 'invoice #', invoice_amount: 'amount', amount: 'amount',
    slack_webhook_url: 'Slack', teams_webhook_url: 'Teams',
    quickbooks_company_id: 'your company', date: 'date',
  }
  return MAP[key] ?? key.replace(/_/g, ' ')
}

/** Replaces every {{token}} in a string with a human-friendly label */
function h(val: string): string {
  return val.replace(/\{\{([^}]+)\}\}/g, (_, k: string) => humaniseVar(k)).trim()
}

/** Extracts the hostname from a URL, stripping {{variables}} first */
function urlHost(url: string): string {
  try {
    const clean = url.replace(/\{\{[^}]+\}\}/g, 'x')
    return new URL(clean).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Maps integration keys to display names */
function integrationName(via: string): string {
  const MAP: Record<string, string> = {
    resend: 'Resend', sendgrid: 'SendGrid',
    gmail: 'Gmail', outlook: 'Outlook', apple_mail: 'Apple Mail',
    yahoo: 'Yahoo Mail', other_email: 'email',
    google_drive: 'Google Drive', dropbox: 'Dropbox',
    onedrive: 'OneDrive', slack: 'Slack', teams: 'Microsoft Teams',
  }
  return MAP[via] ?? via
}

/** Maps operator codes to plain English */
const OP: Record<string, string> = {
  eq: 'is', gt: 'is more than', lt: 'is less than', contains: 'contains',
}

// ─────────────────────────────────────────────────────────────────────────────

export const SENTENCE_MAP: Record<CardKind, SentenceKindDef> = {

  // ── Triggers ──────────────────────────────────────────────────────────────

  ManualTrigger: {
    role: 'WHEN',
    roleColor: 'bg-amber-100',
    roleTextColor: 'text-amber-700',
    sentenceTemplate: 'Someone kicks this off by hand',
    slots: [],
    summaryText: () => 'Starts manually on demand',
  },

  ScheduleTrigger: {
    role: 'WHEN',
    roleColor: 'bg-amber-100',
    roleTextColor: 'text-amber-700',
    sentenceTemplate: 'This runs {{frequency}} at {{time}} ({{timezone}})',
    slots: [
      {
        key: 'frequency',
        label: 'How often',
        description: 'Choose how frequently this automation should run. Most businesses use "Every weekday" for daily tasks or "First of each month" for monthly reports.',
        type: 'select',
        placeholder: 'choose frequency…',
        options: [
          { value: 'every weekday',       label: 'Every weekday (Mon – Fri)' },
          { value: 'every Monday',        label: 'Every Monday' },
          { value: 'every Tuesday',       label: 'Every Tuesday' },
          { value: 'every Wednesday',     label: 'Every Wednesday' },
          { value: 'every Thursday',      label: 'Every Thursday' },
          { value: 'every Friday',        label: 'Every Friday' },
          { value: 'daily',               label: 'Every day' },
          { value: 'first of each month', label: 'First of each month' },
          { value: 'every hour',          label: 'Every hour' },
        ],
      },
      {
        key: 'time',
        label: 'Time',
        description: 'Pick the exact time this should run. For example, 9:00 AM to catch your team at the start of the day, or 5:00 PM for end-of-day reports.',
        type: 'time',
        placeholder: 'pick a time…',
      },
      {
        key: 'timezone',
        label: 'Timezone',
        description: 'Choose the timezone your business operates in so the automation runs at the right local time.',
        type: 'select',
        placeholder: 'choose timezone…',
        options: [
          { value: 'America/New_York',    label: 'Eastern (ET)' },
          { value: 'America/Chicago',     label: 'Central (CT)' },
          { value: 'America/Denver',      label: 'Mountain (MT)' },
          { value: 'America/Los_Angeles', label: 'Pacific (PT)' },
        ],
      },
    ],
    summaryText: (c) => {
      const freq = String(c.frequency || 'on schedule')
      const t    = c.time ? formatTime(String(c.time)) : ''
      const tz   = String(c.timezone || 'Eastern')
      return `Runs ${freq}${t ? ` at ${t}` : ''} — ${tz}`
    },
  },

  EmailTrigger: {
    role: 'WHEN',
    roleColor: 'bg-amber-100',
    roleTextColor: 'text-amber-700',
    sentenceTemplate:
      'A new email arrives via {{via}} in the {{inbox}} inbox with {{filter}} in the subject',
    slots: [
      viaSlot(
        'Email account',
        'Which email account should Flowerk watch for new messages? Make sure it\'s connected in Settings → Integrations first.',
        EMAIL_INTEGRATIONS,
      ),
      {
        key: 'inbox',
        label: 'Inbox to watch',
        description: 'Pick a common inbox below, or type the name or email address of the one you want to monitor.',
        type: 'text',
        placeholder: 'e.g. invoices',
        suggestions: [
          { value: 'invoices',    label: 'invoices',    description: 'Dedicated inbox for incoming bills and receipts' },
          { value: 'support',     label: 'support',     description: 'Customer support and help requests' },
          { value: 'billing',     label: 'billing',     description: 'Billing and payment-related emails' },
          { value: 'sales',       label: 'sales',       description: 'New leads and sales enquiries' },
          { value: 'info',        label: 'info',        description: 'General contact and information requests' },
          { value: 'intake',      label: 'intake',      description: 'New client or project intake' },
          { value: 'hello',       label: 'hello',       description: 'Main public-facing contact inbox' },
        ],
      },
      {
        key: 'filter',
        label: 'Subject contains',
        description: 'Only trigger when the subject line includes this word or phrase. Leave blank to trigger on every email. Example: "invoice" or "overdue".',
        type: 'text',
        placeholder: 'e.g. invoice, payment',
      },
    ],
    summaryText: (c) => {
      const acct = c.via ? integrationName(String(c.via)) : 'email'
      const inbox = String(c.inbox || 'inbox')
      const filter = c.filter ? ` matching "${String(c.filter)}"` : ''
      return `New email arrives in ${acct} — "${inbox}" inbox${filter}`
    },
  },

  WebhookTrigger: {
    role: 'WHEN',
    roleColor: 'bg-amber-100',
    roleTextColor: 'text-amber-700',
    sentenceTemplate: 'A request arrives from {{source}} to kick this off',
    slots: [
      {
        key: 'source',
        label: 'Where the request comes from',
        description: 'Pick the app or system that will be sending the signal, or enter a custom name. This is a label to help you remember — it doesn\'t affect how the workflow runs.',
        type: 'text',
        placeholder: 'e.g. My website form',
        manualLabel: 'Enter a different source',
        suggestions: [
          { value: 'Stripe',               label: 'Stripe',               description: 'Payment events, subscriptions, or invoices' },
          { value: 'Shopify',              label: 'Shopify',              description: 'Orders, customers, or store events' },
          { value: 'WooCommerce',          label: 'WooCommerce',          description: 'Orders and product events from WordPress' },
          { value: 'Typeform',             label: 'Typeform',             description: 'Form responses from Typeform' },
          { value: 'Jotform',              label: 'Jotform',              description: 'Form submissions from Jotform' },
          { value: 'Gravity Forms',        label: 'Gravity Forms',        description: 'Form submissions from your WordPress site' },
          { value: 'My website form',      label: 'Website contact form', description: 'Submissions from your own contact or intake form' },
          { value: 'HubSpot',              label: 'HubSpot',              description: 'CRM events — new contacts, deals, or form fills' },
          { value: 'Calendly',             label: 'Calendly',             description: 'Booking confirmations and cancellations' },
          { value: 'Mailchimp',            label: 'Mailchimp',            description: 'Subscriber and campaign events' },
          { value: 'Zapier',               label: 'Zapier',               description: 'Triggered from another Zap' },
        ],
      },
    ],
    summaryText: (c) =>
      `Starts when ${String(c.source || 'an external app')} sends a request`,
  },

  // ── Inputs ────────────────────────────────────────────────────────────────

  ReadEmailInput: {
    role: 'READ',
    roleColor: 'bg-sky-100',
    roleTextColor: 'text-sky-700',
    sentenceTemplate:
      'Read the email via {{via}} and pull out {{fields}} — save it as {{outputKey}}',
    slots: [
      viaSlot(
        'Email account',
        'Which email account contains the message to read? This is usually the same account you set as the trigger.',
        EMAIL_INTEGRATIONS,
      ),
      {
        key: 'fields',
        label: 'Fields to extract',
        description: 'List the pieces of information you want to pull from the email body — like the sender\'s name, an invoice number, a dollar amount, or a due date. Separate multiple items with commas.',
        type: 'text',
        placeholder: 'e.g. sender name, invoice number, amount',
      },
      {
        key: 'outputKey',
        label: 'Save result as',
        description: 'Give this data a short name so you can refer to it in later steps. Think of it like naming a folder — for example "email data" or "invoice info".',
        type: 'text',
        placeholder: 'e.g. email data',
      },
    ],
    summaryText: (c) => {
      const acct = c.via ? integrationName(String(c.via)) : 'email'
      const fields = c.fields ? String(c.fields) : 'key details'
      return `Reads the email from ${acct} and extracts ${fields}`
    },
  },

  FileUploadInput: {
    role: 'COLLECT',
    roleColor: 'bg-blue-100',
    roleTextColor: 'text-blue-700',
    sentenceTemplate: 'Ask for a file upload — accepted formats: {{fileTypes}}',
    slots: [
      {
        key: 'fileTypes',
        label: 'Accepted file types',
        description: 'List the file formats you want to accept. Separate multiple types with commas. Most businesses accept PDF for documents, and PNG or JPG for photos and receipts.',
        type: 'text',
        placeholder: 'e.g. PDF, PNG, JPG',
      },
    ],
    summaryText: (c) =>
      `Collects file (${String(c.fileTypes || 'any format')})`,
  },

  ApiInput: {
    role: 'FETCH',
    roleColor: 'bg-indigo-100',
    roleTextColor: 'text-indigo-700',
    sentenceTemplate: 'Look up {{lookupType}} from {{service}}',
    slots: [
      {
        key: 'service',
        label: 'Which app to look up from',
        required: true,
        emptyWarning: 'Choose the app to fetch data from — this step will be skipped until one is selected.',
        description: 'Pick the connected app you want to read information from. Flowerk handles the connection automatically using the credentials in Settings → Integrations.',
        type: 'integration',
        options: [
          { value: 'quickbooks',    label: 'QuickBooks',         connected: true,  logo: G('quickbooks.intuit.com')  },
          { value: 'salesforce',    label: 'Salesforce',         connected: false, logo: G('salesforce.com')         },
          { value: 'hubspot',       label: 'HubSpot',            connected: true,  logo: G('hubspot.com')            },
          { value: 'airtable',      label: 'Airtable',           connected: false, logo: G('airtable.com')           },
          { value: 'google_sheets', label: 'Google Sheets',      connected: true,  logo: G('sheets.google.com')      },
          { value: 'stripe',        label: 'Stripe',             connected: true,  logo: G('stripe.com')             },
          { value: 'xero',          label: 'Xero',               connected: true,  logo: G('xero.com')               },
          { value: 'buffer',        label: 'Buffer',             connected: false, logo: G('buffer.com')             },
          { value: 'hootsuite',     label: 'Hootsuite',          connected: false, logo: G('hootsuite.com')          },
          { value: 'later',         label: 'Later',              connected: false, logo: G('later.com')              },
          { value: 'notion',        label: 'Notion',             connected: true,  logo: G('notion.so')              },
          { value: 'google_drive',  label: 'Google Drive',       connected: true,  logo: G('drive.google.com')       },
        ],
      },
      {
        key: 'lookupType',
        label: 'What to look up',
        required: true,
        emptyWarning: 'Choose what to look up — this step will be skipped until selected.',
        description: 'What kind of record do you want to fetch from this app?',
        type: 'select',
        options: [
          { value: 'post',          label: 'Post / content'              },
          { value: 'media',         label: 'Image or media file'         },
          { value: 'campaign',      label: 'Campaign'                    },
          { value: 'event',         label: 'Event or appointment'        },
          { value: 'task',          label: 'Task'                        },
          { value: 'contact',       label: 'Contact'                     },
          { value: 'lead',          label: 'Lead'                        },
          { value: 'customer',      label: 'Customer / client record'    },
          { value: 'vendor',        label: 'Vendor / supplier record'    },
          { value: 'invoice',       label: 'Invoice'                     },
          { value: 'payment',       label: 'Payment'                     },
          { value: 'order',         label: 'Order'                       },
          { value: 'product',       label: 'Product / item'              },
          { value: 'row',           label: 'Spreadsheet row'             },
        ],
      },
    ],
    summaryText: (c) => {
      const svc = c.service ? integrationName(String(c.service)) : 'external service'
      const what = String(c.lookupType || 'record')
      return `Looks up ${what} from ${svc}`
    },
  },

  // ── Rules ─────────────────────────────────────────────────────────────────

  ConditionRule: {
    role: 'IF',
    roleColor: 'bg-violet-100',
    roleTextColor: 'text-violet-700',
    sentenceTemplate: 'Only continue if {{field}} is {{operator}} {{value}}',
    slots: [
      {
        key: 'field',
        label: 'What to check',
        description: 'Pick a field from an earlier step, or type your own. Use plain language — spaces are fine.',
        type: 'text',
        placeholder: 'e.g. invoice total, lead source',
        suggestions: [
          { value: 'amount',             label: 'Amount',              description: 'A dollar value — e.g. from an invoice or payment' },
          { value: 'status',             label: 'Status',              description: 'The current state of a record (e.g. overdue, paid)' },
          { value: 'days_overdue',       label: 'Days overdue',        description: 'How many days past the due date' },
          { value: 'vendor_match_found',   label: 'Vendor match found',          description: 'Whether a vendor was found in the lookup step' },
          { value: 'customer_match_found', label: 'Customer / client match found', description: 'Whether a customer or client was found in the lookup step' },
          { value: 'email_subject',        label: 'Email subject',               description: 'The subject line of the triggering email' },
          { value: 'sender_domain',      label: 'Sender domain',       description: 'The domain part of the sender\'s email address' },
          { value: 'invoice_total',      label: 'Invoice total',       description: 'Total value of the invoice' },
          { value: 'lead_source',        label: 'Lead source',         description: 'Where the lead originally came from' },
        ],
      },
      {
        key: 'operator',
        label: 'Condition',
        description: 'How the value should be compared. "Equal to" checks for an exact match. "Greater than" / "Less than" work for numbers and dates.',
        type: 'select',
        options: [
          { value: 'eq',       label: 'equal to' },
          { value: 'gt',       label: 'greater than' },
          { value: 'lt',       label: 'less than' },
          { value: 'contains', label: 'contains' },
        ],
      },
      {
        key: 'value',
        label: 'Value to compare against',
        description: 'Pick a common value below, or type your own number, word, or yes/no.',
        type: 'text',
        placeholder: 'e.g. 5000, overdue, true',
        suggestions: [
          { value: 'true',     label: 'Yes / true',   description: 'The condition was met or the field exists' },
          { value: 'false',    label: 'No / false',   description: 'The condition was not met or the field is empty' },
          { value: 'overdue',  label: 'Overdue',      description: 'Payment or task is past its due date' },
          { value: 'paid',     label: 'Paid',         description: 'Invoice or payment has been settled' },
          { value: 'pending',  label: 'Pending',      description: 'Waiting for action or approval' },
          { value: 'approved', label: 'Approved',     description: 'Has been reviewed and accepted' },
          { value: '0',        label: '0 (zero)',      description: 'Nothing found, empty count, or zero value' },
          { value: '5000',     label: '5,000',        description: 'Common invoice threshold example' },
        ],
      },
    ],
    summaryText: (c) => {
      const field = h(String(c.field || 'a condition')).replace(/_/g, ' ')
      const op = OP[String(c.operator ?? 'eq')] ?? String(c.operator)
      const val = h(String(c.value ?? ''))
      return `Only continues if ${field} ${op} ${val}`.replace(/\s+/g, ' ').trim()
    },
  },

  // ── Actions ───────────────────────────────────────────────────────────────

  EmailAction: {
    role: 'SEND',
    roleColor: 'bg-teal-100',
    roleTextColor: 'text-teal-700',
    sentenceTemplate: 'Send an email via {{via}} to {{to}} — subject: {{subject}}',
    slots: [
      viaSlot(
        'Send from account',
        'Which email account should send this message? The recipient will see this address as the sender.',
        EMAIL_INTEGRATIONS,
      ),
      {
        key: 'to',
        label: 'Recipient email',
        required: true,
        emptyWarning: 'Without a recipient the email will not be sent — this step will be skipped.',
        description: 'Who should receive this email? Pick a common recipient below, or enter a specific address.',
        type: 'text',
        placeholder: 'e.g. manager@yourcompany.com',
        suggestions: [
          { value: '{{client_email}}',  label: "Client's email",         description: 'The person who triggered this flow' },
          { value: '{{sender_email}}',  label: 'Original sender',        description: 'Whoever sent the email that started this' },
          { value: '{{lead_email}}',    label: "Lead's email",           description: 'Email captured from a form or intake' },
          { value: '{{owner_email}}',   label: 'Workspace owner',        description: 'Your primary business email address' },
          { value: '{{manager_email}}', label: "Manager's email",        description: 'The manager assigned to this account or project' },
          { value: '{{vendor_email}}',  label: "Vendor's email",         description: 'The supplier or vendor in this workflow' },
          { value: '{{team_email}}',    label: 'Team inbox',             description: 'A shared inbox for your whole team' },
        ],
      },
      {
        key: 'subject',
        label: 'Subject line',
        required: true,
        emptyWarning: 'Without a subject line the email will not be sent.',
        description: 'Pick a template below or type your own. You can customise it after selecting.',
        type: 'text',
        placeholder: 'e.g. Your invoice is ready',
        suggestions: [
          { value: 'Approval Required — Invoice #{{invoice_number}} for ${{amount}}', label: 'Approval required',        description: 'Approval Required — Invoice #… for $…' },
          { value: 'Invoice #{{invoice_number}} is ready for payment',                 label: 'Invoice ready',            description: 'Invoice #… is ready for payment' },
          { value: 'Payment received — thank you',                                     label: 'Payment received',         description: 'Confirmation that payment was received' },
          { value: 'Action needed: please review',                                     label: 'Action needed',            description: 'Generic prompt for the recipient to review something' },
          { value: 'Your request has been received',                                   label: 'Request received',         description: 'Acknowledgement for a new intake or support request' },
          { value: 'Following up on your enquiry',                                     label: 'Follow-up',                description: 'Gentle follow-up on an open conversation' },
          { value: 'Invoice #{{invoice_number}} is overdue',                           label: 'Overdue notice',           description: 'Invoice #… is overdue' },
          { value: 'Welcome — here\'s what happens next',                              label: 'Welcome',                  description: 'Onboarding or welcome email opener' },
        ],
      },
      {
        key: 'bodyTemplate',
        label: 'Email template',
        description: 'The name of the pre-written email template to use for the body of this message. Your templates are set up in Settings → Email Templates.',
        type: 'text',
        placeholder: 'e.g. payment reminder',
      },
    ],
    summaryText: (c) => {
      const to = h(String(c.to || 'recipient'))
      const subj = c.subject ? ` — "${h(String(c.subject))}"` : ''
      return `Sends email to ${to}${subj}`
    },
  },

  DraftEmailAction: {
    role: 'DRAFT',
    roleColor: 'bg-cyan-100',
    roleTextColor: 'text-cyan-700',
    sentenceTemplate: 'Save a draft email via {{via}} to {{to}} — subject: {{subject}}',
    slots: [
      viaSlot(
        'Draft in account',
        'Which email account should the draft be saved to? You\'ll find it in the Drafts folder of that account, ready to review and send.',
        EMAIL_INTEGRATIONS,
      ),
      {
        key: 'to',
        label: 'Recipient email',
        required: true,
        emptyWarning: 'Without a recipient the draft won\'t be created — this step will be skipped.',
        description: 'Who this draft will be addressed to. Nothing is sent automatically — you review and send it yourself.',
        type: 'text',
        placeholder: 'e.g. manager@yourcompany.com',
        suggestions: [
          { value: '{{client_email}}',  label: "Client's email",         description: 'The person who triggered this flow' },
          { value: '{{sender_email}}',  label: 'Original sender',        description: 'Whoever sent the email that started this' },
          { value: '{{lead_email}}',    label: "Lead's email",           description: 'Email captured from a form or intake' },
          { value: '{{owner_email}}',   label: 'Workspace owner',        description: 'Your primary business email address' },
          { value: '{{manager_email}}', label: "Manager's email",        description: 'The manager assigned to this account or project' },
          { value: '{{vendor_email}}',  label: "Vendor's email",         description: 'The supplier or vendor in this workflow' },
          { value: '{{team_email}}',    label: 'Team inbox',             description: 'A shared inbox for your whole team' },
        ],
      },
      {
        key: 'subject',
        label: 'Subject line',
        description: 'Pick a template or type your own. You can edit it in the draft before sending.',
        type: 'text',
        placeholder: 'e.g. Follow-up on your request',
        suggestions: [
          { value: 'Following up on your enquiry',                   label: 'Follow-up',         description: 'Gentle follow-up on an open conversation' },
          { value: 'Approval Required — Invoice #{{invoice_number}}', label: 'Approval required', description: 'Approval Required — Invoice #…' },
          { value: 'Action needed: please review',                   label: 'Action needed',     description: 'Generic prompt for the recipient to review something' },
          { value: 'Your request has been received',                 label: 'Request received',  description: 'Acknowledgement for a new intake or support request' },
          { value: 'Invoice #{{invoice_number}} is ready',           label: 'Invoice ready',     description: 'Invoice #… is ready for payment' },
          { value: 'Welcome — here\'s what happens next',            label: 'Welcome',           description: 'Onboarding or welcome email opener' },
        ],
      },
      {
        key: 'bodyTemplate',
        label: 'Email template',
        description: 'The name of the email template to use for the draft body. You can edit the content before sending.',
        type: 'text',
        placeholder: 'e.g. followup draft',
      },
    ],
    summaryText: (c) => {
      const to = h(String(c.to || 'recipient'))
      const subj = c.subject ? ` — "${h(String(c.subject))}"` : ''
      return `Saves email draft to ${to}${subj}`
    },
  },

  BrowserAction: {
    role: 'AUTOMATE',
    roleColor: 'bg-pink-100',
    roleTextColor: 'text-pink-700',
    sentenceTemplate: 'Automatically complete the {{workflowId}} task',
    slots: [
      {
        key: 'workflowId',
        label: 'Which task to run',
        required: true,
        emptyWarning: 'Choose a portal task — this step will be skipped until one is selected.',
        description: 'Pick the connected app and task for Flowerk to run automatically. Connect apps you haven\'t set up yet directly from here.',
        helpLink: { label: 'Open Settings → Integrations', href: '/settings/integrations' },
        type: 'integration',
        options: [
          { value: 'quickbooks-post-bill',    label: 'QuickBooks — Post Bill',    description: 'Post a bill in QuickBooks Online',       connected: true,  logo: G('quickbooks.intuit.com') },
          { value: 'quickbooks-sync-invoice', label: 'QuickBooks — Sync Invoice', description: 'Sync invoice status from QuickBooks',    connected: true,  logo: G('quickbooks.intuit.com') },
          { value: 'stripe-refund-issue',     label: 'Stripe — Issue Refund',     description: 'Issue a refund in the Stripe dashboard',  connected: true,  logo: G('stripe.com')            },
          { value: 'dmv-renewal-submit',      label: 'DMV Portal',                description: 'Submit a DMV renewal form',               connected: false                                   },
        ],
      },
    ],
    summaryText: (c) => {
      if (!c.workflowId) return 'Completes a task on a website automatically'
      const TASK_LABELS: Record<string, string> = {
        'post-to-linkedin':        'Post to LinkedIn',
        'post-to-instagram':       'Post to Instagram',
        'post-to-facebook':        'Post to Facebook',
        'post-to-twitter':         'Post to X / Twitter',
        'quickbooks-post-bill':    'Post bill in QuickBooks',
        'quickbooks-sync-invoice': 'Sync QuickBooks invoice',
        'stripe-refund-issue':     'Issue Stripe refund',
        'dmv-renewal-submit':      'Submit DMV renewal',
      }
      return `Automates: ${TASK_LABELS[String(c.workflowId)] ?? String(c.workflowId).replace(/-/g, ' ')}`
    },
  },

  GeneratePdfAction: {
    role: 'CREATE',
    roleColor: 'bg-orange-100',
    roleTextColor: 'text-orange-700',
    sentenceTemplate:
      'Generate a PDF using the {{templateId}} template, saved to {{via}} as {{outputName}}',
    slots: [
      viaSlot(
        'Save to',
        'Where should the finished PDF be saved? Choose a connected storage account — you can then share or email the file in a later step.',
        STORAGE_INTEGRATIONS,
      ),
      {
        key: 'templateId',
        label: 'Template to use',
        description: 'The name of the document template to fill in. Templates are pre-designed layouts — like an invoice form or a contract — that Flowerk fills with real data from this run.',
        type: 'text',
        placeholder: 'e.g. invoice template',
      },
      {
        key: 'outputName',
        label: 'File name',
        description: 'What to name the finished PDF. You can include variables so each file has a unique name — e.g. "Invoice-{{invoice_number}}.pdf" or "Report-{{date}}.pdf".',
        type: 'text',
        placeholder: 'e.g. Invoice-{{invoice_number}}.pdf',
      },
    ],
    summaryText: (c) =>
      `Generates PDF: ${String(c.outputName || c.templateId || 'document')}`,
  },

  WebhookAction: {
    role: 'NOTIFY',
    roleColor: 'bg-green-100',
    roleTextColor: 'text-green-700',
    sentenceTemplate: 'Send a notification via {{via}} to {{channel}}',
    slots: [
      viaSlot(
        'Notify via',
        'Which connected app should send this notification? The webhook URL is already stored from when you connected it in Settings → Integrations.',
        NOTIFY_INTEGRATIONS,
      ),
      {
        key: 'channel',
        label: 'Channel or destination',
        description: 'Where inside the app should this land? For Slack, enter the channel name. For Teams, enter the channel or chat name. Leave blank to use the default set in your integration settings.',
        type: 'text',
        placeholder: 'e.g. #alerts, #invoices, general',
        suggestions: [
          { value: '#general',           label: '#general',           description: 'Your main team channel' },
          { value: '#alerts',            label: '#alerts',            description: 'Dedicated channel for automated alerts' },
          { value: '#invoices',          label: '#invoices',          description: 'Finance and billing notifications' },
          { value: '#approvals',         label: '#approvals',         description: 'Items waiting for someone to review' },
          { value: '#operations',        label: '#operations',        description: 'Ops team channel' },
        ],
      },
    ],
    summaryText: (c) => {
      const via = String(c.via || '')
      const dest = c.channel ? ` → ${String(c.channel)}` : ''
      if (via && via !== 'custom_url') return `Sends a notification via ${integrationName(via)}${dest}`
      return 'Sends a notification to an external app'
    },
  },

  InvoiceAction: {
    role: 'INVOICE',
    roleColor: 'bg-emerald-100',
    roleTextColor: 'text-emerald-700',
    sentenceTemplate: 'Create and send an invoice to {{to}} for {{description}}',
    slots: [
      {
        key: 'to',
        label: 'Client email',
        required: true,
        emptyWarning: 'Without a client email the invoice won\'t be sent — this step will be skipped.',
        description: 'Who should receive the invoice? Pick a common recipient or enter an address manually.',
        type: 'text',
        placeholder: 'e.g. client@example.com',
        suggestions: [
          { value: '{{client_email}}',   label: "Client's email",       description: 'The person who triggered this flow' },
          { value: '{{billing_email}}',  label: 'Billing contact',      description: 'Set on the client record in your CRM' },
          { value: '{{lead_email}}',     label: "Lead's email",         description: 'Captured from a form or intake step' },
          { value: '{{vendor_email}}',   label: "Vendor's email",       description: 'The supplier or vendor in this workflow' },
          { value: '{{manager_email}}',  label: "Manager's email",      description: 'The manager assigned to this account or project' },
        ],
      },
      {
        key: 'description',
        label: 'What the invoice is for',
        description: 'A short description of the work or product being billed. This will appear on the invoice itself — keep it clear so the client knows exactly what they\'re paying for.',
        type: 'text',
        placeholder: 'e.g. Monthly retainer — April 2026',
      },
    ],
    summaryText: (c) => {
      const to = h(String(c.to || 'client'))
      const desc = c.description ? ` for ${h(String(c.description))}` : ''
      return `Creates and sends invoice to ${to}${desc}`
    },
  },

  SocialPostAction: {
    role: 'PUBLISH',
    roleColor: 'bg-sky-100',
    roleTextColor: 'text-sky-700',
    sentenceTemplate: 'Post {{content}} to {{platform}}',
    slots: [
      {
        key: 'platform',
        label: 'Which platform',
        required: true,
        emptyWarning: 'Choose a platform — this step will be skipped until one is selected.',
        description: 'Pick the social media account to post to. Connect accounts you haven\'t set up yet in Settings → Integrations.',
        helpLink: { label: 'Manage social accounts', href: '/settings/integrations' },
        type: 'integration',
        options: [
          { value: 'linkedin',  label: 'LinkedIn',      connected: true,  logo: G('linkedin.com')   },
          { value: 'instagram', label: 'Instagram',     connected: false, logo: G('instagram.com')  },
          { value: 'facebook',  label: 'Facebook',      connected: true,  logo: G('facebook.com')   },
          { value: 'twitter',   label: 'X / Twitter',   connected: false, logo: G('twitter.com')    },
          { value: 'tiktok',    label: 'TikTok',        connected: false, logo: G('tiktok.com')     },
          { value: 'pinterest', label: 'Pinterest',     connected: false, logo: G('pinterest.com')  },
        ],
      },
      {
        key: 'content',
        label: 'Post content',
        required: true,
        emptyWarning: 'Add the text to post — this step will be skipped if empty.',
        description: 'The text that will appear in the post. You can include variables from earlier steps — e.g. a product name, client name, or scheduled message pulled from a spreadsheet.',
        type: 'textarea',
        placeholder: 'e.g. New blog post is live — check it out!',
      },
      {
        key: 'mediaUrl',
        label: 'Image or video (optional)',
        description: 'A URL or file path for an image or video to attach to the post. Leave blank for a text-only post.',
        type: 'text',
        placeholder: 'e.g. {{media_url}} or https://…',
      },
    ],
    summaryText: (c) => {
      const platform = c.platform ? integrationName(String(c.platform)) : 'social media'
      const preview = c.content
        ? ` — "${String(c.content).slice(0, 40)}${String(c.content).length > 40 ? '…' : ''}"`
        : ''
      return `Posts to ${platform}${preview}`
    },
  },

  TriggerWorkflowAction: {
    role: 'CHAIN',
    roleColor: 'bg-purple-100',
    roleTextColor: 'text-purple-700',
    sentenceTemplate: 'When done, start the {{workflowName}} workflow and pass along {{passData}}',
    slots: [
      {
        key: 'workflowName',
        label: 'Which workflow to start',
        required: true,
        emptyWarning: 'Choose the workflow you want to trigger next — this step will be skipped until one is selected.',
        description: 'Pick one of your existing workflows below, or type a name.',
        type: 'text',
        placeholder: 'Search or type a workflow name…',
        suggestions: [
          { value: 'Send onboarding emails',      label: 'Send onboarding emails',      description: 'Welcome sequence for new clients' },
          { value: 'Chase overdue invoice',        label: 'Chase overdue invoice',        description: 'Follow up on unpaid invoices' },
          { value: 'Notify team of new lead',      label: 'Notify team of new lead',      description: 'Slack alert + CRM record creation' },
          { value: 'Schedule follow-up call',      label: 'Schedule follow-up call',      description: 'Adds event to calendar and sends reminder' },
          { value: 'Generate and send contract',   label: 'Generate and send contract',   description: 'PDF creation + email delivery' },
          { value: 'Route support request',        label: 'Route support request',        description: 'Assign incoming requests to the right person' },
        ],
      },
      {
        key: 'passData',
        label: 'Data to pass along',
        description: 'Choose what information from this run to hand off to the next workflow. The next workflow can use this data in its own steps.',
        type: 'select',
        options: [
          { value: 'all',     label: 'Everything from this run' },
          { value: 'contact', label: 'Contact details only' },
          { value: 'invoice', label: 'Invoice details only' },
          { value: 'nothing', label: 'Nothing — start fresh' },
        ],
      },
    ],
    summaryText: (c) => {
      const name = String(c.workflowName || 'another workflow')
      return `Triggers "${name}" when finished`
    },
  },

  // ── Branch logic ──────────────────────────────────────────────────────────

  ThenBranchMarker: {
    role: 'THEN',
    roleColor: 'bg-green-100',
    roleTextColor: 'text-green-700',
    sentenceTemplate: 'If yes — continue with the steps below',
    slots: [],
    summaryText: () => 'Marks the start of the YES / true path',
  },

  ElseBranchAction: {
    role: 'ELSE',
    roleColor: 'bg-orange-100',
    roleTextColor: 'text-orange-700',
    sentenceTemplate: 'If no — {{elseAction}}',
    slots: [
      {
        key: 'elseAction',
        label: 'What to do if the condition was not met',
        description: 'Choose what should happen when the condition above is false. "Stop here" ends the automation run quietly. The other options let you notify someone or hand off to a different flow.',
        type: 'select',
        options: [
          { value: 'stop',              label: 'Stop here and do nothing',          description: 'End this run silently — no error, no notification' },
          { value: 'notify_owner',      label: 'Notify me',                         description: 'Send an alert to the workspace owner' },
          { value: 'notify_team',       label: 'Notify my team',                    description: 'Send an alert to the team inbox or Slack' },
          { value: 'trigger_workflow',  label: 'Trigger a different workflow',       description: 'Hand off to another automation' },
          { value: 'draft_email',       label: 'Draft a follow-up email for review', description: 'Create a draft in your inbox for manual action' },
        ],
      },
    ],
    summaryText: (c) => {
      const MAP: Record<string, string> = {
        stop:             'Stops silently if condition not met',
        notify_owner:     'Notifies workspace owner',
        notify_team:      'Notifies the team',
        trigger_workflow: 'Triggers a different workflow',
        draft_email:      'Creates a draft email for review',
      }
      return MAP[String(c.elseAction ?? '')] ?? 'Handles the NO / false path'
    },
  },

  // ── Send data ─────────────────────────────────────────────────────────────

  UpdateRecordAction: {
    role: 'PUSH',
    roleColor: 'bg-indigo-100',
    roleTextColor: 'text-indigo-700',
    sentenceTemplate: '{{action}} a {{recordType}} in {{service}}',
    slots: [
      {
        key: 'service',
        label: 'Which app to send data to',
        required: true,
        emptyWarning: 'Choose the app to write data to — this step will be skipped until one is selected.',
        description: 'Pick the connected app you want to create or update a record in. Flowerk handles the connection automatically using the credentials in Settings → Integrations.',
        type: 'integration',
        options: [
          { value: 'quickbooks',    label: 'QuickBooks',    connected: true,  logo: G('quickbooks.intuit.com') },
          { value: 'salesforce',    label: 'Salesforce',    connected: false, logo: G('salesforce.com')        },
          { value: 'hubspot',       label: 'HubSpot',       connected: true,  logo: G('hubspot.com')           },
          { value: 'airtable',      label: 'Airtable',      connected: false, logo: G('airtable.com')          },
          { value: 'google_sheets', label: 'Google Sheets', connected: true,  logo: G('sheets.google.com')     },
          { value: 'notion',        label: 'Notion',        connected: true,  logo: G('notion.so')             },
          { value: 'stripe',        label: 'Stripe',        connected: true,  logo: G('stripe.com')            },
          { value: 'xero',          label: 'Xero',          connected: true,  logo: G('xero.com')              },
          { value: 'monday',        label: 'Monday.com',    connected: true,  logo: G('monday.com')            },
        ],
      },
      {
        key: 'action',
        label: 'What to do',
        description: 'Choose whether to create a brand-new record or update an existing one. "Create or update" will add a new record if none exists, or update it if it does.',
        type: 'select',
        options: [
          { value: 'create', label: 'Create a new record' },
          { value: 'update', label: 'Update an existing record' },
          { value: 'upsert', label: 'Create or update (upsert)', description: 'Adds if new, updates if already exists' },
          { value: 'delete', label: 'Delete a record' },
        ],
      },
      {
        key: 'recordType',
        label: 'What kind of record',
        description: 'What type of record should be created or updated in the app?',
        type: 'select',
        options: [
          { value: 'contact',   label: 'Contact' },
          { value: 'lead',      label: 'Lead' },
          { value: 'customer',  label: 'Customer / client' },
          { value: 'vendor',    label: 'Vendor / supplier' },
          { value: 'invoice',   label: 'Invoice' },
          { value: 'payment',   label: 'Payment' },
          { value: 'task',      label: 'Task' },
          { value: 'deal',      label: 'Deal / opportunity' },
          { value: 'order',     label: 'Order' },
          { value: 'row',       label: 'Spreadsheet row' },
        ],
      },
    ],
    summaryText: (c) => {
      const svc    = c.service    ? integrationName(String(c.service))    : 'external app'
      const action = c.action     ? String(c.action)                      : 'create'
      const what   = c.recordType ? String(c.recordType)                  : 'record'
      const verb   = action === 'create' ? 'Creates' : action === 'update' ? 'Updates' : action === 'delete' ? 'Deletes' : 'Creates/updates'
      return `${verb} ${what} in ${svc}`
    },
  },
}

/** Friendly card kind labels for the AddStepMenu */
export const CARD_KIND_LABELS: Record<CardKind, { label: string; description: string }> = {
  ManualTrigger:         { label: 'Manual start',              description: 'Someone triggers this by hand' },
  ScheduleTrigger:       { label: 'Scheduled run',             description: 'Run automatically on a schedule' },
  EmailTrigger:          { label: 'Email received',            description: 'Start when an email arrives' },
  WebhookTrigger:        { label: 'Incoming request',          description: 'Start when Stripe, Typeform, or any app sends data' },
  ReadEmailInput:        { label: 'Read email',                description: 'Extract fields from the triggering email' },
  FileUploadInput:       { label: 'Collect a file',            description: 'Ask the user to upload a document' },
  ApiInput:              { label: 'Fetch data',                description: 'Pull information from an external system' },
  ConditionRule:         { label: 'Add a condition (IF/THEN)', description: 'Only continue — or take a different path — based on a check' },
  EmailAction:           { label: 'Send an email',             description: 'Send a real email to someone' },
  DraftEmailAction:      { label: 'Draft an email',            description: 'Create an email draft for review' },
  BrowserAction:         { label: 'Automate a website',        description: 'Use a browser to complete a task' },
  GeneratePdfAction:     { label: 'Create a PDF',              description: 'Generate a document from a template' },
  WebhookAction:         { label: 'Send a notification',       description: 'Ping Slack, a webhook, or any URL' },
  InvoiceAction:         { label: 'Create an invoice',         description: 'Send a payment request to a client' },
  SocialPostAction:      { label: 'Post to social media',      description: 'Publish a post to LinkedIn, Instagram, Facebook, X, or TikTok' },
  TriggerWorkflowAction: { label: 'Trigger another workflow',  description: 'Hand off to a different workflow when this one finishes' },
  UpdateRecordAction:    { label: 'Send data to an app',       description: 'Create or update a record in Salesforce, HubSpot, Google Sheets, and more' },
  // Internal branch markers — not shown in AddStepMenu, required by Record<CardKind, ...>
  ThenBranchMarker:      { label: 'YES path',                  description: 'Steps that run when the condition is true' },
  ElseBranchAction:      { label: 'ELSE path',                 description: 'What to do when the condition is false' },
}

/** Grouped card kinds for the AddStepMenu */
export const CARD_KIND_GROUPS: { label: string; kinds: CardKind[] }[] = [
  {
    label: 'How it starts',
    kinds: ['ManualTrigger', 'ScheduleTrigger', 'EmailTrigger', 'WebhookTrigger'],
  },
  {
    label: 'Gather information',
    kinds: ['ReadEmailInput', 'FileUploadInput', 'ApiInput'],
  },
  {
    label: 'Check conditions',
    kinds: ['ConditionRule'],
  },
  {
    label: 'Take action',
    kinds: ['EmailAction', 'DraftEmailAction', 'UpdateRecordAction', 'SocialPostAction', 'BrowserAction', 'GeneratePdfAction', 'WebhookAction', 'InvoiceAction', 'TriggerWorkflowAction'],
  },
]

export type { CardKind }
