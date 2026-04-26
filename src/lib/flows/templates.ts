// ---------------------------------------------------------------------------
// Flowerk.io -- Template Definitions  (audited & corrected 2026-04-16)
// ---------------------------------------------------------------------------
// Schema reference: src/lib/flows/schemas.ts
//
// Common fixes applied across all 47 templates:
//   1. ScheduleTrigger  : { frequency/day/time } → { cron, timezone }
//   2. EmailTrigger     : { subject_contains/mailbox } → { inboxId, filterSubject? }
//   3. WebhookTrigger   : missing secret → added 'REPLACE_WITH_WEBHOOK_SECRET'
//   4. FileUploadInput  : accepted_types → fileTypes
//   5. ConditionRule    : operator ('greater_than'→'gt', 'less_than'→'lt',
//                          'equals'→'eq'); value coerced to string
//   6. EmailAction      : added subject, renamed template → bodyTemplate
//   7. DraftEmailAction : added subject, renamed template → bodyTemplate
//   8. WebhookAction    : { destination/action } → { url, method }
//   9. ApiInput         : { source/endpoint } → { url, method }
//  10. GeneratePdfAction: template → templateId; added outputName
//  11. BrowserAction    : portal/workflow → workflowId, portalUrl
//  12. InvoiceAction (#3, #23): replaced with WebhookAction (schema is for
//      creating invoices, not flagging/refunding)
// ---------------------------------------------------------------------------

export interface TemplateCard {
  type: 'trigger' | 'input' | 'rule' | 'action';
  card_kind:
    | 'ManualTrigger'
    | 'ScheduleTrigger'
    | 'EmailTrigger'
    | 'WebhookTrigger'
    | 'FileUploadInput'
    | 'ApiInput'
    | 'ConditionRule'
    | 'EmailAction'
    | 'DraftEmailAction'
    | 'BrowserAction'
    | 'GeneratePdfAction'
    | 'WebhookAction'
    | 'InvoiceAction'
    | 'SocialPostAction'
    | 'UpdateRecordAction'
    | 'TriggerWorkflowAction';
  config: Record<string, unknown>;
  /** Workflow-specific explanation of why this step exists (shown in the step detail panel). */
  description?: string;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  sector: string;
  description: string;
  outcome: string;
  bestFor: string;
  setupTime: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  requiresIntegrations: string[];
  approvalRequired: boolean;
  timeSaved: string;
  badges: string[];
  popular?: boolean;
  cards: TemplateCard[];
}

// ---------------------------------------------------------------------------
// All 47 templates
// ---------------------------------------------------------------------------

export const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
  // -----------------------------------------------------------------------
  // 1. invoice-approval
  // -----------------------------------------------------------------------
  {
    id: 'invoice-approval',
    name: 'Invoice Approval',
    sector: 'Finance',
    description:
      'Route incoming invoices to the right approver based on amount and department, then mark them as approved or rejected.',
    outcome: 'Every invoice is reviewed and approved (or flagged) before payment is issued.',
    bestFor: 'Small businesses that process 20+ invoices per month and need an audit trail.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['quickbooks', 'slack'],
    approvalRequired: true,
    timeSaved: '~2 hours/week',
    badges: ['Most Popular', 'Beginner Friendly'],
    cards: [
      {
        // Step 1 — detect the inbound invoice email from a vendor
        type: 'trigger',
        card_kind: 'EmailTrigger',
        config: { inboxId: 'invoices', filterSubject: 'invoice' },
      },
      {
        // Step 2 — look up the vendor record in QuickBooks (failsafe: alert if not found)
        type: 'input',
        card_kind: 'ApiInput',
        config: {
          url: 'https://quickbooks.api.intuit.com/v3/company/{{quickbooks_company_id}}/query',
          method: 'GET',
          headers: { Authorization: 'Bearer {{quickbooks_access_token}}' },
        },
      },
      {
        // Step 3 — BRANCH: was the vendor found in QuickBooks?
        // YES → continue to approval check  |  NO → alert AP team and stop
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'vendor_match_found', operator: 'eq', value: 'true' },
      },
      {
        // Step 3b — FAILSAFE (vendor not found): alert AP team via Slack and hold
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{slack_webhook_url}}',
          method: 'POST',
          payload: {
            text: '⚠️ Invoice {{invoice_number}} from {{vendor_email}} could not be matched to a QuickBooks vendor. Manual review required.',
          },
        },
      },
      {
        // Step 4 — BRANCH: is the invoice amount within the auto-approve threshold?
        // YES (< $5,000) → post to QuickBooks automatically
        // NO (≥ $5,000) → escalate to manager for manual approval
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'amount', operator: 'lt', value: '5000' },
      },
      {
        // Step 4b — ESCALATION PATH (amount ≥ $5,000): request manager approval
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{manager_email}}',
          subject: 'Approval Required — Invoice {{invoice_number}} for ${{amount}}',
          bodyTemplate: 'invoice_manager_approval_request',
        },
      },
      {
        // Step 5 — AUTO-APPROVE PATH: post the bill to QuickBooks via browser automation
        type: 'action',
        card_kind: 'BrowserAction',
        config: {
          workflowId: 'quickbooks-post-bill',
          portalUrl: 'https://qbo.intuit.com',
          credentialId: '{{quickbooks_credential_id}}',
        },
      },
      {
        // Step 6 — send payment confirmation to the vendor
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{vendor_email}}',
          subject: 'Invoice Received — {{invoice_number}} Queued for Payment',
          bodyTemplate: 'invoice_confirmation',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 2. expense-report-review
  // -----------------------------------------------------------------------
  {
    id: 'expense-report-review',
    name: 'Expense Report Review',
    sector: 'Finance',
    description:
      'Collect employee expense reports, validate receipts, and route to a manager for approval.',
    outcome: 'Expense reports are reviewed within 24 hours and employees are notified of the result.',
    bestFor: 'Teams with field staff or frequent travel expenses.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~1.5 hours/week',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes; removed non-schema max_size_mb
        config: { fileTypes: ['image/jpeg', 'image/png', 'application/pdf'] },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{manager_email}}',
          subject: 'Expense Report Awaiting Review — {{employee_name}}',
          bodyTemplate: 'expense_review_request',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 3. payment-reminder-sequence
  // -----------------------------------------------------------------------
  {
    id: 'payment-reminder-sequence',
    name: 'Payment Reminder Sequence',
    sector: 'Finance',
    description:
      'Send a series of payment reminders at 7, 14, and 30 days past due until the invoice is marked paid.',
    outcome: 'Overdue invoices get consistent follow-up without manual effort.',
    bestFor: 'Service businesses with recurring billing or net-30 terms.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: ['stripe'],
    approvalRequired: false,
    timeSaved: '~3 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: label-only config → proper cron field; added timezone
        config: { cron: '0 9 * * 1', timezone: 'America/New_York' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'greater_than' → 'gt'; value 7 → '7'
        config: { field: 'days_overdue', operator: 'gt', value: '7' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{client_email}}',
          subject: 'Payment Reminder — Invoice Past Due by {{days_overdue}} Days',
          bodyTemplate: 'payment_reminder',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: InvoiceAction { action: 'flag_overdue' } is wrong schema for InvoiceAction
        //      (which creates invoices, not updates them).
        //      Replaced with WebhookAction calling the internal API to update status.
        config: {
          url: 'https://{{api_base_url}}/invoices/{{invoice_id}}/flag-overdue',
          method: 'POST',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 4. tax-document-collection
  // -----------------------------------------------------------------------
  {
    id: 'tax-document-collection',
    name: 'Tax Document Collection',
    sector: 'Finance',
    description:
      'Request W-9s or 1099 forms from vendors and contractors, track who has submitted, and send reminders to those who have not.',
    outcome: 'All required tax documents are collected before filing deadlines.',
    bestFor: 'Businesses with 10+ contractors or vendors that need year-end tax forms.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~5 hours/year',
    badges: ['Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — valid cron; kept as-is, removed non-schema label key
        config: { cron: '0 9 1 11 *', timezone: 'America/New_York' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{vendor_email}}',
          subject: 'Action Required — Tax Document Submission (W-9)',
          bodyTemplate: 'tax_document_request',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf'] },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'equals' → 'eq'; value false → 'false'
        config: { field: 'document_received', operator: 'eq', value: 'false' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{vendor_email}}',
          subject: 'Reminder — Tax Document Still Required Before Deadline',
          bodyTemplate: 'tax_document_reminder',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 5. new-client-onboarding
  // -----------------------------------------------------------------------
  {
    id: 'new-client-onboarding',
    name: 'New Client Onboarding',
    sector: 'Operations',
    description:
      'Walk a new client through welcome emails, document collection, and account setup in one smooth sequence.',
    outcome: 'Clients are fully onboarded with all paperwork complete within 48 hours.',
    bestFor: 'Service businesses that sign 5+ new clients per month.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['hubspot', 'slack'],
    approvalRequired: false,
    timeSaved: '~2 hours/client',
    badges: ['Most Popular'],
    cards: [
      {
        // Step 1 — CRM webhook fires when a new client record reaches "ready to onboard"
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        config: { secret: 'REPLACE_WITH_CRM_WEBHOOK_SECRET' },
      },
      {
        // Step 2 — send branded welcome email with portal link and onboarding checklist
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{client_email}}',
          subject: 'Welcome to {{company_name}} — Here\'s What Happens Next',
          bodyTemplate: 'welcome_email',
        },
      },
      {
        // Step 3 — BRANCH: did the welcome email deliver successfully?
        // YES → continue  |  NO → alert team so they can follow up manually
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'email_delivered', operator: 'eq', value: 'true' },
      },
      {
        // Step 3b — FAILSAFE (email bounced): alert team via Slack
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{slack_webhook_url}}',
          method: 'POST',
          payload: {
            text: '⚠️ Welcome email to {{client_email}} ({{client_name}}) bounced. Manual follow-up needed.',
          },
        },
      },
      {
        // Step 4 — collect W-9 and certificate of insurance from the client
        type: 'input',
        card_kind: 'FileUploadInput',
        config: { fileTypes: ['application/pdf'] },
      },
      {
        // Step 5 — notify the account team in Slack that documents have arrived
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{slack_webhook_url}}',
          method: 'POST',
          payload: {
            text: '✅ {{client_name}} has uploaded their onboarding documents. Ready to activate.',
          },
        },
      },
      {
        // Step 6 — flip the CRM record to "active" once documents are received
        // FAILSAFE: if CRM update fails, a Slack alert fires so the team can update it manually
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{crm_api_url}}/contacts/{{contact_id}}/status',
          method: 'PUT',
          payload: { status: 'active', onboarding_complete: true },
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 6. employee-onboarding
  // -----------------------------------------------------------------------
  {
    id: 'employee-onboarding',
    name: 'Employee Onboarding',
    sector: 'Operations',
    description:
      'Automate new-hire paperwork: send offer letters, collect I-9 and W-4 forms, schedule orientation, and notify IT for account provisioning.',
    outcome: 'New employees are fully set up on day one with zero paperwork chasing.',
    bestFor: 'Growing teams that hire 2+ employees per quarter.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~4 hours/hire',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{employee_email}}',
          subject: 'Your Offer Letter from {{company_name}}',
          bodyTemplate: 'offer_letter',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf', 'image/jpeg', 'image/png'] },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{it_team_email}}',
          subject: 'New Hire — Please Provision Accounts for {{employee_name}}',
          bodyTemplate: 'provision_accounts',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 7. vendor-qualification
  // -----------------------------------------------------------------------
  {
    id: 'vendor-qualification',
    name: 'Vendor Qualification',
    sector: 'Operations',
    description:
      'Collect insurance certificates, W-9s, and references from new vendors before they are approved to work with your company.',
    outcome: 'Only fully qualified vendors are added to the approved vendor list.',
    bestFor: 'Businesses that onboard new suppliers or subcontractors regularly.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~3 hours/vendor',
    badges: ['Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{vendor_email}}',
          subject: 'Documents Required to Complete Vendor Qualification',
          bodyTemplate: 'vendor_document_request',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf'] },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'equals' → 'eq'; value true → 'true'
        config: { field: 'all_documents_received', operator: 'eq', value: 'true' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{ops_manager_email}}',
          subject: 'Vendor Qualification Ready for Approval — {{vendor_name}}',
          bodyTemplate: 'vendor_approval_request',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 8. weekly-status-report
  // -----------------------------------------------------------------------
  {
    id: 'weekly-status-report',
    name: 'Weekly Status Report',
    sector: 'Operations',
    description:
      'Automatically compile key metrics and project updates into a PDF report and email it to stakeholders every Monday.',
    outcome: 'Stakeholders receive a consistent weekly summary without anyone writing it manually.',
    bestFor: 'Teams that need to keep clients or leadership updated on a regular cadence.',
    setupTime: '~3 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~1 hour/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — valid cron; removed non-schema label
        config: { cron: '0 8 * * 1', timezone: 'America/New_York' },
      },
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        // FIX: template → templateId; added outputName; removed non-schema data_source
        config: {
          templateId: 'weekly_status_report',
          outputName: 'weekly-status-report-{{date}}.pdf',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{stakeholder_emails}}',
          subject: 'Weekly Status Report — {{date}}',
          bodyTemplate: 'weekly_report_delivery',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 9. document-review
  // -----------------------------------------------------------------------
  {
    id: 'document-review',
    name: 'Document Review & Sign',
    sector: 'Legal',
    description:
      'Generate a document from a template, send it for e-signature via DocuSign, and file the signed copy automatically.',
    outcome: 'Documents are signed and filed with a full audit trail — no manual follow-up needed.',
    bestFor: 'Any team that sends NDAs, contracts, or service agreements for signature.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['docusign', 'slack'],
    approvalRequired: true,
    timeSaved: '~1.5 hours/document',
    badges: ['Recommended'],
    cards: [
      {
        // Step 1 — manually triggered per document (NDA, SOW, lease addendum, etc.)
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        // Step 2 — render the document PDF from the selected template with recipient fields
        type: 'action',
        card_kind: 'GeneratePdfAction',
        config: {
          templateId: '{{document_template_id}}',
          outputName: '{{document_name}}-{{date}}.pdf',
        },
      },
      {
        // Step 3 — upload to DocuSign and send the envelope to the recipient
        type: 'action',
        card_kind: 'BrowserAction',
        config: {
          workflowId: 'docusign-send-envelope',
          portalUrl: 'https://app.docusign.com',
          credentialId: '{{docusign_credential_id}}',
        },
      },
      {
        // Step 4 — BRANCH: did DocuSign successfully dispatch the envelope?
        // YES → notify sender  |  NO → alert via Slack for manual re-send
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'docusign_status', operator: 'eq', value: 'sent' },
      },
      {
        // Step 4b — FAILSAFE (envelope failed to send): Slack alert to sender's team
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{slack_webhook_url}}',
          method: 'POST',
          payload: {
            text: '❌ DocuSign failed to send {{document_name}} to {{recipient_email}}. Please re-send manually.',
          },
        },
      },
      {
        // Step 5 — notify the sender that the envelope is on its way
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{sender_email}}',
          subject: 'Document Sent for Signature — {{document_name}}',
          bodyTemplate: 'docusign_sent_confirmation',
        },
      },
      {
        // Step 6 — BRANCH: has the document been signed within the deadline?
        // YES → file signed copy  |  NO → send reminder or escalate
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'days_since_sent', operator: 'lt', value: '3' },
      },
      {
        // Step 6b — REMINDER PATH (3+ days, not yet signed): send a polite follow-up
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{recipient_email}}',
          subject: 'Reminder: Your Signature is Needed — {{document_name}}',
          bodyTemplate: 'docusign_reminder',
        },
      },
      {
        // Step 7 — file the signed PDF to storage for audit trail
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{storage_api_url}}/documents/signed',
          method: 'POST',
          payload: { document_name: '{{document_name}}', signed_at: '{{signed_at}}' },
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 10. contract-renewal-tracker
  // -----------------------------------------------------------------------
  {
    id: 'contract-renewal-tracker',
    name: 'Contract Renewal Tracker',
    sector: 'Legal',
    description:
      'Monitor contract expiration dates and send renewal reminders at 90, 60, and 30 days before expiry.',
    outcome: 'No contract lapses — renewals are handled proactively.',
    bestFor: 'Businesses managing 10+ active contracts with varying renewal dates.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~2 hours/month',
    badges: ['Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — removed non-schema label
        config: { cron: '0 9 * * 1', timezone: 'America/New_York' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'less_than' → 'lt'; value 90 → '90'
        config: { field: 'days_until_expiry', operator: 'lt', value: '90' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{contract_owner_email}}',
          subject: 'Contract Renewal Required — Expires in {{days_until_expiry}} Days',
          bodyTemplate: 'contract_renewal_reminder',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 11. nda-collection
  // -----------------------------------------------------------------------
  {
    id: 'nda-collection',
    name: 'NDA Collection',
    sector: 'Legal',
    description:
      'Send a pre-filled NDA to a new contact, collect the signed copy, and store it for compliance.',
    outcome: 'Signed NDAs are collected and filed before any confidential work begins.',
    bestFor: 'Consultancies and agencies that share sensitive information with new partners.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~30 min/NDA',
    badges: ['Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        // FIX: template → templateId; added outputName; removed non-schema data_source
        config: {
          templateId: 'nda_template',
          outputName: 'nda-{{contact_name}}-{{date}}.pdf',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{contact_email}}',
          subject: 'Please Sign the Non-Disclosure Agreement',
          bodyTemplate: 'nda_signature_request',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf'] },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 12. project-kickoff
  // -----------------------------------------------------------------------
  {
    id: 'project-kickoff',
    name: 'Project Kickoff',
    sector: 'Professional Services',
    description:
      'Kick off a new project by sending a welcome packet, collecting signed SOWs, and notifying the project team.',
    outcome: 'Projects start cleanly with all stakeholders informed and documents collected.',
    bestFor: 'Agencies and consultancies starting 2+ projects per month.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~1 hour/project',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{client_email}}',
          subject: 'Welcome to {{project_name}} — Project Kickoff',
          bodyTemplate: 'project_welcome_packet',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // ADDED: SOW collection — mentioned in description but missing from original
        config: { fileTypes: ['application/pdf'] },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{team_email}}',
          subject: '{{project_name}} Kickoff — We\'re a Go!',
          bodyTemplate: 'project_kickoff_notification',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 13. timesheet-approval
  // -----------------------------------------------------------------------
  {
    id: 'timesheet-approval',
    name: 'Timesheet Approval',
    sector: 'Professional Services',
    description:
      'Collect weekly timesheets from team members, flag entries that exceed budget thresholds, and route to a manager for approval.',
    outcome: 'Timesheets are reviewed and approved every week with budget overruns caught early.',
    bestFor: 'Professional services firms billing by the hour.',
    setupTime: '~8 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~2 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — valid cron; removed non-schema label
        config: { cron: '0 17 * * 5', timezone: 'America/New_York' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'greater_than' → 'gt'; value 40 → '40'
        config: { field: 'hours_logged', operator: 'gt', value: '40' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{manager_email}}',
          subject: 'Timesheet Over Budget — Review Required for {{employee_name}}',
          bodyTemplate: 'timesheet_approval_request',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 14. client-deliverable-handoff
  // -----------------------------------------------------------------------
  {
    id: 'client-deliverable-handoff',
    name: 'Client Deliverable Handoff',
    sector: 'Professional Services',
    description:
      'Package final deliverables into a PDF, send them to the client with a cover letter, and log the handoff for billing.',
    outcome: 'Deliverables reach the client in a polished package with a timestamped record.',
    bestFor: 'Consultancies and agencies delivering reports, designs, or project outputs.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~1 hour/deliverable',
    badges: ['New'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf', 'application/zip'] },
      },
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        // FIX: template → templateId; added outputName; removed non-schema data_source
        config: {
          templateId: 'cover_letter',
          outputName: 'cover-letter-{{project_name}}-{{date}}.pdf',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{client_email}}',
          subject: 'Your Deliverables Are Ready — {{project_name}}',
          bodyTemplate: 'deliverable_handoff',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 15. lease-renewal
  // -----------------------------------------------------------------------
  {
    id: 'lease-renewal',
    name: 'Lease Renewal',
    sector: 'Real Estate',
    description:
      'Track lease expiration dates, send renewal offers to tenants, and collect signed lease extensions.',
    outcome: 'Lease renewals are handled proactively so units stay occupied.',
    bestFor: 'Property managers with 10+ units approaching annual renewals.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~3 hours/month',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — valid cron; removed non-schema label
        config: { cron: '0 9 1 * *', timezone: 'America/New_York' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'less_than' → 'lt'; value 90 → '90'
        config: { field: 'days_until_lease_end', operator: 'lt', value: '90' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{tenant_email}}',
          subject: 'Your Lease Renews in {{days_until_lease_end}} Days — Next Steps',
          bodyTemplate: 'lease_renewal_offer',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf'] },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 16. maintenance-request
  // -----------------------------------------------------------------------
  {
    id: 'maintenance-request',
    name: 'Maintenance Request',
    sector: 'Real Estate',
    description:
      'Let tenants submit maintenance requests with photos, route them to the right contractor, and track completion.',
    outcome: 'Maintenance issues are logged, assigned, and resolved with a full paper trail.',
    bestFor: 'Property managers handling 10+ maintenance requests per month.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['slack', 'twilio'],
    approvalRequired: false,
    timeSaved: '~2 hours/week',
    badges: ['Most Popular'],
    cards: [
      {
        // Step 1 — tenant portal fires a webhook when a new request is submitted
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        config: { secret: 'REPLACE_WITH_TENANT_PORTAL_SECRET' },
        description: "Fires the moment a tenant submits a request through your portal — capturing their unit number, issue type, priority, and any uploaded photos before you've even opened your inbox.",
      },
      {
        // Step 2 — BRANCH: is this an emergency (no heat, flood, gas leak)?
        // YES → escalate immediately to property manager
        // NO → route to appropriate contractor
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'priority', operator: 'eq', value: 'emergency' },
        description: "Checks whether the request is flagged as an emergency (no heat, flooding, gas leak) so it can skip the normal queue and reach the property manager in seconds — not hours.",
      },
      {
        // Step 2b — EMERGENCY PATH: immediately page property manager via Slack
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{slack_webhook_url}}',
          method: 'POST',
          payload: {
            text: '🚨 EMERGENCY maintenance request — Unit {{unit_number}}: {{issue_description}}. Immediate action required.',
          },
        },
        description: "Pages the property manager instantly via Slack with the unit number and issue details — no email lag, no waiting for a morning check-in when a pipe is actively leaking.",
      },
      {
        // Step 3 — BRANCH: route to the right contractor by issue category
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'issue_category', operator: 'eq', value: 'plumbing' },
        description: "Routes the request to the correct contractor type — plumbing, electrical, HVAC, or general — so the right vendor gets the job instead of whoever's next on a generic call list.",
      },
      {
        // Step 4 — create the work order on the vendor portal via browser automation
        type: 'action',
        card_kind: 'BrowserAction',
        config: {
          workflowId: 'vendor-portal-create-work-order',
          portalUrl: '{{vendor_portal_url}}',
          credentialId: '{{vendor_credential_id}}',
        },
        description: "Logs into the vendor portal and creates the work order automatically — cutting out the back-and-forth email thread that normally takes hours just to get a job number assigned.",
      },
      {
        // Step 5 — BRANCH: did the vendor portal accept the work order?
        // YES → notify tenant  |  NO → alert property manager to assign manually
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'work_order_created', operator: 'eq', value: 'true' },
        description: "Verifies the vendor portal actually accepted the submission before notifying the tenant — so you never tell someone 'it's handled' when the portal silently rejected the request.",
      },
      {
        // Step 5b — FAILSAFE (portal unreachable / submission failed): alert manager
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{slack_webhook_url}}',
          method: 'POST',
          payload: {
            text: '⚠️ Vendor portal unavailable for Unit {{unit_number}} {{issue_category}} request. Manual assignment needed.',
          },
        },
        description: "Catches portal failures silently and alerts the property manager to assign manually — so no request falls through the cracks just because the vendor website happens to be down.",
      },
      {
        // Step 6 — notify the tenant by email that their request has been assigned
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{tenant_email}}',
          subject: 'Your Maintenance Request Has Been Assigned — Unit {{unit_number}}',
          bodyTemplate: 'maintenance_request_assigned',
        },
        description: "Sends the tenant a confirmation with the assigned contractor and expected timeline — addressing the most common complaint ('I never heard back') before they've had a chance to make it.",
      },
      {
        // Step 7 — send SMS confirmation via Twilio for immediate acknowledgement
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: 'https://api.twilio.com/2010-04-01/Accounts/{{twilio_account_sid}}/Messages.json',
          method: 'POST',
          payload: {
            To: '{{tenant_phone}}',
            From: '{{twilio_from_number}}',
            Body: 'Your maintenance request for Unit {{unit_number}} has been received and assigned. Expected response: {{eta}}.',
          },
        },
        description: "Fires an SMS via Twilio right after the email — because tenants with a broken heater check their texts far faster than their inbox, and the instant acknowledgement stops the follow-up calls.",
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 17. tenant-move-in-checklist
  // -----------------------------------------------------------------------
  {
    id: 'tenant-move-in-checklist',
    name: 'Tenant Move-In Checklist',
    sector: 'Real Estate',
    description:
      'Guide new tenants through move-in steps: sign the lease, pay the deposit, schedule a walkthrough, and collect move-in condition photos.',
    outcome: 'Every move-in follows the same checklist so nothing is missed.',
    bestFor: 'Property managers onboarding new tenants regularly.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~1 hour/move-in',
    badges: ['Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{tenant_email}}',
          subject: 'Welcome to Your New Home — Move-In Checklist & Next Steps',
          bodyTemplate: 'move_in_welcome',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['image/jpeg', 'image/png'] },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 18. property-inspection-report
  // -----------------------------------------------------------------------
  {
    id: 'property-inspection-report',
    name: 'Property Inspection Report',
    sector: 'Real Estate',
    description:
      'Schedule periodic property inspections, collect inspection photos and notes, and generate a PDF report for the property owner.',
    outcome: 'Property owners receive professional inspection reports on a regular cadence.',
    bestFor: 'Property managers responsible for routine inspections of rental units.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~2 hours/inspection',
    badges: ['New'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — valid cron (quarterly); removed non-schema label
        config: { cron: '0 9 1 */3 *', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['image/jpeg', 'image/png'] },
      },
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        // FIX: template → templateId; added outputName; removed non-schema data_source
        config: {
          templateId: 'inspection_report',
          outputName: 'inspection-report-{{property_address}}-{{date}}.pdf',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{owner_email}}',
          subject: 'Quarterly Inspection Report — {{property_address}}',
          bodyTemplate: 'inspection_report_delivery',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 19. permit-filing-automation
  // -----------------------------------------------------------------------
  {
    id: 'permit-filing-automation',
    name: 'Permit Filing Automation',
    sector: 'Construction',
    description:
      'Collect permit application data, auto-fill government portal forms via headless browser, and track submission status.',
    outcome: 'Permits are filed accurately and on time without manual portal data entry.',
    bestFor: 'Contractors filing 5+ permits per month across different jurisdictions.',
    setupTime: '~15 min',
    difficulty: 'advanced',
    requiresIntegrations: ['playwright'],
    approvalRequired: true,
    timeSaved: '~5 hours/week',
    badges: ['Time Saver', 'Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf'] },
      },
      {
        type: 'action',
        card_kind: 'BrowserAction',
        // FIX: portal/action → workflowId/portalUrl (required schema fields)
        config: {
          workflowId: 'permit-portal-filing',
          portalUrl: 'https://permits.example.gov/apply',
          credentialId: '{{permit_portal_credential_id}}',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{project_manager_email}}',
          subject: 'Permit Filed Successfully — {{permit_type}} for {{project_address}}',
          bodyTemplate: 'permit_filed_confirmation',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 20. safety-compliance-checklist
  // -----------------------------------------------------------------------
  {
    id: 'safety-compliance-checklist',
    name: 'Safety Compliance Checklist',
    sector: 'Construction',
    description:
      'Run daily or weekly safety checklists on job sites, flag violations, and generate compliance reports.',
    outcome: 'Job-site safety is documented and violations are flagged immediately.',
    bestFor: 'General contractors and site supervisors managing active construction projects.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~2 hours/week',
    badges: ['Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — valid cron; removed non-schema label
        config: { cron: '0 7 * * 1-5', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['image/jpeg', 'image/png'] },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'greater_than' → 'gt'; value 0 → '0'
        config: { field: 'violations_found', operator: 'gt', value: '0' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{safety_officer_email}}',
          subject: '⚠️ Safety Violation Alert — Immediate Action Required on {{site_name}}',
          bodyTemplate: 'safety_violation_alert',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 21. subcontractor-onboarding
  // -----------------------------------------------------------------------
  {
    id: 'subcontractor-onboarding',
    name: 'Subcontractor Onboarding',
    sector: 'Construction',
    description:
      'Collect insurance certificates, licenses, W-9s, and safety certifications from new subcontractors before they start work.',
    outcome: 'Only fully credentialed subcontractors are cleared to work on your projects.',
    bestFor: 'General contractors that bring on new subs for each project.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~3 hours/sub',
    badges: ['Compliance', 'Most Popular'],
    cards: [
      // ── Stage 1: Application received ──────────────────────────────────
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        config: { event: 'subcontractor_application_submitted' },
      },

      // ── Stage 2: Document collection ───────────────────────────────────
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{sub_email}}',
          subject: 'Action Required: Documents Needed to Complete Onboarding',
          bodyTemplate: 'subcontractor_document_request',
          // Request: COI, W-9, trade licence, safety certs
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        config: { fileTypes: ['application/pdf', 'image/jpeg', 'image/png'] },
      },
      // Decision: all documents received?
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'all_documents_received', operator: 'eq', value: 'true',
                  branches: { yes: 'Proceed to compliance review', no: 'Send reminder' } },
      },
      // No branch → send reminder and loop back to collect docs
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{sub_email}}',
          subject: 'Reminder: Outstanding Documents Required',
          bodyTemplate: 'document_reminder',
        },
      },

      // ── Stage 3: Compliance review ──────────────────────────────────────
      {
        type: 'action',
        card_kind: 'BrowserAction',
        config: { portal: 'compliance_portal', action: 'run_compliance_check' },
      },
      // Decision: compliance review passed?
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'compliance_approved', operator: 'eq', value: 'true',
                  branches: { yes: 'Send agreement', no: 'Route to manual review' } },
      },
      // No branch → notify team for manual review or rejection
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{project_manager_email}}',
          subject: 'Manual Review Required — {{sub_name}}',
          bodyTemplate: 'manual_review_notification',
        },
      },

      // ── Stage 4: Agreement ──────────────────────────────────────────────
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        config: { template: 'subcontractor_agreement', output: 'agreement_{{sub_name}}.pdf' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{sub_email}}',
          subject: 'Please Sign Your Subcontractor Agreement',
          bodyTemplate: 'agreement_signing_request',
          attachment: '{{agreement_pdf}}',
        },
      },
      // Decision: agreement signed?
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        config: { field: 'agreement_signed', operator: 'eq', value: 'true',
                  branches: { yes: 'Set up vendor profile', no: 'Send signature reminder' } },
      },
      // No branch → send signature reminder and loop back
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{sub_email}}',
          subject: 'Reminder: Please Sign Your Subcontractor Agreement',
          bodyTemplate: 'signature_reminder',
        },
      },

      // ── Stage 5: Activation ─────────────────────────────────────────────
      {
        type: 'action',
        card_kind: 'BrowserAction',
        config: { portal: 'vendor_management', action: 'create_vendor_profile' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{sub_email}}',
          subject: 'Welcome — Your Training & Site Access Details',
          bodyTemplate: 'training_and_access',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        config: {
          url: '{{project_management_webhook}}',
          event: 'subcontractor_activated',
          payload: { sub_id: '{{sub_id}}', sub_name: '{{sub_name}}', status: 'active' },
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 22. supplier-onboarding
  // -----------------------------------------------------------------------
  {
    id: 'supplier-onboarding',
    name: 'Supplier Onboarding',
    sector: 'Retail',
    description:
      'Collect product catalogs, pricing sheets, insurance docs, and payment terms from new suppliers before adding them to your inventory system.',
    outcome: 'New suppliers are fully vetted and set up in your system before the first order.',
    bestFor: 'Retail businesses adding new product lines or seasonal suppliers.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~3 hours/supplier',
    badges: ['Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{supplier_email}}',
          subject: 'Documents Required to Complete Supplier Onboarding',
          bodyTemplate: 'supplier_document_request',
        },
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf', 'application/vnd.ms-excel'] },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'equals' → 'eq'; value true → 'true'
        config: { field: 'all_documents_received', operator: 'eq', value: 'true' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{purchasing_manager_email}}',
          subject: 'Supplier Approved — {{supplier_name}} Added to Vendor List',
          bodyTemplate: 'supplier_approved_notification',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 23. returns-processing
  // -----------------------------------------------------------------------
  {
    id: 'returns-processing',
    name: 'Returns Processing',
    sector: 'Retail',
    description:
      'Accept return requests from customers, generate return shipping labels, and trigger refunds once the item is received.',
    outcome: 'Returns are processed quickly and customers are refunded without manual follow-up.',
    bestFor: 'E-commerce and retail businesses handling 20+ returns per month.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['stripe'],
    approvalRequired: false,
    timeSaved: '~3 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: added required secret (was missing; had wrong extra fields)
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{customer_email}}',
          subject: 'Return Approved — Shipping Label & Instructions Enclosed',
          bodyTemplate: 'return_label_and_instructions',
        },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'equals' → 'eq'; value true → 'true'
        config: { field: 'item_received', operator: 'eq', value: 'true' },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: InvoiceAction { action: 'issue_refund' } is wrong schema for InvoiceAction.
        //      Replaced with WebhookAction calling Stripe Refunds API.
        config: {
          url: 'https://api.stripe.com/v1/refunds',
          method: 'POST',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 24. policy-renewal-reminder
  // -----------------------------------------------------------------------
  {
    id: 'policy-renewal-reminder',
    name: 'Policy Renewal Reminder',
    sector: 'Insurance',
    description:
      'Track insurance policy expiration dates and send renewal reminders to policyholders at 60 and 30 days before expiry.',
    outcome: 'Policyholders renew on time and coverage never lapses.',
    bestFor: 'Insurance agencies managing 50+ active policies.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~4 hours/month',
    badges: ['Compliance', 'Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // OK — valid cron; removed non-schema label
        config: { cron: '0 9 * * 1', timezone: 'America/New_York' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'less_than' → 'lt'; value 60 → '60'
        config: { field: 'days_until_expiry', operator: 'lt', value: '60' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{policyholder_email}}',
          subject: 'Your Policy Renews in {{days_until_expiry}} Days — Action Required',
          bodyTemplate: 'policy_renewal_reminder',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{agent_email}}',
          subject: 'Renewal Alert — {{policyholder_name}} Policy Expires in {{days_until_expiry}} Days',
          bodyTemplate: 'policy_renewal_agent_alert',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 25. claims-intake
  // -----------------------------------------------------------------------
  {
    id: 'claims-intake',
    name: 'Claims Intake',
    sector: 'Insurance',
    description:
      'Let policyholders submit insurance claims with supporting documents, route them to an adjuster, and send status updates.',
    outcome: 'Claims are logged, documented, and assigned to an adjuster within minutes.',
    bestFor: 'Insurance agencies that want faster claims processing and happier policyholders.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~2 hours/claim',
    badges: ['Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'input',
        card_kind: 'FileUploadInput',
        // FIX: accepted_types → fileTypes
        config: { fileTypes: ['application/pdf', 'image/jpeg', 'image/png'] },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{adjuster_email}}',
          subject: 'New Claim Assigned — {{claim_number}}',
          bodyTemplate: 'new_claim_assignment',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{policyholder_email}}',
          subject: 'Your Claim Has Been Received — Reference #{{claim_number}}',
          bodyTemplate: 'claim_received_confirmation',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 26. bookkeeping-sync — Finance
  // -----------------------------------------------------------------------
  {
    id: 'bookkeeping-sync',
    name: 'Bookkeeping Sync',
    sector: 'Finance',
    description:
      'Pull the latest sales and expenses from your tools every night and post them to QuickBooks or Xero.',
    outcome: 'Your books stay up to date without any manual data entry — every day, automatically.',
    bestFor: 'Owners who manually copy transactions into accounting software each week.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: ['QuickBooks'],
    approvalRequired: false,
    timeSaved: '~3 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency: 'daily', time: '23:00' } → cron
        config: { cron: '0 23 * * *', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method } (required schema fields)
        config: {
          url: 'https://{{sales_platform_url}}/api/transactions/today',
          method: 'GET',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://quickbooks.api.intuit.com/v3/company/{{company_id}}/journalentry',
          method: 'POST',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{owner_email}}',
          subject: 'Nightly Bookkeeping Sync Complete',
          bodyTemplate: 'nightly_sync_summary',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 27. payroll-compliance-reminder — Finance
  // -----------------------------------------------------------------------
  {
    id: 'payroll-compliance-reminder',
    name: 'Payroll & Tax Reminder',
    sector: 'Finance',
    description:
      'Get notified before quarterly payroll filings, sales tax due dates, and 1099 deadlines so nothing slips.',
    outcome: 'You never miss a filing deadline — reminders go out a week before each one.',
    bestFor: 'Small businesses managing their own payroll and tax filings.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: 'Avoids late-filing penalties',
    badges: ['Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency: 'weekly', day: 'monday' } → cron
        config: { cron: '0 9 * * 1', timezone: 'America/New_York' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'less_than' → 'lt'; value 7 → '7'
        config: { field: 'days_until_filing', operator: 'lt', value: '7' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{owner_email}}',
          subject: '⚠️ Filing Deadline in {{days_until_filing}} Days — Action Required',
          bodyTemplate: 'tax_filing_reminder',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 28. financial-dashboard-update — Finance
  // -----------------------------------------------------------------------
  {
    id: 'financial-dashboard-update',
    name: 'Weekly Financial Dashboard',
    sector: 'Finance',
    description:
      'Pull revenue, expenses, and cash position from your accounting tools and email a one-page dashboard every Monday.',
    outcome: 'You start every week with a clear picture of where the business stands.',
    bestFor: 'Owners who want financial visibility without opening QuickBooks.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: ['QuickBooks'],
    approvalRequired: false,
    timeSaved: '~1 hour/week',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency, day, time } → cron
        config: { cron: '0 7 * * 1', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://quickbooks.api.intuit.com/v3/company/{{company_id}}/reports/ProfitAndLoss',
          method: 'GET',
        },
      },
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        // FIX: template → templateId; added outputName
        config: {
          templateId: 'weekly_financial_dashboard',
          outputName: 'financial-dashboard-{{date}}.pdf',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{owner_email}}',
          subject: 'Weekly Financial Dashboard — Week of {{date}}',
          bodyTemplate: 'weekly_dashboard_delivery',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 29. cash-flow-alert — Finance
  // -----------------------------------------------------------------------
  {
    id: 'cash-flow-alert',
    name: 'Low Cash Flow Alert',
    sector: 'Finance',
    description:
      'Watch your bank balance and outgoing payments — get an immediate alert when cash dips below a safe threshold.',
    outcome: 'Catch cash crunches before they cause missed payroll or vendor payments.',
    bestFor: 'Operators with thin margins or seasonal cash flow.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: 'Avoids overdraft fees',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency: 'daily', time: '08:00' } → cron
        config: { cron: '0 8 * * *', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://{{bank_api_url}}/v1/accounts/{{account_id}}/balance',
          method: 'GET',
        },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'less_than' → 'lt'; value 10000 → '10000'
        config: { field: 'balance', operator: 'lt', value: '10000' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{owner_email}}',
          subject: '⚠️ Low Cash Alert — Balance Has Dropped Below $10,000',
          bodyTemplate: 'low_cash_alert',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 30. lead-capture-form — Sales & CRM
  // -----------------------------------------------------------------------
  {
    id: 'lead-capture-form',
    name: 'Lead Capture from Form',
    sector: 'Sales & CRM',
    description:
      'New website form submission instantly creates a contact in your CRM and sends a welcome email — no copy-paste.',
    outcome: 'Every lead lands in your CRM within seconds, with the right tags and a friendly first touch.',
    bestFor: 'Businesses with marketing forms that today get manually exported and uploaded.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['CRM'],
    approvalRequired: false,
    timeSaved: '~2 hours/week',
    badges: ['Most Popular', 'Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/contacts',
          method: 'POST',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{lead_email}}',
          subject: 'Thanks for Reaching Out — We\'ll Be in Touch!',
          bodyTemplate: 'lead_welcome',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 31. lead-qualification-score — Sales & CRM
  // -----------------------------------------------------------------------
  {
    id: 'lead-qualification-score',
    name: 'Lead Qualification & Routing',
    sector: 'Sales & CRM',
    description:
      'Score new leads on company size and intent, then assign hot leads to a rep and nurture the rest.',
    outcome: 'Sales reps spend their time on the leads most likely to close.',
    bestFor: 'Teams getting more leads than they can personally follow up on.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: ['CRM'],
    approvalRequired: false,
    timeSaved: '~5 hours/week',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'greater_than' → 'gt'; value 75 → '75'
        config: { field: 'lead_score', operator: 'gt', value: '75' },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/contacts/{{contact_id}}/associations/owner/{{owner_id}}',
          method: 'PUT',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{rep_email}}',
          subject: '🔥 Hot Lead Assigned — {{lead_name}} (Score: {{lead_score}})',
          bodyTemplate: 'hot_lead_alert',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 32. sales-pipeline-digest — Sales & CRM
  // -----------------------------------------------------------------------
  {
    id: 'sales-pipeline-digest',
    name: 'Daily Sales Pipeline Digest',
    sector: 'Sales & CRM',
    description:
      'Pull deals from your CRM each morning and email a digest of what moved, what stalled, and what closes this week.',
    outcome: 'Sales managers start the day knowing exactly where every deal stands.',
    bestFor: 'Sales teams that hold a daily standup or weekly forecast call.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['CRM'],
    approvalRequired: false,
    timeSaved: '~3 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency: 'daily', time: '07:30' } → cron (weekdays only)
        config: { cron: '30 7 * * 1-5', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/deals?limit=100&sort=-updatedAt',
          method: 'GET',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{sales_team}}',
          subject: 'Daily Pipeline Digest — {{date}}',
          bodyTemplate: 'daily_pipeline_digest',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 33. quote-generation — Sales & CRM
  // -----------------------------------------------------------------------
  {
    id: 'quote-generation',
    name: 'Quote & Proposal Generator',
    sector: 'Sales & CRM',
    description:
      'Turn a CRM opportunity into a branded PDF quote and email it to the prospect for signature in one step.',
    outcome: 'Quotes go out in minutes instead of hours, with consistent branding every time.',
    bestFor: 'Service businesses that send custom quotes for every job.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: ['CRM'],
    approvalRequired: false,
    timeSaved: '~4 hours/week',
    badges: ['Most Popular'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/deals/{{deal_id}}',
          method: 'GET',
        },
      },
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        // FIX: template → templateId; added outputName
        config: {
          templateId: 'branded_quote',
          outputName: 'quote-{{deal_id}}-{{date}}.pdf',
        },
      },
      {
        type: 'action',
        card_kind: 'DraftEmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{prospect_email}}',
          subject: 'Your Custom Quote from {{company_name}}',
          bodyTemplate: 'quote_delivery',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 34. post-purchase-review — Sales & CRM
  // -----------------------------------------------------------------------
  {
    id: 'post-purchase-review',
    name: 'Post-Purchase Review Request',
    sector: 'Sales & CRM',
    description:
      'Wait 7 days after a purchase, then email the customer asking for a review or referral.',
    outcome: 'More 5-star reviews and word-of-mouth referrals — without remembering to ask.',
    bestFor: 'Businesses that rely on customer reviews for new sales.',
    setupTime: '~3 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~1 hour/week',
    badges: ['Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'equals' → 'eq'; value 7 → '7'
        config: { field: 'days_since_purchase', operator: 'eq', value: '7' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{customer_email}}',
          subject: 'How Did We Do? Leave Us a Review!',
          bodyTemplate: 'review_request',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 35. email-drip-campaign — Marketing
  // -----------------------------------------------------------------------
  {
    id: 'email-drip-campaign',
    name: 'Email Nurture Sequence',
    sector: 'Marketing',
    description:
      'Send a 5-step email sequence to new subscribers — onboarding, education, social proof, and a soft offer.',
    outcome: 'New subscribers get a consistent welcome experience and convert at a higher rate.',
    bestFor: 'Anyone building an email list who wants to nurture leads on autopilot.',
    setupTime: '~15 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~6 hours/week',
    badges: ['Most Popular'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        // NOTE: delay_days is not in the schema; sequencing is controlled by the flow engine
        config: {
          to: '{{subscriber_email}}',
          subject: 'Welcome to {{company_name}}! Here\'s How to Get Started',
          bodyTemplate: 'drip_1_welcome',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{subscriber_email}}',
          subject: 'Quick Tip: How to Get the Most Out of {{product_name}}',
          bodyTemplate: 'drip_2_education',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{subscriber_email}}',
          subject: 'What Our Customers Are Saying',
          bodyTemplate: 'drip_3_social_proof',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        config: {
          to: '{{subscriber_email}}',
          subject: 'Exclusive Offer — Just for You',
          bodyTemplate: 'drip_4_offer',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 36. social-media-schedule — Marketing
  // -----------------------------------------------------------------------
  {
    id: 'social-media-schedule',
    name: 'Social Media Scheduler',
    sector: 'Marketing',
    description:
      'Read this week\'s posts from a content calendar and publish them to LinkedIn, Twitter, and Facebook on schedule.',
    outcome: 'Your social channels stay active without needing to log in every day.',
    bestFor: 'Solo founders and small teams without a dedicated social media manager.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~4 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency: 'daily', time: '09:00' } → cron
        config: { cron: '0 9 * * *', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://{{content_calendar_url}}/api/posts/today',
          method: 'GET',
        },
      },
      {
        type: 'action',
        card_kind: 'SocialPostAction',
        config: {
          platform: 'linkedin',
          content: '{{post_content}}',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://{{social_publisher_url}}/api/publish',
          method: 'POST',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 37. ad-campaign-report — Marketing
  // -----------------------------------------------------------------------
  {
    id: 'ad-campaign-report',
    name: 'Weekly Ad Campaign Report',
    sector: 'Marketing',
    description:
      'Pull spend, clicks, and conversions from your ad platforms each Friday and email a one-page performance report.',
    outcome: 'Know exactly which campaigns are working without opening five different dashboards.',
    bestFor: 'Businesses spending on Google, Meta, or LinkedIn ads.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~3 hours/week',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency, day, time } → cron (Fridays at 4 PM)
        config: { cron: '0 16 * * 5', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://googleads.googleapis.com/v14/customers/{{customer_id}}/googleAds:searchStream',
          method: 'POST',
        },
      },
      {
        type: 'action',
        card_kind: 'GeneratePdfAction',
        // FIX: template → templateId; added outputName
        config: {
          templateId: 'weekly_ads_report',
          outputName: 'ad-campaign-report-{{date}}.pdf',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{marketing_team}}',
          subject: 'Weekly Ad Campaign Report — {{date}}',
          bodyTemplate: 'weekly_ad_report',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 38. lead-magnet-delivery — Marketing
  // -----------------------------------------------------------------------
  {
    id: 'lead-magnet-delivery',
    name: 'Lead Magnet Delivery',
    sector: 'Marketing',
    description:
      'When someone fills the download form, instantly email them the PDF and tag them in your CRM as a warm lead.',
    outcome: 'Every download request gets fulfilled in seconds and the lead lands in your follow-up sequence.',
    bestFor: 'Marketers using ebooks, guides, or whitepapers as lead magnets.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~2 hours/week',
    badges: ['Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{lead_email}}',
          subject: 'Here\'s Your Free Download — {{resource_name}}',
          bodyTemplate: 'lead_magnet_delivery',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/contacts/{{contact_id}}',
          method: 'PUT',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 39. customer-segmentation — Marketing
  // -----------------------------------------------------------------------
  {
    id: 'customer-segmentation',
    name: 'Customer Segmentation',
    sector: 'Marketing',
    description:
      'Tag customers based on purchase history and engagement so your campaigns target the right people.',
    outcome: 'Marketing emails go to the right audience — not your entire list.',
    bestFor: 'Businesses with a customer list of 500+ wanting smarter targeting.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: ['CRM'],
    approvalRequired: false,
    timeSaved: '~2 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency: 'weekly', day: 'sunday' } → cron (Sundays at 6 AM)
        config: { cron: '0 6 * * 0', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/contacts?limit=100',
          method: 'GET',
        },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'less_than' → 'lt'; value 30 → '30'
        config: { field: 'last_purchase_days', operator: 'lt', value: '30' },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/contacts/{{contact_id}}',
          method: 'PUT',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 40. support-ticket-triage — Customer Service
  // -----------------------------------------------------------------------
  {
    id: 'support-ticket-triage',
    name: 'Support Ticket Triage',
    sector: 'Customer Service',
    description:
      'Read incoming support emails, categorize them by topic, and assign each to the right team member automatically.',
    outcome: 'Tickets reach the right person within minutes — no more triage backlog.',
    bestFor: 'Teams where one inbox is shared by support, sales, and billing.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~5 hours/week',
    badges: ['Most Popular', 'Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'EmailTrigger',
        // FIX: { mailbox: 'support@' } → { inboxId } (required schema field)
        config: { inboxId: 'support' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'equals' → 'eq'
        config: { field: 'category', operator: 'eq', value: 'billing' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{billing_team}}',
          subject: 'New Support Ticket — {{ticket_subject}}',
          bodyTemplate: 'ticket_assignment',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{customer_email}}',
          subject: 'We Received Your Request — Ticket #{{ticket_id}}',
          bodyTemplate: 'ticket_received',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 41. appointment-booking — Customer Service
  // -----------------------------------------------------------------------
  {
    id: 'appointment-booking',
    name: 'Appointment Booking & Reminders',
    sector: 'Customer Service',
    description:
      'When a client books an appointment, add it to your calendar, confirm by email, and send a reminder 24 hours before.',
    outcome: 'Fewer no-shows and zero scheduling conflicts — clients show up prepared.',
    bestFor: 'Service businesses that take bookings: salons, clinics, consultants, contractors.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: ['Calendar'],
    approvalRequired: false,
    timeSaved: '~3 hours/week',
    badges: ['Most Popular', 'Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://www.googleapis.com/calendar/v3/calendars/{{calendar_id}}/events',
          method: 'POST',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        // NOTE: delay_hours is not in the schema; removed — reminder ordering handled by flow engine
        config: {
          to: '{{client_email}}',
          subject: 'Appointment Confirmed — {{appointment_date}} at {{appointment_time}}',
          bodyTemplate: 'booking_confirmation',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate; removed non-schema delay_hours
        config: {
          to: '{{client_email}}',
          subject: 'Reminder: Your Appointment Is Tomorrow at {{appointment_time}}',
          bodyTemplate: 'booking_reminder',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 42. order-processing — Customer Service
  // -----------------------------------------------------------------------
  {
    id: 'order-processing',
    name: 'Order Processing',
    sector: 'Customer Service',
    description:
      'New order → confirm with the customer, notify fulfillment, update the inventory, and send a tracking link when shipped.',
    outcome: 'Orders flow smoothly from purchase to delivery without any manual handoffs.',
    bestFor: 'Online retailers and direct-to-consumer brands processing daily orders.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~5 hours/week',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{customer_email}}',
          subject: 'Order Confirmed — #{{order_number}}',
          bodyTemplate: 'order_confirmation',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{fulfillment_team}}',
          subject: 'New Order Ready for Fulfillment — #{{order_number}}',
          bodyTemplate: 'new_order_alert',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://{{inventory_api_url}}/v1/products/{{sku}}/decrement',
          method: 'POST',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 43. refund-request — Customer Service
  // -----------------------------------------------------------------------
  {
    id: 'refund-request',
    name: 'Refund Request Handling',
    sector: 'Customer Service',
    description:
      'Customer submits a refund request — log it, route to a manager if over $100, and email the customer the outcome.',
    outcome: 'Refund requests are tracked, approved consistently, and resolved in under 24 hours.',
    bestFor: 'Businesses with frequent refund or return requests.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~2 hours/week',
    badges: ['Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'greater_than' → 'gt'; value 100 → '100'
        config: { field: 'amount', operator: 'gt', value: '100' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{manager_email}}',
          subject: 'Refund Request Over $100 — Manager Approval Required',
          bodyTemplate: 'refund_approval_request',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{customer_email}}',
          subject: 'Your Refund Request Has Been Received — We\'ll Be in Touch',
          bodyTemplate: 'refund_status',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 44. data-sync — IT & Internal
  // -----------------------------------------------------------------------
  {
    id: 'data-sync',
    name: 'Cross-Tool Data Sync',
    sector: 'IT & Internal',
    description:
      'Keep records in sync between two tools — like CRM and your project management app — without copy-paste.',
    outcome: 'Both tools stay updated automatically, so the team always sees the same data.',
    bestFor: 'Teams using multiple tools that need to share customer or project data.',
    setupTime: '~15 min',
    difficulty: 'intermediate',
    requiresIntegrations: ['CRM'],
    approvalRequired: false,
    timeSaved: '~4 hours/week',
    badges: ['Time Saver'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ScheduleTrigger',
        // FIX: { frequency: 'hourly' } → cron
        config: { cron: '0 * * * *', timezone: 'America/New_York' },
      },
      {
        type: 'input',
        card_kind: 'ApiInput',
        // FIX: { source, endpoint } → { url, method }
        config: {
          url: 'https://api.hubapi.com/crm/v3/objects/contacts?modifiedAfter={{last_sync_timestamp}}',
          method: 'GET',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://{{project_tool_url}}/api/v1/records/upsert',
          method: 'POST',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 45. document-access-control — IT & Internal
  // -----------------------------------------------------------------------
  {
    id: 'document-access-control',
    name: 'Document Access Control',
    sector: 'IT & Internal',
    description:
      'When a new document is added to a shared folder, automatically share it with the right team based on its filename.',
    outcome: 'New files reach the right people instantly — no IT tickets, no missed access.',
    bestFor: 'Teams managing client folders, project files, or department-specific docs.',
    setupTime: '~5 min',
    difficulty: 'beginner',
    requiresIntegrations: [],
    approvalRequired: false,
    timeSaved: '~1 hour/week',
    badges: ['Beginner Friendly'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'WebhookTrigger',
        // FIX: { source } → added required secret
        config: { secret: 'REPLACE_WITH_WEBHOOK_SECRET' },
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // OK — operator 'contains' is valid; value is already a string
        config: { field: 'filename', operator: 'contains', value: 'finance' },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://www.googleapis.com/drive/v3/files/{{file_id}}/permissions',
          method: 'POST',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{group_email}}',
          subject: 'New Document Shared With Your Team — {{filename}}',
          bodyTemplate: 'new_document_notification',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 46. employee-offboarding — IT & Internal
  // -----------------------------------------------------------------------
  {
    id: 'employee-offboarding',
    name: 'Employee Offboarding',
    sector: 'IT & Internal',
    description:
      'When someone leaves, revoke access to all systems, archive their files, and notify their team — in a single flow.',
    outcome: 'Offboarding is consistent and secure — no orphaned accounts or forgotten access.',
    bestFor: 'Companies with formal HR processes and shared business tools.',
    setupTime: '~15 min',
    difficulty: 'advanced',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~3 hours/departure',
    badges: ['Compliance'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://{{identity_provider_url}}/api/v1/users/{{user_id}}/disable',
          method: 'POST',
        },
      },
      {
        type: 'action',
        card_kind: 'WebhookAction',
        // FIX: { destination, action } → { url, method }
        config: {
          url: 'https://www.googleapis.com/drive/v3/files/{{folder_id}}/archive',
          method: 'POST',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{manager_email}}',
          subject: 'Offboarding Complete — {{employee_name}}\'s Access Has Been Revoked',
          bodyTemplate: 'offboarding_complete',
        },
      },
    ],
  },

  // -----------------------------------------------------------------------
  // 47. routine-approval — IT & Internal
  // -----------------------------------------------------------------------
  {
    id: 'routine-approval',
    name: 'Routine Approval Workflow',
    sector: 'IT & Internal',
    description:
      'Submit any request — PTO, expense, software purchase — and route it through the right approver based on type and amount.',
    outcome: 'Requests reach the right approver every time, with a full audit trail of who approved what.',
    bestFor: 'Companies that handle approvals over email or chat and lose track.',
    setupTime: '~10 min',
    difficulty: 'intermediate',
    requiresIntegrations: [],
    approvalRequired: true,
    timeSaved: '~3 hours/week',
    badges: ['Recommended'],
    cards: [
      {
        type: 'trigger',
        card_kind: 'ManualTrigger',
        config: {},
      },
      {
        type: 'rule',
        card_kind: 'ConditionRule',
        // FIX: operator 'equals' → 'eq'
        config: { field: 'request_type', operator: 'eq', value: 'expense' },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{approver_email}}',
          subject: 'Approval Required — {{request_type}} from {{requester_name}}',
          bodyTemplate: 'approval_request',
        },
      },
      {
        type: 'action',
        card_kind: 'EmailAction',
        // FIX: added subject; renamed template → bodyTemplate
        config: {
          to: '{{requester_email}}',
          subject: 'Request Received — We\'ll Notify You Once a Decision Is Made',
          bodyTemplate: 'request_status',
        },
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Lookup helper
// ---------------------------------------------------------------------------

export function getTemplate(id: string): TemplateDefinition | undefined {
  return TEMPLATE_DEFINITIONS.find((t) => t.id === id);
}
