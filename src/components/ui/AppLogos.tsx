// ─── App Logos ────────────────────────────────────────────────────────────────
// Official brand logos loaded from CDNs for integration listings.
// This is standard nominative fair use (same as Zapier, Make, n8n).

/** Normalises lowercase / shorthand integration keys from templates → APP_CONFIG keys */
const KEY_ALIASES: Record<string, string> = {
  quickbooks:      'QuickBooks',
  slack:           'Slack',
  docusign:        'DocuSign',
  stripe:          'Stripe',
  hubspot:         'CRM',
  twilio:          'Twilio',
  xero:            'Xero',
  salesforce:      'Salesforce',
  microsoftteams:  'Microsoft Teams',
  gmail:           'Gmail',
  googledrive:     'Google Drive',
  playwright:      'Auto-fill Websites',
  chrome:          'Auto-fill Websites',
  email:           'Email',
  calendar:        'Calendar',
  outlook:         'Outlook',
  sendgrid:        'SendGrid',
  smtp:            'SMTP',
}

export function AppLogo({ app, size = 20 }: { app: string; size?: number }) {
  const normalised = KEY_ALIASES[app.toLowerCase()] ?? app
  const config = APP_CONFIG[normalised]
  if (!config) return <span style={{ fontSize: size * 0.7 }}>🔗</span>

  if (config.svgUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={config.svgUrl}
        alt={`${config.name} logo`}
        width={size}
        height={size}
        className="flex-shrink-0"
        style={{ borderRadius: 4 }}
      />
    )
  }

  // Fallback: colored square with letter
  return (
    <div
      className="flex items-center justify-center flex-shrink-0 font-bold text-white"
      style={{
        width: size,
        height: size,
        borderRadius: 4,
        background: config.color,
        fontSize: size * 0.45,
      }}
    >
      {config.name[0]}
    </div>
  )
}

// ─── App config with official logo URLs ──────────────────────────────────────

interface AppConfig {
  name: string
  color: string
  svgUrl?: string
}

const APP_CONFIG: Record<string, AppConfig> = {
  'Email': {
    name: 'Resend',
    color: '#000000',
    svgUrl: '/logos/resend.svg',
  },
  'Gmail': {
    name: 'Gmail',
    color: '#EA4335',
    svgUrl: '/logos/gmail.svg',
  },
  'QuickBooks': {
    name: 'QuickBooks',
    color: '#2CA01C',
    svgUrl: '/logos/quickbooks.svg',
  },
  'CRM': {
    name: 'HubSpot',
    color: '#FF7A59',
    svgUrl: '/logos/hubspot.svg',
  },
  'Calendar': {
    name: 'Google Calendar',
    color: '#4285F4',
    svgUrl: '/logos/googlecalendar.svg',
  },
  'Google Drive': {
    name: 'Google Drive',
    color: '#4285F4',
    svgUrl: '/logos/google-drive.svg',
  },
  'DocuSign': {
    name: 'DocuSign',
    color: '#FFCD00',
    svgUrl: '/logos/docusign.png',
  },
  'Slack': {
    name: 'Slack',
    color: '#4A154B',
    svgUrl: '/logos/slack.png',
  },
  'Auto-fill Websites': {
    name: 'Browser',
    color: '#0D9488',
    svgUrl: '/logos/googlechrome.svg',
  },
  'Stripe': {
    name: 'Stripe',
    color: '#635BFF',
    svgUrl: '/logos/stripe.svg',
  },
  'Xero': {
    name: 'Xero',
    color: '#13B5EA',
    svgUrl: 'https://cdn.simpleicons.org/xero',
  },
  'Salesforce': {
    name: 'Salesforce',
    color: '#00A1E0',
    svgUrl: 'https://cdn.simpleicons.org/salesforce',
  },
  'Microsoft Teams': {
    name: 'Teams',
    color: '#6264A7',
    svgUrl: 'https://cdn.simpleicons.org/microsoftteams',
  },
  'Twilio': {
    name: 'Twilio',
    color: '#F22F46',
    svgUrl: '/logos/twilio.svg',
  },
  'Outlook': {
    name: 'Outlook',
    color: '#0072C6',
    svgUrl: 'https://cdn.simpleicons.org/microsoftoutlook',
  },
  'SendGrid': {
    name: 'SendGrid',
    color: '#1A82E2',
    svgUrl: 'https://cdn.simpleicons.org/sendgrid',
  },
  'SMTP': {
    name: 'SMTP',
    color: '#6B7280',
  },
}

// Card kind → app key mapping
export const CARD_APP_MAP: Record<string, string> = {
  EmailTrigger:      'Email',
  EmailAction:       'Email',
  BrowserAction:     'Auto-fill Websites',
  InvoiceAction:     'Stripe',
}
