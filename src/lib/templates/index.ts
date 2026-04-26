export interface WizardQuestion {
  id: string
  label: string
  type: 'text' | 'email' | 'url' | 'select' | 'textarea' | 'number'
  placeholder?: string
  options?: string[]
  required?: boolean
}

export interface FlowCardTemplate {
  type: 'trigger' | 'input' | 'rule' | 'action'
  card_kind: string
  config: Record<string, unknown>
  label: string
}

export interface FlowTemplate {
  id: string
  name: string
  description: string
  sector: 'construction' | 'property' | 'insurance' | 'all'
  estimatedSetupMinutes: number
  cards: FlowCardTemplate[]
  wizardQuestions: WizardQuestion[]
}

export const TEMPLATES: FlowTemplate[] = [
  {
    id: 'wh347_certified_payroll',
    name: 'WH-347 Certified Payroll Filing',
    description: 'Automatically fill and submit WH-347 certified payroll forms to your portal every week.',
    sector: 'construction',
    estimatedSetupMinutes: 10,
    wizardQuestions: [
      { id: 'portalUrl', label: 'Portal URL', type: 'url', placeholder: 'https://portal.example.gov/payroll', required: true },
      { id: 'formVariant', label: 'Form variant', type: 'select', options: ['federal', 'ca', 'ny', 'tx'], required: true },
      { id: 'projectName', label: 'Project name', type: 'text', required: true },
      { id: 'contractNumber', label: 'Contract number', type: 'text', required: true },
      { id: 'notifyEmail', label: 'Notification email', type: 'email', required: true },
    ],
    cards: [
      { type: 'trigger', card_kind: 'schedule', config: { cron: '0 9 * * 1', timezone: 'America/New_York' }, label: 'Every Monday at 9am ET' },
      { type: 'input', card_kind: 'api_input', config: { url: '', method: 'GET' }, label: 'Pull payroll data' },
      { type: 'action', card_kind: 'browser_action', config: { workflowId: 'wh347', portalUrl: '', credentialId: '' }, label: 'Submit WH-347 to portal' },
      { type: 'action', card_kind: 'email_action', config: { to: '', subject: 'WH-347 Filed, {{projectName}}', bodyTemplate: 'Your WH-347 for {{projectName}} has been filed. Confirmation: {{confirmationNumber}}' }, label: 'Send confirmation email' },
    ],
  },
  {
    id: 'permit_submission',
    name: 'Permit Application Submission',
    description: 'Submit permit applications to city portals with attachments and track status until approved.',
    sector: 'construction',
    estimatedSetupMinutes: 15,
    wizardQuestions: [
      { id: 'city', label: 'City', type: 'text', required: true },
      { id: 'portalUrl', label: 'City portal URL', type: 'url', required: true },
      { id: 'permitType', label: 'Permit type', type: 'text', placeholder: 'Building, Electrical, Plumbing...', required: true },
      { id: 'contactEmail', label: 'Notification email', type: 'email', required: true },
    ],
    cards: [
      { type: 'trigger', card_kind: 'manual_trigger', config: {}, label: 'Manual trigger' },
      { type: 'input', card_kind: 'file_upload', config: { fileTypes: ['pdf', 'jpg', 'png'], storageFolder: 'permit-docs' }, label: 'Upload permit documents' },
      { type: 'action', card_kind: 'browser_action', config: { workflowId: 'permit_submission', portalUrl: '' }, label: 'Submit to city portal' },
      { type: 'action', card_kind: 'email_action', config: { to: '', subject: 'Permit Submitted, {{city}}', bodyTemplate: 'Your {{permitType}} permit for {{city}} has been submitted. Application #{{applicationNumber}}.' }, label: 'Send confirmation' },
    ],
  },
  {
    id: 'coi_collection',
    name: 'COI Collection & Reminders',
    description: 'Request certificates of insurance from subcontractors with automatic follow-up reminders.',
    sector: 'construction',
    estimatedSetupMinutes: 5,
    wizardQuestions: [
      { id: 'projectName', label: 'Project name', type: 'text', required: true },
      { id: 'deadlineDate', label: 'Deadline date', type: 'text', placeholder: 'YYYY-MM-DD', required: true },
      { id: 'escalationEmail', label: 'Escalation email (if sub doesn\'t respond)', type: 'email', required: true },
    ],
    cards: [
      { type: 'trigger', card_kind: 'manual_trigger', config: {}, label: 'Manual trigger' },
      { type: 'action', card_kind: 'email_action', config: { to: '', subject: 'COI Required for {{projectName}}', bodyTemplate: 'Please upload your certificate of insurance for {{projectName}} by {{deadlineDate}}.' }, label: 'Send COI request' },
    ],
  },
  {
    id: 'monthly_reminder_checklist',
    name: 'Monthly Reminder & Checklist',
    description: 'Send a recurring reminder with a checklist of items to complete each month.',
    sector: 'all',
    estimatedSetupMinutes: 5,
    wizardQuestions: [
      { id: 'notifyEmail', label: 'Notification email', type: 'email', required: true },
      { id: 'checklistItems', label: 'Checklist items (one per line)', type: 'textarea', required: true },
    ],
    cards: [
      { type: 'trigger', card_kind: 'schedule', config: { cron: '0 9 1 * *', timezone: 'America/New_York' }, label: '1st of each month at 9am ET' },
      { type: 'action', card_kind: 'email_action', config: { to: '', subject: 'Monthly Checklist, {{month}}', bodyTemplate: 'Here is your monthly checklist:\n\n{{checklistItems}}' }, label: 'Send checklist email' },
    ],
  },
  {
    id: 'invoice_on_completion',
    name: 'Auto-Invoice on Job Completion',
    description: 'Generate and send an invoice automatically when a job is marked complete.',
    sector: 'all',
    estimatedSetupMinutes: 10,
    wizardQuestions: [
      { id: 'clientName', label: 'Client name', type: 'text', required: true },
      { id: 'clientEmail', label: 'Client email', type: 'email', required: true },
      { id: 'dueDays', label: 'Payment terms (days)', type: 'number', required: true },
    ],
    cards: [
      { type: 'trigger', card_kind: 'manual_trigger', config: {}, label: 'Manual trigger (on job completion)' },
      { type: 'action', card_kind: 'invoice_action', config: { clientName: '', clientEmail: '', lineItems: [], dueDays: 30 }, label: 'Generate & send invoice' },
    ],
  },
]

export function getTemplatesBySector(sector: string): { pinned: FlowTemplate[]; other: FlowTemplate[] } {
  const pinned = TEMPLATES.filter(t => t.sector === sector)
  const other = TEMPLATES.filter(t => t.sector !== sector && t.sector !== 'all')
  const universal = TEMPLATES.filter(t => t.sector === 'all')
  return { pinned: [...pinned, ...universal], other }
}
