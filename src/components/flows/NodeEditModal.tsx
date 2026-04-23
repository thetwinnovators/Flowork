'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  RiCloseLine,
  RiFlashlightLine,
  RiFileTextLine,
  RiFilterLine,
  RiCheckboxCircleLine,
  RiCheckLine,
  RiArrowRightLine,
  RiFolderLine,
  RiExternalLinkLine,
  RiPlayCircleLine,
  RiKey2Line,
  RiArrowLeftLine,
  RiShieldCheckLine,
  RiRefreshLine,
  RiPencilLine,
} from '@remixicon/react'
import { humanizeCardKind } from '@/lib/utils/humanize'
import { AppLogo } from '@/components/ui/AppLogos'
import { useAuth } from '@/lib/auth/context'

// ─── Inline integration configs ──────────────────────────────────────────────

interface InlineIntegrationField {
  key: string; label: string; type: 'text' | 'password'
  placeholder: string; helpText?: string; credUrl?: string; credUrlLabel?: string
}
interface InlineIntegration { key: string; name: string; logoKey?: string; fields: InlineIntegrationField[] }

const INLINE_INTEGRATIONS: Record<string, InlineIntegration> = {
  Email: {
    key: 'Email', name: 'Resend (Email)',
    fields: [
      { key: 'api_key',      label: 'API Key',        type: 'password', placeholder: 're_xxxxxxxxxxxx', helpText: 'Found in your Resend dashboard under API Keys.', credUrl: 'https://resend.com/api-keys', credUrlLabel: 'Get API Key' },
      { key: 'from_domain',  label: 'Sending Domain', type: 'text',     placeholder: 'yourcompany.com', helpText: 'The verified domain emails will be sent from.' },
    ],
  },
  CRM: {
    key: 'CRM', name: 'HubSpot CRM',
    fields: [
      { key: 'access_token', label: 'Private App Access Token', type: 'password', placeholder: 'pat-na1-xxxxxxxxxxxx', credUrl: 'https://developers.hubspot.com/docs/api/private-apps', credUrlLabel: 'Create token' },
      { key: 'portal_id',    label: 'Portal ID',                type: 'text',     placeholder: '12345678', helpText: 'Found in HubSpot account settings.' },
    ],
  },
  Stripe: {
    key: 'Stripe', name: 'Stripe',
    fields: [
      { key: 'secret_key',      label: 'Secret Key',      type: 'password', placeholder: 'sk_live_xxxxxxxxxxxx', credUrl: 'https://dashboard.stripe.com/apikeys', credUrlLabel: 'Stripe dashboard' },
      { key: 'webhook_secret',  label: 'Webhook Secret',  type: 'password', placeholder: 'whsec_xxxxxxxxxxxx',   helpText: 'Generated when you register a webhook endpoint.' },
    ],
  },
  Calendar: {
    key: 'Calendar', name: 'Google Drive',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID',  type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',    type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
  },
  QuickBooks: {
    key: 'QuickBooks', name: 'QuickBooks Online',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'ABxxxxxxxxxxxx', credUrl: 'https://developer.intuit.com', credUrlLabel: 'Intuit Developer' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxx' },
    ],
  },
  PayPal: {
    key: 'PayPal', name: 'PayPal',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'AXxxxxxxxxxxxx', credUrl: 'https://developer.paypal.com/dashboard', credUrlLabel: 'PayPal Developer' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'EKxxxxxxxxxxxx' },
    ],
  },
  // ── Webhook app entries (keyed by WebhookAction app value) ──────────────
  hubspot: {
    key: 'hubspot', name: 'HubSpot CRM',
    fields: [
      { key: 'access_token', label: 'Private App Token', type: 'password', placeholder: 'pat-na1-xxxxxxxxxxxx', credUrl: 'https://developers.hubspot.com/docs/api/private-apps', credUrlLabel: 'Create token' },
      { key: 'portal_id',    label: 'Portal ID',         type: 'text',     placeholder: '12345678', helpText: 'Found in HubSpot account settings.' },
    ],
  },
  salesforce: {
    key: 'salesforce', name: 'Salesforce',
    fields: [
      { key: 'access_token',  label: 'Access Token',  type: 'password', placeholder: 'xxxxxxxxxxxx', credUrl: 'https://login.salesforce.com', credUrlLabel: 'Salesforce login' },
      { key: 'instance_url',  label: 'Instance URL',  type: 'text',     placeholder: 'https://yourorg.salesforce.com', helpText: 'Your Salesforce org domain.' },
    ],
  },
  monday: {
    key: 'monday', name: 'Monday.com',
    fields: [
      { key: 'api_key', label: 'API Key', type: 'password', placeholder: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...', credUrl: 'https://monday.com/apps/manage/tokens', credUrlLabel: 'Get API key' },
    ],
  },
  xero: {
    key: 'xero', name: 'Xero',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'xxxxxxxxxxxx', credUrl: 'https://developer.xero.com/app/manage', credUrlLabel: 'Xero Developer' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxx' },
    ],
  },
  slack: {
    key: 'slack', name: 'Slack',
    fields: [
      { key: 'bot_token',   label: 'Bot Token',           type: 'password', placeholder: 'xoxb-xxxxxxxxxxxx', credUrl: 'https://api.slack.com/apps', credUrlLabel: 'Slack Apps' },
      { key: 'webhook_url', label: 'Incoming Webhook URL', type: 'text',     placeholder: 'https://hooks.slack.com/services/...', helpText: 'Enable Incoming Webhooks in your Slack App settings.' },
    ],
  },
  msteams: {
    key: 'msteams', name: 'Microsoft Teams',
    fields: [
      { key: 'webhook_url', label: 'Webhook URL', type: 'text', placeholder: 'https://outlook.office.com/webhook/...', helpText: 'Add an Incoming Webhook connector to your Teams channel.' },
    ],
  },
  twilio: {
    key: 'twilio', name: 'Twilio SMS',
    fields: [
      { key: 'account_sid', label: 'Account SID', type: 'text',     placeholder: 'ACxxxxxxxxxxxx', credUrl: 'https://console.twilio.com', credUrlLabel: 'Twilio Console' },
      { key: 'auth_token',  label: 'Auth Token',  type: 'password', placeholder: 'xxxxxxxxxxxx' },
    ],
  },
  docusign: {
    key: 'docusign', name: 'DocuSign',
    fields: [
      { key: 'access_token', label: 'Access Token', type: 'password', placeholder: 'xxxxxxxxxxxx', credUrl: 'https://developers.docusign.com', credUrlLabel: 'DocuSign Developers' },
      { key: 'account_id',   label: 'Account ID',   type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
    ],
  },
  quickbooks: {
    key: 'quickbooks', name: 'QuickBooks Online',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'ABxxxxxxxxxxxx', credUrl: 'https://developer.intuit.com', credUrlLabel: 'Intuit Developer' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxx' },
    ],
  },
  gdrive: {
    key: 'gdrive', name: 'Google Drive',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID', type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',   type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
  },
  stripe: {
    key: 'stripe', name: 'Stripe',
    fields: [
      { key: 'secret_key',     label: 'Secret Key',     type: 'password', placeholder: 'sk_live_xxxxxxxxxxxx', credUrl: 'https://dashboard.stripe.com/apikeys', credUrlLabel: 'Stripe dashboard' },
      { key: 'webhook_secret', label: 'Webhook Secret', type: 'password', placeholder: 'whsec_xxxxxxxxxxxx', helpText: 'Generated when you register a webhook endpoint.' },
    ],
  },
  paypal: {
    key: 'paypal', name: 'PayPal',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'AXxxxxxxxxxxxx', credUrl: 'https://developer.paypal.com/dashboard', credUrlLabel: 'PayPal Developer' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'EKxxxxxxxxxxxx' },
    ],
  },
  gcal: {
    key: 'gcal', name: 'Google Calendar',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID', type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',   type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
  },
  outlook: {
    key: 'outlook', name: 'Microsoft Outlook',
    fields: [
      { key: 'client_id',     label: 'Azure App Client ID', type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', credUrl: 'https://portal.azure.com', credUrlLabel: 'Azure Portal' },
      { key: 'client_secret', label: 'Client Secret',       type: 'password', placeholder: 'xxxxxxxxxxxx' },
    ],
  },
  zapier: {
    key: 'zapier', name: 'Zapier',
    fields: [
      { key: 'webhook_url', label: 'Zap Webhook URL', type: 'text', placeholder: 'https://hooks.zapier.com/hooks/catch/...', helpText: 'Use a "Catch Hook" trigger in Zapier to generate this URL.' },
    ],
  },
  make: {
    key: 'make', name: 'Make (Integromat)',
    fields: [
      { key: 'webhook_url', label: 'Webhook URL', type: 'text', placeholder: 'https://hook.eu1.make.com/...', helpText: 'Add a Custom Webhook module as your scenario trigger in Make.' },
    ],
  },
  // ── Email provider credential configs ───────────────────────────────────────
  'email-resend': {
    key: 'email-resend', name: 'Resend', logoKey: 'Email',
    fields: [
      { key: 'api_key',     label: 'API Key',        type: 'password', placeholder: 're_xxxxxxxxxxxx',   helpText: 'Found in your Resend dashboard under API Keys.', credUrl: 'https://resend.com/api-keys', credUrlLabel: 'Get API Key' },
      { key: 'from_domain', label: 'Sending Domain', type: 'text',     placeholder: 'yourcompany.com',   helpText: 'The verified domain emails will be sent from.' },
    ],
  },
  'email-gmail': {
    key: 'email-gmail', name: 'Gmail', logoKey: 'Gmail',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID', type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',   type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
  },
  'email-outlook': {
    key: 'email-outlook', name: 'Outlook / M365', logoKey: 'Outlook',
    fields: [
      { key: 'client_id',     label: 'Azure App Client ID', type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', credUrl: 'https://portal.azure.com', credUrlLabel: 'Azure Portal' },
      { key: 'client_secret', label: 'Client Secret',       type: 'password', placeholder: 'xxxxxxxxxxxx' },
    ],
  },
  'email-sendgrid': {
    key: 'email-sendgrid', name: 'SendGrid', logoKey: 'SendGrid',
    fields: [
      { key: 'api_key',    label: 'API Key',    type: 'password', placeholder: 'SG.xxxxxxxxxxxx',         credUrl: 'https://app.sendgrid.com/settings/api_keys', credUrlLabel: 'SendGrid Dashboard' },
      { key: 'from_email', label: 'From Email', type: 'text',     placeholder: 'noreply@yourcompany.com', helpText: 'Must be a verified sender address or domain.' },
    ],
  },
  'email-smtp': {
    key: 'email-smtp', name: 'Custom SMTP', logoKey: 'SMTP',
    fields: [
      { key: 'host',     label: 'SMTP Host',        type: 'text',     placeholder: 'smtp.yourmail.com' },
      { key: 'port',     label: 'Port',             type: 'text',     placeholder: '587', helpText: 'Common ports: 587 (TLS) or 465 (SSL).' },
      { key: 'username', label: 'Username / Email', type: 'text',     placeholder: 'you@yourcompany.com' },
      { key: 'password', label: 'Password',         type: 'password', placeholder: '••••••••' },
    ],
  },
}

// ─── Storage providers ───────────────────────────────────────────────────────
// Mirrors the StorageDestinationSchema in lib/flows/schemas.ts.
// `connected` reflects the user's tenant integration state — wire this to the
// real credential check when the integration registry is in place.

type StorageProvider = 'supabase' | 'gdrive' | 'dropbox' | 'onedrive'

interface StorageProviderMeta {
  id: StorageProvider
  name: string
  appKey: string  // matches AppLogos APP_CONFIG key
  connected: boolean
  pathLabel: string
  pathPlaceholder: string
  helperText: string
}

// ─── App connection indicator ────────────────────────────────────────────────

function AppConnectionPill({ appKey, displayName, connected = true, onConnect }: { appKey: string; displayName?: string; connected?: boolean; onConnect?: (key: string) => void }) {
  const names: Record<string, string> = {
    Email: 'Resend (Email)', CRM: 'CRM (HubSpot)', Calendar: 'Google Drive',
    'Auto-fill Websites': 'Browser Automation', Stripe: 'Stripe', PayPal: 'PayPal',
  }
  return (
    <div className={[
      'flex items-center justify-between px-3 py-2.5 rounded-lg border mb-4',
      connected
        ? 'border-[var(--accent-muted)] bg-[var(--accent-light)]'
        : 'border-amber-200 bg-amber-50',
    ].join(' ')}>
      <div className="flex items-center gap-2">
        <AppLogo app={appKey} size={18} />
        <span className="text-[13px] font-medium text-text-primary">{displayName ?? names[appKey] ?? appKey}</span>
      </div>
      {connected ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-medium text-emerald-700">
          <RiCheckLine size={11} /> Connected
        </span>
      ) : (
        <button
          type="button"
          onClick={() => onConnect?.(appKey)}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-medium text-amber-700 hover:bg-amber-100 transition-colors"
        >
          <RiKey2Line size={10} /> Connect
        </button>
      )}
    </div>
  )
}

// ─── Email provider picker ────────────────────────────────────────────────────

type EmailProvider = 'resend' | 'gmail' | 'outlook' | 'sendgrid' | 'smtp'

interface EmailProviderOption { id: EmailProvider; name: string; logoKey: string; recommended?: boolean }

const EMAIL_PROVIDERS: EmailProviderOption[] = [
  { id: 'resend',   name: 'Resend',         logoKey: 'Email',    recommended: true },
  { id: 'gmail',    name: 'Gmail',           logoKey: 'Gmail' },
  { id: 'outlook',  name: 'Outlook / M365',  logoKey: 'Outlook' },
  { id: 'sendgrid', name: 'SendGrid',        logoKey: 'SendGrid' },
  { id: 'smtp',     name: 'Custom SMTP',     logoKey: 'SMTP' },
]

function EmailProviderPicker({ value, onChange }: { value: EmailProvider; onChange: (p: EmailProvider) => void }) {
  return (
    <div>
      <label className="text-[12px] font-medium text-text-secondary block mb-2">Email provider</label>
      <div className="grid grid-cols-3 gap-2 mb-1">
        {EMAIL_PROVIDERS.map((prov) => (
          <button
            key={prov.id}
            type="button"
            onClick={() => onChange(prov.id)}
            className={[
              'relative flex flex-col items-center gap-1.5 px-2 py-3 rounded-lg border text-center transition-all',
              value === prov.id
                ? 'border-accent bg-[var(--accent-light)] shadow-sm'
                : 'border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200',
            ].join(' ')}
          >
            <AppLogo app={prov.logoKey} size={20} />
            <span className="text-[10px] font-medium text-text-primary leading-tight">{prov.name}</span>
            {prov.recommended && (
              <span className="absolute top-1 right-1 px-1 rounded text-[8px] font-bold bg-accent/10 text-accent">Best</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

const STORAGE_PROVIDERS: StorageProviderMeta[] = [
  {
    id: 'supabase',
    name: 'Flowerk.io Storage',
    appKey: 'CRM', // fallback — replace with real key when added to AppLogos
    connected: true,
    pathLabel: 'Folder name',
    pathPlaceholder: 'uploads',
    helperText: 'Files are stored privately in your Flowerk.io workspace.',
  },
  {
    id: 'gdrive',
    name: 'Google Drive',
    appKey: 'Calendar', // placeholder until a Drive logo SVG is added
    connected: false,
    pathLabel: 'Drive folder',
    pathPlaceholder: '/Clients/Acme/Receipts',
    helperText: 'Type a path or click Browse to pick a folder from your Drive.',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    appKey: 'CRM',
    connected: false,
    pathLabel: 'Dropbox path',
    pathPlaceholder: '/Flowerk.io/Invoices',
    helperText: 'Files are saved to the path inside your linked Dropbox.',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    appKey: 'CRM',
    connected: false,
    pathLabel: 'OneDrive folder',
    pathPlaceholder: '/Documents/Flowerk.io',
    helperText: 'Files are saved to the folder inside your linked OneDrive.',
  },
]

// ─── Types ───────────────────────────────────────────────────────────────────

interface FlowStep {
  id: string
  type: 'trigger' | 'input' | 'rule' | 'action'
  card_kind: string
  label?: string
  config?: Record<string, unknown>
}

// ─── Email body templates ────────────────────────────────────────────────────
// Keyed by bodyTemplate value from the flow template config

const BODY_TEMPLATES: Record<string, string> = {
  subcontractor_document_request: `Hi {{sub_name}},

Welcome! To complete your onboarding with {{company_name}}, we need the following documents:

  • Certificate of Insurance (COI), must name {{company_name}} as additional insured
  • W-9 Form (filled and signed)
  • Trade / Contractor License (if applicable in your state)
  • Safety Certifications (OSHA 10 or 30, as required)

Please upload your documents at your earliest convenience. Accepted formats: PDF, JPG, PNG.

If you have any questions, please don't hesitate to reach out.

Best regards,
{{company_name}}`,

  document_reminder: `Hi {{sub_name}},

This is a friendly reminder that we're still missing some documents needed to complete your onboarding.

Please upload the outstanding files at your earliest convenience to avoid any delays in getting started.

If you've already sent them, please disregard this message.

Best regards,
{{company_name}}`,

  manual_review_notification: `Hi,

{{sub_name}}'s compliance check has been flagged for manual review and requires your attention.

Please review the submitted documents and compliance status in the portal, then take appropriate action.

Regards,
Flowerk.io Automation`,

  agreement_signing_request: `Hi {{sub_name}},

Great news, your compliance review has been approved! Please find your Subcontractor Agreement attached.

To complete your onboarding, please review and sign the agreement at your earliest convenience. Once signed, we'll set up your vendor profile and send site access details.

Best regards,
{{company_name}}`,

  signature_reminder: `Hi {{sub_name}},

This is a reminder that your Subcontractor Agreement is still awaiting your signature.

Please sign at your earliest convenience so we can complete your onboarding and get you started on-site.

Best regards,
{{company_name}}`,

  training_and_access: `Hi {{sub_name}},

Welcome aboard! Your onboarding is complete and you are cleared to work on our projects.

Here are your training and site access details:

  • Site induction: {{induction_date}} at {{site_address}}
  • Training required: {{required_training}}
  • Site supervisor: {{supervisor_name}} ({{supervisor_phone}})

Please review our safety procedures before your first day on site.

Best regards,
{{company_name}}`,

  welcome_email: `Hi {{client_name}},

Welcome to {{company_name}}! We're thrilled to have you on board.

Here's what happens next:

  1. We'll set up your account within 1 business day.
  2. You'll receive a welcome kit with everything you need to get started.
  3. Your dedicated contact will reach out to schedule an onboarding call.

In the meantime, if you have any questions, feel free to reply to this email.

Looking forward to working with you!

Best regards,
{{company_name}}`,

  approval_request: `Hi {{manager_name}},

An item requires your approval. Please review the details below and approve or reject at your earliest convenience.

  • Submitted by: {{submitter_name}}
  • Reference: {{reference_id}}
  • Amount / Details: {{details}}

Click the link below to review and action this request.

Thank you,
Flowerk.io Automation`,

  invoice_confirmation: `Hi {{vendor_name}},

This confirms we have received your invoice {{invoice_number}} for {{amount}}.

Your invoice has been queued for payment and will be processed within {{payment_terms}}.

If you have any questions, please don't hesitate to contact us.

Best regards,
{{company_name}}`,
}

// Generic sample shown for manually-added EmailAction steps (no template config)
const EMAIL_SAMPLE_SUBJECT = 'Action required: please review and respond'
const EMAIL_SAMPLE_MESSAGE = `Hi {{recipient_name}},

This is an automated message from {{company_name}}.

Please review the details below and respond at your earliest convenience:

  • Reference: {{reference_id}}
  • Due date:  {{due_date}}

If you have questions, please reply directly to this email.

Best regards,
{{company_name}}`

interface Props {
  step: FlowStep
  stepIndex: number
  steps?: FlowStep[]
  onNavigateToStep?: (idx: number) => void
  isOpen: boolean
  originRect?: DOMRect | null
  onClose: () => void
  onSave: () => void
  onRemove: () => void
  onTest: () => void
}

// ─── Step metadata ───────────────────────────────────────────────────────────

const STEP_ICONS: Record<string, React.ReactNode> = {
  trigger: <RiFlashlightLine size={20} />,
  input:   <RiFileTextLine size={20} />,
  rule:    <RiFilterLine size={20} />,
  action:  <RiCheckboxCircleLine size={20} />,
}

// Mirrors getTypeStyle() in DemoFlowCanvas — keep these in sync
const STEP_COLORS: Record<string, { bg: string; text: string }> = {
  trigger: { bg: 'bg-violet-50', text: 'text-violet-500' },
  input:   { bg: 'bg-teal-50',   text: 'text-teal-600'   },
  rule:    { bg: 'bg-amber-50',  text: 'text-amber-500'  },
  action:  { bg: 'bg-blue-50',   text: 'text-blue-500'   },
}

export const STEP_DESCRIPTIONS: Record<string, string> = {
  ManualTrigger:     'This step starts the flow when you click Run.',
  ScheduleTrigger:   'This step runs the flow automatically on a schedule you set.',
  EmailTrigger:      'This step starts the flow when a matching email arrives.',
  WebhookTrigger:    'This step starts when {App Name} sends a notification.',
  FileUploadInput:   'This step asks someone to upload documents like invoices, contracts, or photos.',
  ConditionRule:     'This step checks a condition and decides what happens next, like an if/then decision.',
  EmailAction:       'This step sends an email to someone, a notification, reminder, or approval request.',
  DraftEmailAction:  'This step prepares an email draft for review before it is sent.',
  BrowserAction:     'This step fills out forms on external websites automatically.',
  GeneratePdfAction: 'This step creates a PDF document from the data in this flow.',
  WebhookAction:     'This step sends data to another app like your CRM, Slack, or QuickBooks.',
  InvoiceAction:     'This step creates and sends a client invoice automatically.',
  ApiInput:          'This step fetches data from an external API endpoint.',
}

const STEP_WHEN: Record<string, string> = {
  ManualTrigger:     'When you click Run',
  ScheduleTrigger:   'On a set schedule (daily, weekly, monthly)',
  EmailTrigger:      'When a matching email arrives',
  WebhookTrigger:    'When notified by {App Name}',
  FileUploadInput:   'When the flow reaches this step',
  ConditionRule:     'When the flow reaches this step',
  EmailAction:       'After the previous step completes',
  DraftEmailAction:  'After the previous step completes',
  BrowserAction:     'After the previous step completes',
  GeneratePdfAction: 'After the previous step completes',
  WebhookAction:     'After the previous step completes',
  InvoiceAction:     'After the previous step completes',
  ApiInput:          'When the flow reaches this step',
}

// ─── Webhook source apps (used in basics-tab inline dropdown) ────────────────
const WEBHOOK_SOURCE_APPS = [
  { value: 'hubspot',    label: 'HubSpot'           },
  { value: 'salesforce', label: 'Salesforce'         },
  { value: 'stripe',     label: 'Stripe'             },
  { value: 'shopify',    label: 'Shopify'            },
  { value: 'quickbooks', label: 'QuickBooks'         },
  { value: 'slack',      label: 'Slack'              },
  { value: 'twilio',     label: 'Twilio'             },
  { value: 'github',     label: 'GitHub'             },
  { value: 'zapier',     label: 'Zapier'             },
  { value: 'make',       label: 'Make (Integromat)'  },
  { value: 'generic',    label: 'Another app'        },
  { value: 'custom',     label: 'Custom endpoint'    },
]

// ─── Tabs ────────────────────────────────────────────────────────────────────

const TABS = ['basics', 'actions', 'conditions', 'advanced'] as const
type Tab = typeof TABS[number]

const TAB_LABELS: Record<Tab, string> = {
  basics: 'What this step does',
  actions: 'Settings',
  conditions: 'Only run if…',
  advanced: 'Advanced',
}

// ─── Schedule types ──────────────────────────────────────────────────────────
type SchedulePreset = 'every_day' | 'every_weekday' | 'every_week' | 'every_month' | 'custom'
type CustomUnit = 'minutes' | 'hours' | 'days' | 'weeks' | 'months'
function ordinal(n: number) {
  const s = ['th','st','nd','rd'], v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

// ─── Component ───────────────────────────────────────────────────────────────

export function NodeEditModal({ step, stepIndex, steps, onNavigateToStep, isOpen, originRect, onClose, onSave, onRemove, onTest }: Props) {
  const { role } = useAuth()
  const isAdmin = role === 'admin' || role === 'founder'

  const [activeTab, setActiveTab] = useState<Tab>('basics')
  const [stepName, setStepName] = useState(humanizeCardKind(step.card_kind))
  const [editDesc,    setEditDesc]    = useState(STEP_DESCRIPTIONS[step.card_kind] ?? 'This step performs an action in your workflow.')
  const [editWhen,    setEditWhen]    = useState(STEP_WHEN[step.card_kind] ?? 'When the flow reaches this step')
  const [editingDesc, setEditingDesc] = useState(false)
  const [editingWhen, setEditingWhen] = useState(false)

  // ── Next-step navigation ──────────────────────────────────────────────────
  // ConditionRule has a "no-branch" side card at stepIndex+1 (the OTHERWISE path).
  // The IF MATCH main flow resumes at stepIndex+2, skipping the no-branch step.
  const isConditionRule = step.card_kind === 'ConditionRule'
  const ifMatchIdx    = isConditionRule ? stepIndex + 2 : stepIndex + 1
  const otherwiseIdx  = stepIndex + 1   // always the immediate next slot
  const ifMatchStep   = steps?.[ifMatchIdx]   ?? null
  const otherwiseStep = steps?.[otherwiseIdx] ?? null
  const ifMatchName   = ifMatchStep   ? humanizeCardKind(ifMatchStep.card_kind)   : null
  const otherwiseName = otherwiseStep ? humanizeCardKind(otherwiseStep.card_kind) : null
  // "conditions" tab Active/Bypass always go to the immediate next step
  const nextStepIdx   = stepIndex + 1
  const nextStep      = steps?.[nextStepIdx] ?? null
  const nextStepName  = nextStep ? humanizeCardKind(nextStep.card_kind) : null

  // Reset tab when navigating between steps
  // (useEffect because stepIndex changes but component identity stays the same)
  const [prevStepId, setPrevStepId] = useState(step.id)
  if (step.id !== prevStepId) {
    setPrevStepId(step.id)
    setActiveTab('basics')  // reset to overview when navigating to a new step
  }

  // Email state — initialise from template config if available
  const cfgSubject     = (step.config?.subject      as string | undefined) ?? ''
  const cfgBodyTpl     = (step.config?.bodyTemplate  as string | undefined) ?? ''
  const cfgTo          = (step.config?.to             as string | undefined) ?? ''
  const defaultRecipient =
    cfgTo.includes('manager') || cfgTo.includes('ops') ? 'The manager / approver'
    : cfgTo.includes('team')  || cfgTo.includes('it')  ? 'The team'
    : 'The client'
  const isEmailStep = step.card_kind === 'EmailAction' || step.card_kind === 'DraftEmailAction'
  const [emailRecipient, setEmailRecipient] = useState(defaultRecipient)
  const [emailSubject,   setEmailSubject]   = useState(
    cfgSubject || (isEmailStep ? EMAIL_SAMPLE_SUBJECT : '')
  )
  const [emailMessage,   setEmailMessage]   = useState(
    BODY_TEMPLATES[cfgBodyTpl] ?? (isEmailStep ? EMAIL_SAMPLE_MESSAGE : '')
  )

  const [saved, setSaved] = useState(false)
  const [confirmingRemove, setConfirmingRemove] = useState(false)

  // Inline credential panel state
  const [connectingApp,  setConnectingApp]  = useState<string | null>(null)
  const [connectedApps,  setConnectedApps]  = useState<Set<string>>(new Set())
  const [credTesting,    setCredTesting]    = useState(false)
  const [credTestResult, setCredTestResult] = useState<'success' | 'error' | null>(null)
  const [credSaved,      setCredSaved]      = useState(false)

  function handleConnectApp(appKey: string) {
    if (!INLINE_INTEGRATIONS[appKey]) return   // no config — fall back to nothing
    setConnectingApp(appKey)
    setCredTestResult(null)
    setCredSaved(false)
  }

  function handleSaveCredentials() {
    if (!connectingApp) return
    setCredSaved(true)
    setTimeout(() => {
      setConnectedApps((prev) => new Set([...prev, connectingApp]))
      setConnectingApp(null)
      setCredSaved(false)
      setCredTestResult(null)
    }, 800)
  }

  function handleTestCredentials() {
    setCredTesting(true)
    setCredTestResult(null)
    setTimeout(() => {
      setCredTesting(false)
      setCredTestResult('success')   // demo: always passes
    }, 1400)
  }

  // Email provider selection (shared across email trigger / action steps)
  const [emailProvider, setEmailProvider] = useState<EmailProvider>('resend')

  // Storage destination state (used by FileUploadInput, GeneratePdfAction, etc)
  const [storageProvider, setStorageProvider] = useState<StorageProvider>('supabase')
  const [storagePath, setStoragePath] = useState('uploads')
  const currentProvider = STORAGE_PROVIDERS.find((p) => p.id === storageProvider) ?? STORAGE_PROVIDERS[0]

  // InvoiceAction — payment provider toggle
  const [paymentProvider, setPaymentProvider] = useState<'stripe' | 'paypal'>('stripe')

  // WebhookAction — target app (drives connection pill + URL hint)
  const [webhookApp, setWebhookApp] = useState('hubspot')

  // WebhookTrigger — source app selection
  const [webhookSource, setWebhookSource] = useState('generic')

  // BrowserAction — known portal target
  const [browserPortal, setBrowserPortal] = useState('quickbooks')

  // ConditionRule — branch decision builder
  const [condField, setCondField] = useState('document_status')
  const [condOperator, setCondOperator] = useState('equals')
  const [condValue, setCondValue] = useState('complete')
  const [openDropdown, setOpenDropdown] = useState<'field' | 'operator' | 'value' | null>(null)
  const [dropdownAnchor, setDropdownAnchor] = useState<{ x: number; y: number } | null>(null)
  const condDropdownRef = useRef<HTMLDivElement>(null)

  // "Only run if…" prerequisite sentence-builder state
  const [prereqField,        setPrereqField]        = useState('step_result')
  const [prereqOperator,     setPrereqOperator]     = useState('equals')
  const [prereqValue,        setPrereqValue]        = useState('complete')
  const [prereqOpenDropdown, setPrereqOpenDropdown] = useState<'field' | 'operator' | 'value' | null>(null)
  const [prereqAnchor,       setPrereqAnchor]       = useState<{ x: number; y: number } | null>(null)
  const prereqDropdownRef = useRef<HTMLDivElement>(null)

  // Schedule trigger state
  const [schedulePreset, setSchedulePreset] = useState<SchedulePreset>('every_day')
  const [schedWeekDay, setSchedWeekDay] = useState('Monday')
  const [schedMonthDay, setSchedMonthDay] = useState('1')
  const [schedTime, setSchedTime] = useState('09:00')
  const [schedTz, setSchedTz] = useState('America/New_York')
  const [customInterval, setCustomInterval] = useState('1')
  const [customUnit, setCustomUnit] = useState<CustomUnit>('days')
  const [customWeekDays, setCustomWeekDays] = useState<string[]>(['Mon'])
  const [customMonthDay, setCustomMonthDay] = useState('1')

  // ── Origin-expand animation ─────────────────────────────────────────────
  const panelRef    = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!panelRef.current || !backdropRef.current) return

    const panel    = panelRef.current
    const backdrop = backdropRef.current
    const pRect    = panel.getBoundingClientRect()

    if (originRect) {
      // Compute offset from modal center → card center
      const cardCX   = originRect.left + originRect.width  / 2
      const cardCY   = originRect.top  + originRect.height / 2
      const panelCX  = pRect.left      + pRect.width       / 2
      const panelCY  = pRect.top       + pRect.height      / 2
      const dx       = cardCX - panelCX
      const dy       = cardCY - panelCY
      const sx       = Math.max(originRect.width  / pRect.width,  0.08)
      const sy       = Math.max(originRect.height / pRect.height, 0.06)

      // Initial state — small, at card position
      panel.style.transition    = 'none'
      panel.style.transform     = `translate(${dx}px,${dy}px) scale(${sx},${sy})`
      panel.style.opacity       = '0'
      backdrop.style.transition = 'none'
      backdrop.style.opacity    = '0'
    } else {
      // Fallback: simple fade-up
      panel.style.transition = 'none'
      panel.style.transform  = 'translateY(16px) scale(0.97)'
      panel.style.opacity    = '0'
      backdrop.style.transition = 'none'
      backdrop.style.opacity    = '0'
    }

    // Double rAF — let the browser paint the initial hidden state first
    const id = requestAnimationFrame(() => requestAnimationFrame(() => {
      panel.style.transition    = 'transform 360ms cubic-bezier(0.16,1,0.3,1), opacity 200ms ease'
      panel.style.transform     = 'translate(0,0) scale(1)'
      panel.style.opacity       = '1'
      backdrop.style.transition = 'opacity 220ms ease'
      backdrop.style.opacity    = '1'
    }))
    return () => cancelAnimationFrame(id)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Close condition dropdown on outside click
  // Note: popovers render in a portal on document.body, so we check for the
  // [data-cond-portal] attribute to distinguish portal clicks from outside clicks
  useEffect(() => {
    if (!openDropdown) return
    function handler(e: MouseEvent) {
      const target = e.target as HTMLElement
      const inTrigger = condDropdownRef.current?.contains(target)
      const inPortal  = target.closest('[data-cond-portal]')
      if (!inTrigger && !inPortal) setOpenDropdown(null)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [openDropdown])

  // Close prereq dropdown on outside click
  useEffect(() => {
    if (!prereqOpenDropdown) return
    function handler(e: MouseEvent) {
      const target = e.target as HTMLElement
      const inTrigger = prereqDropdownRef.current?.contains(target)
      const inPortal  = target.closest('[data-prereq-portal]')
      if (!inTrigger && !inPortal) setPrereqOpenDropdown(null)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [prereqOpenDropdown])

  if (!isOpen) return null

  const color = STEP_COLORS[step.type] ?? STEP_COLORS.action
  const icon = STEP_ICONS[step.type]
  const description = editDesc
  const whenRuns    = editWhen

  function handleSave() {
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      onSave()
    }, 800)
  }

  return (
    <>
      {/* Backdrop */}
      <div ref={backdropRef} className="fixed inset-0 bg-black/30 z-[60]" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-[61] p-4">
        <div ref={panelRef} className="bg-surface rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden" style={{ maxHeight: '85vh' }}>

          {/* Header */}
          <div className="px-6 py-5 border-b border-border-subtle">
            <div className="flex items-start gap-4">
              <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${color.bg} ${color.text} flex-shrink-0`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary mb-1">Step {stepIndex + 1}</p>
                <h2 className="text-[18px] font-bold text-text-primary" style={{ letterSpacing: '-0.03em' }}>
                  {humanizeCardKind(step.card_kind)}
                </h2>
                <p className="text-[13px] text-text-secondary mt-1">{description}</p>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0">
                <RiCloseLine size={20} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-6 py-3 flex items-center gap-3 border-b border-border-subtle">
            {/* Pill tab container — matches Triage page filter bar */}
            <div className="flex items-center gap-5 bg-white rounded-xl border border-[#D9D4CE] p-1 shadow-sm">
              {TABS.map((tab) => {
                if (tab === 'conditions' && step.type !== 'rule') return null
                if (tab === 'advanced') return null
                const isActive = activeTab === tab
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={[
                      'px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap',
                      isActive
                        ? 'bg-[#0D1112] text-white shadow-sm'
                        : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary',
                    ].join(' ')}
                  >
                    {TAB_LABELS[tab]}
                  </button>
                )
              })}
            </div>
            {/* Advanced — secondary, right-aligned */}
            <button
              onClick={() => setActiveTab('advanced')}
              className={`ml-auto text-[11px] font-medium transition-colors ${
                activeTab === 'advanced' ? 'text-text-primary' : 'text-text-tertiary hover:text-text-secondary'
              }`}
            >
              Advanced ›
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 overflow-y-auto" style={{ maxHeight: '45vh' }}>

            {/* Basics tab */}
            {activeTab === 'basics' && (
              <div className="space-y-5">
                <div>
                  <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Step name</label>
                  <input
                    type="text"
                    value={stepName}
                    onChange={(e) => setStepName(e.target.value)}
                    className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                  />
                </div>

                <div className="rounded-lg bg-teal-50/70 p-4 group">
                  {step.card_kind === 'WebhookTrigger' ? (
                    <p className="text-[13px] text-text-primary leading-relaxed flex items-baseline gap-1 flex-wrap">
                      This step starts when
                      <select
                        value={webhookSource}
                        onChange={(e) => setWebhookSource(e.target.value)}
                        className="inline-block text-[13px] font-semibold text-teal-700 bg-white border border-teal-200 rounded-md px-1.5 py-0.5 focus:outline-none focus:border-teal-400 cursor-pointer transition-colors hover:bg-teal-50"
                      >
                        {WEBHOOK_SOURCE_APPS.map((a) => (
                          <option key={a.value} value={a.value}>{a.label}</option>
                        ))}
                      </select>
                      sends a notification to this flow.
                    </p>
                  ) : isAdmin && editingDesc ? (
                    <textarea
                      autoFocus
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      onBlur={() => setEditingDesc(false)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); setEditingDesc(false) } if (e.key === 'Escape') { setEditDesc(STEP_DESCRIPTIONS[step.card_kind] ?? editDesc); setEditingDesc(false) } }}
                      rows={2}
                      className="w-full text-[13px] text-text-primary bg-surface border border-accent/40 rounded-lg px-2.5 py-1.5 resize-none focus:outline-none focus:ring-2 focus:ring-accent/15 leading-relaxed"
                    />
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-[13px] text-text-primary leading-relaxed ${isAdmin ? 'cursor-text hover:text-accent/80 transition-colors' : ''}`}
                        onClick={() => isAdmin && setEditingDesc(true)}
                      >
                        {description}
                      </p>
                      {isAdmin && !editingDesc && (
                        <button
                          onClick={() => setEditingDesc(true)}
                          className="text-text-tertiary hover:text-accent transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0 mt-0.5"
                          title="Edit description"
                        >
                          <RiPencilLine size={11} />
                        </button>
                      )}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Actions/Settings tab */}
            {activeTab === 'actions' && (
              <div className="space-y-4">
                {step.type === 'trigger' && step.card_kind === 'ManualTrigger' && (
                  <div>
                    <label className="text-[12px] font-medium text-text-secondary block mb-1.5">What happens when clicked?</label>
                    <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                      <option>Run the flow immediately</option>
                      <option>Ask for confirmation first</option>
                      <option>Ask for input data first</option>
                      <option>Run in test mode (no side effects)</option>
                    </select>
                  </div>
                )}

                {step.type === 'trigger' && step.card_kind === 'ScheduleTrigger' && (
                  <>
                    {/* ── Preset picker ── */}
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">How often?</label>
                      <select value={schedulePreset} onChange={e => setSchedulePreset(e.target.value as SchedulePreset)}
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option value="every_day">Every day</option>
                        <option value="every_weekday">Every weekday (Mon–Fri)</option>
                        <option value="every_week">Every week, pick a day</option>
                        <option value="every_month">Every month, pick a day</option>
                        <option value="custom">Custom interval…</option>
                      </select>
                    </div>

                    {/* ── Weekly: day of week ── */}
                    {schedulePreset === 'every_week' && (
                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Day of week</label>
                        <select value={schedWeekDay} onChange={e => setSchedWeekDay(e.target.value)}
                          className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                          {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => <option key={d}>{d}</option>)}
                        </select>
                      </div>
                    )}

                    {/* ── Monthly: day of month ── */}
                    {schedulePreset === 'every_month' && (
                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Day of month</label>
                        <select value={schedMonthDay} onChange={e => setSchedMonthDay(e.target.value)}
                          className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                          {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                            <option key={d} value={String(d)}>{ordinal(d)}</option>
                          ))}
                          <option value="last">Last day of month</option>
                        </select>
                      </div>
                    )}

                    {/* ── Custom interval builder ── */}
                    {schedulePreset === 'custom' && (
                      <div className="space-y-3 rounded-lg border border-border-default bg-surface-sunken/40 p-3">
                        <div>
                          <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Repeat every</label>
                          <div className="flex gap-2">
                            <input type="number" min="1" max="999" value={customInterval}
                              onChange={e => setCustomInterval(e.target.value)}
                              className="w-20 rounded-lg border border-border-default bg-surface px-3 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                            <select value={customUnit} onChange={e => setCustomUnit(e.target.value as CustomUnit)}
                              className="flex-1 rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                              <option value="minutes">minutes</option>
                              <option value="hours">hours</option>
                              <option value="days">days</option>
                              <option value="weeks">weeks</option>
                              <option value="months">months</option>
                            </select>
                          </div>
                        </div>

                        {customUnit === 'weeks' && (
                          <div>
                            <label className="text-[12px] font-medium text-text-secondary block mb-2">On days</label>
                            <div className="flex gap-1.5 flex-wrap">
                              {(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] as const).map(day => (
                                <button key={day} type="button"
                                  onClick={() => setCustomWeekDays(prev =>
                                    prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
                                  )}
                                  className={`w-9 h-9 rounded-lg text-[11px] font-semibold transition-colors ${
                                    customWeekDays.includes(day)
                                      ? 'bg-accent text-white'
                                      : 'bg-surface border border-border-default text-text-tertiary hover:text-text-primary'
                                  }`}>
                                  {day}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {customUnit === 'months' && (
                          <div>
                            <label className="text-[12px] font-medium text-text-secondary block mb-1.5">On day</label>
                            <select value={customMonthDay} onChange={e => setCustomMonthDay(e.target.value)}
                              className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                              {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                                <option key={d} value={String(d)}>{ordinal(d)}</option>
                              ))}
                              <option value="last">Last day of month</option>
                            </select>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── Time of day (hidden for sub-hourly intervals) ── */}
                    {!(schedulePreset === 'custom' && (customUnit === 'minutes' || customUnit === 'hours')) && (
                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">At what time?</label>
                        <input type="time" value={schedTime} onChange={e => setSchedTime(e.target.value)}
                          className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                      </div>
                    )}

                    {/* ── Timezone — full world list ── */}
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Time zone</label>
                      <select value={schedTz} onChange={e => setSchedTz(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <optgroup label="── United States ──────────────">
                          <option value="Pacific/Honolulu">UTC-10 · Hawaii (HT)</option>
                          <option value="America/Anchorage">UTC-9 · Alaska (AKT)</option>
                          <option value="America/Los_Angeles">UTC-8 · Pacific Time (PT)</option>
                          <option value="America/Denver">UTC-7 · Mountain Time (MT)</option>
                          <option value="America/Phoenix">UTC-7 · Arizona, no DST</option>
                          <option value="America/Chicago">UTC-6 · Central Time (CT)</option>
                          <option value="America/New_York">UTC-5 · Eastern Time (ET)</option>
                        </optgroup>
                        <optgroup label="── Canada ─────────────────────">
                          <option value="America/Vancouver">UTC-8 · Vancouver, Victoria</option>
                          <option value="America/Edmonton">UTC-7 · Calgary, Edmonton</option>
                          <option value="America/Winnipeg">UTC-6 · Winnipeg, Regina</option>
                          <option value="America/Toronto">UTC-5 · Toronto, Ottawa</option>
                          <option value="America/Halifax">UTC-4 · Halifax, Moncton</option>
                          <option value="America/St_Johns">UTC-3:30 · St. John's</option>
                        </optgroup>
                        <optgroup label="── Latin America ──────────────">
                          <option value="America/Mexico_City">UTC-6 · Mexico City</option>
                          <option value="America/Bogota">UTC-5 · Bogotá, Lima</option>
                          <option value="America/Caracas">UTC-4 · Caracas</option>
                          <option value="America/Santiago">UTC-4 · Santiago</option>
                          <option value="America/Sao_Paulo">UTC-3 · São Paulo, Brasília</option>
                          <option value="America/Argentina/Buenos_Aires">UTC-3 · Buenos Aires</option>
                        </optgroup>
                        <optgroup label="── Europe ─────────────────────">
                          <option value="UTC">UTC+0 · UTC</option>
                          <option value="Europe/London">UTC+0 · London, Edinburgh</option>
                          <option value="Europe/Dublin">UTC+0 · Dublin</option>
                          <option value="Europe/Lisbon">UTC+0 · Lisbon</option>
                          <option value="Europe/Paris">UTC+1 · Paris, Brussels</option>
                          <option value="Europe/Berlin">UTC+1 · Berlin, Frankfurt</option>
                          <option value="Europe/Madrid">UTC+1 · Madrid, Barcelona</option>
                          <option value="Europe/Rome">UTC+1 · Rome, Milan</option>
                          <option value="Europe/Amsterdam">UTC+1 · Amsterdam, Copenhagen</option>
                          <option value="Europe/Stockholm">UTC+1 · Stockholm, Oslo</option>
                          <option value="Europe/Warsaw">UTC+1 · Warsaw, Prague, Budapest</option>
                          <option value="Europe/Vienna">UTC+1 · Vienna, Zurich</option>
                          <option value="Europe/Helsinki">UTC+2 · Helsinki, Riga, Tallinn</option>
                          <option value="Europe/Athens">UTC+2 · Athens, Sofia, Bucharest</option>
                          <option value="Europe/Kyiv">UTC+2 · Kyiv</option>
                          <option value="Europe/Istanbul">UTC+3 · Istanbul</option>
                          <option value="Europe/Moscow">UTC+3 · Moscow, St. Petersburg</option>
                        </optgroup>
                        <optgroup label="── Africa ─────────────────────">
                          <option value="Africa/Abidjan">UTC+0 · Abidjan, Accra, Dakar</option>
                          <option value="Africa/Lagos">UTC+1 · Lagos, Kinshasa</option>
                          <option value="Africa/Cairo">UTC+2 · Cairo</option>
                          <option value="Africa/Johannesburg">UTC+2 · Johannesburg, Cape Town</option>
                          <option value="Africa/Nairobi">UTC+3 · Nairobi, Addis Ababa</option>
                        </optgroup>
                        <optgroup label="── Middle East ────────────────">
                          <option value="Asia/Jerusalem">UTC+2 · Tel Aviv, Jerusalem</option>
                          <option value="Asia/Beirut">UTC+2 · Beirut, Amman</option>
                          <option value="Asia/Riyadh">UTC+3 · Riyadh, Kuwait, Doha</option>
                          <option value="Asia/Tehran">UTC+3:30 · Tehran</option>
                          <option value="Asia/Dubai">UTC+4 · Dubai, Abu Dhabi, Muscat</option>
                          <option value="Asia/Kabul">UTC+4:30 · Kabul</option>
                        </optgroup>
                        <optgroup label="── South & Central Asia ───────">
                          <option value="Asia/Tashkent">UTC+5 · Tashkent, Ashgabat</option>
                          <option value="Asia/Karachi">UTC+5 · Karachi, Islamabad</option>
                          <option value="Asia/Kolkata">UTC+5:30 · Mumbai, New Delhi, Kolkata</option>
                          <option value="Asia/Kathmandu">UTC+5:45 · Kathmandu</option>
                          <option value="Asia/Dhaka">UTC+6 · Dhaka, Almaty</option>
                          <option value="Asia/Yangon">UTC+6:30 · Yangon</option>
                          <option value="Asia/Bangkok">UTC+7 · Bangkok, Jakarta, Hanoi</option>
                          <option value="Asia/Ho_Chi_Minh">UTC+7 · Ho Chi Minh City</option>
                        </optgroup>
                        <optgroup label="── East Asia & Pacific ────────">
                          <option value="Asia/Singapore">UTC+8 · Singapore, Kuala Lumpur</option>
                          <option value="Asia/Shanghai">UTC+8 · Beijing, Shanghai</option>
                          <option value="Asia/Hong_Kong">UTC+8 · Hong Kong</option>
                          <option value="Asia/Taipei">UTC+8 · Taipei</option>
                          <option value="Asia/Manila">UTC+8 · Manila</option>
                          <option value="Australia/Perth">UTC+8 · Perth</option>
                          <option value="Asia/Seoul">UTC+9 · Seoul</option>
                          <option value="Asia/Tokyo">UTC+9 · Tokyo, Osaka</option>
                          <option value="Australia/Darwin">UTC+9:30 · Darwin</option>
                          <option value="Australia/Adelaide">UTC+9:30 · Adelaide</option>
                          <option value="Australia/Brisbane">UTC+10 · Brisbane</option>
                          <option value="Australia/Sydney">UTC+10 · Sydney, Melbourne</option>
                          <option value="Pacific/Guam">UTC+10 · Guam</option>
                          <option value="Pacific/Noumea">UTC+11 · Noumea</option>
                          <option value="Pacific/Auckland">UTC+12 · Auckland, Wellington</option>
                          <option value="Pacific/Fiji">UTC+12 · Fiji</option>
                          <option value="Pacific/Tongatapu">UTC+13 · Tonga</option>
                          <option value="Pacific/Kiritimati">UTC+14 · Line Islands</option>
                        </optgroup>
                      </select>
                    </div>
                  </>
                )}

                {step.type === 'trigger' && step.card_kind === 'EmailTrigger' && (
                  <>
                    <EmailProviderPicker value={emailProvider} onChange={setEmailProvider} />
                    {(() => {
                      const prov = EMAIL_PROVIDERS.find((p) => p.id === emailProvider)!
                      const connKey = `email-${emailProvider}`
                      return (
                        <AppConnectionPill
                          appKey={prov.logoKey}
                          displayName={prov.name}
                          connected={connectedApps.has(connKey)}
                          onConnect={() => handleConnectApp(connKey)}
                        />
                      )
                    })()}
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Which inbox to watch</label>
                      <input type="email" defaultValue="support@yourcompany.com" placeholder="e.g. invoices@yourcompany.com" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                      <p className="text-[11px] text-text-tertiary mt-1.5">The flow triggers on every new email to this address.</p>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Subject contains (optional)</label>
                      <input type="text" placeholder="e.g. Invoice, Receipt, PO#" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                      <p className="text-[11px] text-text-tertiary mt-1.5">Leave blank to trigger on every email.</p>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Sender domain filter (optional)</label>
                      <input type="text" placeholder="e.g. acme.com" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                    </div>
                  </>
                )}

                {step.type === 'trigger' && step.card_kind === 'WebhookTrigger' && (
                  <>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Which app will call this?</label>
                      <select
                        value={webhookSource}
                        onChange={e => setWebhookSource(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                      >
                        <option value="generic">Generic / Unknown</option>
                        <option value="hubspot">HubSpot</option>
                        <option value="salesforce">Salesforce</option>
                        <option value="stripe">Stripe</option>
                        <option value="shopify">Shopify</option>
                        <option value="custom">Custom / Manual setup</option>
                      </select>
                    </div>
                    <div className="rounded-lg border border-border-default bg-surface-sunken/50 p-4 mb-4">
                      <p className="text-[11px] font-semibold text-text-secondary mb-1">Where to send notifications</p>
                      <p className="text-[11px] text-text-tertiary mb-2">Copy this link and paste it into your app so it knows where to send notifications.</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 text-[12px] text-accent bg-surface px-3 py-2 rounded-lg border border-border-subtle font-mono truncate">
                          https://app.flowstate.io/api/webhooks/wh_a1b2c3d4e5
                        </code>
                        <button className="px-3 py-2 rounded-lg border border-border-default bg-surface text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors flex-shrink-0">
                          Copy
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Security code</label>
                      <div className="flex items-center gap-2">
                        <input type="password" defaultValue="whsec_abc123xyz456" readOnly className="flex-1 rounded-lg border border-border-default bg-surface-sunken px-4 py-2.5 text-[14px] font-mono text-text-tertiary cursor-default outline-none" />
                        <button className="px-3 py-2.5 rounded-lg border border-border-default bg-surface text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors flex-shrink-0">
                          Regenerate
                        </button>
                      </div>
                      <p className="text-[11px] text-text-tertiary mt-1.5">Add this code to your app's webhook settings to keep the connection secure.</p>
                    </div>

                    {/* Custom / Manual setup block */}
                    {webhookSource === 'custom' && (
                      <div className="rounded-lg border border-border-default bg-surface-sunken/50 p-4 space-y-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary">Manual setup</p>
                        <p className="text-[12px] text-text-secondary leading-relaxed">
                          Configure your external system or script to send a <strong>POST</strong> request with the following details:
                        </p>

                        {/* Method + Endpoint */}
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold text-text-secondary">Endpoint</p>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-2 rounded-lg bg-accent/10 text-accent text-[11px] font-bold flex-shrink-0">POST</span>
                            <code className="flex-1 text-[11px] text-accent bg-surface px-3 py-2 rounded-lg border border-border-subtle font-mono truncate">
                              https://app.flowstate.io/api/webhooks/wh_a1b2c3d4e5
                            </code>
                          </div>
                        </div>

                        {/* Required header */}
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold text-text-secondary">Required header</p>
                          <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-2 font-mono text-[11px]">
                            <span className="text-text-tertiary select-none">X-Flowerk.io-Secret:</span>
                            <span className="text-accent">{'<your-secret-token>'}</span>
                          </div>
                        </div>

                        {/* Body */}
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold text-text-secondary">Body <span className="font-normal text-text-tertiary">(JSON)</span></p>
                          <pre className="rounded-lg border border-border-subtle bg-surface px-3 py-2.5 text-[11px] font-mono text-text-secondary leading-relaxed overflow-x-auto">{`{
  "event": "your.event.name",
  "data": { }
}`}</pre>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {step.type === 'action' && step.card_kind === 'EmailAction' && (
                  <>
                    <EmailProviderPicker value={emailProvider} onChange={setEmailProvider} />
                    {(() => {
                      const prov = EMAIL_PROVIDERS.find((p) => p.id === emailProvider)!
                      const connKey = `email-${emailProvider}`
                      return (
                        <AppConnectionPill
                          appKey={prov.logoKey}
                          displayName={prov.name}
                          connected={connectedApps.has(connKey)}
                          onConnect={() => handleConnectApp(connKey)}
                        />
                      )
                    })()}
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Who should receive this email?</label>
                      <select
                        value={emailRecipient}
                        onChange={(e) => setEmailRecipient(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                      >
                        <option>The client</option>
                        <option>The manager / approver</option>
                        <option>The team</option>
                        <option>A specific email address…</option>
                      </select>
                      {emailRecipient === 'A specific email address…' && (
                        <input
                          type="email"
                          placeholder="Enter email address, e.g. vendor@example.com"
                          className="w-full mt-2 rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                          autoFocus
                        />
                      )}
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Subject line</label>
                      <input
                        type="text"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        placeholder="e.g., Invoice ready for review"
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Message</label>
                      <textarea
                        rows={emailMessage ? 7 : 4}
                        value={emailMessage}
                        onChange={(e) => setEmailMessage(e.target.value)}
                        placeholder="Write the email body…"
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all resize-none font-mono leading-relaxed"
                      />
                      {emailMessage && (
                        <p className="text-[10px] text-text-tertiary mt-1">
                          Use <code className="font-mono bg-surface-sunken px-1 rounded">{'{{variable}}'}</code> placeholders, they're filled automatically when the flow runs.
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Attach files?</label>
                      <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>No attachments</option>
                        <option>Attach uploaded files from this flow</option>
                        <option>Attach generated PDF</option>
                        <option>Attach all files</option>
                      </select>
                    </div>
                  </>
                )}

                {step.type === 'input' && step.card_kind === 'FileUploadInput' && (
                  <>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">What kind of files?</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['PDF documents', 'Images (PNG, JPG)', 'Spreadsheets (XLSX, CSV)', 'Word documents'].map((type) => (
                          <label key={type} className="flex items-center gap-2 p-3 rounded-lg border border-border-default cursor-pointer hover:bg-surface-sunken transition-colors">
                            <input type="checkbox" defaultChecked={type.includes('PDF')} className="rounded border-border-default text-accent focus:ring-accent/20" />
                            <span className="text-[13px] text-text-primary">{type}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Maximum file size</label>
                      <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>10 MB (recommended)</option>
                        <option>25 MB</option>
                        <option>50 MB</option>
                      </select>
                    </div>

                    {/* ─── Storage destination ────────────────────────────── */}
                    <div className="rounded-lg border border-border-default bg-surface-sunken/40 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-[12px] font-medium text-text-secondary flex items-center gap-1.5">
                          <RiFolderLine size={14} />
                          Where to save uploaded files
                        </label>
                        {currentProvider.connected ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-medium text-emerald-700">
                            <RiCheckLine size={11} />
                            Connected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-medium text-amber-700">
                            Not connected
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg border border-border-default bg-surface flex items-center justify-center flex-shrink-0">
                          <AppLogo app={currentProvider.appKey} size={18} />
                        </div>
                        <select
                          value={storageProvider}
                          onChange={(e) => setStorageProvider(e.target.value as StorageProvider)}
                          className="flex-1 rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                        >
                          {STORAGE_PROVIDERS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}{p.connected ? '' : ', Not connected'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-text-secondary block mb-1.5">{currentProvider.pathLabel}</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={storagePath}
                            onChange={(e) => setStoragePath(e.target.value)}
                            placeholder={currentProvider.pathPlaceholder}
                            className="flex-1 rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                          />
                          {storageProvider !== 'supabase' && (
                            <button
                              type="button"
                              disabled={!currentProvider.connected}
                              className="px-3 py-2 rounded-lg border border-border-default bg-surface text-[12px] font-medium text-text-secondary hover:bg-surface-sunken disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              Browse…
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-text-tertiary mt-1.5">{currentProvider.helperText}</p>
                      </div>

                      {!currentProvider.connected && (
                        <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 flex items-start gap-2">
                          <p className="text-[11px] text-amber-800 flex-1">
                            Connect <strong>{currentProvider.name}</strong> to use this destination.
                          </p>
                          <button
                            type="button"
                            onClick={() => handleConnectApp('Calendar')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-900 hover:text-amber-950 whitespace-nowrap"
                          >
                            <RiKey2Line size={11} /> Connect
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {step.type === 'input' && step.card_kind === 'ApiInput' && (
                  <>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">API endpoint URL</label>
                      <input type="url" defaultValue="https://api.example.com/v1/records" placeholder="https://api.example.com/v1/records" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Method</label>
                      <select defaultValue="GET" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>GET</option>
                        <option>POST</option>
                        <option>PUT</option>
                        <option>PATCH</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Authentication</label>
                      <select defaultValue="Bearer token" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>None</option>
                        <option>Bearer token</option>
                        <option>API key header</option>
                        <option>Basic auth</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Headers (optional)</label>
                      <textarea rows={3} defaultValue={"Content-Type: application/json"} className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[13px] font-mono text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all resize-none" />
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Run</label>
                      <select defaultValue="Once when the flow reaches this step" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>Once when the flow reaches this step</option>
                        <option>Poll every 5 minutes</option>
                        <option>Poll every 15 minutes</option>
                        <option>Poll every hour</option>
                      </select>
                    </div>
                  </>
                )}

                {step.type === 'rule' && (() => {
                  // ── Static option data ───────────────────────────────────
                  const FIELD_OPTS = [
                    { value: 'document_status',    label: 'Document upload status', desc: 'Check if users sent their files',        icon: <RiFolderLine size={15} /> },
                    { value: 'step_result',        label: 'Previous step result',   desc: 'Check if the last task worked',          icon: <RiCheckboxCircleLine size={15} /> },
                    { value: 'signature_status',   label: 'Signature status',       desc: 'Check if contracts are signed',          icon: <RiFileTextLine size={15} /> },
                    { value: 'application_status', label: 'Application status',     desc: 'Check form completion',                  icon: <RiFileTextLine size={15} /> },
                    { value: 'approval_status',    label: 'Approval status',        desc: 'Check compliance or portal approval',    icon: <RiShieldCheckLine size={15} /> },
                    { value: 'custom',             label: 'A specific field',       desc: 'Use any custom field from the flow',     icon: <RiFilterLine size={15} /> },
                  ]
                  const OPERATOR_OPTS = [
                    { value: 'equals',       label: 'matches',      desc: 'Is exactly'         },
                    { value: 'not_equals',   label: 'is not',       desc: 'Is anything except' },
                    { value: 'contains',     label: 'contains',     desc: 'Includes'           },
                    { value: 'is_empty',     label: 'is empty',     desc: 'Is blank'           },
                    { value: 'is_not_empty', label: 'is not empty', desc: 'Has any value'      },
                  ]
                  const VALUE_OPTS: Record<string, { value: string; label: string }[]> = {
                    document_status:    [{ value: 'complete',   label: 'All files received'       }, { value: 'incomplete', label: 'Files still missing'     }, { value: 'pending',    label: 'Upload in progress'       }],
                    approval_status:    [{ value: 'approved',   label: 'Approved'                 }, { value: 'rejected',   label: 'Rejected'                 }, { value: 'pending',    label: 'Pending review'           }],
                    signature_status:   [{ value: 'signed',     label: 'Signed by all parties'    }, { value: 'unsigned',   label: 'Not yet signed'           }, { value: 'declined',   label: 'Declined'                 }, { value: 'expired', label: 'Expired' }],
                    application_status: [{ value: 'complete',   label: 'All sections complete'    }, { value: 'incomplete', label: 'Missing required fields'  }, { value: 'submitted',  label: 'Submitted'                }],
                  }

                  const selFieldOpt    = FIELD_OPTS.find(o => o.value === condField)
                  const selOperatorOpt = OPERATOR_OPTS.find(o => o.value === condOperator)
                  const currentValues  = VALUE_OPTS[condField] ?? []
                  const selValueLabel  = currentValues.find(v => v.value === condValue)?.label ?? condValue
                  const showOperator   = condField !== 'step_result'
                  const showValue      = showOperator && condOperator !== 'is_empty' && condOperator !== 'is_not_empty'

                  // Open a dropdown and record the button's screen position for fixed portal
                  const openAt = (e: React.MouseEvent<HTMLButtonElement>, which: 'field' | 'operator' | 'value') => {
                    if (openDropdown === which) { setOpenDropdown(null); return }
                    const r = e.currentTarget.getBoundingClientRect()
                    setDropdownAnchor({ x: r.left + r.width / 2, y: r.bottom })
                    setOpenDropdown(which)
                  }
                  // Portal wrapper: renders at fixed screen coords, escaping any overflow clip
                  const Portal = ({ children }: { children: React.ReactNode }) =>
                    createPortal(
                      <div data-cond-portal="" style={{ position: 'fixed', top: (dropdownAnchor?.y ?? 0) + 8, left: dropdownAnchor?.x ?? 0, transform: 'translateX(-50%)', zIndex: 9999 }}>
                        {children}
                      </div>,
                      document.body
                    )
                  // Shared popover shell (no absolute/translate — Portal handles position)
                  const popoverCls = 'fw-pop-in bg-white rounded-lg shadow-2xl ring-1 ring-black/5 py-2 overflow-hidden min-w-[160px] max-w-[200px]'

                  return (
                    <div className="space-y-3" ref={condDropdownRef}>

                      {/* ══ Sentence Builder Card ════════════════════════════ */}
                      <div className="bg-surface-sunken rounded-lg px-6 py-8 flex flex-col items-center text-center gap-3">

                        {/* Row 1: "When the [field] [operator]" */}
                        <div className="flex items-baseline justify-center flex-wrap gap-x-2 gap-y-2">
                          <span className="text-[17px] font-medium text-text-tertiary">When the</span>

                          {/* ── Field chip ── */}
                          <div className="relative">
                            <button
                              onClick={(e) => openAt(e, 'field')}
                              className="text-[17px] font-bold text-text-primary border-b-2 border-dashed border-[var(--accent-muted)] hover:border-accent transition-colors pb-px"
                            >
                              {selFieldOpt?.label ?? condField}
                            </button>
                            {openDropdown === 'field' && dropdownAnchor && (
                              <Portal>
                                <div className={`${popoverCls} w-[272px]`}>
                                  <p className="px-4 pt-1 pb-2 text-[9px] font-bold uppercase tracking-[0.12em] text-text-tertiary">Select Field</p>
                                  {FIELD_OPTS.map(o => (
                                    <button key={o.value}
                                      onClick={() => { setCondField(o.value); setCondValue('complete'); setOpenDropdown(null) }}
                                      className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${o.value === condField ? 'bg-accent' : 'hover:bg-surface-sunken'}`}
                                    >
                                      <span className={`flex-shrink-0 ${o.value === condField ? 'text-[var(--accent-light)]' : 'text-text-tertiary'}`}>{o.icon}</span>
                                      <span className="flex-1 min-w-0">
                                        <span className={`block text-[13px] font-semibold leading-tight ${o.value === condField ? 'text-white' : 'text-text-primary'}`}>{o.label}</span>
                                        <span className={`block text-[11px] leading-snug mt-0.5 ${o.value === condField ? 'text-[var(--accent-light)]' : 'text-text-tertiary'}`}>{o.desc}</span>
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </Portal>
                            )}
                          </div>

                          {/* ── Operator chip ── */}
                          {showOperator && (
                            <div className="relative">
                              <button
                                onClick={(e) => openAt(e, 'operator')}
                                className="text-[17px] font-semibold text-accent border-b-2 border-dashed border-[var(--accent-muted)] hover:border-accent transition-colors pb-px"
                              >
                                {selOperatorOpt?.label ?? condOperator}
                              </button>
                              {openDropdown === 'operator' && dropdownAnchor && (
                                <Portal>
                                  <div className={popoverCls}>
                                    <p className="px-4 pt-1 pb-2 text-[9px] font-bold uppercase tracking-[0.12em] text-text-tertiary">Select Condition</p>
                                    {OPERATOR_OPTS.map(o => (
                                      <button key={o.value}
                                        onClick={() => { setCondOperator(o.value); setOpenDropdown(null) }}
                                        className={`w-full text-left px-4 py-2.5 transition-colors ${o.value === condOperator ? 'bg-accent' : 'hover:bg-surface-sunken'}`}
                                      >
                                        <span className={`block text-[13px] font-semibold ${o.value === condOperator ? 'text-white' : 'text-text-primary'}`}>{o.label}</span>
                                        <span className={`block text-[11px] mt-0.5 ${o.value === condOperator ? 'text-[var(--accent-light)]' : 'text-text-tertiary'}`}>{o.desc}</span>
                                      </button>
                                    ))}
                                  </div>
                                </Portal>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Row 2: value chip (stands alone for weight) */}
                        {showValue && (
                          <div className="relative">
                            {currentValues.length > 0 ? (
                              <>
                                <button
                                  onClick={(e) => openAt(e, 'value')}
                                  className="text-[17px] font-bold text-accent border-b-2 border-dashed border-[var(--accent-muted)] hover:border-accent-hover transition-colors pb-px"
                                >
                                  {selValueLabel}
                                </button>
                                {openDropdown === 'value' && dropdownAnchor && (
                                  <Portal>
                                    <div className={popoverCls}>
                                      <p className="px-4 pt-1 pb-2 text-[9px] font-bold uppercase tracking-[0.12em] text-text-tertiary">Select Value</p>
                                      {currentValues.map(v => (
                                        <button key={v.value}
                                          onClick={() => { setCondValue(v.value); setOpenDropdown(null) }}
                                          className={`w-full text-left px-4 py-2.5 text-[13px] font-semibold transition-colors ${v.value === condValue ? 'bg-accent text-white' : 'text-text-primary hover:bg-surface-sunken'}`}
                                        >
                                          {v.label}
                                        </button>
                                      ))}
                                    </div>
                                  </Portal>
                                )}
                              </>
                            ) : (
                              <input
                                type="text" value={condValue} onChange={(e) => setCondValue(e.target.value)}
                                placeholder="Type a value…"
                                className="text-[17px] font-bold text-accent border-b-2 border-dashed border-[var(--accent-muted)] bg-transparent focus:border-accent outline-none text-center placeholder:text-[var(--accent-muted)] pb-px"
                              />
                            )}
                          </div>
                        )}

                        {/* Custom field path input */}
                        {condField === 'custom' && (
                          <input type="text" placeholder="e.g. steps.upload.status"
                            className="w-full max-w-[220px] rounded-lg border border-border-default bg-surface px-3 py-1.5 text-[12px] font-mono text-text-primary placeholder:text-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/10 outline-none text-center transition-all"
                          />
                        )}
                      </div>

                      {/* ══ Connector ════════════════════════════════════════ */}
                      <div className="flex flex-col items-center">
                        <div className="w-px h-4 bg-border-default" />
                        <div className="w-9 h-9 rounded-full bg-surface border-2 border-border-default shadow-sm flex items-center justify-center z-10">
                          <RiFlashlightLine size={15} className="text-text-tertiary" />
                        </div>
                        <div className="relative w-full flex flex-col items-center">
                          <div className="w-px h-4 bg-border-default" />
                          <div className="relative w-full h-px bg-transparent">
                            <div className="absolute left-[25%] right-[25%] top-0 h-px bg-border-default" />
                            <div className="absolute left-[25%] -translate-x-px top-0 w-px h-4 bg-border-default" />
                            <div className="absolute right-[25%] translate-x-px top-0 w-px h-4 bg-border-default" />
                          </div>
                          <div className="h-4" />
                        </div>
                      </div>

                      {/* ══ Outcome Cards ════════════════════════════════════ */}
                      <div className="grid grid-cols-2 gap-3">

                        {/* IF MATCH — brand teal */}
                        <button
                          type="button"
                          onClick={() => ifMatchStep && onNavigateToStep?.(ifMatchIdx)}
                          className={[
                            'w-full text-left bg-[var(--accent-light)] border border-[var(--accent-muted)] rounded-lg p-4 transition-all',
                            ifMatchStep && onNavigateToStep ? 'hover:border-accent hover:shadow-sm cursor-pointer group' : 'cursor-default',
                          ].join(' ')}
                        >
                          <div className="w-9 h-9 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center mb-3">
                            <RiCheckLine size={17} className="text-accent" />
                          </div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-accent mb-1">If Match</p>
                          <p className="text-[13px] font-semibold text-text-primary leading-tight">Next Step</p>
                          <p className="text-[11px] text-text-secondary mt-1.5 leading-snug">The process continues automatically.</p>
                          {ifMatchName && (
                            <div className="mt-2.5 pt-2 border-t border-[var(--accent-muted)] flex items-center gap-1 text-[10px] font-semibold text-accent">
                              <RiArrowRightLine size={11} className="flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                              <span className="truncate">Step {ifMatchIdx + 1}: {ifMatchName}</span>
                            </div>
                          )}
                        </button>

                        {/* OTHERWISE — brand red */}
                        <button
                          type="button"
                          onClick={() => otherwiseStep && onNavigateToStep?.(otherwiseIdx)}
                          className={[
                            'w-full text-left bg-surface border border-border-default rounded-lg p-4 transition-all',
                            otherwiseStep && onNavigateToStep ? 'hover:border-[var(--red)] hover:shadow-sm cursor-pointer group' : 'cursor-default',
                          ].join(' ')}
                        >
                          <div className="w-9 h-9 rounded-lg bg-[var(--red-light)] flex items-center justify-center mb-3">
                            <RiArrowRightLine size={17} className="text-[var(--red)]" />
                          </div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-text-tertiary mb-1">Otherwise</p>
                          <p className="text-[13px] font-semibold text-text-primary leading-tight">Ask for Action</p>
                          <p className="text-[11px] text-text-secondary mt-1.5 leading-snug">Direct user to the corrective action.</p>
                          {otherwiseName && (
                            <div className="mt-2.5 pt-2 border-t border-border-default flex items-center gap-1 text-[10px] font-semibold text-text-tertiary">
                              <RiArrowRightLine size={11} className="flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                              <span className="truncate">Step {otherwiseIdx + 1}: {otherwiseName}</span>
                            </div>
                          )}
                        </button>

                      </div>
                    </div>
                  )
                })()}

                {step.type === 'action' && step.card_kind === 'GeneratePdfAction' && (
                  <>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Document title</label>
                      <input type="text" defaultValue="Invoice Summary" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Include</label>
                      <div className="space-y-2">
                        {['Client details', 'Line items', 'Total amount', 'Due date', 'Company logo'].map((item) => (
                          <label key={item} className="flex items-center gap-2">
                            <input type="checkbox" defaultChecked className="rounded border-border-default text-accent focus:ring-accent/20" />
                            <span className="text-[13px] text-text-primary">{item}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {step.type === 'action' && step.card_kind === 'DraftEmailAction' && (
                  <>
                    <EmailProviderPicker value={emailProvider} onChange={setEmailProvider} />
                    {(() => {
                      const prov = EMAIL_PROVIDERS.find((p) => p.id === emailProvider)!
                      const connKey = `email-${emailProvider}`
                      return (
                        <AppConnectionPill
                          appKey={prov.logoKey}
                          displayName={prov.name}
                          connected={connectedApps.has(connKey)}
                          onConnect={() => handleConnectApp(connKey)}
                        />
                      )
                    })()}
                    <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 mb-1">
                      <p className="text-[12px] text-blue-800">This step creates a draft, it lands in your Drafts folder for you to review and send manually.</p>
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Draft recipient</label>
                      <input type="email" placeholder="e.g. client@example.com or {{client_email}}" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Subject line</label>
                      <input type="text" placeholder="e.g. Your invoice is ready, {{client_name}}" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                    </div>
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Draft body</label>
                      <textarea rows={4} placeholder="Write the email body…" className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all resize-none" />
                    </div>
                  </>
                )}

                {step.type === 'action' && step.card_kind === 'BrowserAction' && (
                  <>
                    <AppConnectionPill appKey="Auto-fill Websites" connected={true} onConnect={handleConnectApp} />

                    {/* Portal target picker */}
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Which portal?</label>
                      <select
                        value={browserPortal}
                        onChange={(e) => setBrowserPortal(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                      >
                        <optgroup label="Accounting">
                          <option value="quickbooks">QuickBooks Online</option>
                          <option value="xero">Xero</option>
                        </optgroup>
                        <optgroup label="Documents &amp; Signatures">
                          <option value="docusign">DocuSign</option>
                        </optgroup>
                        <optgroup label="Government &amp; Compliance">
                          <option value="irs">IRS e-Services</option>
                          <option value="uscis">USCIS Portal</option>
                          <option value="sba">SBA Portal</option>
                          <option value="state_tax">State Tax Portal</option>
                        </optgroup>
                        <optgroup label="Vendor Portals">
                          <option value="vendor_generic">Generic Vendor Portal</option>
                        </optgroup>
                        <optgroup label="Other">
                          <option value="custom">Custom URL…</option>
                        </optgroup>
                      </select>
                    </div>

                    {/* URL — pre-filled for known portals, editable for custom */}
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Portal URL</label>
                      <input
                        key={browserPortal}
                        type="url"
                        defaultValue={
                          browserPortal === 'quickbooks' ? 'https://qbo.intuit.com' :
                          browserPortal === 'xero' ? 'https://login.xero.com' :
                          browserPortal === 'docusign' ? 'https://app.docusign.com' :
                          browserPortal === 'irs' ? 'https://www.irs.gov/e-services' :
                          browserPortal === 'uscis' ? 'https://myaccount.uscis.gov' :
                          browserPortal === 'sba' ? 'https://portal.sba.gov' :
                          browserPortal === 'state_tax' ? 'https://mytax.state.gov' :
                          browserPortal === 'vendor_generic' ? 'https://vendor.portal.example.com' :
                          ''
                        }
                        placeholder="https://portal.example.com/login"
                        className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                      />
                    </div>

                    <div>
                      {(() => {
                        const PORTAL_CRED: Record<string, string> = {
                          quickbooks:     'QuickBooks Online, saved credentials',
                          xero:           'Xero, saved credentials',
                          docusign:       'DocuSign, saved credentials',
                          irs:            'IRS e-Services, saved credentials',
                          uscis:          'USCIS Portal, saved credentials',
                          sba:            'SBA Portal, saved credentials',
                          state_tax:      'State Tax Portal, saved credentials',
                          vendor_generic: 'Default vendor credentials',
                        }
                        const savedLabel = PORTAL_CRED[browserPortal]
                        return (
                          <>
                            <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Login credentials</label>
                            <select key={browserPortal} defaultValue={savedLabel ? 'saved' : ''} className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                              {savedLabel && <option value="saved">{savedLabel}</option>}
                              <option value="">Select saved credential…</option>
                              <option value="new">Add new credential →</option>
                            </select>
                          </>
                        )
                      })()}
                      <p className="text-[11px] text-text-tertiary mt-1.5">Credentials are AES-256 encrypted, never visible after saving.</p>
                    </div>

                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">What to submit</label>
                      <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>Map fields from previous steps automatically</option>
                        <option>Use a fixed form template</option>
                        <option>Configure field mappings manually →</option>
                      </select>
                    </div>

                    {/* Failsafe */}
                    <div className="rounded-lg border border-border-default bg-surface-sunken/40 p-3 space-y-3">
                      <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wide">Failsafe settings</p>
                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">If the portal is unreachable</label>
                        <select className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                          <option>Retry 3× with 1h backoff, then alert me</option>
                          <option>Retry once immediately, then stop</option>
                          <option>Skip and continue flow</option>
                          <option>Stop flow immediately and alert me</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">If the form submission fails</label>
                        <select className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                          <option>Alert me and save screenshot for review</option>
                          <option>Retry with the same data</option>
                          <option>Stop flow and flag for manual review</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {step.type === 'action' && step.card_kind === 'WebhookAction' && (() => {
                  const WEBHOOK_APPS: { value: string; label: string; connected: boolean; urlHint: string }[] = [
                    // CRM
                    { value: 'hubspot',    label: 'HubSpot CRM',          connected: false, urlHint: 'https://api.hubapi.com/crm/v3/...' },
                    { value: 'salesforce', label: 'Salesforce',           connected: false, urlHint: 'https://yourinstance.salesforce.com/services/data/...' },
                    { value: 'monday',     label: 'Monday.com',           connected: false, urlHint: 'https://api.monday.com/v2' },
                    // Accounting
                    { value: 'quickbooks', label: 'QuickBooks Online',    connected: false, urlHint: 'https://quickbooks.api.intuit.com/v3/company/...' },
                    { value: 'xero',       label: 'Xero',                 connected: false, urlHint: 'https://api.xero.com/api.xro/2.0/...' },
                    // Communication
                    { value: 'slack',      label: 'Slack',                connected: false, urlHint: 'https://hooks.slack.com/services/...' },
                    { value: 'msteams',    label: 'Microsoft Teams',      connected: false, urlHint: 'https://outlook.office.com/webhook/...' },
                    { value: 'twilio',     label: 'Twilio SMS',           connected: false, urlHint: 'https://api.twilio.com/2010-04-01/Accounts/...' },
                    // Documents
                    { value: 'docusign',   label: 'DocuSign',             connected: false, urlHint: 'https://demo.docusign.net/restapi/v2.1/accounts/...' },
                    { value: 'gdrive',     label: 'Google Drive',         connected: false, urlHint: 'https://www.googleapis.com/drive/v3/...' },
                    // Payments
                    { value: 'stripe',     label: 'Stripe',               connected: false, urlHint: 'https://api.stripe.com/v1/...' },
                    { value: 'paypal',     label: 'PayPal',               connected: false, urlHint: 'https://api-m.paypal.com/v1/...' },
                    // Calendar
                    { value: 'gcal',       label: 'Google Calendar',      connected: false, urlHint: 'https://www.googleapis.com/calendar/v3/...' },
                    { value: 'outlook',    label: 'Microsoft Outlook',    connected: false, urlHint: 'https://graph.microsoft.com/v1.0/...' },
                    // Automation
                    { value: 'zapier',     label: 'Zapier',               connected: false, urlHint: 'https://hooks.zapier.com/hooks/catch/...' },
                    { value: 'make',       label: 'Make (Integromat)',     connected: false, urlHint: 'https://hook.eu1.make.com/...' },
                    { value: 'custom',     label: 'Custom endpoint',      connected: false, urlHint: 'https://your-api.example.com/webhook' },
                  ]
                  const selectedApp = WEBHOOK_APPS.find((a) => a.value === webhookApp) ?? WEBHOOK_APPS[0]
                  const isWebhookConnected = selectedApp.connected || connectedApps.has(selectedApp.label)
                  return (
                    <>
                      {/* App selector */}
                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Send to</label>
                        <select
                          value={webhookApp}
                          onChange={(e) => setWebhookApp(e.target.value)}
                          className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                        >
                          <optgroup label="CRM &amp; Contacts">
                            <option value="hubspot">HubSpot CRM</option>
                            <option value="salesforce">Salesforce</option>
                            <option value="monday">Monday.com</option>
                          </optgroup>
                          <optgroup label="Accounting">
                            <option value="quickbooks">QuickBooks Online</option>
                            <option value="xero">Xero</option>
                          </optgroup>
                          <optgroup label="Communication">
                            <option value="slack">Slack</option>
                            <option value="msteams">Microsoft Teams</option>
                            <option value="twilio">Twilio SMS</option>
                          </optgroup>
                          <optgroup label="Documents">
                            <option value="docusign">DocuSign</option>
                            <option value="gdrive">Google Drive</option>
                          </optgroup>
                          <optgroup label="Payments">
                            <option value="stripe">Stripe</option>
                            <option value="paypal">PayPal</option>
                          </optgroup>
                          <optgroup label="Calendar">
                            <option value="gcal">Google Calendar</option>
                            <option value="outlook">Microsoft Outlook</option>
                          </optgroup>
                          <optgroup label="Automation">
                            <option value="zapier">Zapier</option>
                            <option value="make">Make (Integromat)</option>
                          </optgroup>
                          <optgroup label="Other">
                            <option value="custom">Custom endpoint</option>
                          </optgroup>
                        </select>
                      </div>

                      {/* Connection status pill for selected app */}
                      <div className={[
                        'flex items-center justify-between px-3 py-2 rounded-lg border',
                        isWebhookConnected
                          ? 'border-[var(--accent-muted)] bg-[var(--accent-light)]'
                          : 'border-amber-200 bg-amber-50',
                      ].join(' ')}>
                        <span className="text-[12px] text-text-secondary">{selectedApp.label}</span>
                        {isWebhookConnected ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-medium text-emerald-700">
                            <RiCheckLine size={10} /> Connected
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleConnectApp(selectedApp.value)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-medium text-amber-700 hover:bg-amber-100 transition-colors"
                          >
                            <RiKey2Line size={9} /> Connect
                          </button>
                        )}
                      </div>

                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Endpoint URL</label>
                        <input
                          type="url"
                          placeholder={selectedApp.urlHint}
                          className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                        />
                      </div>

                      <div className="flex gap-3">
                        <div className="flex-1">
                          <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Method</label>
                          <select className="w-full rounded-lg border border-border-default bg-surface px-3 py-2.5 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                            <option>POST</option>
                            <option>PUT</option>
                            <option>PATCH</option>
                          </select>
                        </div>
                        <div className="flex-1">
                          <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Authentication</label>
                          <select className="w-full rounded-lg border border-border-default bg-surface px-3 py-2.5 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                            <option>None</option>
                            <option>Bearer token</option>
                            <option>API key header</option>
                            <option>Basic auth</option>
                          </select>
                        </div>
                      </div>

                      {/* Failsafe */}
                      <div className="rounded-lg border border-border-default bg-surface-sunken/40 p-3">
                        <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wide mb-2">Failsafe</p>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">If the request fails (4xx / 5xx / timeout)</label>
                        <select className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                          <option>Retry 3× with exponential backoff, then alert me</option>
                          <option>Retry once immediately, then stop</option>
                          <option>Skip this step and continue</option>
                          <option>Stop flow and alert me</option>
                        </select>
                      </div>
                    </>
                  )
                })()}

                {step.type === 'action' && step.card_kind === 'InvoiceAction' && (
                  <>
                    {/* Payment provider toggle */}
                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Payment provider</label>
                      <div className="flex gap-2 mb-4">
                        {(['stripe', 'paypal'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPaymentProvider(p)}
                            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-[12px] font-medium transition-all ${
                              paymentProvider === p
                                ? 'border-accent bg-accent/5 text-accent shadow-sm'
                                : 'border-border-default bg-surface text-text-secondary hover:bg-surface-sunken'
                            }`}
                          >
                            <AppLogo app={p === 'stripe' ? 'Stripe' : 'PayPal'} size={14} />
                            {p === 'stripe' ? 'Stripe' : 'PayPal'}
                          </button>
                        ))}
                      </div>
                      <AppConnectionPill
                        appKey={paymentProvider === 'stripe' ? 'Stripe' : 'PayPal'}
                        connected={paymentProvider === 'stripe' || connectedApps.has('PayPal')}
                        onConnect={handleConnectApp}
                      />
                    </div>

                    {/* PayPal-specific: invoice type */}
                    {paymentProvider === 'paypal' && (
                      <div>
                        <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Invoice type</label>
                        <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                          <option>Standard invoice</option>
                          <option>Recurring invoice</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Bill to</label>
                      <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>Use client info from previous steps</option>
                        <option>Enter a specific client…</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Currency</label>
                      <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option value="usd">USD, US Dollar</option>
                        <option value="cad">CAD, Canadian Dollar</option>
                        <option value="eur">EUR, Euro</option>
                        <option value="gbp">GBP, British Pound</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Line items</label>
                      <div className="space-y-2">
                        {['Professional services', 'Expenses'].map((item, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <input type="text" defaultValue={item} className="flex-1 rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                            <input type="text" defaultValue={i === 0 ? '$1,500' : '$200'} className="w-20 rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary text-right focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all" />
                          </div>
                        ))}
                      </div>
                      <button className="mt-2 text-[12px] font-medium text-accent hover:underline">+ Add line item</button>
                    </div>

                    <div>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">Payment due</label>
                      <select className="w-full rounded-lg border border-border-default bg-surface px-4 py-2.5 text-[14px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>Net 15 (due in 15 days)</option>
                        <option>Net 30 (due in 30 days)</option>
                        <option>Net 60 (due in 60 days)</option>
                        <option>Due on receipt</option>
                      </select>
                    </div>

                    {/* Failsafe */}
                    <div className="rounded-lg border border-border-default bg-surface-sunken/40 p-3">
                      <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wide mb-2">Failsafe</p>
                      <label className="text-[12px] font-medium text-text-secondary block mb-1.5">If invoice creation fails</label>
                      <select className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all">
                        <option>Retry once, then alert me by email</option>
                        <option>Stop flow and flag for manual billing</option>
                        <option>Skip invoice and continue flow</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Conditions tab — "Only run if…" sentence builder */}
            {activeTab === 'conditions' && (() => {
              const PRE_FIELD_OPTS = [
                { value: 'step_result',        label: 'Previous step result',  desc: 'Check if the last action worked',       icon: <RiCheckboxCircleLine size={15} /> },
                { value: 'document_status',    label: 'Document status',       desc: 'Check if files were submitted',         icon: <RiFolderLine size={15} /> },
                { value: 'application_status', label: 'Application status',    desc: 'Check form completion',                 icon: <RiFileTextLine size={15} /> },
                { value: 'submission_outcome', label: 'Submission outcome',    desc: 'Check portal submission result',        icon: <RiArrowRightLine size={15} /> },
                { value: 'custom',             label: 'Custom field…',         desc: 'Use any field from the flow',           icon: <RiPencilLine size={15} /> },
              ]
              const PRE_OPERATOR_OPTS = [
                { value: 'equals',       label: 'matches',      desc: 'Is exactly'         },
                { value: 'not_equals',   label: 'is not',       desc: 'Is anything except' },
                { value: 'contains',     label: 'contains',     desc: 'Includes'           },
                { value: 'is_empty',     label: 'is empty',     desc: 'Is blank'           },
                { value: 'is_not_empty', label: 'is not empty', desc: 'Has any value'      },
              ]
              const PRE_VALUE_OPTS: Record<string, { value: string; label: string }[]> = {
                step_result:        [{ value: 'complete',    label: 'Complete'      }, { value: 'in_progress', label: 'In progress'  }, { value: 'failed',   label: 'Failed'   }, { value: 'skipped', label: 'Skipped' }],
                document_status:    [{ value: 'received',    label: 'All received'  }, { value: 'missing',     label: 'Files missing' }, { value: 'pending',  label: 'Pending'  }],
                application_status: [{ value: 'complete',    label: 'Complete'      }, { value: 'incomplete',  label: 'Incomplete'    }, { value: 'submitted',label: 'Submitted'}],
                submission_outcome: [{ value: 'success',     label: 'Success'       }, { value: 'failure',     label: 'Failure'       }, { value: 'pending',  label: 'Pending'  }],
              }

              const selField    = PRE_FIELD_OPTS.find(o => o.value === prereqField)
              const selOperator = PRE_OPERATOR_OPTS.find(o => o.value === prereqOperator)
              const valueOpts   = PRE_VALUE_OPTS[prereqField] ?? []
              const selValLabel = valueOpts.find(v => v.value === prereqValue)?.label ?? prereqValue
              const showOp      = true
              const showVal     = prereqOperator !== 'is_empty' && prereqOperator !== 'is_not_empty'

              const openPrereqAt = (e: React.MouseEvent<HTMLButtonElement>, which: 'field' | 'operator' | 'value') => {
                if (prereqOpenDropdown === which) { setPrereqOpenDropdown(null); return }
                const r = e.currentTarget.getBoundingClientRect()
                setPrereqAnchor({ x: r.left + r.width / 2, y: r.bottom })
                setPrereqOpenDropdown(which)
              }
              const PrereqPortal = ({ children }: { children: React.ReactNode }) =>
                createPortal(
                  <div data-prereq-portal="" style={{ position: 'fixed', top: (prereqAnchor?.y ?? 0) + 8, left: prereqAnchor?.x ?? 0, transform: 'translateX(-50%)', zIndex: 9999 }}>
                    {children}
                  </div>,
                  document.body
                )
              const popCls = 'fw-pop-in bg-white rounded-lg shadow-2xl ring-1 ring-black/5 py-2 overflow-hidden min-w-[160px] max-w-[200px]'

              return (
                <div className="space-y-3" ref={prereqDropdownRef}>

                  {/* ── Sentence builder card ──────────────────────────────── */}
                  <div className="bg-surface-sunken rounded-lg px-6 py-8 flex flex-col items-center text-center gap-3">

                    {/* Row 1: "Run this step only if [field] [operator]" */}
                    <div className="flex items-baseline justify-center flex-wrap gap-x-2 gap-y-2">
                      <span className="text-[17px] font-medium text-text-tertiary">Run this step only if</span>

                      {/* Field chip */}
                      <div className="relative">
                        <button
                          onClick={(e) => openPrereqAt(e, 'field')}
                          className="text-[17px] font-bold text-text-primary border-b-2 border-dashed border-[var(--accent-muted)] hover:border-accent transition-colors pb-px"
                        >
                          {selField?.label ?? prereqField}
                        </button>
                        {prereqOpenDropdown === 'field' && prereqAnchor && (
                          <PrereqPortal>
                            <div className={`${popCls} w-[260px]`}>
                              <p className="px-4 pt-1 pb-2 text-[9px] font-bold uppercase tracking-[0.12em] text-text-tertiary">Select Field</p>
                              {PRE_FIELD_OPTS.map(o => (
                                <button key={o.value}
                                  onClick={() => { setPrereqField(o.value); setPrereqValue('complete'); setPrereqOpenDropdown(null) }}
                                  className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${o.value === prereqField ? 'bg-accent' : 'hover:bg-surface-sunken'}`}
                                >
                                  <span className={`flex-shrink-0 ${o.value === prereqField ? 'text-[var(--accent-light)]' : 'text-text-tertiary'}`}>{o.icon}</span>
                                  <span className="flex-1 min-w-0">
                                    <span className={`block text-[13px] font-semibold leading-tight ${o.value === prereqField ? 'text-white' : 'text-text-primary'}`}>{o.label}</span>
                                    <span className={`block text-[11px] leading-snug mt-0.5 ${o.value === prereqField ? 'text-[var(--accent-light)]' : 'text-text-tertiary'}`}>{o.desc}</span>
                                  </span>
                                </button>
                              ))}
                            </div>
                          </PrereqPortal>
                        )}
                      </div>

                      {/* Operator chip */}
                      {showOp && (
                        <div className="relative">
                          <button
                            onClick={(e) => openPrereqAt(e, 'operator')}
                            className="text-[17px] font-semibold text-accent border-b-2 border-dashed border-[var(--accent-muted)] hover:border-accent transition-colors pb-px"
                          >
                            {selOperator?.label ?? prereqOperator}
                          </button>
                          {prereqOpenDropdown === 'operator' && prereqAnchor && (
                            <PrereqPortal>
                              <div className={popCls}>
                                <p className="px-4 pt-1 pb-2 text-[9px] font-bold uppercase tracking-[0.12em] text-text-tertiary">Select Condition</p>
                                {PRE_OPERATOR_OPTS.map(o => (
                                  <button key={o.value}
                                    onClick={() => { setPrereqOperator(o.value); setPrereqOpenDropdown(null) }}
                                    className={`w-full text-left px-4 py-2.5 transition-colors ${o.value === prereqOperator ? 'bg-accent' : 'hover:bg-surface-sunken'}`}
                                  >
                                    <span className={`block text-[13px] font-semibold ${o.value === prereqOperator ? 'text-white' : 'text-text-primary'}`}>{o.label}</span>
                                    <span className={`block text-[11px] mt-0.5 ${o.value === prereqOperator ? 'text-[var(--accent-light)]' : 'text-text-tertiary'}`}>{o.desc}</span>
                                  </button>
                                ))}
                              </div>
                            </PrereqPortal>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Row 2: value chip */}
                    {showVal && (
                      <div className="relative">
                        {valueOpts.length > 0 ? (
                          <>
                            <button
                              onClick={(e) => openPrereqAt(e, 'value')}
                              className="text-[17px] font-bold text-accent border-b-2 border-dashed border-[var(--accent-muted)] hover:border-accent-hover transition-colors pb-px"
                            >
                              {selValLabel}
                            </button>
                            {prereqOpenDropdown === 'value' && prereqAnchor && (
                              <PrereqPortal>
                                <div className={popCls}>
                                  <p className="px-4 pt-1 pb-2 text-[9px] font-bold uppercase tracking-[0.12em] text-text-tertiary">Select Value</p>
                                  {valueOpts.map(v => (
                                    <button key={v.value}
                                      onClick={() => { setPrereqValue(v.value); setPrereqOpenDropdown(null) }}
                                      className={`w-full text-left px-4 py-2.5 text-[13px] font-semibold transition-colors ${v.value === prereqValue ? 'bg-accent text-white' : 'text-text-primary hover:bg-surface-sunken'}`}
                                    >
                                      {v.label}
                                    </button>
                                  ))}
                                </div>
                              </PrereqPortal>
                            )}
                          </>
                        ) : (
                          <input
                            type="text" value={prereqValue} onChange={e => setPrereqValue(e.target.value)}
                            placeholder="Type a value…"
                            className="text-[17px] font-bold text-accent border-b-2 border-dashed border-[var(--accent-muted)] bg-transparent focus:border-accent outline-none text-center placeholder:text-[var(--accent-muted)] pb-px"
                          />
                        )}
                      </div>
                    )}

                    {/* Custom field path */}
                    {prereqField === 'custom' && (
                      <input type="text" placeholder="e.g. steps.upload.status"
                        className="w-full max-w-[220px] rounded-lg border border-border-default bg-surface px-3 py-1.5 text-[12px] font-mono text-text-primary placeholder:text-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/10 outline-none text-center transition-all"
                      />
                    )}
                  </div>

                  {/* ── Connector ─────────────────────────────────────────── */}
                  <div className="flex flex-col items-center">
                    <div className="w-px h-4 bg-border-default" />
                    <div className="w-9 h-9 rounded-full bg-surface border-2 border-border-default shadow-sm flex items-center justify-center z-10">
                      <RiFlashlightLine size={15} className="text-text-tertiary" />
                    </div>
                    <div className="relative w-full flex flex-col items-center">
                      <div className="w-px h-4 bg-border-default" />
                      <div className="relative w-full h-px bg-transparent">
                        <div className="absolute left-[25%] right-[25%] top-0 h-px bg-border-default" />
                        <div className="absolute left-[25%] -translate-x-px top-0 w-px h-4 bg-border-default" />
                        <div className="absolute right-[25%] translate-x-px top-0 w-px h-4 bg-border-default" />
                      </div>
                      <div className="h-4" />
                    </div>
                  </div>

                  {/* ── Outcome cards ─────────────────────────────────────── */}
                  <div className="grid grid-cols-2 gap-3">

                    {/* Active Path */}
                    <button
                      type="button"
                      onClick={() => nextStep && onNavigateToStep?.(nextStepIdx)}
                      className={[
                        'w-full text-left bg-[var(--accent-light)] border border-[var(--accent-muted)] rounded-lg p-4 transition-all',
                        nextStep && onNavigateToStep ? 'hover:border-accent hover:shadow-sm cursor-pointer group' : 'cursor-default',
                      ].join(' ')}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[var(--accent-muted)] flex items-center justify-center mb-3">
                        <RiCheckLine size={17} className="text-accent" />
                      </div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-accent mb-1">Active Path</p>
                      <p className="text-[13px] font-semibold text-text-primary leading-tight">Step is Enabled</p>
                      <p className="text-[11px] text-text-secondary mt-1.5 leading-snug">The step runs as normal in the flow.</p>
                      {nextStepName && (
                        <div className="mt-2.5 pt-2 border-t border-[var(--accent-muted)] flex items-center gap-1 text-[10px] font-semibold text-accent">
                          <RiArrowRightLine size={11} className="flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                          <span className="truncate">Step {nextStepIdx + 1}: {nextStepName}</span>
                        </div>
                      )}
                    </button>

                    {/* Bypass */}
                    <button
                      type="button"
                      onClick={() => nextStep && onNavigateToStep?.(nextStepIdx)}
                      className={[
                        'w-full text-left bg-[var(--red-light)] border border-[var(--red-light)] rounded-lg p-4 transition-all',
                        nextStep && onNavigateToStep ? 'hover:border-[var(--red)] hover:shadow-sm cursor-pointer group' : 'cursor-default',
                      ].join(' ')}
                    >
                      <div className="w-9 h-9 rounded-lg bg-white/60 flex items-center justify-center mb-3">
                        <RiArrowRightLine size={17} className="text-[var(--red)]" />
                      </div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.1em] mb-1" style={{ color: 'var(--red)' }}>Bypass</p>
                      <p className="text-[13px] font-semibold text-text-primary leading-tight">Step is Skipped</p>
                      <p className="text-[11px] text-text-secondary mt-1.5 leading-snug">Flow continues, this step does nothing.</p>
                      {nextStepName && (
                        <div className="mt-2.5 pt-2 border-t border-[var(--red-light)] flex items-center gap-1 text-[10px] font-semibold" style={{ color: 'var(--red)' }}>
                          <RiArrowRightLine size={11} className="flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                          <span className="truncate">Step {nextStepIdx + 1}: {nextStepName}</span>
                        </div>
                      )}
                    </button>

                  </div>
                </div>
              )
            })()}

            {/* Advanced tab */}
            {activeTab === 'advanced' && (
              <div className="space-y-4">
                <p className="text-[13px] text-text-tertiary">These settings are for developers and power users. Most users can ignore this section.</p>
                <div>
                  <label className="text-[12px] font-medium text-text-tertiary block mb-1.5">Card kind (internal)</label>
                  <input type="text" readOnly value={step.card_kind} className="w-full rounded-lg border border-border-default bg-surface-sunken px-4 py-2.5 text-[13px] text-text-tertiary font-mono cursor-default" />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-text-tertiary block mb-1.5">Step ID</label>
                  <input type="text" readOnly value={step.id} className="w-full rounded-lg border border-border-default bg-surface-sunken px-4 py-2.5 text-[13px] text-text-tertiary font-mono cursor-default" />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-text-tertiary block mb-1.5">Timeout (seconds)</label>
                  <input type="number" defaultValue={30} className="w-24 rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary" />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-text-tertiary block mb-1.5">Retry attempts</label>
                  <input type="number" defaultValue={3} className="w-24 rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary" />
                </div>
              </div>
            )}
          </div>

          {/* ── Connect credential modal (portal, overlays NodeEditModal) ─── */}
          {connectingApp && INLINE_INTEGRATIONS[connectingApp] && createPortal(
            (() => {
              const intg = INLINE_INTEGRATIONS[connectingApp]
              return (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 bg-black/40 z-[62]"
                    onClick={() => { setConnectingApp(null); setCredTestResult(null) }}
                  />

                  {/* Dialog */}
                  <div className="fixed inset-0 flex items-center justify-center z-[63] p-4 pointer-events-none">
                    <div className="fw-pop-in bg-white rounded-2xl shadow-2xl w-full max-w-sm pointer-events-auto overflow-hidden">

                      {/* Header */}
                      <div className="flex items-center gap-3 px-5 py-4 border-b border-border-subtle">
                        <div className="w-9 h-9 rounded-xl bg-surface-sunken flex items-center justify-center flex-shrink-0">
                          <AppLogo app={intg.logoKey ?? connectingApp} size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-semibold text-text-primary leading-tight">Connect {intg.name}</p>
                          <p className="text-[11px] text-text-tertiary mt-0.5">Enter your credentials to save</p>
                        </div>
                        {connectedApps.has(connectingApp) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-medium text-emerald-700">
                            <RiCheckLine size={10} /> Connected
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => { setConnectingApp(null); setCredTestResult(null) }}
                          className="ml-auto text-text-tertiary hover:text-text-primary transition-colors rounded-lg p-1 hover:bg-surface-sunken"
                        >
                          <RiCloseLine size={16} />
                        </button>
                      </div>

                      {/* Fields */}
                      <div className="px-5 py-4 space-y-3">
                        {intg.fields.map((field) => (
                          <div key={field.key}>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-[12px] font-medium text-text-secondary">{field.label}</label>
                              {field.credUrl && (
                                <a href={field.credUrl} target="_blank" rel="noopener noreferrer"
                                   className="inline-flex items-center gap-0.5 text-[11px] text-accent hover:underline">
                                  {field.credUrlLabel ?? 'Get credentials'}
                                  <RiExternalLinkLine size={10} />
                                </a>
                              )}
                            </div>
                            <input
                              type={field.type}
                              placeholder={field.placeholder}
                              className="w-full rounded-lg border border-border-default bg-surface px-3 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                            />
                            {field.helpText && (
                              <p className="text-[11px] text-text-tertiary mt-1.5 leading-snug">{field.helpText}</p>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Test result */}
                      {(credTestResult === 'success' || credTestResult === 'error') && (
                        <div className={`mx-5 mb-3 flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium ${credTestResult === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                          {credTestResult === 'success'
                            ? <><RiCheckLine size={13} /> Connection verified</>
                            : <><RiCloseLine size={13} /> Could not connect — check your credentials</>}
                        </div>
                      )}

                      {/* Footer actions */}
                      <div className="flex items-center gap-2 px-5 py-4 border-t border-border-subtle bg-surface-sunken/40">
                        <button
                          type="button"
                          onClick={handleTestCredentials}
                          disabled={credTesting}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-default bg-white text-[12px] font-medium text-text-secondary hover:bg-surface-sunken disabled:opacity-50 transition-colors"
                        >
                          {credTesting
                            ? <><RiRefreshLine size={12} className="animate-spin" /> Testing…</>
                            : <><RiShieldCheckLine size={12} /> Test connection</>}
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveCredentials}
                          disabled={credSaved}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-[12px] font-medium text-white hover:bg-accent-hover disabled:opacity-70 transition-colors ml-auto"
                        >
                          {credSaved
                            ? <><RiCheckLine size={12} /> Saved!</>
                            : <><RiKey2Line  size={12} /> Save credentials</>}
                        </button>
                      </div>

                    </div>
                  </div>
                </>
              )
            })(),
            document.body
          )}

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border-subtle flex items-center gap-3">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-semibold text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)' }}
            >
              {saved ? <><RiCheckLine size={15} /> Saved!</> : 'Save step'}
            </button>
            <button
              onClick={onTest}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-accent/20 bg-accent/5 text-[13px] font-medium text-accent hover:bg-accent/10 transition-colors"
            >
              <RiPlayCircleLine size={15} />
              Test this step
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-[13px] font-medium text-text-tertiary hover:text-text-secondary transition-colors"
            >
              Cancel
            </button>
            {confirmingRemove ? (
              <div className="ml-auto flex items-center gap-2">
                <span className="text-[12px] text-text-secondary">Remove this step?</span>
                <button
                  onClick={() => setConfirmingRemove(false)}
                  className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-text-secondary border border-border-default hover:bg-surface-sunken transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={onRemove}
                  className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-white bg-red-500 hover:bg-red-600 transition-colors"
                >
                  Yes, remove
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmingRemove(true)}
                className="ml-auto px-3 py-2 rounded-lg text-[12px] font-medium text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                Remove step
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
