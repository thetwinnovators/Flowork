// src/lib/scenario/definitions.ts

import type { Scenario } from './types'

export const SCENARIOS: Scenario[] = [

  // ── 1. Invoice overdue — no reminder sent ──────────────────────────────────
  {
    id:          'invoice-overdue-reminder',
    title:       'Invoice becomes overdue — no payment reminder has been sent',
    description: 'Simulates the full automation chain when an invoice goes overdue: persistence, event emission, channel-aware reminder dispatch, and graph update.',
    outcome:     'Reminder sent via email (client preference match). Activity logged. Follow-up escalation scheduled if unpaid in 7 days.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'User opens invoice #1042 for Maple Financial',
        detail:  'Invoice #1042 ($8,400) has been unpaid for 14 days. Status: overdue. No reminder has been sent.',
      },
      {
        id: 's2', type: 'persist', delayMs: 600,
        label:   'Invoice status written → overdue',
        detail:  'Record updated in persistent storage with overdue flag and days_overdue counter.',
        payload: 'invoices: { id: "inv-1042", status: "overdue", days_overdue: 14, amount: 8400, client_id: "maple-financial", tenant_id: "wks-001" }',
      },
      {
        id: 's3', type: 'event_emit', delayMs: 500,
        label:   'invoice.status_changed event emitted',
        detail:  'Domain event broadcast to the automation bus. All subscribed workflows receive the signal.',
        payload: '{ invoiceId: "inv-1042", from: "pending", to: "overdue", clientId: "maple-financial", amount: 8400 }',
      },
      {
        id: 's4', type: 'workflow_trigger', delayMs: 700,
        label:   'Payment Reminder Sequence triggered',
        detail:  'Trigger matched: invoice.status_changed → overdue. Flow: "Payment Reminder Sequence v3" activated.',
      },
      {
        id: 's5', type: 'automation_decision', delayMs: 900,
        label:   'Flowerk checks client communication preference',
        detail:  'Memory pattern matched: Maple Financial responds to email within 48h (confidence: 0.91, 12 prior instances). Channel selected: email.',
      },
      {
        id: 's6', type: 'permission_check', delayMs: 500,
        label:   'Permission scope checked for reminder dispatch',
        detail:  'Risk level: low. Standing permission: allow_for_workflow. Result: auto-approved — no interruption required.',
        requiresPermission: false,
      },
      {
        id: 's7', type: 'graph_update', delayMs: 700,
        label:   'Knowledge graph updated: invoice → client edge',
        detail:  'Edge added: invoice:inv-1042 → client:maple-financial (type: overdue_on). Node updated: payment_pattern (confidence +0.05, last_event: overdue).',
      },
      {
        id: 's8', type: 'persist', delayMs: 600,
        label:   'Reminder record written to storage',
        detail:  'Reminder saved and linked to invoice and client for full traceability.',
        payload: 'reminders: { invoice_id: "inv-1042", channel: "email", status: "sent", sent_at: now(), client_id: "maple-financial" }',
      },
      {
        id: 's9', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: overdue reminder sent',
        detail:  '"Flowerk sent payment reminder to Maple Financial for invoice #1042 ($8,400)." Visible in client and invoice timelines.',
      },
      {
        id: 's10', type: 'complete', delayMs: 600,
        label:   'Payment Reminder Sequence completed',
        detail:  'Status: completed successfully. Follow-up: if unpaid after 7 days, 2nd reminder triggered automatically.',
      },
    ],
  },

  // ── 2. Project task approved — downstream workflow triggered ───────────────
  {
    id:          'task-approved-downstream',
    title:       'Project task approved — downstream workflow and stage advance triggered',
    description: 'Simulates a task approval by a team member that unblocks a project stage, triggers the next workflow, and notifies compliance.',
    outcome:     'Project advanced to Permit Filing stage. Compliance notified. Approval traced to the knowledge graph.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'Sofia Morales approves "Foundation Inspection Sign-Off" task',
        detail:  'Task was the final blocker on the Riverside Construction project before the Permit Filing stage could begin.',
      },
      {
        id: 's2', type: 'persist', delayMs: 600,
        label:   'Task status updated → approved',
        detail:  'Approval persisted with full attribution.',
        payload: 'tasks: { id: "task-1091", status: "approved", approved_by: "sofia-morales", approved_at: now(), project_id: "proj-riverside" }',
      },
      {
        id: 's3', type: 'event_emit', delayMs: 500,
        label:   'task.approved event emitted',
        detail:  'Domain event broadcast to all subscribed automations and project listeners.',
        payload: '{ taskId: "task-1091", projectId: "proj-riverside", approvedBy: "sofia.morales", stage: "foundation_inspection" }',
      },
      {
        id: 's4', type: 'graph_update', delayMs: 700,
        label:   'Approval edge written to knowledge graph',
        detail:  'Edges added: sofia-morales → task-1091 (approved_by). project-riverside → stage:permit_filing (unblocked_by: task-1091).',
      },
      {
        id: 's5', type: 'automation_decision', delayMs: 900,
        label:   'Project Progression workflow evaluates next stage',
        detail:  'All blocking tasks for Foundation Inspection stage are approved. Next stage: Permit Filing. Continuation decision: proceed.',
      },
      {
        id: 's6', type: 'permission_check', delayMs: 500,
        label:   'Low-risk stage advance checked',
        detail:  'Risk level: low. Scope: allow_for_workflow. Result: auto-approved — progression continues without interruption.',
        requiresPermission: false,
      },
      {
        id: 's7', type: 'persist', delayMs: 600,
        label:   'Project stage updated → Permit Filing',
        detail:  'Project record updated in storage with new active stage and timestamp.',
        payload: 'projects: { id: "proj-riverside", active_stage: "permit_filing", stage_updated_at: now(), previous_stage: "foundation_inspection" }',
      },
      {
        id: 's8', type: 'workflow_trigger', delayMs: 700,
        label:   'Permit Filing workflow triggered',
        detail:  'Trigger: project.stage_changed → permit_filing. Flow: "Permit Filing Automation v2" activated.',
      },
      {
        id: 's9', type: 'system_request', delayMs: 600,
        label:   'Compliance checklist assigned to James Park',
        detail:  'System request created: "Permit Filing checklist for Riverside Construction — assigned to Compliance (James Park)."',
      },
      {
        id: 's10', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: project stage advanced',
        detail:  '"Project moved to Permit Filing stage · Approval by Sofia Morales unlocked progression." Visible in project and client timelines.',
      },
      {
        id: 's11', type: 'complete', delayMs: 600,
        label:   'Downstream workflow advanced successfully',
        detail:  'Status: completed. Project is now in Permit Filing. Compliance team notified. Approval trail recorded in knowledge graph.',
      },
    ],
  },

  // ── 3. Compliance document deadline missed ─────────────────────────────────
  {
    id:          'compliance-deadline-missed',
    title:       'Compliance document deadline missed — escalation triggered',
    description: 'Simulates what happens when a client misses their document submission deadline — escalation logic fires and a system request gates the next action.',
    outcome:     'Compliance score updated in graph. System request created for approval before external escalation. Automation paused pending decision.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'Scheduled check: document deadline passed for Riverside Construction',
        detail:  '3 required documents (W-9, Certificate of Insurance, Trade License) still missing. Deadline passed 7 days ago.',
      },
      {
        id: 's2', type: 'persist', delayMs: 600,
        label:   'Document request flagged → escalated',
        detail:  'Record updated with escalation status and overdue duration.',
        payload: 'doc_collection_requests: { id: "dcr-0291", status: "escalated", deadline_missed: true, days_overdue: 7, client_id: "riverside-construction" }',
      },
      {
        id: 's3', type: 'event_emit', delayMs: 500,
        label:   'document.deadline_missed event emitted',
        detail:  'Event broadcast with full document list and client context.',
        payload: '{ requestId: "dcr-0291", clientId: "riverside-construction", missing: ["W-9", "COI", "Trade License"], daysOverdue: 7 }',
      },
      {
        id: 's4', type: 'automation_decision', delayMs: 900,
        label:   'Flowerk checks escalation history for this client',
        detail:  'Memory query: Riverside Construction has missed document deadlines 2 times in the past 6 months. Escalation threshold reached.',
      },
      {
        id: 's5', type: 'graph_update', delayMs: 700,
        label:   'Client compliance score updated in knowledge graph',
        detail:  'Node updated: client:riverside-construction → compliance_score (0.42, was 0.61). Edge added: deadline_missed (3rd occurrence).',
      },
      {
        id: 's6', type: 'permission_check', delayMs: 600,
        label:   'Medium-risk external escalation: permission gate activated',
        detail:  'Risk level: medium. Scope: ask_every_time. No standing permission found for external escalation. System request required.',
        requiresPermission: false,
      },
      {
        id: 's7', type: 'system_request', delayMs: 700,
        label:   'System request created: approve phone follow-up?',
        detail:  '"Document deadline missed for the 3rd time. Flowerk recommends a direct call to Riverside Construction to collect W-9 and COI. Approve?"',
      },
      {
        id: 's8', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: compliance escalation pending',
        detail:  '"Document submission deadline missed by Riverside Construction. Escalation awaiting your approval before Flowerk contacts the client."',
      },
      {
        id: 's9', type: 'complete', delayMs: 600,
        label:   'Scenario paused at permission gate',
        detail:  'Status: paused — automation held. Approve the system request in Workspaces to allow Flowerk to contact the client and continue.',
      },
    ],
  },

  // ── 4. Workflow fails repeatedly ───────────────────────────────────────────
  {
    id:          'workflow-repeated-failure',
    title:       'Workflow fails repeatedly for one client — system request generated',
    description: 'Simulates a payment reminder workflow hitting repeated email delivery failures, triggering Flowerk\'s failure escalation policy and channel-switch recommendation.',
    outcome:     'Workflow paused. System request created recommending channel switch. Trust score updated in graph.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'Payment reminder workflow runs for Miller & Sons Plumbing (3rd attempt)',
        detail:  'Invoice #1038 ($4,200) overdue 21 days. Two prior reminders returned email delivery failures. Third attempt executing now.',
      },
      {
        id: 's2', type: 'automation_decision', delayMs: 900,
        label:   'Flowerk evaluates email delivery failure pattern',
        detail:  'Email delivery failed 3 consecutive times. Inbox placement rate: 12%. Sender domain flagged by client mail server. Channel deemed unreliable.',
      },
      {
        id: 's3', type: 'persist', delayMs: 600,
        label:   'Job run recorded → failed',
        detail:  'Run record saved with failure reason and retry count for audit trail.',
        payload: 'job_runs: { id: "run-0841", workflow_id: "pay-reminder", status: "failed", retry_count: 3, failure_reason: "email_delivery_failed", client_id: "miller-sons" }',
      },
      {
        id: 's4', type: 'event_emit', delayMs: 500,
        label:   'workflow.repeated_failure event emitted',
        detail:  'Escalation event broadcast with failure count and affected entities.',
        payload: '{ workflowId: "pay-reminder", clientId: "miller-sons", failureCount: 3, invoiceId: "inv-1038", failureReason: "email_delivery_failed" }',
      },
      {
        id: 's5', type: 'graph_update', delayMs: 700,
        label:   'Workflow reliability signal updated in knowledge graph',
        detail:  'Edge updated: workflow-pay-reminder → client-miller-sons. Attribute: trust_score (0.41, was 0.78). Failure edge (3rd) added.',
      },
      {
        id: 's6', type: 'automation_decision', delayMs: 900,
        label:   'Escalation policy matched: 3+ consecutive failures',
        detail:  'Policy: consecutive_delivery_failures >= 3 → recommend channel switch. Evaluated channels: SMS, direct call, portal message.',
      },
      {
        id: 's7', type: 'system_request', delayMs: 700,
        label:   'System request: channel switch recommendation',
        detail:  '"Reminder emails to Miller & Sons Plumbing have failed 3 times (delivery issue). Flowerk recommends switching to phone call or SMS for invoice #1038."',
      },
      {
        id: 's8', type: 'persist', delayMs: 600,
        label:   'Workflow paused pending channel decision',
        detail:  'Flow status updated to paused until channel decision is made.',
        payload: 'flows: { id: "pay-reminder-miller", status: "paused", paused_reason: "repeated_delivery_failure", paused_at: now(), client_id: "miller-sons" }',
      },
      {
        id: 's9', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: workflow failure escalation',
        detail:  '"Payment reminder workflow failed 3 times for Miller & Sons Plumbing. Flowerk has paused the workflow — needs your decision on next contact method."',
      },
      {
        id: 's10', type: 'complete', delayMs: 600,
        label:   'Scenario complete — workflow paused',
        detail:  'Status: complete. System request visible in Workspaces. Workflow resumes when you choose a new channel or dismiss the escalation.',
      },
    ],
  },

  // ── 5. New invoice saved — full persistence + graph trace ──────────────────
  {
    id:          'invoice-created-full-trace',
    title:       'New invoice saved — full persistence trace, graph links, and approval gate',
    description: 'Simulates creating a high-value invoice and traces every write: persistence, event emission, graph edges, and the seeded-memory rule that requires owner approval for invoices over $10,000.',
    outcome:     'Invoice saved. Three graph edges written. Owner approval request created per business rule. Invoice held in draft until approved.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'User creates invoice #1048 — $15,500 for Sunrise Property Group',
        detail:  'Project: North Towers Renovation. Line items: Site supervision (8 days), Materials, Permit fees.',
      },
      {
        id: 's2', type: 'persist', delayMs: 600,
        label:   'Invoice header written to storage',
        detail:  'Invoice record created with full tenant, client, and project context.',
        payload: 'invoices: { id: "inv-1048", amount: 15500, status: "draft", client_id: "sunrise-property", project_id: "proj-north-towers", tenant_id: "wks-001", created_at: now() }',
      },
      {
        id: 's3', type: 'persist', delayMs: 500,
        label:   'Invoice line items written',
        detail:  '3 line item records inserted and linked to the invoice.',
        payload: 'invoice_line_items: [ { desc: "Site supervision", qty: 8, unit: 900, total: 7200 }, { desc: "Materials", total: 6800 }, { desc: "Permit fees", total: 1500 } ]',
      },
      {
        id: 's4', type: 'event_emit', delayMs: 500,
        label:   'invoice.created event emitted',
        detail:  'Domain event broadcast with invoice amount and linked entities for downstream automation.',
        payload: '{ invoiceId: "inv-1048", amount: 15500, clientId: "sunrise-property", projectId: "proj-north-towers", status: "draft" }',
      },
      {
        id: 's5', type: 'graph_update', delayMs: 800,
        label:   'Knowledge graph: 3 edges written for this invoice',
        detail:  'Edges added: inv-1048 → client:sunrise-property (billed_to). inv-1048 → project:proj-north-towers (belongs_to). inv-1048 → contact:david-chan (sent_to).',
      },
      {
        id: 's6', type: 'automation_decision', delayMs: 900,
        label:   'Seeded memory rule matched: invoices over $10,000 require owner approval',
        detail:  'Rule source: Seed Memory (status: validated, confidence: 1.0). Amount ($15,500) exceeds threshold ($10,000). Approval gate triggered.',
      },
      {
        id: 's7', type: 'permission_check', delayMs: 500,
        label:   'Workflow rule gate applied — owner approval required',
        detail:  'Permission mode: workflow_rule_gate (seeded). Sending blocked until owner approves. Risk level: high (external financial action).',
        requiresPermission: false,
      },
      {
        id: 's8', type: 'system_request', delayMs: 700,
        label:   'Approval request created: review before sending',
        detail:  '"Invoice #1048 for $15,500 is ready but requires your approval before it is sent to Sunrise Property Group (per your business rule)."',
      },
      {
        id: 's9', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: invoice created, approval pending',
        detail:  '"Invoice #1048 created for Sunrise Property Group ($15,500) — awaiting owner approval before delivery."',
      },
      {
        id: 's10', type: 'complete', delayMs: 600,
        label:   'Invoice saved — approval gate active',
        detail:  'Status: complete. Invoice stored as draft. Approve via the system request in Workspaces to release it for delivery to the client.',
      },
    ],
  },

  // ── 6. Maintenance request auto-routed ────────────────────────────────────────
  {
    id:          'maintenance-auto-routed',
    title:       'Routine maintenance request auto-routed — no approval needed',
    description: 'Simulates a standard maintenance request coming in and being automatically routed to the right vendor with zero manual steps.',
    outcome:     'Vendor notified, work order created, activity logged. Fully automated from intake to dispatch.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'Tenant submits maintenance request for Unit 4B',
        detail:  'Request: "Kitchen faucet leaking — minor." Submitted via tenant portal. Category: plumbing, priority: routine.',
      },
      {
        id: 's2', type: 'persist', delayMs: 600,
        label:   'Maintenance request record created',
        detail:  'Request saved with category, priority, and tenant context.',
        payload: 'maintenance_requests: { id: "maint-0441", unit: "4B", category: "plumbing", priority: "routine", status: "open", tenant_id: "wks-001" }',
      },
      {
        id: 's3', type: 'event_emit', delayMs: 500,
        label:   'maintenance.request_created event emitted',
        detail:  'Domain event broadcast. Vendor routing workflow is subscribed to this trigger.',
        payload: '{ requestId: "maint-0441", category: "plumbing", priority: "routine", unitId: "4B", buildingId: "bldg-22" }',
      },
      {
        id: 's4', type: 'automation_decision', delayMs: 900,
        label:   'Flowerk identifies preferred plumbing vendor',
        detail:  'Memory query: Fix-It Fast Plumbing handled 14 routine plumbing requests for this building (avg response: 4h). Preferred vendor match: confidence 0.94.',
      },
      {
        id: 's5', type: 'permission_check', delayMs: 500,
        label:   'Auto-route permission checked — low-risk routine work',
        detail:  'Risk level: low. Permission mode: allow_for_workflow. Vendor notification proceeds automatically — no interruption required.',
        requiresPermission: false,
      },
      {
        id: 's6', type: 'persist', delayMs: 600,
        label:   'Work order created and assigned to Fix-It Fast Plumbing',
        detail:  'Work order saved and linked to the maintenance request and vendor record.',
        payload: 'work_orders: { id: "wo-0441", request_id: "maint-0441", vendor_id: "fix-it-fast", status: "dispatched", dispatched_at: now() }',
      },
      {
        id: 's7', type: 'graph_update', delayMs: 700,
        label:   'Vendor assignment recorded in knowledge graph',
        detail:  'Edge added: maint-0441 → vendor:fix-it-fast (assigned_to). Vendor confidence score updated +0.02.',
      },
      {
        id: 's8', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: vendor dispatched',
        detail:  '"Flowerk auto-assigned plumbing repair in Unit 4B to Fix-It Fast Plumbing. Work order dispatched."',
      },
      {
        id: 's9', type: 'complete', delayMs: 600,
        label:   'Maintenance auto-routing completed — zero manual steps',
        detail:  'Status: complete. Vendor notified, work order live. No user action was required at any point.',
      },
    ],
  },

  // ── 7. Vendor payment flagged — approval required ──────────────────────────
  {
    id:          'vendor-payment-approval',
    title:       'Vendor payment exceeds auto-approve limit — approval required',
    description: 'Simulates a vendor invoice payment that exceeds the auto-approve threshold, triggering the permission gate before Flowerk proceeds.',
    outcome:     'Payment held. Approval request surfaced. Flowerk waits for explicit confirmation before releasing funds.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'Vendor invoice approved for payment — $7,800 to BuildRight Contractors',
        detail:  'Invoice VI-0092 approved by James Park. Amount: $7,800. Category: subcontractor payment.',
      },
      {
        id: 's2', type: 'automation_decision', delayMs: 900,
        label:   'Flowerk checks payment against auto-approve threshold',
        detail:  'Workspace rule: auto-approve vendor payments under $5,000. This payment is $7,800 — above threshold. Permission gate required.',
      },
      {
        id: 's3', type: 'persist', delayMs: 500,
        label:   'Payment job created — status: awaiting_approval',
        detail:  'Payment record written with a hold flag before any funds movement is attempted.',
        payload: 'payment_jobs: { id: "pj-0092", invoice_id: "vi-0092", amount: 7800, status: "awaiting_approval", vendor_id: "buildright", created_at: now() }',
      },
      {
        id: 's4', type: 'permission_check', delayMs: 700,
        label:   'High-value payment: explicit owner approval required',
        detail:  'Risk level: high. Amount ($7,800) exceeds auto-approve limit ($5,000). Scope: ask_every_time for payments above threshold. Automation stops here.',
        requiresPermission: true,
      },
      {
        id: 's5', type: 'persist', delayMs: 600,
        label:   'Payment approval recorded — funds queued for release',
        detail:  'Approval saved with timestamp and authorising user for full audit trail.',
        payload: 'payment_approvals: { id: "pa-0092", invoice_id: "vi-0092", approved_by: "owner", amount: 7800, approved_at: now() }',
      },
      {
        id: 's6', type: 'graph_update', delayMs: 700,
        label:   'Payment approval edge added to knowledge graph',
        detail:  'Edge added: payment-pa-0092 → vendor:buildright (paid_to). High-value approval pattern updated.',
      },
      {
        id: 's7', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: high-value payment approved',
        detail:  '"Payment of $7,800 to BuildRight Contractors approved by owner. Funds queued for release on next processing cycle."',
      },
      {
        id: 's8', type: 'complete', delayMs: 600,
        label:   'Vendor payment approved and queued',
        detail:  'Status: complete. Payment releases on next processing cycle. Full audit trail recorded.',
      },
    ],
  },

  // ── 8. Duplicate invoice detected — review required ───────────────────────
  {
    id:          'duplicate-invoice-review',
    title:       'Duplicate invoice detected — processing blocked pending review',
    description: 'Simulates Flowerk identifying a likely duplicate invoice from an existing vendor and pausing before any payment action is taken.',
    outcome:     'Invoice flagged and held. Flowerk stops and surfaces the issue rather than processing a duplicate payment.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'New invoice received from Atlas Electrical — $3,200',
        detail:  'Invoice INV-AE-0041 submitted for Riverside Construction. Auto-processing initiated.',
      },
      {
        id: 's2', type: 'automation_decision', delayMs: 900,
        label:   'Flowerk scans for duplicate signals',
        detail:  'Duplicate detection: INV-AE-0039 (same vendor, same amount, same project) processed 11 days ago. Similarity score: 0.97. Likely duplicate.',
      },
      {
        id: 's3', type: 'persist', delayMs: 500,
        label:   'Invoice flagged as potential duplicate',
        detail:  'Invoice record created with duplicate flag and reference to original.',
        payload: 'invoices: { id: "inv-ae-0041", status: "flagged", duplicate_of: "inv-ae-0039", flag_reason: "duplicate_detected", similarity_score: 0.97 }',
      },
      {
        id: 's4', type: 'graph_update', delayMs: 700,
        label:   'Duplicate edge written to knowledge graph',
        detail:  'Edge added: inv-ae-0041 → inv-ae-0039 (likely_duplicate_of). Vendor duplicate signal count incremented.',
      },
      {
        id: 's5', type: 'permission_check', delayMs: 600,
        label:   'Duplicate invoice: processing blocked — your review required',
        detail:  'Risk level: high (financial fraud prevention). Scope: ask_every_time for duplicate-flagged invoices. Auto-processing will not proceed.',
        requiresPermission: true,
      },
      {
        id: 's6', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: duplicate invoice held for review',
        detail:  '"Invoice from Atlas Electrical ($3,200) flagged as likely duplicate of INV-AE-0039. Processing paused — your review required."',
      },
      {
        id: 's7', type: 'complete', delayMs: 600,
        label:   'Invoice held — awaiting your decision',
        detail:  'Status: complete. INV-AE-0041 is held. Go to Invoices to approve as legitimate or void it as a duplicate.',
      },
    ],
  },

  // ── 9. Cash flow alert auto-triggered ─────────────────────────────────────
  {
    id:          'cash-flow-alert',
    title:       'Bank balance drops below threshold — cash flow alert auto-sent',
    description: 'Simulates Flowerk detecting a balance drop below the configured alert threshold and automatically notifying the owner with outstanding receivables context.',
    outcome:     'Owner alerted instantly. Outstanding invoices surfaced. Zero manual monitoring required.',
    steps: [
      {
        id: 's1', type: 'event_emit', delayMs: 400,
        label:   'bank.balance_update event received from QuickBooks sync',
        detail:  'Nightly sync completed. Current balance: $8,200. Alert threshold: $10,000.',
        payload: '{ accountId: "acc-checking-001", balance: 8200, threshold: 10000, delta: -4800, syncedAt: now() }',
      },
      {
        id: 's2', type: 'automation_decision', delayMs: 800,
        label:   'Balance below threshold — cash flow alert triggered',
        detail:  'Rule matched: balance ($8,200) < threshold ($10,000). Outstanding receivables: $31,400 across 6 invoices. Alert warranted.',
      },
      {
        id: 's3', type: 'permission_check', delayMs: 500,
        label:   'Alert dispatch checked — read-only notification, no risk',
        detail:  'Risk level: low. Permission mode: allow_for_workflow. Sending an internal alert requires no approval. Proceeds automatically.',
        requiresPermission: false,
      },
      {
        id: 's4', type: 'persist', delayMs: 600,
        label:   'Cash flow alert record created',
        detail:  'Alert saved with balance snapshot, threshold, and outstanding receivables summary.',
        payload: 'cash_flow_alerts: { id: "cfa-0012", balance: 8200, threshold: 10000, outstanding: 31400, invoice_count: 6, created_at: now() }',
      },
      {
        id: 's5', type: 'workflow_trigger', delayMs: 700,
        label:   'Cash Flow Alert workflow triggered — owner notification queued',
        detail:  'Trigger matched: bank.balance_update → below_threshold. Flow: "Cash Flow Alert v1" activated.',
      },
      {
        id: 's6', type: 'graph_update', delayMs: 600,
        label:   'Knowledge graph updated: workspace cash position signal',
        detail:  'Node updated: workspace-cash-position (current: low). Edge added: cfa-0012 → 6 outstanding invoices (recovery_opportunity).',
      },
      {
        id: 's7', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: cash flow alert sent',
        detail:  '"Balance dropped to $8,200 — below your $10,000 threshold. $31,400 in outstanding invoices identified. Alert sent to owner."',
      },
      {
        id: 's8', type: 'complete', delayMs: 600,
        label:   'Cash flow alert delivered automatically',
        detail:  'Status: complete. No manual action needed. Flowerk monitors continuously and alerts whenever thresholds are crossed.',
      },
    ],
  },

  // ── 10. Subcontractor onboarding — mixed auto + approval ──────────────────
  {
    id:          'subcontractor-onboarding',
    title:       'New subcontractor onboarding — auto-checks pass, background check requires approval',
    description: 'Simulates onboarding a new sub with low-risk compliance checks that run automatically and one step that requires explicit owner approval before proceeding.',
    outcome:     'License and insurance verified automatically. Background check paused — owner decides whether to authorise the fee.',
    steps: [
      {
        id: 's1', type: 'user_action', delayMs: 400,
        label:   'New subcontractor added: Apex Drywall LLC',
        detail:  'Trade: drywall. Contact: Marcus Webb. Assigned to Riverside Construction project. Onboarding workflow triggered.',
      },
      {
        id: 's2', type: 'persist', delayMs: 600,
        label:   'Subcontractor record created',
        detail:  'Vendor record saved with trade, contact, and project assignment.',
        payload: 'vendors: { id: "vendor-apex", name: "Apex Drywall LLC", trade: "drywall", status: "onboarding", project_id: "proj-riverside", created_at: now() }',
      },
      {
        id: 's3', type: 'automation_decision', delayMs: 900,
        label:   'Flowerk initiates three compliance checks in parallel',
        detail:  'Starting: (1) contractor license lookup, (2) certificate of insurance verification, (3) background check eligibility scan.',
      },
      {
        id: 's4', type: 'permission_check', delayMs: 500,
        label:   'License + insurance checks auto-approved — low-risk read-only lookups',
        detail:  'Risk level: low. Permission mode: allow_for_workflow. Both are free, read-only external lookups. Proceeds automatically.',
        requiresPermission: false,
      },
      {
        id: 's5', type: 'automation_decision', delayMs: 700,
        label:   'License verified — Apex Drywall LLC (CA Lic #582-D, active)',
        detail:  'State contractor database match found. License active, expiry: Dec 2026. COI on file — valid through Oct 2026.',
      },
      {
        id: 's6', type: 'graph_update', delayMs: 600,
        label:   'Compliance status written to knowledge graph',
        detail:  'Node updated: vendor:apex-drywall → license_status: verified, insurance_status: verified. Two compliance edges added.',
      },
      {
        id: 's7', type: 'permission_check', delayMs: 700,
        label:   'Background check: owner approval required before initiating',
        detail:  'Risk level: medium. Scope: ask_every_time. Background checks involve a third-party service and incur a fee ($14.99). Explicit approval required.',
        requiresPermission: true,
      },
      {
        id: 's8', type: 'persist', delayMs: 600,
        label:   'Compliance results saved — background check queued pending approval',
        detail:  'License and insurance results stored. Background check job created with status: awaiting_approval.',
        payload: 'compliance_checks: { vendor_id: "vendor-apex", license: "verified", insurance: "verified", background_check: "awaiting_approval", checked_at: now() }',
      },
      {
        id: 's9', type: 'timeline_entry', delayMs: 500,
        label:   'Activity logged: partial onboarding complete',
        detail:  '"Apex Drywall LLC: license ✓ and insurance ✓ verified automatically. Background check ($14.99) requires your approval to proceed."',
      },
      {
        id: 's10', type: 'complete', delayMs: 600,
        label:   'Onboarding paused at background check gate',
        detail:  'Status: complete. Two low-risk checks passed automatically. Approve the background check in Workspaces to finish onboarding.',
      },
    ],
  },

]
