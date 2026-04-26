// ─── Capability Registry ──────────────────────────────────────────────────────
// Single source of truth for every trigger, input, decision, and action.
// The canvas, Add Step modal, and template engine all derive from this.

export type StepType = 'trigger' | 'input' | 'rule' | 'action'
export type SourceType = 'built_in' | 'connected_app' | 'integration_bridge'
export type BadgeLabel = 'Built-in' | 'Connected' | 'Via integration' | 'Needs connection'

export interface CapabilityDefinition {
  /** Canonical key, e.g. 'core.click_to_run' */
  key: string
  stepType: StepType
  title: string
  description: string
  sourceType: SourceType
  /** Key into APP_REGISTRY — present when backed by a specific app */
  appKey?: string
  requiresConnection: boolean
  badge: BadgeLabel
  /** Which step types are valid immediately after this one */
  allowedNextStepTypes: StepType[]
  /** Maps to FlowStep.card_kind for backward compatibility */
  card_kind: string
}

export const CAPABILITIES: CapabilityDefinition[] = [

  // ── Triggers ────────────────────────────────────────────────────────────────
  {
    key: 'core.click_to_run',
    stepType: 'trigger',
    title: 'Click to Run',
    description: 'You start this flow manually with a button',
    sourceType: 'built_in',
    requiresConnection: false,
    badge: 'Built-in',
    allowedNextStepTypes: ['input', 'rule', 'action'],
    card_kind: 'ManualTrigger',
  },
  {
    key: 'core.run_on_schedule',
    stepType: 'trigger',
    title: 'Run on a Schedule',
    description: 'Runs automatically — daily, weekly, or monthly',
    sourceType: 'built_in',
    requiresConnection: false,
    badge: 'Built-in',
    allowedNextStepTypes: ['input', 'rule', 'action'],
    card_kind: 'ScheduleTrigger',
  },
  {
    key: 'email.when_arrives',
    stepType: 'trigger',
    title: 'When Email Arrives',
    description: 'Start the flow when a matching email is received',
    sourceType: 'connected_app',
    appKey: 'email',
    requiresConnection: false,
    badge: 'Connected',
    allowedNextStepTypes: ['input', 'rule', 'action'],
    card_kind: 'EmailTrigger',
  },
  {
    key: 'bridge.when_notified',
    stepType: 'trigger',
    title: 'When Notified by Another App',
    description: 'Start when an external service sends a webhook event',
    sourceType: 'integration_bridge',
    requiresConnection: false,
    badge: 'Via integration',
    allowedNextStepTypes: ['input', 'rule', 'action'],
    card_kind: 'WebhookTrigger',
  },

  // ── Inputs ──────────────────────────────────────────────────────────────────
  {
    key: 'docs.collect_documents',
    stepType: 'input',
    title: 'Collect Documents',
    description: 'Ask someone to upload files — invoices, contracts, photos',
    sourceType: 'built_in',
    requiresConnection: false,
    badge: 'Built-in',
    allowedNextStepTypes: ['input', 'rule', 'action'],
    card_kind: 'FileUploadInput',
  },
  {
    key: 'bridge.fetch_api_data',
    stepType: 'input',
    title: 'Fetch Data from API',
    description: 'Pull data from an external API endpoint (GET, POST, PUT)',
    sourceType: 'integration_bridge',
    requiresConnection: false,
    badge: 'Via integration',
    allowedNextStepTypes: ['input', 'rule', 'action'],
    card_kind: 'ApiInput',
  },

  // ── Decisions ────────────────────────────────────────────────────────────────
  {
    key: 'core.if_then',
    stepType: 'rule',
    title: 'If / Then Decision',
    description: 'Route the flow based on a condition — e.g. amount > $1,000',
    sourceType: 'built_in',
    requiresConnection: false,
    badge: 'Built-in',
    allowedNextStepTypes: ['input', 'rule', 'action'],
    card_kind: 'ConditionRule',
  },

  // ── Actions ──────────────────────────────────────────────────────────────────
  {
    key: 'email.send_email',
    stepType: 'action',
    title: 'Send an Email',
    description: 'Send a notification, reminder, or approval request',
    sourceType: 'connected_app',
    appKey: 'email',
    requiresConnection: false,
    badge: 'Connected',
    allowedNextStepTypes: ['action', 'rule'],
    card_kind: 'EmailAction',
  },
  {
    key: 'email.draft_email',
    stepType: 'action',
    title: 'Draft Email',
    description: 'Prepare an email draft for review before sending',
    sourceType: 'connected_app',
    appKey: 'email',
    requiresConnection: false,
    badge: 'Connected',
    allowedNextStepTypes: ['action', 'rule'],
    card_kind: 'DraftEmailAction',
  },
  {
    key: 'docs.create_pdf',
    stepType: 'action',
    title: 'Create a PDF',
    description: 'Generate a PDF report or document from flow data',
    sourceType: 'built_in',
    requiresConnection: false,
    badge: 'Built-in',
    allowedNextStepTypes: ['action', 'rule'],
    card_kind: 'GeneratePdfAction',
  },
  {
    key: 'browser.autofill_website',
    stepType: 'action',
    title: 'Auto-fill a Website',
    description: 'Fill out forms on external portals automatically',
    sourceType: 'connected_app',
    appKey: 'browser',
    requiresConnection: false,
    badge: 'Connected',
    allowedNextStepTypes: ['action', 'rule'],
    card_kind: 'BrowserAction',
  },
  {
    key: 'bridge.notify_app',
    stepType: 'action',
    title: 'Notify Another App',
    description: 'Send data to a connected tool — CRM, Slack, QuickBooks',
    sourceType: 'integration_bridge',
    requiresConnection: false,
    badge: 'Via integration',
    allowedNextStepTypes: ['action', 'rule'],
    card_kind: 'WebhookAction',
  },
  {
    key: 'billing.create_invoice',
    stepType: 'action',
    title: 'Create an Invoice',
    description: 'Generate and send a client invoice automatically',
    sourceType: 'connected_app',
    appKey: 'stripe',
    requiresConnection: false,
    badge: 'Connected',
    allowedNextStepTypes: ['action', 'rule'],
    card_kind: 'InvoiceAction',
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getCapabilitiesByType(type: StepType): CapabilityDefinition[] {
  return CAPABILITIES.filter((c) => c.stepType === type)
}

export function getCapabilityByCardKind(card_kind: string): CapabilityDefinition | undefined {
  return CAPABILITIES.find((c) => c.card_kind === card_kind)
}

export function searchCapabilities(query: string): CapabilityDefinition[] {
  const q = query.toLowerCase().trim()
  if (!q) return CAPABILITIES
  return CAPABILITIES.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.key.toLowerCase().includes(q) ||
      c.card_kind.toLowerCase().includes(q) ||
      (c.appKey ?? '').toLowerCase().includes(q),
  )
}

/** Default tab to open based on what the flow is missing */
export function defaultTabForFlow(
  stepTypes: StepType[],
): StepType {
  if (!stepTypes.includes('trigger')) return 'trigger'
  if (!stepTypes.includes('action'))  return 'action'
  if (!stepTypes.includes('input'))   return 'input'
  return 'action'
}
