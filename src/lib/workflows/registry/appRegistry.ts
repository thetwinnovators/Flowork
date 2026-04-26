// ─── App Registry ─────────────────────────────────────────────────────────────
// Brand metadata, connection state, and capability support for every integration.
// The canvas logo system and connected-apps manager derive from this.

export type AppCategory =
  | 'email'
  | 'communication'
  | 'crm'
  | 'accounting'
  | 'payments'
  | 'documents'
  | 'productivity'
  | 'automation'

export type AuthType   = 'oauth' | 'api_key' | 'none'
export type AppStatus  = 'connected' | 'available' | 'disconnected'

export interface AppDefinition {
  /** Unique key used by CapabilityDefinition.appKey */
  key: string
  name: string
  category: AppCategory
  /** Maps to APP_CONFIG key in AppLogos.tsx for logo rendering */
  logoKey: string
  authType: AuthType
  status: AppStatus
  /** Canonical capability keys this app supports */
  supportedCapabilities: string[]
}

export const APP_REGISTRY: AppDefinition[] = [

  // ── Email ──────────────────────────────────────────────────────────────────
  {
    key: 'email',
    name: 'Email (Resend)',
    category: 'email',
    logoKey: 'Email',
    authType: 'api_key',
    status: 'connected',
    supportedCapabilities: ['email.when_arrives', 'email.send_email', 'email.draft_email'],
  },
  {
    key: 'gmail',
    name: 'Gmail',
    category: 'email',
    logoKey: 'Gmail',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['email.when_arrives', 'email.draft_email'],
  },

  // ── Communication ──────────────────────────────────────────────────────────
  {
    key: 'slack',
    name: 'Slack',
    category: 'communication',
    logoKey: 'Slack',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['bridge.notify_app'],
  },
  {
    key: 'twilio',
    name: 'Twilio',
    category: 'communication',
    logoKey: 'Twilio',
    authType: 'api_key',
    status: 'connected',
    supportedCapabilities: ['bridge.notify_app'],
  },
  {
    key: 'microsoft_teams',
    name: 'Microsoft Teams',
    category: 'communication',
    logoKey: 'Microsoft Teams',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['bridge.notify_app'],
  },

  // ── CRM ───────────────────────────────────────────────────────────────────
  {
    key: 'hubspot',
    name: 'HubSpot',
    category: 'crm',
    logoKey: 'CRM',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['bridge.when_notified', 'bridge.fetch_api_data', 'bridge.notify_app'],
  },
  {
    key: 'salesforce',
    name: 'Salesforce',
    category: 'crm',
    logoKey: 'Salesforce',
    authType: 'oauth',
    status: 'available',
    supportedCapabilities: ['bridge.when_notified', 'bridge.fetch_api_data', 'bridge.notify_app'],
  },

  // ── Accounting ────────────────────────────────────────────────────────────
  {
    key: 'quickbooks',
    name: 'QuickBooks',
    category: 'accounting',
    logoKey: 'QuickBooks',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['billing.create_invoice', 'bridge.notify_app'],
  },
  {
    key: 'xero',
    name: 'Xero',
    category: 'accounting',
    logoKey: 'Xero',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['billing.create_invoice'],
  },

  // ── Payments ──────────────────────────────────────────────────────────────
  {
    key: 'stripe',
    name: 'Stripe',
    category: 'payments',
    logoKey: 'Stripe',
    authType: 'api_key',
    status: 'connected',
    supportedCapabilities: ['billing.create_invoice'],
  },

  // ── Documents ─────────────────────────────────────────────────────────────
  {
    key: 'docusign',
    name: 'DocuSign',
    category: 'documents',
    logoKey: 'DocuSign',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['docs.collect_documents'],
  },
  {
    key: 'google_drive',
    name: 'Google Drive',
    category: 'documents',
    logoKey: 'Google Drive',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['docs.collect_documents', 'bridge.fetch_api_data'],
  },

  // ── Productivity ──────────────────────────────────────────────────────────
  {
    key: 'google_calendar',
    name: 'Google Calendar',
    category: 'productivity',
    logoKey: 'Calendar',
    authType: 'oauth',
    status: 'connected',
    supportedCapabilities: ['bridge.when_notified', 'bridge.notify_app'],
  },

  // ── Automation ────────────────────────────────────────────────────────────
  {
    key: 'browser',
    name: 'Auto-fill Websites',
    category: 'automation',
    logoKey: 'Auto-fill Websites',
    authType: 'none',
    status: 'connected',
    supportedCapabilities: ['browser.autofill_website'],
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getAppByKey(key: string): AppDefinition | undefined {
  return APP_REGISTRY.find((a) => a.key === key)
}

export function getAppsByCategory(category: AppCategory): AppDefinition[] {
  return APP_REGISTRY.filter((a) => a.category === category)
}

export function getConnectedApps(): AppDefinition[] {
  return APP_REGISTRY.filter((a) => a.status === 'connected')
}
