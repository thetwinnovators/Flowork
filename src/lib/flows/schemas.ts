import { z } from 'zod'

// ============================================================================
// TRIGGER CARD SCHEMAS
// ============================================================================

export const ScheduleTriggerSchema = z.object({
  cron: z.string(),
  timezone: z.string().default('America/New_York'),
})

export const EmailTriggerSchema = z.object({
  inboxId: z.string(),
  filterSubject: z.string().optional(),
})

export const WebhookTriggerSchema = z.object({
  secret: z.string(),
})

export const ManualTriggerSchema = z.object({})

// ============================================================================
// SHARED: Storage destination
// ============================================================================
// Reusable across any card that produces or consumes a file (FileUploadInput,
// GeneratePdfAction, BrowserAction screenshots, InvoiceAction PDFs, etc).

export const StorageDestinationSchema = z.discriminatedUnion('provider', [
  z.object({
    provider: z.literal('supabase'),
    folder: z.string().describe('Path inside the Supabase Storage bucket'),
  }),
  z.object({
    provider: z.literal('gdrive'),
    folderId: z.string().describe('Google Drive folder ID (or "root" for My Drive)'),
    folderPath: z.string().optional().describe('Human-readable path for display, e.g. /Clients/Acme'),
    credentialId: z.string().describe('ID of the connected Google Drive credential'),
  }),
  z.object({
    provider: z.literal('dropbox'),
    path: z.string().describe('Dropbox path, e.g. /Flowerk.io/Invoices'),
    credentialId: z.string(),
  }),
  z.object({
    provider: z.literal('onedrive'),
    folderId: z.string(),
    credentialId: z.string(),
  }),
])

export type StorageDestination = z.infer<typeof StorageDestinationSchema>

// ============================================================================
// INPUT CARD SCHEMAS
// ============================================================================

export const FileUploadInputSchema = z.object({
  fileTypes: z.array(z.string()),
  // Legacy field kept for backward compatibility with existing templates.
  // New flows should use `destination` instead.
  storageFolder: z.string().optional(),
  destination: StorageDestinationSchema.optional(),
})

export const ApiInputSchema = z.object({
  url: z.string().url(),
  method: z.enum(['GET', 'POST', 'PUT']),
  headers: z.record(z.string(), z.string()).optional(),
})

// ============================================================================
// RULE CARD SCHEMAS
// ============================================================================

export const ConditionRuleSchema = z.object({
  field: z.string(),
  operator: z.enum(['eq', 'gt', 'lt', 'contains', 'not_eq']),
  value: z.string(),
})

// ============================================================================
// ACTION CARD SCHEMAS
// ============================================================================

export const EmailActionSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  bodyTemplate: z.string(),
})

export const DraftEmailActionSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  bodyTemplate: z.string(),
})

export const BrowserActionSchema = z.object({
  workflowId: z.string(),
  portalUrl: z.string().url(),
  credentialId: z.string().optional(),
})

export const GeneratePdfActionSchema = z.object({
  templateId: z.string(),
  outputName: z.string(),
})

export const WebhookActionSchema = z.object({
  url: z.string().url(),
  method: z.enum(['POST', 'PUT']),
  payload: z.record(z.string(), z.unknown()).optional(),
})

export const InvoiceActionSchema = z.object({
  clientName: z.string(),
  clientEmail: z.string().email(),
  lineItems: z.array(
    z.object({
      description: z.string(),
      quantity: z.number(),
      unitPrice: z.number(),
    })
  ),
  dueDays: z.number().default(30),
})

// ============================================================================
// CARD KINDS MAP
// ============================================================================

export type CardType = 'trigger' | 'input' | 'rule' | 'action'

export interface CardKindDefinition {
  type: CardType
  schema: z.ZodType
  label: string
  description: string
  icon: string
}

export const CARD_KINDS: Record<string, CardKindDefinition> = {
  ScheduleTrigger: {
    type: 'trigger',
    schema: ScheduleTriggerSchema,
    label: 'Schedule',
    description: 'Trigger a flow on a cron schedule',
    icon: 'clock',
  },
  EmailTrigger: {
    type: 'trigger',
    schema: EmailTriggerSchema,
    label: 'Email Received',
    description: 'Trigger a flow when an email arrives in an inbox',
    icon: 'mail',
  },
  WebhookTrigger: {
    type: 'trigger',
    schema: WebhookTriggerSchema,
    label: 'Webhook',
    description: 'Trigger a flow via an inbound HTTP webhook',
    icon: 'webhook',
  },
  ManualTrigger: {
    type: 'trigger',
    schema: ManualTriggerSchema,
    label: 'Manual',
    description: 'Trigger a flow manually on demand',
    icon: 'play',
  },
  FileUploadInput: {
    type: 'input',
    schema: FileUploadInputSchema,
    label: 'File Upload',
    description: 'Accept file uploads and store them in a folder',
    icon: 'upload',
  },
  ApiInput: {
    type: 'input',
    schema: ApiInputSchema,
    label: 'API Request',
    description: 'Fetch data from an external API endpoint',
    icon: 'api',
  },
  ConditionRule: {
    type: 'rule',
    schema: ConditionRuleSchema,
    label: 'Condition',
    description: 'Branch flow execution based on a field value',
    icon: 'filter',
  },
  EmailAction: {
    type: 'action',
    schema: EmailActionSchema,
    label: 'Send Email',
    description: 'Send a templated email to a recipient',
    icon: 'send',
  },
  DraftEmailAction: {
    type: 'action',
    schema: DraftEmailActionSchema,
    label: 'Draft Email',
    description: 'Prepare an email draft for review before sending',
    icon: 'mail',
  },
  BrowserAction: {
    type: 'action',
    schema: BrowserActionSchema,
    label: 'Browser Automation',
    description: 'Run a browser automation workflow on a portal',
    icon: 'globe',
  },
  GeneratePdfAction: {
    type: 'action',
    schema: GeneratePdfActionSchema,
    label: 'Generate PDF',
    description: 'Render a PDF from a template',
    icon: 'file-text',
  },
  WebhookAction: {
    type: 'action',
    schema: WebhookActionSchema,
    label: 'Send Webhook',
    description: 'Send an HTTP request to an external URL',
    icon: 'zap',
  },
  InvoiceAction: {
    type: 'action',
    schema: InvoiceActionSchema,
    label: 'Create Invoice',
    description: 'Generate and send an invoice to a client',
    icon: 'receipt',
  },
}

// ============================================================================
// DISCRIMINATED UNION TYPE — FlowCardConfig
// ============================================================================

export type FlowCardConfig =
  | { card_kind: 'ScheduleTrigger'; config: z.infer<typeof ScheduleTriggerSchema> }
  | { card_kind: 'EmailTrigger'; config: z.infer<typeof EmailTriggerSchema> }
  | { card_kind: 'WebhookTrigger'; config: z.infer<typeof WebhookTriggerSchema> }
  | { card_kind: 'ManualTrigger'; config: z.infer<typeof ManualTriggerSchema> }
  | { card_kind: 'FileUploadInput'; config: z.infer<typeof FileUploadInputSchema> }
  | { card_kind: 'ApiInput'; config: z.infer<typeof ApiInputSchema> }
  | { card_kind: 'ConditionRule'; config: z.infer<typeof ConditionRuleSchema> }
  | { card_kind: 'EmailAction'; config: z.infer<typeof EmailActionSchema> }
  | { card_kind: 'DraftEmailAction'; config: z.infer<typeof DraftEmailActionSchema> }
  | { card_kind: 'BrowserAction'; config: z.infer<typeof BrowserActionSchema> }
  | { card_kind: 'GeneratePdfAction'; config: z.infer<typeof GeneratePdfActionSchema> }
  | { card_kind: 'WebhookAction'; config: z.infer<typeof WebhookActionSchema> }
  | { card_kind: 'InvoiceAction'; config: z.infer<typeof InvoiceActionSchema> }

// ============================================================================
// validateFlow
// ============================================================================

export interface CardValidationError {
  cardIndex: number
  errors: string[]
}

export interface FlowValidationResult {
  valid: boolean
  errors: CardValidationError[]
}

export function validateFlow(
  cards: Array<{ card_kind: string; config: unknown }>
): FlowValidationResult {
  const errors: CardValidationError[] = []

  for (let i = 0; i < cards.length; i++) {
    const { card_kind, config } = cards[i]
    const definition = CARD_KINDS[card_kind]

    if (!definition) {
      errors.push({
        cardIndex: i,
        errors: [`Unknown card kind: "${card_kind}"`],
      })
      continue
    }

    const result = definition.schema.safeParse(config)
    if (!result.success) {
      errors.push({
        cardIndex: i,
        errors: result.error.issues.map((issue) => {
          const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : ''
          return `${path}${issue.message}`
        }),
      })
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
