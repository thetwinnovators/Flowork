import { createServerSupabaseClient } from '@/lib/supabase/server'
import { maskSteps } from '@/lib/logs/maskSensitive'
import Link from 'next/link'
import { RiSettings4Line, RiCheckLine, RiCloseLine, RiTimeLine, RiRobot2Line, RiFlowChart, RiArrowDownSLine } from '@remixicon/react'
import { BackLink } from '@/components/ui/BackLink'

// ── Types ──────────────────────────────────────────────────────────────────────

type StepStatus = 'completed' | 'failed' | 'active' | 'pending' | 'skipped'
type StepMethod = 'ai' | 'rule' | 'portal'

type RunStep = {
  label: string
  detail?: string
  description?: string   // longer prose shown when the step is expanded
  status: StepStatus
  duration?: string
  method?: StepMethod
}

type RunDetail = {
  id: string
  flowName: string
  entity: string
  summary: string
  status: 'completed' | 'failed' | 'active' | 'pending' | 'queued'
  date: string
  duration: string
  errorMessage?: string
  steps: RunStep[]
}

// ── Status configs ─────────────────────────────────────────────────────────────

const RUN_STATUS: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  completed: { label: 'Completed', bg: 'bg-emerald-50',     text: 'text-emerald-700',   dot: 'bg-emerald-500' },
  failed:    { label: 'Failed',    bg: 'bg-red-50',         text: 'text-red-700',       dot: 'bg-red-500'     },
  active:    { label: 'Running',   bg: 'bg-blue-50',        text: 'text-blue-700',      dot: 'bg-blue-500'    },
  pending:   { label: 'Pending',   bg: 'bg-amber-50',       text: 'text-amber-700',     dot: 'bg-amber-400'   },
  queued:    { label: 'Queued',    bg: 'bg-surface-sunken', text: 'text-text-tertiary', dot: 'bg-[#A8A09A]'   },
}

// ── Method badge configs ───────────────────────────────────────────────────────

const METHOD_BADGE: Record<StepMethod, { label: string; text: string }> = {
  ai:     { label: 'AI',      text: 'text-teal-500' },
  rule:   { label: 'Rule',    text: 'text-text-tertiary' },
  portal: { label: 'Browser', text: 'text-sky-500' },
}

const METHOD_TOOLTIP: Record<StepMethod, string> = {
  ai:     'Claude AI — classifies & extracts data (advisory only, never submits)',
  rule:   'Rule-based — deterministic logic, runs the same way every time',
  portal: 'Browser automation — Playwright controls a headless browser',
}

const FLOW_NAMES: Record<string, string> = {
  'df-1': 'Invoice Approval',
  'df-2': 'New Client Onboarding',
  'df-3': 'Document Review & Sign',
  'df-4': 'Timesheet Approval',
  'df-5': 'Lease Renewal',
  'df-7': 'Maintenance Request',
}

// ── Demo data ──────────────────────────────────────────────────────────────────

function t(minutesAgo: number) {
  return new Date(Date.now() - minutesAgo * 60_000).toISOString()
}

const DEMO_RUNS: Record<string, RunDetail> = {
  // ── Invoice Approval ────────────────────────────────────────────────────────
  'df1-r0': {
    id: 'df1-r0', flowName: 'Invoice Approval', entity: 'Summit Corp',
    summary: 'Fetching invoice from email — matching vendor record…',
    status: 'active', date: t(1), duration: '—',
    steps: [
      { label: 'Email detected', detail: 'From ap@summitcorp.com · Subject: Invoice INV-2026-0094',
        status: 'completed', duration: '0.4s', method: 'rule',
        description: 'The AP mailbox forwarder fired a webhook to this flow. Sender domain was validated against your allow-list (summitcorp.com matches a known vendor). Raw message logged to inbound_emails with attachments preserved.' },
      { label: 'Invoice parsed', detail: '$8,750 · INV-2026-0094 · due May 15',
        status: 'completed', duration: '0.8s', method: 'ai',
        description: 'Claude extracted structured fields from the PDF attachment: invoice number, line items, subtotal, tax, total, and due date. Extraction confidence 96%. Currency and date formats normalized to USD and ISO dates for the rule engine.' },
      { label: 'Vendor record matched', detail: 'Summit Corp found in QuickBooks (vendor ID: V-0041)',
        status: 'completed', duration: '0.6s', method: 'rule',
        description: 'QuickBooks Online API queried by vendor name and email domain. Matched a single record (vendor ID V-0041) — no ambiguity, no human review needed. Cached match for the rest of this flow.' },
      { label: 'Applying approval rules…', detail: 'Checking amount thresholds and duplicate history',
        status: 'active', method: 'rule',
        description: 'Running through your configured approval gates in order: amount under limit? Duplicate invoice number seen in the last 90 days? Vendor status active? Each check is deterministic and logged individually for audit.' },
      { label: 'Post to QuickBooks', detail: 'Create bill and apply payment terms',
        status: 'pending', method: 'rule',
        description: 'Once approved, Playwright will post the invoice to QuickBooks as a Bill, map line items to your chart of accounts, and apply the vendor\'s default payment terms. Retry with exponential backoff if the API is down.' },
      { label: 'Send confirmation', detail: 'Email confirmation to ap@summitcorp.com',
        status: 'pending', method: 'rule',
        description: 'Templated confirmation email dispatched via Resend, including the bill number and expected payment date. The email thread ID is stored so any reply is automatically associated with this invoice.' },
    ],
  },
  'df1-r1': {
    id: 'df1-r1', flowName: 'Invoice Approval', entity: 'Miller & Sons',
    summary: 'Approved $4,250 — INV-0092 posted to QuickBooks',
    status: 'completed', date: t(5), duration: '2.3s',
    steps: [
      { label: 'Email detected', detail: 'From billing@millersons.com · Subject: Invoice INV-0092',
        status: 'completed', duration: '0.3s', method: 'rule',
        description: 'Inbound email webhook fired. Sender domain passed your allow-list check; raw payload logged to inbound_emails for audit before any processing kicked in.' },
      { label: 'Invoice parsed', detail: '$4,250 · INV-0092 · due Apr 30',
        status: 'completed', duration: '0.7s', method: 'ai',
        description: 'Claude extracted the invoice amount, number, and due date from the PDF attachment with 98% confidence. The structured output was handed to the rule engine — Claude never decides whether to post.' },
      { label: 'Vendor record matched', detail: 'Miller & Sons found in QuickBooks (vendor ID: V-0018)',
        status: 'completed', duration: '0.5s', method: 'rule',
        description: 'QuickBooks API queried by vendor email domain (millersons.com). Single match returned — V-0018. No human disambiguation needed. Match cached for downstream posting.' },
      { label: 'Approval rules passed', detail: 'Amount under $5,000 threshold · no duplicates found',
        status: 'completed', duration: '0.4s', method: 'rule',
        description: 'Two deterministic gates fired in sequence: amount ($4,250) under the $5,000 auto-approve threshold, and no invoice with this number exists in QuickBooks from the last 90 days. Both passed, so no approver notification was sent.' },
      { label: 'Posted to QuickBooks', detail: 'INV-0092 created as Bill #4821 · terms: Net 30',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Playwright logged into QuickBooks using encrypted credentials from portal_credentials and submitted the Bill form. QuickBooks returned Bill #4821 with the vendor\'s default Net 30 terms applied.' },
      { label: 'Confirmation sent', detail: 'Email sent to billing@millersons.com',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Templated confirmation dispatched via Resend with the QuickBooks Bill reference and expected payment date. Thread ID saved so the vendor\'s replies auto-link back to this invoice.' },
    ],
  },
  'df1-r2': {
    id: 'df1-r2', flowName: 'Invoice Approval', entity: 'Apex Tech',
    summary: 'Approved $12,500 — INV-0091 posted to QuickBooks',
    status: 'completed', date: t(120), duration: '1.8s',
    steps: [
      { label: 'Email detected', detail: 'From ar@apextech.com · Subject: Invoice INV-0091',
        status: 'completed', duration: '0.3s', method: 'rule',
        description: 'AP mailbox webhook fired. Apex Tech is on your trusted-vendor list, so the email bypassed spam filtering and went straight to structured extraction.' },
      { label: 'Invoice parsed', detail: '$12,500 · INV-0091 · due May 5',
        status: 'completed', duration: '0.6s', method: 'ai',
        description: 'Claude parsed the invoice PDF, extracting total ($12,500), number (INV-0091), due date (May 5), and line items. Fast path taken because Apex Tech\'s invoice layout has 20+ prior examples in memory.' },
      { label: 'Vendor record matched', detail: 'Apex Tech found in QuickBooks (vendor ID: V-0027)',
        status: 'completed', duration: '0.4s', method: 'rule',
        description: 'Matched to QuickBooks vendor V-0027 on email domain. The match was cached from last month\'s invoice, making this lookup effectively a no-op.' },
      { label: 'Approval rules passed', detail: 'Amount over $10,000 — manager approval already on file',
        status: 'completed', duration: '0.3s', method: 'rule',
        description: 'Amount exceeded your $10,000 threshold, which would normally pause for manager approval. The rule engine found a standing pre-approval for Apex Tech (issued 2 weeks ago) covering up to $15,000 — so it released automatically.' },
      { label: 'Posted to QuickBooks', detail: 'INV-0091 created as Bill #4820 · terms: Net 15',
        status: 'completed', duration: '0.1s', method: 'rule',
        description: 'Playwright submitted the Bill in QuickBooks with Apex Tech\'s negotiated Net 15 terms (overriding the system default). Screenshots captured at each submission step for audit trail.' },
      { label: 'Confirmation sent', detail: 'Email sent to ar@apextech.com',
        status: 'completed', duration: '0.1s', method: 'rule',
        description: 'Confirmation dispatched to AR contact with Bill reference and expected payment date (May 5). Follow-up reminder scheduled 3 days before due date.' },
    ],
  },
  'df1-r6': {
    id: 'df1-r6', flowName: 'Invoice Approval', entity: 'Northgate Supply',
    summary: 'Flagged duplicate — sent to inbox for manual review',
    status: 'failed', date: t(2 * 24 * 60), duration: '3.1s',
    errorMessage: 'INV-0088 already exists in QuickBooks (Bill #4803, posted 2026-03-14). Possible duplicate submission.',
    steps: [
      { label: 'Email detected', detail: 'From invoices@northgatesupply.com · INV-0088 (resubmit)',
        status: 'completed', duration: '0.4s', method: 'rule',
        description: 'Inbound email arrived from a trusted vendor. Subject line included "(resubmit)" which normally triggers a priority route, but the duplicate-check gate still runs first.' },
      { label: 'Invoice parsed', detail: '$3,100 · INV-0088 · due Apr 10',
        status: 'completed', duration: '0.8s', method: 'ai',
        description: 'Claude extracted the invoice number INV-0088, amount $3,100, and due date. Extraction confidence was high — the PDF was identical to a previously processed invoice, which the duplicate detector caught downstream.' },
      { label: 'Vendor record matched', detail: 'Northgate Supply found in QuickBooks (vendor ID: V-0033)',
        status: 'completed', duration: '0.5s', method: 'rule',
        description: 'Vendor matched cleanly to QuickBooks record V-0033. No ambiguity at this stage — the problem emerged during duplicate detection.' },
      { label: 'Duplicate detected', detail: 'INV-0088 already posted on 2026-03-14 as Bill #4803',
        status: 'failed', duration: '1.2s', method: 'rule',
        description: 'Deterministic duplicate check queried QuickBooks for any Bill from vendor V-0033 with invoice number "INV-0088" in the last 90 days. Found an existing Bill #4803 posted on 2026-03-14. The flow halted immediately — no bill was created.' },
      { label: 'Flagged for manual review', detail: 'Alert sent to your inbox · vendor (Northgate Supply) notified of duplicate submission',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Alert dispatched to the AP inbox with both invoice PDFs attached (original + duplicate) for side-by-side comparison. Automated reply sent to Northgate Supply confirming receipt and flagging the likely duplicate — no accidental double-payment occurred.' },
    ],
  },

  // ── New Client Onboarding ───────────────────────────────────────────────────
  'df2-r0': {
    id: 'df2-r0', flowName: 'New Client Onboarding', entity: 'Clearwater Corp',
    summary: 'Queued — waiting to start onboarding sequence',
    status: 'pending', date: t(0.5), duration: '—',
    steps: [
      { label: 'New client record received', detail: 'Clearwater Corp added to CRM',
        status: 'pending', method: 'rule',
        description: 'A CRM webhook fires this flow when a new client record reaches "ready to onboard" status. The payload includes company name, primary contact, and account tier which determine the onboarding template.' },
      { label: 'Send welcome email', detail: 'To contact@clearwatercorp.com',
        status: 'pending', method: 'rule',
        description: 'The welcome email uses the template configured for the client\'s account tier. It includes the portal login link, onboarding checklist, and primary account rep\'s contact info. Sent via Resend.' },
      { label: 'Request W-9 and documents', detail: 'Send document collection link',
        status: 'pending', method: 'rule',
        description: 'Creates a doc_collection_request with W-9 and certificate-of-insurance as required docs. The secure upload link is emailed to the contact and a 7-day reminder cadence is scheduled.' },
      { label: 'Update CRM record', detail: 'Mark onboarding as in-progress',
        status: 'pending', method: 'rule',
        description: 'Flips the CRM record status to "onboarding-in-progress" and logs the onboarding start timestamp. The sales team gets notified in Slack so they can track time-to-activation.' },
    ],
  },
  'df2-r1': {
    id: 'df2-r1', flowName: 'New Client Onboarding', entity: 'Greenfield Dental',
    summary: 'Sending welcome email — collecting W-9 and documents…',
    status: 'active', date: t(22), duration: '—',
    steps: [
      { label: 'New client record received', detail: 'Greenfield Dental added by Sarah M.',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'CRM webhook fired when Sarah M. moved the Greenfield Dental record to "ready to onboard". Payload validated and the onboarding template for small-practice tier was selected.' },
      { label: 'Welcome email sent', detail: 'To dr.chen@greenfielddental.com',
        status: 'completed', duration: '0.5s', method: 'rule',
        description: 'Welcome email dispatched via Resend with the small-practice onboarding checklist, portal link, and Sarah M. listed as the primary rep. Delivery confirmed within 2 seconds.' },
      { label: 'Collecting W-9 and documents…', detail: 'Secure upload link sent — awaiting response',
        status: 'active', method: 'rule',
        description: 'A doc_collection_request was created requiring W-9 and proof-of-insurance. The secure upload link was emailed; once any document is uploaded, this step will complete. Reminder scheduled for Day 3 if nothing arrives.' },
      { label: 'Update CRM record', detail: 'Mark onboarding status and log activity',
        status: 'pending', method: 'rule',
        description: 'Waits for document collection to complete, then flips the CRM status to "active" and notifies Sarah M. in Slack that Greenfield is ready to bill.' },
    ],
  },
  'df2-r2': {
    id: 'df2-r2', flowName: 'New Client Onboarding', entity: 'Harbor Realty Co.',
    summary: 'Welcome email sent, CRM record created',
    status: 'completed', date: t(3 * 24 * 60), duration: '3.8s',
    steps: [
      { label: 'New client record received', detail: 'Harbor Realty Co. added to CRM',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'CRM webhook fired. Harbor Realty was classified as an enterprise-tier account, so the enterprise onboarding template was selected (includes MSA review in addition to standard docs).' },
      { label: 'Welcome email sent', detail: 'To contact@harborrealty.com',
        status: 'completed', duration: '0.6s', method: 'rule',
        description: 'Enterprise welcome email sent via Resend with dedicated account manager contact info, portal link, and a scheduled kickoff-call booking link. Delivery confirmed.' },
      { label: 'Documents collected', detail: 'W-9 and certificate of insurance received',
        status: 'completed', duration: '2.7s', method: 'rule',
        description: 'Both required documents uploaded to the secure collection link within 18 hours of request. Files auto-stored in /Contracts/Harbor-Realty/ and the doc_collection_request was closed.' },
      { label: 'CRM record updated', detail: 'Onboarding complete — status set to Active',
        status: 'completed', duration: '0.3s', method: 'rule',
        description: 'Status flipped to "active", onboarding duration logged (3 days, 18 hours — under target), and the account manager was notified in Slack to begin billing.' },
    ],
  },

  // ── Document Review & Sign ──────────────────────────────────────────────────
  'df3-r0': {
    id: 'df3-r0', flowName: 'Document Review & Sign', entity: 'Summit Corp',
    summary: 'Sending NDA via DocuSign — tracking delivery…',
    status: 'active', date: t(2), duration: '—',
    steps: [
      { label: 'Trigger received', detail: 'NDA requested for Summit Corp',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'A team member initiated the NDA flow from the Summit Corp account page. The trigger payload included recipient email, document template, and any custom fields that get merged into the template.' },
      { label: 'Document prepared', detail: 'NDA-2026-SC-04 uploaded to DocuSign',
        status: 'completed', duration: '1.1s', method: 'rule',
        description: 'The NDA template was rendered with Summit Corp\'s details, PDF generated, and uploaded to DocuSign as a new envelope. Envelope ID was stored for status polling.' },
      { label: 'Sending via DocuSign…', detail: 'Delivering to james.k@summitcorp.com',
        status: 'active', method: 'rule',
        description: 'DocuSign API is dispatching the envelope to the recipient. Webhook subscription is active so the next status change (Delivered → Completed) will automatically advance this flow.' },
      { label: 'Monitor for signature', detail: 'Poll DocuSign every 4h, reminder after 3 days',
        status: 'pending', method: 'rule',
        description: 'Once delivered, a polling schedule begins: status checked every 4 hours. If no signature after 3 days, reminder #1 fires automatically via DocuSign\'s built-in reminders.' },
      { label: 'File signed copy', detail: 'Save to /Contracts/2026/Summit-Corp/',
        status: 'pending', method: 'rule',
        description: 'Once signed, the completed PDF is downloaded from DocuSign and filed into your structured contracts folder. A record is created in the signed_contracts table for searchability.' },
    ],
  },
  'df3-r1': {
    id: 'df3-r1', flowName: 'Document Review & Sign', entity: 'Apex Ventures',
    summary: 'Contract sent — awaiting signature (reminder scheduled)',
    status: 'pending', date: t(45), duration: '—',
    steps: [
      { label: 'Trigger received', detail: 'Service Agreement for Apex Ventures',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Flow triggered from the Apex Ventures account page by the AE. Service Agreement template selected with a 12-month term and standard indemnification clauses.' },
      { label: 'Document prepared', detail: 'SVC-2026-AV-02 uploaded to DocuSign',
        status: 'completed', duration: '0.9s', method: 'rule',
        description: 'Template merged with Apex Ventures\' legal entity info, PDF generated, and uploaded to DocuSign. Envelope created with signature tabs pre-positioned at the signature blocks.' },
      { label: 'Sent via DocuSign', detail: 'Delivered to james.hart@apexventures.com',
        status: 'completed', duration: '0.4s', method: 'rule',
        description: 'Envelope dispatched via DocuSign. Delivery receipt confirmed; email opened twice but no signature action yet. Webhook listener active.' },
      { label: 'Awaiting signature', detail: 'No response after 5 days — reminder #1 sent Apr 14',
        status: 'pending', method: 'rule',
        description: 'Scheduled polling continues every 4 hours. Reminder #1 fired on Apr 14 (5 days after send). Next reminder queues for Apr 17 if still unsigned. Escalation to AE triggers after reminder #2.' },
      { label: 'File signed copy', detail: 'Waiting on signature to proceed',
        status: 'pending', method: 'rule',
        description: 'This step is gated on signature completion. Once DocuSign reports the envelope as signed, this flow will fetch the PDF and file it to /Contracts/2026/Apex-Ventures/.' },
    ],
  },
  'df3-r3': {
    id: 'df3-r3', flowName: 'Document Review & Sign', entity: 'Harbor View LLC',
    summary: 'Signature reminder #3 sent — no response after 7 days',
    status: 'failed', date: t(2 * 24 * 60), duration: '2.1s',
    errorMessage: 'No signature received after 7 days and 3 reminders. Document expired — requires manual follow-up.',
    steps: [
      { label: 'Trigger received', detail: 'Lease addendum for Harbor View LLC',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Flow triggered to send a lease addendum adjusting rent escalation terms. Template merged with Harbor View\'s current lease and the proposed rent increase.' },
      { label: 'Document prepared', detail: 'LEASE-2026-HV-01 uploaded to DocuSign',
        status: 'completed', duration: '1.1s', method: 'rule',
        description: 'Addendum PDF generated from the template, attached to a DocuSign envelope with signature tabs at the bottom. Envelope ID stored for polling.' },
      { label: 'Sent via DocuSign', detail: 'Delivered to mgmt@harborviewllc.com',
        status: 'completed', duration: '0.3s', method: 'rule',
        description: 'Envelope dispatched; delivery confirmed. Email was opened once but no signature action followed.' },
      { label: 'Reminder #1 sent', detail: '3 days after send — no response',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Automated reminder fired on schedule (3 days after send). DocuSign resent the envelope notification; email was opened but still no signature.' },
      { label: 'Reminder #2 sent', detail: '5 days after send — no response',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Second reminder fired. Email delivered but not opened — the recipient may have flagged DocuSign emails as spam. At this point an internal Slack notification was sent to the deal owner.' },
      { label: 'Reminder #3 sent', detail: '7 days after send — document expired',
        status: 'failed', duration: '0.1s', method: 'rule',
        description: 'Final reminder fired. DocuSign\'s 7-day expiration window was reached without a signature. The envelope was auto-voided and this flow was marked failed. Manual follow-up is now required — the deal owner has been alerted.' },
    ],
  },

  // ── Maintenance Request ─────────────────────────────────────────────────────
  'df7-r1': {
    id: 'df7-r1', flowName: 'Maintenance Request', entity: 'Unit 4B — Plumbing',
    summary: 'Vendor portal unreachable — retry scheduled in 1h',
    status: 'failed', date: t(2 * 60), duration: '8.1s',
    errorMessage: 'Vendor portal connection timeout after 30s (3 attempts). Retry scheduled for 2:45 PM.',
    steps: [
      {
        label: 'Request received', detail: 'Tenant: Maria Santos · Issue: Leaking pipe under sink',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Inbound maintenance request arrived through the tenant portal webhook. Payload logged as an immutable event in job_runs for audit before any processing began. Tenant identity and unit were validated against the occupancy table.',
      },
      {
        label: 'Issue categorized', detail: 'Plumbing · Priority: Normal · Unit 4B',
        status: 'completed', duration: '0.5s', method: 'ai',
        description: 'Claude classified the free-text complaint ("Leaking pipe under sink") against your configured taxonomy. Result: Plumbing / Normal priority (88% confidence). This classification is advisory — the rule engine independently verifies priority against your unit-level overrides before routing.',
      },
      {
        label: 'Vendor selected', detail: 'City Plumbing & Drain (closest available, rated 4.8★)',
        status: 'completed', duration: '1.1s', method: 'ai',
        description: 'Claude queried the vendor directory for Plumbing providers, filtered by same-day availability and ≤5-mile radius from Unit 4B. Ranked three candidates; top pick was City Plumbing & Drain (4.8★ rating, historically 97% on-time). Full shortlist preserved in result payload.',
      },
      {
        label: 'Portal login attempted', detail: '3 attempts · timeout after 30s each',
        status: 'failed', duration: '6.1s', method: 'portal',
        description: 'Playwright launched headless Chromium and attempted to authenticate against the City Plumbing & Drain vendor portal. Login page responded with HTTP 200 but form submission hung past the 30s timeout on all three retries. Screenshots captured. Circuit breaker did not trigger.',
      },
      {
        label: 'Retry scheduled', detail: 'Next attempt at 2:45 PM · tenant notified of delay',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Retry rule fired after the portal step failed: a new job was enqueued for 2:45 PM (1h backoff). Tenant notification template filled with the vendor name and new ETA, then dispatched via SMS + email. If the 2:45 PM retry also fails, the flow will escalate to a human on the on-call list.',
      },
    ],
  },
  'df7-r2': {
    id: 'df7-r2', flowName: 'Maintenance Request', entity: 'Unit 2A — HVAC',
    summary: 'Work order #WO-0041 sent to Fix-It Fast HVAC',
    status: 'completed', date: t(1 * 24 * 60), duration: '3.3s',
    steps: [
      {
        label: 'Request received', detail: 'Tenant: James Wu · Issue: AC not cooling',
        status: 'completed', duration: '0.2s', method: 'rule',
        description: 'Maintenance request arrived via the tenant portal webhook with tenant metadata, unit number (2A), and raw complaint text ("AC not cooling"). Logged as an immutable event in job_runs. Tenant identity and active lease status verified against the occupancy table.',
      },
      {
        label: 'Issue categorized', detail: 'HVAC · Priority: High · Unit 2A',
        status: 'completed', duration: '0.4s', method: 'ai',
        description: 'Claude analyzed the complaint text and classified the request as HVAC / High priority with 94% confidence. Priority was elevated to High because the outdoor temperature (87°F) exceeded the heat-advisory threshold defined in your tenant-safety rules. Classification is advisory — priority is confirmed by the rule engine before submission.',
      },
      {
        label: 'Vendor selected', detail: 'Fix-It Fast HVAC (available same-day, rated 4.6★)',
        status: 'completed', duration: '0.9s', method: 'ai',
        description: 'Claude queried vendor directory for HVAC providers with same-day availability within 5 miles of Unit 2A. Ranked candidates by rating + historical on-time rate for this property. Fix-It Fast HVAC selected (4.6★, 12 prior jobs, 100% completed on time). Full ranked shortlist preserved for audit.',
      },
      {
        label: 'Work order created', detail: 'WO-0041 submitted via vendor portal',
        status: 'completed', duration: '1.5s', method: 'portal',
        description: 'Playwright launched headless Chromium, authenticated against the Fix-It Fast HVAC vendor portal using credentials from portal_credentials (encrypted at rest, decrypted in-process only), navigated to the new-work-order form, and submitted WO-0041 with unit, priority, and complaint details. Screenshots captured at each step; vendor portal returned confirmation number.',
      },
      {
        label: 'Tenant notified', detail: 'SMS + email sent to James Wu with ETA window',
        status: 'completed', duration: '0.3s', method: 'rule',
        description: 'Deterministic notification rule fired after work order confirmation. SMS dispatched via Twilio, email via Resend, both using the "maintenance-scheduled" template. The ETA window (2–4 PM today) came from the vendor portal response. Delivery receipts stored in the notification log.',
      },
    ],
  },
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) +
    ' at ' +
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

function timeAgo(dateStr: string) {
  if (!dateStr) return '—'
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

// ── Step icon ──────────────────────────────────────────────────────────────────

function StepIcon({ status, method }: { status: StepStatus; method?: StepMethod }) {
  if (status === 'completed') return (
    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
      method === 'ai'
        ? 'bg-gradient-to-br from-teal-600 to-teal-300'
        : 'bg-emerald-500'
    }`}>
      <RiCheckLine size={13} className="text-white" />
    </div>
  )
  if (status === 'failed') return (
    <div className="w-7 h-7 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0 shadow-sm">
      <RiCloseLine size={13} className="text-white" />
    </div>
  )
  if (status === 'active') return (
    <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 shadow-sm ring-4 ring-blue-100">
      <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
    </div>
  )
  if (status === 'pending') return (
    <div className="w-7 h-7 rounded-full border-2 border-border-default bg-surface flex items-center justify-center flex-shrink-0">
      <RiTimeLine size={12} className="text-text-tertiary" />
    </div>
  )
  return (
    <div className="w-7 h-7 rounded-full border-2 border-dashed border-border-default bg-surface flex-shrink-0" />
  )
}

// ── Method badge ───────────────────────────────────────────────────────────────

function MethodBadge({ method, dir = 'right' }: { method: StepMethod; dir?: 'right' | 'below' }) {
  const cfg = METHOD_BADGE[method]
  const tip = METHOD_TOOLTIP[method]
  return (
    <span className="relative group/tip inline-flex">
      <span className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-default ${cfg.text}`}>
        {method === 'ai'
          ? <RiRobot2Line size={11} />
          : method === 'portal'
            ? <RiFlowChart size={11} />
            : null
        }
        {cfg.label}
      </span>

      {/* Tooltip — right */}
      {dir === 'right' && (
        <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2.5 z-50
          opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150">
          {/* Arrow */}
          <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-teal-50" />
          <span className="block bg-teal-50 text-teal-900 border border-teal-200 text-[11px] leading-snug px-2.5 py-1.5 rounded-lg shadow-sm w-[240px]">
            {tip}
          </span>
        </span>
      )}

      {/* Tooltip — above, right-aligned so it expands leftward and stays within card */}
      {dir === 'below' && (
        <span className="pointer-events-none absolute bottom-full right-0 mb-2.5 z-50
          opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150">
          <span className="block bg-teal-50 text-teal-900 border border-teal-200 text-[11px] leading-snug px-2.5 py-1.5 rounded-lg shadow-sm w-[240px]">
            {tip}
          </span>
          {/* Arrow points down toward the badge */}
          <span className="absolute top-full right-2 border-4 border-transparent border-t-teal-50" />
        </span>
      )}
    </span>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function RunDetailPage({
  params,
}: {
  params: Promise<{ id: string; runId: string }>
}) {
  const { id: flowId, runId } = await params
  const isDemo = flowId.startsWith('df-')

  // ── Demo path ──
  if (isDemo) {
    const run = DEMO_RUNS[runId] ?? null
    const flowName = FLOW_NAMES[flowId] ?? 'Workflow'

    if (!run) {
      return (
        <div className="min-h-screen page-gradient">
          <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
            <BackLink defaultHref={`/flows/${flowId}/runs`} defaultLabel={flowName} className="inline-flex items-center gap-1.5 text-[13px] text-text-tertiary hover:text-text-primary mb-6 transition-colors" />
            <p className="text-text-secondary text-sm">Run not found.</p>
          </div>
        </div>
      )
    }

    const s = RUN_STATUS[run.status] ?? RUN_STATUS.queued

    // Collect unique methods used in this run for the legend
    const methodsUsed = [...new Set(run.steps.map(step => step.method).filter(Boolean))] as StepMethod[]

    return (
      <div className="min-h-screen page-gradient">
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

          <BackLink defaultHref={`/flows/${flowId}/runs`} defaultLabel={run.flowName} />

          {/* Header card */}
          <div className="bg-surface rounded-xl border border-border-default shadow-sm p-5 mb-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap mb-2">
                  <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${s.bg} ${s.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                    {s.label}
                  </span>
                  <span className="text-[12px] text-text-tertiary">{timeAgo(run.date)}</span>
                </div>
                <h1 className="text-[18px] font-semibold text-text-primary leading-snug mb-1">{run.entity}</h1>
                <p className="text-[13px] text-text-secondary">{run.summary}</p>
              </div>
              <Link
                href={`/flows/${flowId}/edit`}
                className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-surface px-3 py-1.5 text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors flex-shrink-0 shadow-sm"
              >
                <RiSettings4Line size={13} />
                Edit workflow
              </Link>
            </div>

            {/* Meta strip */}
            <div className="flex items-center gap-5 mt-4 pt-4 border-t border-border-subtle">
              <div>
                <p className="text-[10px] text-text-tertiary uppercase tracking-wide mb-0.5">Date</p>
                <p className="text-[12px] text-text-primary">{formatDate(run.date)}</p>
              </div>
              <div className="w-px h-8 bg-border-subtle" />
              <div>
                <p className="text-[10px] text-text-tertiary uppercase tracking-wide mb-0.5">Duration</p>
                <p className="text-[12px] text-text-primary">{run.duration}</p>
              </div>
              <div className="w-px h-8 bg-border-subtle" />
              <div>
                <p className="text-[10px] text-text-tertiary uppercase tracking-wide mb-0.5">Steps</p>
                <p className="text-[12px] text-text-primary">{run.steps.length}</p>
              </div>
            </div>
          </div>

          {/* Error banner */}
          {run.errorMessage && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6 flex items-start gap-3">
              <RiCloseLine size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-[13px] text-red-700 leading-relaxed">{run.errorMessage}</p>
            </div>
          )}

          {/* Steps timeline */}
          <div className="bg-surface rounded-xl border border-border-default shadow-sm">
            <div className="px-5 h-10 border-b border-[#2C2824] bg-[#1C1917] rounded-t-xl flex items-center justify-between">
              <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">Execution steps</span>
              {/* Legend */}
              {methodsUsed.length > 0 && (
                <div className="flex items-center gap-3">
                  {methodsUsed.map((m) => (
                    <MethodBadge key={m} method={m} dir="below" />
                  ))}
                </div>
              )}
            </div>
            <div className="px-5 py-5">
              <div className="relative">
                {/* Connector line — center of the step icon column (44px badge + 12px gap + 14px = 70px) */}
                <div className="absolute left-[70px] top-3.5 bottom-3.5 w-px bg-border-subtle" />
                <div className="flex flex-col gap-5">
                  {run.steps.map((step, i) => {
                    const hasDescription = !!step.description
                    const row = (
                      <div className="flex items-start gap-3">
                        {/* Far-left method badge column */}
                        <div className="w-11 flex-shrink-0 pt-[7px] flex justify-end pr-1">
                          {step.method && <MethodBadge method={step.method} />}
                        </div>
                        {/* Step icon (sits on the connector line) */}
                        <div className="relative z-10 flex-shrink-0">
                          <StepIcon status={step.status} method={step.method} />
                        </div>
                        {/* Content */}
                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <p className={`text-[13px] font-medium leading-snug ${
                                step.status === 'failed'  ? 'text-red-700' :
                                step.status === 'active'  ? 'text-blue-700' :
                                step.status === 'pending' ? 'text-text-tertiary' :
                                'text-text-primary'
                              }`}>
                                {step.label}
                              </p>
                              {hasDescription && (
                                <RiArrowDownSLine size={14}
                                  className="text-text-tertiary transition-transform duration-150 group-open/step:rotate-180 flex-shrink-0"
                                />
                              )}
                            </div>
                            {step.duration && step.status !== 'pending' && step.status !== 'active' && (
                              <span className="text-[11px] text-text-tertiary flex-shrink-0">{step.duration}</span>
                            )}
                            {step.status === 'active' && (
                              <span className="text-[11px] text-blue-500 flex-shrink-0 animate-pulse">Running…</span>
                            )}
                          </div>
                          {step.detail && (
                            <p className="text-[12px] text-text-tertiary mt-0.5 leading-relaxed">{step.detail}</p>
                          )}
                        </div>
                      </div>
                    )

                    if (!hasDescription) {
                      return <div key={i}>{row}</div>
                    }

                    return (
                      <details key={i} className="group/step">
                        <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer hover:bg-surface-sunken/40 rounded-lg -mx-2 px-2 py-0.5 transition-colors">
                          {row}
                        </summary>
                        <div
                          className="ml-[78px] mt-3 p-3.5 rounded-lg"
                          style={step.status === 'failed'
                            ? { background: '#FFF4ED', border: '1px solid #FDBA8C' }
                            : { background: '#E6F7F5', border: '1px solid #99D6CF' }}
                        >
                          <p className="text-[12px] text-text-secondary leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </details>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <p className="text-[12px] text-text-tertiary mt-4">
            <span className="text-orange-600">Demo data</span> — showing sample execution detail.
          </p>

        </div>
      </div>
    )
  }

  // ── Real data path ─────────────────────────────────────────────────────────
  const supabase = await createServerSupabaseClient()

  const { data: run } = await supabase
    .from('job_runs')
    .select('*')
    .eq('id', runId)
    .single() as { data: import('@/lib/supabase/types').Database['public']['Tables']['job_runs']['Row'] | null }

  if (!run) {
    return (
      <div className="min-h-screen page-gradient">
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
          <BackLink defaultHref={`/flows/${flowId}/runs`} defaultLabel="Runs" className="inline-flex items-center gap-1.5 text-[13px] text-text-tertiary hover:text-text-primary mb-6 transition-colors" />
          <p className="text-text-secondary text-sm">Run not found.</p>
        </div>
      </div>
    )
  }

  const { data: flowRow } = await supabase.from('flows').select('name').eq('id', flowId).single()
  const flow = flowRow as { name: string } | null
  const rawSteps = (run.result as { steps?: unknown[] })?.steps ?? []
  const steps = maskSteps(rawSteps as Array<{ inputs?: unknown; outputs?: unknown; detail?: string }>)

  const duration = run.started_at && run.completed_at
    ? ((new Date(run.completed_at).getTime() - new Date(run.started_at).getTime()) / 1000).toFixed(1) + 's'
    : '—'

  const s = RUN_STATUS[run.status] ?? RUN_STATUS.queued

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        <BackLink defaultHref={`/flows/${flowId}/runs`} defaultLabel={flow?.name ?? 'Workflow'} />

        {/* Header card */}
        <div className="bg-surface rounded-xl border border-border-default shadow-sm p-5 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap mb-2">
                <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${s.bg} ${s.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                  {s.label}
                </span>
              </div>
              <h1 className="text-[18px] font-semibold text-text-primary leading-snug mb-1">
                {(run.payload as Record<string, unknown>)?.entity as string ?? run.job_type}
              </h1>
              <p className="text-[13px] text-text-secondary">
                {run.error ?? ((run.result as Record<string, unknown>)?.summary as string) ?? ''}
              </p>
            </div>
            <Link
              href={`/flows/${flowId}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-surface px-3 py-1.5 text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors flex-shrink-0 shadow-sm"
            >
              <RiSettings4Line size={13} />
              Edit workflow
            </Link>
          </div>

          <div className="flex items-center gap-5 mt-4 pt-4 border-t border-border-subtle">
            <div>
              <p className="text-[10px] text-text-tertiary uppercase tracking-wide mb-0.5">Date</p>
              <p className="text-[12px] text-text-primary">{formatDate(run.created_at)}</p>
            </div>
            <div className="w-px h-8 bg-border-subtle" />
            <div>
              <p className="text-[10px] text-text-tertiary uppercase tracking-wide mb-0.5">Duration</p>
              <p className="text-[12px] text-text-primary">{duration}</p>
            </div>
            <div className="w-px h-8 bg-border-subtle" />
            <div>
              <p className="text-[10px] text-text-tertiary uppercase tracking-wide mb-0.5">Steps</p>
              <p className="text-[12px] text-text-primary">{steps.length}</p>
            </div>
          </div>
        </div>

        {run.error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6 flex items-start gap-3">
            <RiCloseLine size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-[13px] text-red-700 leading-relaxed">{run.error}</p>
          </div>
        )}

        <div className="bg-surface rounded-xl border border-border-default shadow-sm">
          <div className="px-5 h-10 border-b border-[#2C2824] bg-[#1C1917] rounded-t-xl flex items-center">
            <span className="text-[11px] font-medium text-white/50 uppercase tracking-wide">Execution steps</span>
          </div>
          <div className="px-5 py-5">
            {steps.length === 0 ? (
              <p className="text-[13px] text-text-tertiary py-4 text-center">No step details available.</p>
            ) : (
              <div className="relative">
                <div className="absolute left-[13px] top-3.5 bottom-3.5 w-px bg-border-subtle" />
                <div className="flex flex-col gap-5">
                  {steps.map((step, i) => (
                    <div key={i} className="relative flex items-start gap-4">
                      <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <RiCheckLine size={13} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-[13px] font-medium text-text-primary leading-snug">
                          {(step as Record<string, unknown>).label as string ?? `Step ${i + 1}`}
                        </p>
                        {!!(step as Record<string, unknown>).detail && (
                          <p className="text-[12px] text-text-tertiary mt-0.5">
                            {(step as Record<string, unknown>).detail as string}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
