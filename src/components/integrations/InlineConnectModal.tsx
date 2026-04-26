'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  RiCloseLine,
  RiKey2Line,
  RiShieldCheckLine,
  RiRefreshLine,
  RiCheckLine,
  RiExternalLinkLine,
} from '@remixicon/react'

// ─── Types ────────────────────────────────────────────────────────────────────

type FieldDef = {
  key: string
  label: string
  type: 'text' | 'password'
  placeholder: string
  helpText?: string
  credUrl?: string
  credUrlLabel?: string
}

type ConnectData = {
  name: string
  description: string
  fields: FieldDef[]
  docsUrl?: string
}

// ─── Integration data ─────────────────────────────────────────────────────────

const CONNECT_DATA: Record<string, ConnectData> = {
  resend: {
    name: 'Resend',
    description: 'Default transactional email provider for Flowerk. Handles invoices, notifications, and reminders.',
    fields: [
      { key: 'api_key',      label: 'API Key',        type: 'password', placeholder: 're_xxxxxxxxxxxx', helpText: 'Find this in your Resend dashboard under API Keys.', credUrl: 'https://resend.com/api-keys', credUrlLabel: 'Resend Dashboard' },
      { key: 'from_domain',  label: 'Sending Domain', type: 'text',     placeholder: 'yourcompany.com' },
      { key: 'from_name',    label: 'Default Sender Name', type: 'text', placeholder: 'Your Business Name' },
    ],
    docsUrl: 'https://resend.com/docs',
  },
  sendgrid: {
    name: 'SendGrid',
    description: 'Email delivery via Twilio SendGrid. Use this if your team already has a SendGrid account.',
    fields: [
      { key: 'api_key',    label: 'API Key',               type: 'password', placeholder: 'SG.xxxxxxxxxxxx', credUrl: 'https://app.sendgrid.com/settings/api_keys', credUrlLabel: 'SendGrid API Keys' },
      { key: 'from_email', label: 'Verified Sender Email', type: 'text',     placeholder: 'billing@yourcompany.com' },
    ],
    docsUrl: 'https://docs.sendgrid.com',
  },
  gmail: {
    name: 'Gmail',
    description: 'Send emails from your Gmail or Google Workspace account.',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID', type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',   type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
    docsUrl: 'https://developers.google.com/gmail/api',
  },
  outlook: {
    name: 'Outlook / Microsoft 365',
    description: 'Send emails through your Outlook or Microsoft 365 account.',
    fields: [
      { key: 'tenant_id',     label: 'Azure Tenant ID',         type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', credUrl: 'https://portal.azure.com', credUrlLabel: 'Azure Portal' },
      { key: 'client_id',     label: 'Application (Client) ID', type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { key: 'client_secret', label: 'Client Secret',           type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', helpText: 'Create a new client secret under App Registrations → Certificates & Secrets.' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview',
  },
  apple_mail: {
    name: 'Apple Mail (iCloud)',
    description: 'Send emails through your iCloud account.',
    fields: [
      { key: 'apple_id',      label: 'Apple ID (email)',      type: 'text',     placeholder: 'you@icloud.com' },
      { key: 'app_password',  label: 'App-Specific Password', type: 'password', placeholder: 'xxxx-xxxx-xxxx-xxxx', helpText: 'Your main Apple ID password won\'t work here. Generate an app-specific password at appleid.apple.com.', credUrl: 'https://appleid.apple.com', credUrlLabel: 'Apple ID' },
    ],
    docsUrl: 'https://support.apple.com/en-us/102654',
  },
  yahoo: {
    name: 'Yahoo Mail',
    description: 'Send automated emails from your Yahoo Mail account.',
    fields: [
      { key: 'email',        label: 'Yahoo Email Address', type: 'text',     placeholder: 'you@yahoo.com' },
      { key: 'app_password', label: 'App Password',        type: 'password', placeholder: 'xxxx xxxx xxxx xxxx', helpText: 'Standard passwords won\'t work. Generate an app password in Yahoo Account Security settings.', credUrl: 'https://login.yahoo.com/myaccount/security/', credUrlLabel: 'Yahoo Security' },
    ],
    docsUrl: 'https://help.yahoo.com/kb/generate-third-party-passwords-sln15241.html',
  },
  other_email: {
    name: 'Other Email Account',
    description: 'Connect any email provider using standard SMTP credentials.',
    fields: [
      { key: 'host',     label: 'SMTP Host', type: 'text',     placeholder: 'smtp.yourmail.com' },
      { key: 'port',     label: 'Port',      type: 'text',     placeholder: '587' },
      { key: 'username', label: 'Username',  type: 'text',     placeholder: 'your@email.com' },
      { key: 'password', label: 'Password',  type: 'password', placeholder: 'App password or SMTP password' },
    ],
  },
  google_drive: {
    name: 'Google Drive',
    description: 'Save generated files and PDFs to your Google Drive.',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID', type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',   type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
    docsUrl: 'https://developers.google.com/drive',
  },
  dropbox: {
    name: 'Dropbox',
    description: 'Save and access files in Dropbox.',
    fields: [
      { key: 'app_key',    label: 'App Key',    type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxx', credUrl: 'https://www.dropbox.com/developers/apps', credUrlLabel: 'Dropbox Console' },
      { key: 'app_secret', label: 'App Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxx' },
    ],
    docsUrl: 'https://www.dropbox.com/developers/documentation',
  },
  onedrive: {
    name: 'OneDrive',
    description: 'Save and access files in Microsoft OneDrive.',
    fields: [
      { key: 'client_id',     label: 'Application (Client) ID', type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', credUrl: 'https://portal.azure.com', credUrlLabel: 'Azure Portal' },
      { key: 'client_secret', label: 'Client Secret',           type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    ],
  },
  slack: {
    name: 'Slack',
    description: 'Send notifications and alerts to Slack channels.',
    fields: [
      { key: 'webhook_url', label: 'Incoming Webhook URL', type: 'text', placeholder: 'https://hooks.slack.com/services/...', credUrl: 'https://api.slack.com/apps', credUrlLabel: 'Slack API Console', helpText: 'Create a Slack app, enable Incoming Webhooks, and copy the URL here.' },
    ],
    docsUrl: 'https://api.slack.com/messaging/webhooks',
  },
  teams: {
    name: 'Microsoft Teams',
    description: 'Send notifications to Microsoft Teams channels.',
    fields: [
      { key: 'webhook_url', label: 'Incoming Webhook URL', type: 'text', placeholder: 'https://xxx.webhook.office.com/webhookb2/...', credUrl: 'https://admin.teams.microsoft.com', credUrlLabel: 'Teams Admin' },
    ],
  },
  custom_url: {
    name: 'Custom Webhook',
    description: 'Send a POST request to any URL when this step runs.',
    fields: [
      { key: 'webhook_url', label: 'Webhook URL', type: 'text', placeholder: 'https://your-server.com/webhook' },
    ],
  },
  salesforce: {
    name: 'Salesforce',
    description: 'Connect Salesforce for lead management, opportunity tracking, and automated record updates.',
    fields: [
      { key: 'instance_url',  label: 'Instance URL',              type: 'text',     placeholder: 'https://yourorg.my.salesforce.com' },
      { key: 'client_id',     label: 'Connected App Client ID',   type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'client_secret', label: 'Client Secret',             type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'username',      label: 'API Username',              type: 'text',     placeholder: 'api-user@yourorg.com' },
    ],
    docsUrl: 'https://developer.salesforce.com/docs',
  },
  hubspot: {
    name: 'HubSpot',
    description: 'Connect HubSpot CRM for contacts, deals, and pipeline management.',
    fields: [
      { key: 'api_key', label: 'Private App Access Token', type: 'password', placeholder: 'pat-na1-xxxx-xxxx-xxxx', credUrl: 'https://app.hubspot.com/private-apps', credUrlLabel: 'HubSpot Private Apps', helpText: 'Create a Private App in HubSpot Settings → Integrations → Private Apps.' },
    ],
    docsUrl: 'https://developers.hubspot.com',
  },
  airtable: {
    name: 'Airtable',
    description: 'Read and write records in your Airtable bases.',
    fields: [
      { key: 'api_key',  label: 'Personal Access Token', type: 'password', placeholder: 'patxxxxxxxxxxxxxxxx', credUrl: 'https://airtable.com/create/tokens', credUrlLabel: 'Airtable Tokens' },
      { key: 'base_id',  label: 'Base ID',               type: 'text',     placeholder: 'appXXXXXXXXXXXXXX',  helpText: 'Find the Base ID in your Airtable API docs page for this base.' },
    ],
    docsUrl: 'https://airtable.com/developers/web/api/introduction',
  },
  google_sheets: {
    name: 'Google Sheets',
    description: 'Read and write rows in Google Sheets spreadsheets.',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID', type: 'text',     placeholder: 'xxxx.apps.googleusercontent.com', credUrl: 'https://console.cloud.google.com', credUrlLabel: 'Google Console' },
      { key: 'client_secret', label: 'Client Secret',   type: 'password', placeholder: 'GOCSPX-xxxx' },
    ],
    docsUrl: 'https://developers.google.com/sheets/api',
  },
  stripe: {
    name: 'Stripe',
    description: 'Connect Stripe for payment processing and refunds.',
    fields: [
      { key: 'secret_key',      label: 'Secret Key',             type: 'password', placeholder: 'sk_live_xxxxxxxxxxxx' },
      { key: 'publishable_key', label: 'Publishable Key',        type: 'text',     placeholder: 'pk_live_xxxxxxxxxxxx' },
      { key: 'webhook_secret',  label: 'Webhook Signing Secret', type: 'password', placeholder: 'whsec_xxxxxxxxxxxx' },
    ],
    docsUrl: 'https://stripe.com/docs',
  },
  xero: {
    name: 'Xero',
    description: 'Connect Xero for accounting and invoicing.',
    fields: [
      { key: 'client_id',     label: 'Client ID',     type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', credUrl: 'https://developer.xero.com/app/manage', credUrlLabel: 'Xero Developer Portal' },
      { key: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    ],
    docsUrl: 'https://developer.xero.com/documentation',
  },
  notion: {
    name: 'Notion',
    description: 'Read and write pages and databases in Notion.',
    fields: [
      { key: 'api_key', label: 'Integration Token', type: 'password', placeholder: 'secret_xxxxxxxxxxxx', credUrl: 'https://www.notion.so/my-integrations', credUrlLabel: 'Notion Integrations' },
    ],
    docsUrl: 'https://developers.notion.com',
  },
  linkedin: {
    name: 'LinkedIn',
    description: 'Publish posts to your LinkedIn profile or company page.',
    fields: [
      { key: 'access_token', label: 'OAuth Access Token', type: 'password', placeholder: 'AQXxxxxxxxxxxx', credUrl: 'https://www.linkedin.com/developers/apps', credUrlLabel: 'LinkedIn Developer Apps' },
    ],
    docsUrl: 'https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow',
  },
  instagram: {
    name: 'Instagram',
    description: 'Publish posts to your Instagram Business account.',
    fields: [
      { key: 'access_token', label: 'Page Access Token', type: 'password', placeholder: 'EAAxxxxxxxxxx', credUrl: 'https://developers.facebook.com/apps', credUrlLabel: 'Meta Developer Console' },
    ],
    docsUrl: 'https://developers.facebook.com/docs/instagram-api',
  },
  facebook: {
    name: 'Facebook',
    description: 'Publish posts to your Facebook Page.',
    fields: [
      { key: 'page_access_token', label: 'Page Access Token', type: 'password', placeholder: 'EAAxxxxxxxxxx', credUrl: 'https://developers.facebook.com/apps', credUrlLabel: 'Meta Developer Console' },
    ],
    docsUrl: 'https://developers.facebook.com/docs/graph-api',
  },
  twitter: {
    name: 'X / Twitter',
    description: 'Post tweets on X (formerly Twitter).',
    fields: [
      { key: 'api_key',       label: 'API Key',              type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', credUrl: 'https://developer.twitter.com/en/portal/dashboard', credUrlLabel: 'X Developer Portal' },
      { key: 'api_secret',    label: 'API Secret',           type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'access_token',  label: 'Access Token',         type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
      { key: 'access_secret', label: 'Access Token Secret',  type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    ],
    docsUrl: 'https://developer.twitter.com/en/docs/twitter-api',
  },
  tiktok: {
    name: 'TikTok',
    description: 'Publish videos to TikTok.',
    fields: [
      { key: 'access_token', label: 'Access Token', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', credUrl: 'https://developers.tiktok.com', credUrlLabel: 'TikTok Developers' },
    ],
  },
  pinterest: {
    name: 'Pinterest',
    description: 'Publish pins to Pinterest boards.',
    fields: [
      { key: 'access_token', label: 'Access Token', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', credUrl: 'https://developers.pinterest.com', credUrlLabel: 'Pinterest Developers' },
    ],
  },
  buffer: {
    name: 'Buffer',
    description: 'Schedule and publish social posts through Buffer.',
    fields: [
      { key: 'access_token', label: 'Access Token', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxx', credUrl: 'https://publish.buffer.com', credUrlLabel: 'Buffer Account' },
    ],
    docsUrl: 'https://buffer.com/developers/api',
  },
  hootsuite: {
    name: 'Hootsuite',
    description: 'Manage and schedule social posts through Hootsuite.',
    fields: [
      { key: 'client_id',     label: 'OAuth Client ID', type: 'text',     placeholder: 'xxxxxxxxxxxxxxxxxxxx', credUrl: 'https://developer.hootsuite.com', credUrlLabel: 'Hootsuite Developers' },
      { key: 'client_secret', label: 'Client Secret',   type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxx' },
    ],
  },
  later: {
    name: 'Later',
    description: 'Schedule and publish social posts through Later.',
    fields: [
      { key: 'api_key', label: 'API Key', type: 'password', placeholder: 'xxxxxxxxxxxxxxxxxxxx', credUrl: 'https://app.later.com', credUrlLabel: 'Later Account' },
    ],
  },
}

// Browser action option values → underlying integration IDs
const BROWSER_ACTION_MAP: Record<string, string> = {
  'post-to-linkedin':        'linkedin',
  'post-to-instagram':       'instagram',
  'post-to-facebook':        'facebook',
  'post-to-twitter':         'twitter',
  'stripe-refund-issue':     'stripe',
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  /** The option value from sentenceMap (e.g. "gmail", "salesforce", "post-to-linkedin") */
  integrationId: string
  /** The display label shown in the picker row */
  integrationLabel: string
  /** Logo URL for the integration (favicon) */
  integrationLogo?: string
  onClose: () => void
}

export function InlineConnectModal({ integrationId, integrationLabel, integrationLogo, onClose }: Props) {
  const [mounted, setMounted] = useState(false)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)

  useEffect(() => { setMounted(true) }, [])

  // Resolve the data — check direct match first, then browser-action alias
  const resolvedId = BROWSER_ACTION_MAP[integrationId] ?? integrationId
  const data = CONNECT_DATA[resolvedId]

  function handleSave() {
    setSaving(true)
    // Simulate save — real implementation would call the API
    setTimeout(() => {
      setSaving(false)
      setSaved(true)
      setTimeout(onClose, 1200)
    }, 1000)
  }

  // Close on Escape
  useEffect(() => {
    if (!mounted) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [mounted, onClose])

  if (!mounted) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.45)' }}
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-border-subtle">
          {integrationLogo && (
            <div className="w-10 h-10 rounded-xl bg-surface-sunken border border-border-subtle flex items-center justify-center flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={integrationLogo}
                alt=""
                width={24}
                height={24}
                className="rounded-sm"
                onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] font-semibold text-text-primary">
              Connect {data?.name ?? integrationLabel}
            </h2>
            <p className="text-[11px] text-text-tertiary mt-0.5">
              Credentials are stored encrypted and never shared.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-surface-sunken flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
          >
            <RiCloseLine size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {data ? (
            <>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                {data.description}
              </p>
              <div className="space-y-3">
                {data.fields.map((field) => (
                  <div key={field.key}>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[12px] font-medium text-text-secondary">
                        {field.label}
                      </label>
                      {field.credUrl && (
                        <a
                          href={field.credUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline"
                        >
                          {field.credUrlLabel ?? 'Get credentials'}
                          <RiExternalLinkLine size={10} />
                        </a>
                      )}
                    </div>
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      className="w-full rounded-lg border border-border-default bg-white px-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
                    />
                    {field.helpText && (
                      <p className="text-[10px] text-text-tertiary mt-1 leading-relaxed">
                        {field.helpText}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* Fallback for unknown integrations */
            <div className="text-center py-6">
              <p className="text-[13px] text-text-secondary mb-3">
                Set up <strong>{integrationLabel}</strong> in Settings to connect it to your flows.
              </p>
              <a
                href={`/settings/integrations`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-[13px] font-medium hover:bg-accent/90 transition-colors"
              >
                <RiExternalLinkLine size={13} />
                Open Integrations Settings
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        {data && (
          <div className="flex items-center gap-2 px-5 py-4 border-t border-border-subtle">
            <button
              onClick={handleSave}
              disabled={saving || saved}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-[12px] font-semibold text-white hover:bg-accent/90 disabled:opacity-70 transition-colors"
            >
              {saving ? (
                <><RiRefreshLine size={13} className="animate-spin" /> Saving…</>
              ) : saved ? (
                <><RiCheckLine size={13} /> Saved!</>
              ) : (
                <><RiKey2Line size={13} /> Save Credentials</>
              )}
            </button>
            <button
              onClick={onClose}
              className="text-[12px] text-text-tertiary hover:text-text-secondary px-2 py-1 transition-colors"
            >
              Cancel
            </button>
            {data.docsUrl && (
              <a
                href={data.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-[11px] text-accent hover:text-accent/80 transition-colors"
              >
                Docs <RiExternalLinkLine size={11} />
              </a>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

