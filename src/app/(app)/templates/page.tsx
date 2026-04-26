'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth/context'
import { humanizeCardKind } from '@/lib/utils/humanize'
import { AppLogo } from '@/components/ui/AppLogos'
import Link from 'next/link'
import {
  RiStarLine,
  RiFlashlightLine,
  RiFileTextLine,
  RiFilterLine,
  RiCheckboxCircleLine,
  RiMoneyDollarCircleLine,
  RiSettings3Line,
  RiScalesLine,
  RiBriefcaseLine,
  RiBuildingLine,
  RiShoppingBagLine,
  RiShieldLine,
  RiUserHeartLine,
  RiMegaphoneLine,
  RiCustomerService2Line,
  RiServerLine,
  RiGroupLine,
  RiArrowDownSLine,
  RiArrowRightSLine,
  RiArrowLeftLine,
  RiLayoutGridLine,
  RiListUnordered,
} from '@remixicon/react'
import { SearchWithSuggest } from '@/components/ui/SearchWithSuggest'
import { TEMPLATE_DEFINITIONS, getTemplate, type TemplateCard } from '@/lib/flows/templates'

// ── Guided wizard types ────────────────────────────────────────────────────────

interface AutomationGoal {
  id: string
  label: string
  description: string
  templateId: string
}

interface GuidedDepartment {
  key: string
  label: string
  icon: React.ReactNode
  goals: AutomationGoal[]
}

interface GuidedIndustry {
  key: string
  label: string
  emoji: string
  tagline: string
  departments: GuidedDepartment[]
}

type GuidedStep = 'industry' | 'department' | 'goals' | 'result'
const GUIDED_STEPS: GuidedStep[] = ['industry', 'department', 'goals', 'result']

// ── Guided data ───────────────────────────────────────────────────────────────

const GUIDED_DATA: GuidedIndustry[] = [
  {
    key: 'real-estate',
    label: 'Real Estate',
    emoji: '🏠',
    tagline: 'Property management & leasing',
    departments: [
      {
        key: 'property-ops',
        label: 'Property Operations',
        icon: <RiSettings3Line size={16} />,
        goals: [
          {
            id: 're-maintenance',
            label: 'Route maintenance requests to the right vendor — track resolution end-to-end',
            description: 'Tenants submit requests through your portal. The right contractor is assigned automatically and the tenant gets a confirmation within minutes.',
            templateId: 'maintenance-request',
          },
          {
            id: 're-movein',
            label: 'Send a complete move-in checklist to new tenants the moment a lease is signed',
            description: 'New tenants receive a step-by-step checklist with document requirements, deposit instructions, and key pickup details — automatically.',
            templateId: 'tenant-move-in-checklist',
          },
          {
            id: 're-renewal',
            label: 'Remind tenants about lease renewal before it becomes urgent',
            description: 'Renewal notices go out at 90, 60, and 30 days — so you\'re never scrambling to fill a vacancy with two weeks\' notice.',
            templateId: 'lease-renewal',
          },
          {
            id: 're-inspection',
            label: 'Schedule inspections, collect field photos, and deliver a professional report',
            description: 'Quarterly inspection reports are generated automatically from field photos and delivered to property owners on a consistent schedule.',
            templateId: 'property-inspection-report',
          },
        ],
      },
      {
        key: 're-finance',
        label: 'Finance',
        icon: <RiMoneyDollarCircleLine size={16} />,
        goals: [
          {
            id: 're-invoice',
            label: 'Get invoices approved and into your accounting system without chasing anyone',
            description: 'Invoices are routed to the right approver based on amount, then posted to QuickBooks automatically once approved.',
            templateId: 'invoice-approval',
          },
          {
            id: 're-reminder',
            label: 'Send payment reminders automatically when invoices go past due',
            description: 'Reminders go out at 7, 14, and 30 days past due — consistently, without anyone having to remember to follow up.',
            templateId: 'payment-reminder-sequence',
          },
          {
            id: 're-books',
            label: 'Pull sales and expenses into QuickBooks every night — no manual entry',
            description: 'Every morning your books are up to date. No more end-of-week catch-up sessions or missed transactions.',
            templateId: 'bookkeeping-sync',
          },
          {
            id: 're-taxdocs',
            label: 'Collect W-9s and 1099 info from all vendors before tax season',
            description: 'Vendors receive an automated request and upload their forms directly. You get a complete compliance record with no chasing.',
            templateId: 'tax-document-collection',
          },
        ],
      },
      {
        key: 're-leasing',
        label: 'Leasing & Sales',
        icon: <RiUserHeartLine size={16} />,
        goals: [
          {
            id: 're-leadcapture',
            label: 'New inquiry from your website form → into your CRM and into follow-up',
            description: 'Every prospect who fills out your contact form lands in your CRM instantly — with a welcome email already sent.',
            templateId: 'lead-capture-form',
          },
          {
            id: 're-leadroute',
            label: 'Score new leads and assign the hottest ones to a leasing agent automatically',
            description: 'Leads are scored on intent and property type, then routed to the right agent — so your team focuses on the ones most likely to sign.',
            templateId: 'lead-qualification-score',
          },
          {
            id: 're-quote',
            label: 'Turn a CRM opportunity into a branded proposal and email it to the prospect',
            description: 'Proposals go out in minutes instead of hours, with consistent branding and property details pulled automatically from your CRM.',
            templateId: 'quote-generation',
          },
          {
            id: 're-review',
            label: 'Ask for a referral or review automatically after a lease is signed',
            description: 'Seven days after move-in, tenants receive a friendly message asking for a Google review or referral — without you having to remember.',
            templateId: 'post-purchase-review',
          },
        ],
      },
      {
        key: 're-legal',
        label: 'Leases & Legal',
        icon: <RiScalesLine size={16} />,
        goals: [
          {
            id: 're-docsign',
            label: 'Send a document for signature, collect the signed copy, and file it',
            description: 'Leases, addendums, and disclosures go out for signature and are filed automatically once signed — with a full audit trail.',
            templateId: 'document-review',
          },
          {
            id: 're-contracttrack',
            label: 'Track lease and contract expiry dates — send renewal notices before they lapse',
            description: 'No more manually checking spreadsheets. Notices go out at 90, 60, and 30 days before expiry — automatically.',
            templateId: 'contract-renewal-tracker',
          },
          {
            id: 're-nda',
            label: 'Send NDA templates, collect signatures, and file completed copies',
            description: 'NDAs go out instantly and are filed the moment they\'re signed — so confidential conversations can start without delay.',
            templateId: 'nda-collection',
          },
        ],
      },
    ],
  },
  {
    key: 'construction',
    label: 'Construction',
    emoji: '🔨',
    tagline: 'Field ops, subs & compliance',
    departments: [
      {
        key: 'con-field',
        label: 'Field Operations',
        icon: <RiSettings3Line size={16} />,
        goals: [
          {
            id: 'con-subonboard',
            label: 'Collect insurance certificates, W-9s, and licenses from subs before work starts',
            description: 'New subs receive an automated document request. Work doesn\'t start until everything is collected and verified — no manual chasing.',
            templateId: 'subcontractor-onboarding',
          },
          {
            id: 'con-safety',
            label: 'Run weekly safety checks and receive a flagged violations report every Monday',
            description: 'Site supervisors complete a digital checklist. Violations are flagged immediately and a compliance report is delivered every Monday morning.',
            templateId: 'safety-compliance-checklist',
          },
          {
            id: 'con-permit',
            label: 'Submit permit applications to the city portal and track status without manual follow-up',
            description: 'Permit forms are auto-filled from your project data and submitted to the government portal. Status updates come to you.',
            templateId: 'permit-filing-automation',
          },
          {
            id: 'con-vendor',
            label: 'Qualify new suppliers by collecting all compliance documents upfront',
            description: 'Suppliers receive an automated request for their COI, W-9, and other required docs before they\'re added to your approved vendor list.',
            templateId: 'vendor-qualification',
          },
        ],
      },
      {
        key: 'con-finance',
        label: 'Finance & Billing',
        icon: <RiMoneyDollarCircleLine size={16} />,
        goals: [
          {
            id: 'con-invoice',
            label: 'Get invoices approved and into your books without chasing anyone',
            description: 'Invoices are routed to the right approver based on amount, then posted to your accounting system automatically once approved.',
            templateId: 'invoice-approval',
          },
          {
            id: 'con-reminder',
            label: 'Send payment reminders automatically when invoices go past due',
            description: 'Follow-up emails go out at 7, 14, and 30 days past due — so you get paid faster without the awkward calls.',
            templateId: 'payment-reminder-sequence',
          },
          {
            id: 'con-expense',
            label: 'Collect expense reports from field staff and route them for approval by amount',
            description: 'Field staff submit receipts and expenses are routed to the right manager based on the dollar amount — no spreadsheets.',
            templateId: 'expense-report-review',
          },
          {
            id: 'con-cashflow',
            label: 'Get an alert the moment your bank balance drops below a safe threshold',
            description: 'Your bank balance is checked every morning. If it drops below a threshold you set, you get an immediate alert before it causes a problem.',
            templateId: 'cash-flow-alert',
          },
        ],
      },
      {
        key: 'con-hr',
        label: 'HR & People',
        icon: <RiGroupLine size={16} />,
        goals: [
          {
            id: 'con-newhire',
            label: 'Walk new hires through paperwork, IT setup, and system access on day one',
            description: 'New employees receive their offer letter, complete their I-9 and W-4 digitally, and IT gets an automated provisioning request.',
            templateId: 'employee-onboarding',
          },
          {
            id: 'con-timesheet',
            label: 'Collect and approve weekly timesheets — flag overtime automatically',
            description: 'Timesheets come in every Friday. Overtime entries are flagged for manager review. No more spreadsheets or email threads.',
            templateId: 'timesheet-approval',
          },
          {
            id: 'con-offboard',
            label: 'Revoke access, archive files, and notify the team when someone leaves',
            description: 'When someone exits, their system access is revoked, their files are archived, and the team is notified — in a single automated flow.',
            templateId: 'employee-offboarding',
          },
        ],
      },
      {
        key: 'con-contracts',
        label: 'Contracts & Legal',
        icon: <RiScalesLine size={16} />,
        goals: [
          {
            id: 'con-docsign',
            label: 'Send a contract for signature, collect the signed copy, and file it automatically',
            description: 'Subcontractor agreements, change orders, and lien waivers go out for signature and are filed the moment they\'re signed.',
            templateId: 'document-review',
          },
          {
            id: 'con-contracttrack',
            label: 'Track contract expiry dates and send renewal notices before they lapse',
            description: 'No more missed renewals. Notices go out at 90, 60, and 30 days before expiry — automatically, for every contract in your system.',
            templateId: 'contract-renewal-tracker',
          },
          {
            id: 'con-taxdocs',
            label: 'Collect W-9s and 1099 info from all subs and vendors before tax season',
            description: 'Automated requests go out in November. Vendors upload their forms directly. You get a complete compliance record with no chasing.',
            templateId: 'tax-document-collection',
          },
        ],
      },
    ],
  },
  {
    key: 'professional-services',
    label: 'Professional Services',
    emoji: '💼',
    tagline: 'Client work, billing & delivery',
    departments: [
      {
        key: 'ps-client',
        label: 'Client Operations',
        icon: <RiBriefcaseLine size={16} />,
        goals: [
          {
            id: 'ps-onboard',
            label: 'Walk new clients through welcome emails, document collection, and account setup',
            description: 'Clients receive a branded welcome email, upload their documents, and are marked active in your CRM — without anyone doing it manually.',
            templateId: 'new-client-onboarding',
          },
          {
            id: 'ps-kickoff',
            label: 'Kick off new projects: welcome packet, signed SOW, and team notification',
            description: 'The client gets a welcome packet and SOW to sign. Once signed, your team is notified and the project gets underway automatically.',
            templateId: 'project-kickoff',
          },
          {
            id: 'ps-handoff',
            label: 'Package final deliverables, send to client, and get sign-off — all in one flow',
            description: 'Deliverables are bundled with a cover letter and sent to the client. Sign-off is collected and logged for billing.',
            templateId: 'client-deliverable-handoff',
          },
          {
            id: 'ps-timesheet',
            label: 'Collect and approve weekly timesheets — flag budget overruns automatically',
            description: 'Timesheets come in every Friday. Hours over budget are flagged for manager review before the client invoice is issued.',
            templateId: 'timesheet-approval',
          },
        ],
      },
      {
        key: 'ps-finance',
        label: 'Finance & Billing',
        icon: <RiMoneyDollarCircleLine size={16} />,
        goals: [
          {
            id: 'ps-invoice',
            label: 'Get invoices approved and into your accounting system without chasing anyone',
            description: 'Invoices are routed to the right approver, then posted to QuickBooks or Xero automatically once approved.',
            templateId: 'invoice-approval',
          },
          {
            id: 'ps-reminder',
            label: 'Send payment reminders automatically when client invoices go past due',
            description: 'Reminders go out at 7, 14, and 30 days past due — professionally, without anyone having to remember or feel awkward.',
            templateId: 'payment-reminder-sequence',
          },
          {
            id: 'ps-quote',
            label: 'Turn a CRM opportunity into a branded quote and email it to the prospect',
            description: 'Quotes go out in minutes instead of hours, with consistent branding and deal details pulled from your CRM automatically.',
            templateId: 'quote-generation',
          },
          {
            id: 'ps-dashboard',
            label: 'Start every week with a one-page financial dashboard in your inbox',
            description: 'Revenue, expenses, and cash position are pulled from your accounting tools and emailed every Monday morning — no dashboard login required.',
            templateId: 'financial-dashboard-update',
          },
        ],
      },
      {
        key: 'ps-bizdev',
        label: 'Business Development',
        icon: <RiUserHeartLine size={16} />,
        goals: [
          {
            id: 'ps-leadcapture',
            label: 'New inquiry from your website → into your CRM and into follow-up instantly',
            description: 'Every prospect who contacts you lands in your CRM within seconds, with a welcome email already sent.',
            templateId: 'lead-capture-form',
          },
          {
            id: 'ps-leadroute',
            label: 'Score new leads and assign the hottest ones to a team member automatically',
            description: 'Leads are scored on company size and intent, then routed to the right person — so the team focuses where it matters most.',
            templateId: 'lead-qualification-score',
          },
          {
            id: 'ps-digest',
            label: 'Send a daily pipeline digest to your team each morning',
            description: 'Every morning, your team gets a digest of what moved, what stalled, and what closes this week — without opening the CRM.',
            templateId: 'sales-pipeline-digest',
          },
          {
            id: 'ps-review',
            label: 'Ask for a referral or testimonial automatically after a project closes',
            description: 'Seven days after project completion, clients receive a friendly message asking for a review or referral — without you having to remember.',
            templateId: 'post-purchase-review',
          },
        ],
      },
    ],
  },
  {
    key: 'retail',
    label: 'Retail',
    emoji: '🛍️',
    tagline: 'Orders, customers & suppliers',
    departments: [
      {
        key: 'ret-ops',
        label: 'Store Operations',
        icon: <RiShoppingBagLine size={16} />,
        goals: [
          {
            id: 'ret-orders',
            label: 'New order → confirm, notify fulfillment, update inventory, and send tracking',
            description: 'Every order triggers a confirmation to the customer, a fulfillment alert to your warehouse, and an inventory update — automatically.',
            templateId: 'order-processing',
          },
          {
            id: 'ret-returns',
            label: 'Accept return requests, generate return labels, and trigger refunds automatically',
            description: 'Returns are processed quickly. Customers get a label by email, and their refund is triggered the moment the item is received.',
            templateId: 'returns-processing',
          },
          {
            id: 'ret-supplier',
            label: 'Collect W-9s, banking details, and compliance docs from new suppliers before the first order',
            description: 'New suppliers receive an automated document request. They\'re not added to your system until everything is collected and verified.',
            templateId: 'supplier-onboarding',
          },
          {
            id: 'ret-refund',
            label: 'Log refund requests, route large ones for approval, and notify customers of the outcome',
            description: 'Refund requests are tracked consistently. Large refunds go to a manager before being processed. Customers are always notified.',
            templateId: 'refund-request',
          },
        ],
      },
      {
        key: 'ret-marketing',
        label: 'Marketing',
        icon: <RiMegaphoneLine size={16} />,
        goals: [
          {
            id: 'ret-drip',
            label: 'New subscriber → send a 5-step welcome and education sequence automatically',
            description: 'New email subscribers get a branded welcome sequence that educates, builds trust, and nudges them toward a first purchase — on autopilot.',
            templateId: 'email-drip-campaign',
          },
          {
            id: 'ret-review',
            label: 'Ask customers for a review automatically 7 days after their purchase',
            description: 'A week after every order, customers get a friendly review request. More 5-star reviews without anyone having to ask manually.',
            templateId: 'post-purchase-review',
          },
          {
            id: 'ret-leadmagnet',
            label: 'New download form → instantly deliver the resource and tag the lead in your CRM',
            description: 'Someone downloads your guide or offer. They get it instantly. Your CRM tags them as a warm lead and puts them into follow-up.',
            templateId: 'lead-magnet-delivery',
          },
          {
            id: 'ret-segment',
            label: 'Tag customers based on purchase history so campaigns target the right audience',
            description: 'Customers are automatically segmented by what they\'ve bought and when. Campaigns hit the right people instead of your entire list.',
            templateId: 'customer-segmentation',
          },
        ],
      },
      {
        key: 'ret-cs',
        label: 'Customer Service',
        icon: <RiCustomerService2Line size={16} />,
        goals: [
          {
            id: 'ret-triage',
            label: 'Categorize incoming support emails and route them to the right team member',
            description: 'Support, billing, and sales emails land in one inbox but get routed to the right person automatically — no more manual sorting.',
            templateId: 'support-ticket-triage',
          },
          {
            id: 'ret-booking',
            label: 'When a customer books, add to calendar, confirm by email, and send a 24-hour reminder',
            description: 'Bookings are added to your calendar instantly, confirmed with the customer, and followed up with a reminder the day before.',
            templateId: 'appointment-booking',
          },
        ],
      },
      {
        key: 'ret-finance',
        label: 'Finance',
        icon: <RiMoneyDollarCircleLine size={16} />,
        goals: [
          {
            id: 'ret-invoice',
            label: 'Get invoices approved and into your books without chasing anyone',
            description: 'Invoices are routed to the right approver and posted to your accounting system automatically once approved.',
            templateId: 'invoice-approval',
          },
          {
            id: 'ret-cashflow',
            label: 'Get an alert the moment your bank balance drops below a safe threshold',
            description: 'Your bank balance is checked daily. If it drops below a threshold you set, you get an immediate alert before it causes a problem.',
            templateId: 'cash-flow-alert',
          },
          {
            id: 'ret-taxdocs',
            label: 'Collect W-9s and 1099 info from all vendors before tax season',
            description: 'Automated requests go out in November. Vendors upload their forms directly. You get a complete compliance record.',
            templateId: 'tax-document-collection',
          },
        ],
      },
    ],
  },
  {
    key: 'insurance',
    label: 'Insurance',
    emoji: '🛡️',
    tagline: 'Policies, claims & renewals',
    departments: [
      {
        key: 'ins-policy',
        label: 'Policy Operations',
        icon: <RiShieldLine size={16} />,
        goals: [
          {
            id: 'ins-renewal',
            label: 'Track policy expiry dates and send renewal notices to clients automatically',
            description: 'Renewal notices go out at 60 and 30 days before expiry — so clients never let coverage lapse and agents never miss a renewal.',
            templateId: 'policy-renewal-reminder',
          },
          {
            id: 'ins-claims',
            label: 'Let clients submit claims with supporting documents and route them to an adjuster',
            description: 'Claims are submitted through a structured form, documents are collected, and the right adjuster receives the assignment within minutes.',
            templateId: 'claims-intake',
          },
          {
            id: 'ins-vendor',
            label: 'Collect insurance, licensing, and compliance documents from vendors',
            description: 'Vendors receive an automated document request. They\'re not added to your approved list until everything is collected and verified.',
            templateId: 'vendor-qualification',
          },
          {
            id: 'ins-docsign',
            label: 'Send a policy document for signature, collect the signed copy, and file it',
            description: 'Policy agreements go out for signature and are filed automatically once signed — with a full audit trail.',
            templateId: 'document-review',
          },
        ],
      },
      {
        key: 'ins-sales',
        label: 'Sales & New Business',
        icon: <RiUserHeartLine size={16} />,
        goals: [
          {
            id: 'ins-leadcapture',
            label: 'New inquiry from your website → into your CRM and into follow-up instantly',
            description: 'Every prospect who contacts you lands in your CRM within seconds, with a welcome email already sent.',
            templateId: 'lead-capture-form',
          },
          {
            id: 'ins-leadroute',
            label: 'Score new leads and assign the hot ones to an agent automatically',
            description: 'Leads are scored on coverage type and intent, then routed to the right agent — so your team focuses where it matters most.',
            templateId: 'lead-qualification-score',
          },
          {
            id: 'ins-digest',
            label: 'Send a daily pipeline digest to your agents each morning',
            description: 'Every morning, agents get a digest of what moved, what stalled, and what closes this week — without opening the CRM.',
            templateId: 'sales-pipeline-digest',
          },
          {
            id: 'ins-review',
            label: 'Ask for a referral automatically after a policy is issued',
            description: 'New policyholders receive a friendly referral request seven days after their policy is activated — without anyone having to remember.',
            templateId: 'post-purchase-review',
          },
        ],
      },
    ],
  },
  {
    key: 'general',
    label: 'Any Industry',
    emoji: '⚡',
    tagline: 'Works for any type of business',
    departments: [
      {
        key: 'gen-finance',
        label: 'Finance',
        icon: <RiMoneyDollarCircleLine size={16} />,
        goals: [
          {
            id: 'gen-invoice',
            label: 'Get invoices approved and into your accounting system without chasing anyone',
            description: 'Invoices are routed to the right approver based on amount, then posted to QuickBooks or Xero automatically once approved.',
            templateId: 'invoice-approval',
          },
          {
            id: 'gen-reminder',
            label: 'Send payment reminders automatically when invoices go past due',
            description: 'Reminders go out at 7, 14, and 30 days past due — so you get paid faster without the awkward phone calls.',
            templateId: 'payment-reminder-sequence',
          },
          {
            id: 'gen-cashflow',
            label: 'Get an alert the moment your bank balance drops below a safe threshold',
            description: 'Your bank balance is checked every morning. If it drops below a threshold you set, you get an immediate alert.',
            templateId: 'cash-flow-alert',
          },
          {
            id: 'gen-books',
            label: 'Pull sales and expenses into QuickBooks every night — no manual entry',
            description: 'Every morning your books are up to date. No more end-of-week catch-up sessions or missed transactions.',
            templateId: 'bookkeeping-sync',
          },
          {
            id: 'gen-taxdocs',
            label: 'Collect W-9s and 1099 info from all vendors before tax season',
            description: 'Vendors receive an automated request and upload their forms directly. You get a complete compliance record with no chasing.',
            templateId: 'tax-document-collection',
          },
          {
            id: 'gen-expense',
            label: 'Collect expense reports and route them for approval by amount',
            description: 'Staff submit receipts and reports are routed to the right manager based on the dollar amount.',
            templateId: 'expense-report-review',
          },
        ],
      },
      {
        key: 'gen-sales',
        label: 'Sales',
        icon: <RiUserHeartLine size={16} />,
        goals: [
          {
            id: 'gen-leadcapture',
            label: 'New inquiry from your website form → into your CRM and into follow-up',
            description: 'Every prospect who contacts you lands in your CRM within seconds, with a welcome email already sent.',
            templateId: 'lead-capture-form',
          },
          {
            id: 'gen-leadroute',
            label: 'Score new leads and assign the hottest ones to a rep automatically',
            description: 'Leads are scored on company size and intent, then routed to the right person — so the team focuses where it matters most.',
            templateId: 'lead-qualification-score',
          },
          {
            id: 'gen-digest',
            label: 'Send a daily pipeline digest to your team each morning',
            description: 'Every morning, your team gets a digest of what moved, what stalled, and what closes this week — without opening the CRM.',
            templateId: 'sales-pipeline-digest',
          },
          {
            id: 'gen-quote',
            label: 'Turn a CRM opportunity into a branded quote and email it to the prospect',
            description: 'Quotes go out in minutes instead of hours, with consistent branding and deal details pulled from your CRM automatically.',
            templateId: 'quote-generation',
          },
          {
            id: 'gen-review',
            label: 'Ask for a review or referral automatically after a sale or project closes',
            description: 'Seven days after closing, clients get a friendly review request — without anyone having to remember to send it.',
            templateId: 'post-purchase-review',
          },
        ],
      },
      {
        key: 'gen-marketing',
        label: 'Marketing',
        icon: <RiMegaphoneLine size={16} />,
        goals: [
          {
            id: 'gen-drip',
            label: 'New subscriber → send a 5-step welcome and education sequence automatically',
            description: 'New email subscribers get a branded welcome sequence that educates, builds trust, and converts — on autopilot.',
            templateId: 'email-drip-campaign',
          },
          {
            id: 'gen-leadmagnet',
            label: 'New download form → instantly deliver the resource and tag the lead in your CRM',
            description: 'Someone downloads your guide or offer. They get it instantly. Your CRM tags them as a warm lead.',
            templateId: 'lead-magnet-delivery',
          },
          {
            id: 'gen-segment',
            label: 'Tag customers based on purchase history so campaigns target the right audience',
            description: 'Customers are automatically segmented by what they\'ve bought and when. Campaigns hit the right people, not your entire list.',
            templateId: 'customer-segmentation',
          },
          {
            id: 'gen-adreport',
            label: 'Pull ad performance from all platforms and email a one-page report each Friday',
            description: 'Spend, clicks, and conversions are pulled from your ad platforms and delivered as a one-page summary — every week, automatically.',
            templateId: 'ad-campaign-report',
          },
        ],
      },
      {
        key: 'gen-hr',
        label: 'HR',
        icon: <RiGroupLine size={16} />,
        goals: [
          {
            id: 'gen-newhire',
            label: 'Walk new hires through paperwork, IT setup, and system access on day one',
            description: 'New employees receive their offer letter, complete their paperwork digitally, and IT gets an automated provisioning request.',
            templateId: 'employee-onboarding',
          },
          {
            id: 'gen-timesheet',
            label: 'Collect and approve weekly timesheets — flag overtime automatically',
            description: 'Timesheets come in every Friday. Overtime entries are flagged for manager review. No more spreadsheets or email threads.',
            templateId: 'timesheet-approval',
          },
          {
            id: 'gen-offboard',
            label: 'Revoke access, archive files, and notify the team when someone leaves',
            description: 'When someone exits, their system access is revoked, their files are archived, and the team is notified — in a single automated flow.',
            templateId: 'employee-offboarding',
          },
          {
            id: 'gen-approval',
            label: 'Route any request — PTO, expense, software — to the right approver consistently',
            description: 'Every request reaches the right approver based on type and amount. No more chasing. Full audit trail of who approved what.',
            templateId: 'routine-approval',
          },
        ],
      },
      {
        key: 'gen-ops',
        label: 'Operations',
        icon: <RiSettings3Line size={16} />,
        goals: [
          {
            id: 'gen-clientonboard',
            label: 'Welcome new clients with automated emails, document collection, and CRM updates',
            description: 'Clients are fully onboarded with all paperwork complete within 48 hours — without anyone doing it manually.',
            templateId: 'new-client-onboarding',
          },
          {
            id: 'gen-vendor',
            label: 'Collect insurance, licensing, and compliance documents from new vendors',
            description: 'Vendors receive an automated document request. They\'re not added to your approved list until everything is collected and verified.',
            templateId: 'vendor-qualification',
          },
          {
            id: 'gen-weekly',
            label: 'Auto-generate and email a weekly business summary every Monday',
            description: 'Key metrics and project updates are compiled into a clean report and emailed to stakeholders every Monday morning — no manual writing.',
            templateId: 'weekly-status-report',
          },
        ],
      },
      {
        key: 'gen-cs',
        label: 'Customer Service',
        icon: <RiCustomerService2Line size={16} />,
        goals: [
          {
            id: 'gen-triage',
            label: 'Categorize incoming support emails and route them to the right team member',
            description: 'Support, billing, and sales emails land in one inbox but get routed to the right person automatically — no more manual sorting.',
            templateId: 'support-ticket-triage',
          },
          {
            id: 'gen-booking',
            label: 'When a client books, add to calendar, confirm by email, and send a 24-hour reminder',
            description: 'Bookings are added to your calendar instantly, confirmed with the client, and followed up with a reminder the day before.',
            templateId: 'appointment-booking',
          },
          {
            id: 'gen-orders',
            label: 'New order → confirm, notify fulfillment, update inventory, and send tracking',
            description: 'Every order triggers a confirmation to the customer, a fulfillment alert, and an inventory update — all automatically.',
            templateId: 'order-processing',
          },
          {
            id: 'gen-refund',
            label: 'Log refund requests, route large ones for approval, and notify customers of the outcome',
            description: 'Refund requests are tracked consistently. Large refunds go to a manager before being processed. Customers are always notified.',
            templateId: 'refund-request',
          },
        ],
      },
      {
        key: 'gen-legal',
        label: 'Legal',
        icon: <RiScalesLine size={16} />,
        goals: [
          {
            id: 'gen-docsign',
            label: 'Send a document for signature, collect the signed copy, and file it automatically',
            description: 'Contracts, NDAs, and agreements go out for signature and are filed automatically once signed — with a full audit trail.',
            templateId: 'document-review',
          },
          {
            id: 'gen-contracttrack',
            label: 'Track contract expiry dates and send renewal notices before they lapse',
            description: 'No more missed renewals. Notices go out at 90, 60, and 30 days before expiry — automatically, for every contract in your system.',
            templateId: 'contract-renewal-tracker',
          },
          {
            id: 'gen-nda',
            label: 'Send NDA templates, collect signatures, and file completed copies',
            description: 'NDAs go out instantly and are filed the moment they\'re signed — so confidential conversations can start without delay.',
            templateId: 'nda-collection',
          },
          {
            id: 'gen-taxdocsleg',
            label: 'Collect W-9s and 1099 info from all vendors before tax season',
            description: 'Automated requests go out in November. Vendors upload their forms directly. You get a complete compliance record.',
            templateId: 'tax-document-collection',
          },
        ],
      },
      {
        key: 'gen-it',
        label: 'IT',
        icon: <RiServerLine size={16} />,
        goals: [
          {
            id: 'gen-datasync',
            label: 'Keep records in sync between two tools without any copy-paste',
            description: 'Both tools stay updated automatically — CRM, project management, helpdesk — so the team always sees the same data.',
            templateId: 'data-sync',
          },
          {
            id: 'gen-docaccess',
            label: 'New document → automatically share it with the right team based on its filename',
            description: 'Files added to shared folders are routed to the right team instantly — no IT tickets, no missed access.',
            templateId: 'document-access-control',
          },
          {
            id: 'gen-offboardit',
            label: 'Revoke access, archive files, and notify the team when someone leaves',
            description: 'When someone exits, their system access is revoked, their files are archived, and the team is notified — in a single secure flow.',
            templateId: 'employee-offboarding',
          },
          {
            id: 'gen-approvalit',
            label: 'Route any request — PTO, expense, software purchase — to the right approver',
            description: 'Every request reaches the right approver based on type and amount. Full audit trail of who approved what and when.',
            templateId: 'routine-approval',
          },
        ],
      },
    ],
  },
]

// Maps guided industry key → browse sector filter value (null = no pre-filter)
const INDUSTRY_TO_SECTOR: Record<string, string | null> = {
  'real-estate':           'Real Estate',
  'construction':          'Construction',
  'professional-services': 'Professional Services',
  'retail':                'Retail',
  'insurance':             'Insurance',
  'general':               null,
}

// ── Browse mode data ──────────────────────────────────────────────────────────

interface Template {
  id: string
  name: string
  sector: string
  description: string
  pinned?: boolean
}

const TEMPLATES: Template[] = [
  // Pinned / Popular
  { id: 'invoice-approval',         name: 'Invoice Approval',           sector: 'Finance',               description: 'Get invoices approved and posted to your books automatically — no manual follow-up needed.', pinned: true },
  { id: 'new-client-onboarding',    name: 'New Client Onboarding',      sector: 'Operations',            description: 'Welcome new clients with automated emails, document collection, and CRM updates.', pinned: true },
  { id: 'document-review',          name: 'Document Review & Sign',     sector: 'Legal',                 description: 'Send documents for signature, track completion, and file signed copies automatically.', pinned: true },
  { id: 'maintenance-request',      name: 'Maintenance Request',        sector: 'Real Estate',           description: 'Log requests, assign the right vendor, and track resolution — all hands-free.', pinned: true },
  { id: 'subcontractor-onboarding', name: 'Subcontractor Onboarding',   sector: 'Construction',          description: 'Collect COI, W-9, and trade licenses from subs — verify compliance automatically.', pinned: true },
  // Finance
  { id: 'expense-report-review',    name: 'Expense Report Review',      sector: 'Finance',               description: 'Collect expense reports and route them for approval based on amount.' },
  { id: 'payment-reminder-sequence',name: 'Payment Reminder Sequence',  sector: 'Finance',               description: 'Automatically send payment reminders at 3, 7, and 14 days past due.' },
  { id: 'tax-document-collection',  name: 'Tax Document Collection',    sector: 'Finance',               description: 'Collect W-9s and 1099s from all vendors before tax season.' },
  // Operations
  { id: 'employee-onboarding',      name: 'Employee Onboarding',        sector: 'Operations',            description: 'Welcome new hires with emails, document collection, and system access setup.' },
  { id: 'vendor-qualification',     name: 'Vendor Qualification',       sector: 'Operations',            description: 'Collect insurance, licensing, and compliance documents from vendors.' },
  { id: 'weekly-status-report',     name: 'Weekly Status Report',       sector: 'Operations',            description: 'Auto-generate and email a weekly business summary every Monday.' },
  // Legal
  { id: 'contract-renewal-tracker', name: 'Contract Renewal Tracker',   sector: 'Legal',                 description: 'Track contract expiry dates and send renewal notices automatically.' },
  { id: 'nda-collection',           name: 'NDA Collection',             sector: 'Legal',                 description: 'Send NDA templates, collect signatures, and file completed copies.' },
  // Professional Services
  { id: 'project-kickoff',          name: 'Project Kickoff',            sector: 'Professional Services',  description: 'Create project folders, assign tasks, and notify your team on engagement start.' },
  { id: 'timesheet-approval',       name: 'Timesheet Approval',         sector: 'Professional Services',  description: 'Collect and approve weekly timesheets — flag overtime automatically.' },
  { id: 'client-deliverable-handoff',name:'Client Deliverable Handoff', sector: 'Professional Services',  description: 'Compile deliverables, send to client, and get sign-off — all in one flow.' },
  // Real Estate
  { id: 'lease-renewal',            name: 'Lease Renewal',              sector: 'Real Estate',           description: 'Send renewal reminders, generate updated agreements, and collect signatures.' },
  { id: 'tenant-move-in-checklist', name: 'Tenant Move-In Checklist',   sector: 'Real Estate',           description: 'Collect deposit, distribute keys, and schedule the move-in inspection.' },
  { id: 'property-inspection-report',name:'Property Inspection Report', sector: 'Real Estate',           description: 'Schedule inspections, collect photos, and generate a professional report.' },
  // Construction
  { id: 'permit-filing-automation', name: 'Permit Filing Automation',   sector: 'Construction',          description: 'Collect forms, auto-fill the government portal, and track permit status.' },
  { id: 'safety-compliance-checklist',name:'Safety Compliance Checklist',sector: 'Construction',          description: 'Run weekly safety checks, log results, and flag violations for review.' },
  // Retail
  { id: 'supplier-onboarding',      name: 'Supplier Onboarding',        sector: 'Retail',                description: 'Collect W-9s, banking details, and compliance documents from new suppliers.' },
  { id: 'returns-processing',       name: 'Returns Processing',         sector: 'Retail',                description: 'Automate return authorization, refund issuance, and restock notifications.' },
  // Insurance
  { id: 'policy-renewal-reminder',  name: 'Policy Renewal Reminder',    sector: 'Insurance',             description: 'Track policy expiry dates and send renewal notices to clients automatically.' },
  { id: 'claims-intake',            name: 'Claims Intake',              sector: 'Insurance',             description: 'Collect claim details, upload photos, and route to the right adjuster.' },
  // Finance (additional)
  { id: 'bookkeeping-sync',         name: 'Bookkeeping Sync',           sector: 'Finance',               description: 'Pull sales and expenses each night and post them to QuickBooks or Xero — no manual entry.' },
  { id: 'payroll-compliance-reminder', name: 'Payroll & Tax Reminder',  sector: 'Finance',               description: 'Get reminders before quarterly payroll filings, sales tax, and 1099 deadlines.' },
  { id: 'financial-dashboard-update', name: 'Weekly Financial Dashboard', sector: 'Finance',             description: 'Auto-generate a one-page financial dashboard every Monday morning.' },
  { id: 'cash-flow-alert',          name: 'Low Cash Flow Alert',        sector: 'Finance',               description: 'Watch your bank balance and get an alert when cash dips below a safe threshold.' },
  // Sales & CRM
  { id: 'lead-capture-form',        name: 'Lead Capture from Form',     sector: 'Sales & CRM',           description: 'New form submission instantly creates a CRM contact and sends a welcome email.', pinned: true },
  { id: 'lead-qualification-score', name: 'Lead Qualification & Routing', sector: 'Sales & CRM',         description: 'Score leads on size and intent, then assign hot ones to a rep automatically.' },
  { id: 'sales-pipeline-digest',    name: 'Daily Sales Pipeline Digest', sector: 'Sales & CRM',          description: 'Email your team a digest each morning of what moved, what stalled, and what closes this week.' },
  { id: 'quote-generation',         name: 'Quote & Proposal Generator', sector: 'Sales & CRM',           description: 'Turn a CRM opportunity into a branded PDF quote and email it to the prospect.' },
  { id: 'post-purchase-review',     name: 'Post-Purchase Review Request', sector: 'Sales & CRM',         description: 'Wait 7 days after purchase, then ask the customer for a review or referral.' },
  // Marketing
  { id: 'email-drip-campaign',      name: 'Email Nurture Sequence',     sector: 'Marketing',             description: 'Send a 5-step welcome and education sequence to new subscribers automatically.' },
  { id: 'social-media-schedule',    name: 'Social Media Scheduler',     sector: 'Marketing',             description: 'Read this week\'s posts from a calendar and publish them on schedule.' },
  { id: 'ad-campaign-report',       name: 'Weekly Ad Campaign Report',  sector: 'Marketing',             description: 'Pull spend, clicks, and conversions from your ad platforms and email a one-page report each Friday.' },
  { id: 'lead-magnet-delivery',     name: 'Lead Magnet Delivery',       sector: 'Marketing',             description: 'New download form → instantly email the PDF and tag the lead in your CRM.' },
  { id: 'customer-segmentation',    name: 'Customer Segmentation',      sector: 'Marketing',             description: 'Tag customers based on purchase history so campaigns target the right audience.' },
  // Customer Service
  { id: 'support-ticket-triage',    name: 'Support Ticket Triage',      sector: 'Customer Service',      description: 'Categorize incoming support emails and route each to the right team member.', pinned: true },
  { id: 'appointment-booking',      name: 'Appointment Booking & Reminders', sector: 'Customer Service', description: 'Add bookings to your calendar, confirm by email, and send a 24-hour reminder.' },
  { id: 'order-processing',         name: 'Order Processing',           sector: 'Customer Service',      description: 'Confirm orders, notify fulfillment, update inventory, and send tracking — all in one flow.' },
  { id: 'refund-request',           name: 'Refund Request Handling',    sector: 'Customer Service',      description: 'Log refund requests, route the big ones for approval, and notify the customer of the outcome.' },
  // IT & Internal
  { id: 'data-sync',                name: 'Cross-Tool Data Sync',       sector: 'IT & Internal',         description: 'Keep records in sync between two tools — like CRM and project management — without copy-paste.' },
  { id: 'document-access-control',  name: 'Document Access Control',    sector: 'IT & Internal',         description: 'New document → automatically share it with the right team based on its filename.' },
  { id: 'employee-offboarding',     name: 'Employee Offboarding',       sector: 'IT & Internal',         description: 'Revoke access, archive files, and notify the team — in a single secure flow.' },
  { id: 'routine-approval',         name: 'Routine Approval Workflow',  sector: 'IT & Internal',         description: 'Route any request — PTO, expense, software — to the right approver based on type and amount.' },
]

// Icon + color per card type
const TYPE_STEP: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  trigger: { icon: <RiFlashlightLine size={11} />,       color: '#F59E0B', label: 'Trigger' },
  input:   { icon: <RiFileTextLine size={11} />,         color: '#3B82F6', label: 'Input' },
  rule:    { icon: <RiFilterLine size={11} />,           color: '#F97316', label: 'Rule' },
  action:  { icon: <RiCheckboxCircleLine size={11} />,   color: '#0D9488', label: 'Action' },
}

const SECTOR_META: Record<string, { icon: React.ReactNode }> = {
  Finance:                { icon: <RiMoneyDollarCircleLine size={11} /> },
  'Sales & CRM':          { icon: <RiUserHeartLine size={11} /> },
  Marketing:              { icon: <RiMegaphoneLine size={11} /> },
  'Customer Service':     { icon: <RiCustomerService2Line size={11} /> },
  'IT & Internal':        { icon: <RiServerLine size={11} /> },
  Operations:             { icon: <RiSettings3Line size={11} /> },
  Legal:                  { icon: <RiScalesLine size={11} /> },
  'Professional Services':{ icon: <RiBriefcaseLine size={11} /> },
  'Real Estate':          { icon: <RiBuildingLine size={11} /> },
  Construction:           { icon: <RiBuildingLine size={11} /> },
  Retail:                 { icon: <RiShoppingBagLine size={11} /> },
  Insurance:              { icon: <RiShieldLine size={11} /> },
}

function TemplateViz({ cards }: { cards: TemplateCard[] }) {
  if (!cards || cards.length === 0) return null
  const deduped: TemplateCard[] = []
  for (const card of cards) {
    if (deduped.length === 0 || deduped[deduped.length - 1].type !== card.type) {
      deduped.push(card)
    }
  }
  const visible = deduped.slice(0, 5)
  const overflow = cards.length - visible.length
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {visible.map((card, i) => {
        const step = TYPE_STEP[card.type] ?? TYPE_STEP.action
        return (
          <div key={i} className="flex items-center gap-1.5">
            <div className="flex items-center gap-1">
              <span style={{ color: step.color }} className="flex-shrink-0">{step.icon}</span>
              <span className="text-[10px] font-medium text-text-secondary leading-none">{humanizeCardKind(card.card_kind)}</span>
            </div>
            {i < visible.length - 1 && (
              <svg width="10" height="6" viewBox="0 0 10 6" className="flex-shrink-0 text-[#C8CDD8]">
                <path d="M0 3h8M6 1l2 2-2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            )}
          </div>
        )
      })}
      {overflow > 0 && (
        <span className="text-[10px] text-text-tertiary font-medium">+{overflow} more</span>
      )}
    </div>
  )
}

const SECTOR_ORDER = ['Finance', 'Sales & CRM', 'Marketing', 'Customer Service', 'IT & Internal', 'Operations', 'Legal', 'Professional Services', 'Real Estate', 'Construction', 'Retail', 'Insurance']

const BADGE_STYLES: Record<string, string> = {
  'Most Popular':      'bg-accent/10 text-accent',
  'Recommended':       'bg-emerald-50 text-emerald-700',
  'Beginner Friendly': 'bg-blue-50 text-blue-700',
  'Compliance':        'bg-amber-50 text-amber-700',
  'Time Saver':        'bg-teal-50 text-teal-700',
  'New':               'bg-accent/10 text-accent',
}

const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  beginner:     { label: '~3 min setup', color: 'text-emerald-600' },
  intermediate: { label: '~10 min setup', color: 'text-amber-600' },
  advanced:     { label: '~15 min setup', color: 'text-orange-600' },
}

function TemplateBrowseCard({ template }: { template: Template }) {
  const def = TEMPLATE_DEFINITIONS.find((d) => d.id === template.id)
  const outcome      = (def as any)?.outcome as string | undefined
  const setupTime    = (def as any)?.setupTime as string | undefined
  const timeSaved    = (def as any)?.timeSaved as string | undefined
  const badges       = (def as any)?.badges as string[] | undefined
  const primaryBadge = badges?.[0]
  const tools        = (def as any)?.requiresIntegrations as string[] | undefined

  return (
    <Link
      href={`/flows/new?templateId=${template.id}`}
      className="template-card app-card group flex flex-col rounded-xl shadow-sm p-5 hover:shadow-md transition-all duration-200 bg-white"
    >
      {primaryBadge && (
        <div className="flex justify-end mb-2">
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${BADGE_STYLES[primaryBadge] ?? 'bg-surface-sunken text-text-tertiary'}`}>
            {primaryBadge}
          </span>
        </div>
      )}
      {!primaryBadge && <div className="h-4" />}
      <h3 className="text-[20px] font-semibold text-text-primary leading-snug mb-1.5 group-hover:text-accent transition-colors">
        {template.name}
      </h3>
      <p className="text-[12px] text-text-secondary leading-relaxed flex-1 mb-4">
        {outcome ?? template.description}
      </p>
      <div className="flex items-center justify-between mb-4 text-[11px]">
        <span className="text-text-tertiary">
          {setupTime ? `⏱ ${setupTime}` : '⏱ Quick setup'}
        </span>
        {timeSaved && (
          <span className="text-emerald-600 font-medium">Saves {timeSaved}</span>
        )}
      </div>
      {tools && tools.length > 0 && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-[10px] text-text-tertiary">Uses:</span>
          <div className="flex items-center gap-2 flex-wrap">
            {tools.map((tool) => (
              <span key={tool} className="inline-flex items-center gap-1.5 text-[10px] font-medium text-text-secondary bg-white px-2 py-1 rounded-full">
                <AppLogo app={tool} size={14} />
                {tool}
              </span>
            ))}
          </div>
        </div>
      )}
    </Link>
  )
}

function TemplateBrowseRow({ template }: { template: Template }) {
  const def          = TEMPLATE_DEFINITIONS.find((d) => d.id === template.id)
  const outcome      = (def as any)?.outcome    as string | undefined
  const setupTime    = (def as any)?.setupTime  as string | undefined
  const timeSaved    = (def as any)?.timeSaved  as string | undefined
  const badges       = (def as any)?.badges     as string[] | undefined
  const primaryBadge = badges?.[0]

  return (
    <Link
      href={`/flows/new?templateId=${template.id}`}
      className="group flex items-center gap-4 px-4 py-3.5 hover:bg-surface-sunken transition-colors border-b border-border-subtle last:border-b-0"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[14px] font-semibold text-text-primary group-hover:text-accent transition-colors">{template.name}</p>
          {primaryBadge && (
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${BADGE_STYLES[primaryBadge] ?? 'bg-surface-sunken text-text-tertiary'}`}>
              {primaryBadge}
            </span>
          )}
        </div>
        <p className="text-[12px] text-text-secondary truncate mt-0.5">{outcome ?? template.description}</p>
      </div>
      {setupTime  && <span className="text-[11px] text-text-tertiary flex-shrink-0 hidden sm:block">{setupTime}</span>}
      {timeSaved  && <span className="text-[11px] text-emerald-600 font-medium flex-shrink-0 hidden md:block">Saves {timeSaved}</span>}
      <RiArrowRightSLine size={15} className="text-text-tertiary group-hover:text-accent transition-colors flex-shrink-0" />
    </Link>
  )
}

// ── Sector → industry key mapping (onboarding sector values → GUIDED_DATA keys) ──
const SECTOR_TO_INDUSTRY_KEY: Record<string, string> = {
  construction: 'construction',
  property:     'real-estate',
  insurance:    'insurance',
  legal:        'professional-services',
  finance:      'general',
}

// ── Main page component ───────────────────────────────────────────────────────

export default function TemplatesPage() {
  const { tenant, isLoading } = useAuth()

  // ── Guided mode state ──────────────────────────────────────────────────────
  const [mode,             setMode]             = useState<'guided' | 'browse'>('guided')
  const [guidedStep,       setGuidedStep]       = useState<GuidedStep>('industry')
  const [selectedIndustry, setSelectedIndustry] = useState<GuidedIndustry | null>(null)
  const [selectedDept,     setSelectedDept]     = useState<GuidedDepartment | null>(null)
  const [selectedGoal,     setSelectedGoal]     = useState<AutomationGoal | null>(null)

  // ── Pre-select industry from the user's onboarding profile ────────────────
  useEffect(() => {
    if (isLoading) return
    const sector = tenant?.sector
    if (!sector || sector === 'other') return           // no sector on file → show industry step
    const industryKey = SECTOR_TO_INDUSTRY_KEY[sector]
    if (!industryKey) return
    const industry = GUIDED_DATA.find((i) => i.key === industryKey)
    if (!industry) return
    setSelectedIndustry(industry)
    setGuidedStep('department')
  }, [isLoading, tenant?.sector])

  // ── Derived: was this industry pre-selected from the user's profile? ─────────
  const profileIndustryKey =
    !isLoading && tenant?.sector && tenant.sector !== 'other'
      ? (SECTOR_TO_INDUSTRY_KEY[tenant.sector] ?? null)
      : null
  const industryFromProfile =
    profileIndustryKey !== null && selectedIndustry?.key === profileIndustryKey

  // ── Browse mode state ──────────────────────────────────────────────────────
  const [searchQuery,      setSearchQuery]      = useState('')
  const [sectorFilter,     setSectorFilter]     = useState('All')
  const [sortBy,           setSortBy]           = useState<'default' | 'az' | 'setup'>('default')
  const [expandedSectors,  setExpandedSectors]  = useState<Set<string>>(new Set())
  const [viewMode,         setViewMode]         = useState<'card' | 'list'>('card')

  // ── Browse mode derived data ───────────────────────────────────────────────
  const pinned   = TEMPLATES.filter((t) => t.pinned)
  const unpinned = TEMPLATES.filter((t) => !t.pinned)
  const bySector: Record<string, Template[]> = {}
  for (const t of unpinned) {
    ;(bySector[t.sector] ??= []).push(t)
  }
  const sectors    = SECTOR_ORDER.filter((s) => bySector[s])
  const allSectors = SECTOR_ORDER.filter((s) => TEMPLATES.some((t) => t.sector === s))

  const toggle = (sector: string) =>
    setExpandedSectors((prev) => {
      const next = new Set(prev)
      next.has(sector) ? next.delete(sector) : next.add(sector)
      return next
    })

  const isFiltering = searchQuery.trim() !== '' || sectorFilter !== 'All'

  const filteredTemplates = (() => {
    let result = TEMPLATES
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.sector.toLowerCase().includes(q)
      )
    }
    if (sectorFilter !== 'All') {
      result = result.filter((t) => t.sector === sectorFilter)
    }
    if (sortBy === 'az') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortBy === 'setup') {
      result = [...result].sort((a, b) => {
        const mins = (id: string) => parseInt(TEMPLATE_DEFINITIONS.find((d) => d.id === id)?.setupTime?.match(/\d+/)?.[0] ?? '99')
        return mins(a.id) - mins(b.id)
      })
    }
    return result
  })()

  // ── Helpers ────────────────────────────────────────────────────────────────
  function enterBrowseMode(sector?: string | null) {
    setSectorFilter(sector ?? 'All')
    setMode('browse')
  }

  const resultTemplate = selectedGoal ? getTemplate(selectedGoal.templateId) : undefined
  const stepIndex      = GUIDED_STEPS.indexOf(guidedStep)

  // ── Browse mode render ─────────────────────────────────────────────────────
  if (mode === 'browse') {
    // Templates shown in main panel — respect both search and sidebar sector filter
    const visiblePinned = sectorFilter === 'All' ? pinned : []
    const visibleTemplates = filteredTemplates.filter((t) => sectorFilter === 'All' || t.sector === sectorFilter)
    const visibleSectors   = sectorFilter === 'All' ? sectors : sectors.filter((s) => s === sectorFilter)

    return (
      <div className="min-h-screen page-gradient">
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">

          {/* Back to guided setup */}
          <button
            onClick={() => setMode('guided')}
            className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-6"
          >
            <RiArrowLeftLine size={14} />
            Back to guided setup
          </button>

          {/* Page header */}
          <div className="mb-6">
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">All Templates</h1>
            <p className="text-[13px] text-text-secondary mt-1">
              {TEMPLATES.length} templates across {allSectors.length} categories.
            </p>
          </div>

          {/* Sidebar + main content */}
          <div className="flex gap-8">

            {/* ── Left sidebar ── */}
            {/* Spacer keeps the flex column width; inner div is sticky within the scroll container */}
            <div className="w-[190px] flex-shrink-0">
              <div className="sticky top-8 w-[190px] overflow-y-auto pb-8" style={{ maxHeight: 'calc(100vh - 2rem)' }}>
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest px-2 mb-2">
                  Categories
                </p>
                <nav className="space-y-0.5">
                  {[{ key: 'All', label: 'All Templates', count: TEMPLATES.length }, ...allSectors.map((s) => ({ key: s, label: s, count: TEMPLATES.filter((t) => t.sector === s).length }))].map(({ key, label, count }) => {
                    const isActive = sectorFilter === key
                    return (
                      <button
                        key={key}
                        onClick={() => setSectorFilter(key)}
                        className={[
                          'w-full flex items-center gap-2 px-2 py-[7px] rounded-lg text-[13px] font-medium text-left transition-colors',
                          isActive
                            ? 'bg-accent/10 text-accent'
                            : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary',
                        ].join(' ')}
                      >
                        <span className={['w-1.5 h-1.5 rounded-full flex-shrink-0', isActive ? 'bg-accent' : 'bg-border-default'].join(' ')} />
                        <span className="truncate flex-1">{label}</span>
                        <span className={['flex-shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none', isActive ? 'bg-accent text-white' : 'bg-[#EBE6DF] text-[#6B7280]'].join(' ')}>
                          {count}
                        </span>
                      </button>
                    )
                  })}
                </nav>
              </div>
            </div>

            {/* ── Main panel ── */}
            <div className="flex-1 min-w-0">
              {/* Toolbar */}
              <div className="flex items-center gap-3 mb-6 flex-wrap">
                <SearchWithSuggest
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search templates…"
                  storageKey="templates"
                  inputBg="bg-white"
                  className="flex-1 min-w-[180px]"
                  suggestions={TEMPLATES.map((t) => ({
                    id: t.id,
                    label: t.name,
                    sublabel: `${t.sector} · ${t.description.slice(0, 60)}${t.description.length > 60 ? '…' : ''}`,
                  }))}
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="rounded-lg border border-border-default bg-white px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
                >
                  <option value="default">Sort: Relevance</option>
                  <option value="az">Sort: A → Z</option>
                  <option value="setup">Sort: Fastest setup</option>
                </select>
                {searchQuery.trim() && (
                  <>
                    <span className="text-[12px] text-text-tertiary">
                      {visibleTemplates.length} result{visibleTemplates.length !== 1 ? 's' : ''}
                    </span>
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-[12px] text-text-tertiary hover:text-text-secondary transition-colors"
                    >
                      Clear
                    </button>
                  </>
                )}
                {/* View toggle */}
                <div className="ml-auto flex items-center rounded-lg border border-border-default bg-white p-0.5 gap-0.5">
                  <button onClick={() => setViewMode('card')} title="Card view"
                    className={`p-1.5 rounded-md transition-colors ${viewMode === 'card' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
                    <RiLayoutGridLine size={14} />
                  </button>
                  <button onClick={() => setViewMode('list')} title="List view"
                    className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
                    <RiListUnordered size={14} />
                  </button>
                </div>
              </div>

              {/* Content */}
              {searchQuery.trim() ? (
                visibleTemplates.length > 0 ? (
                  viewMode === 'card' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 fw-stagger-cards">
                      {visibleTemplates.map((t) => <TemplateBrowseCard key={t.id} template={t} />)}
                    </div>
                  ) : (
                    <div className="bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm">
                      {visibleTemplates.map((t) => <TemplateBrowseRow key={t.id} template={t} />)}
                    </div>
                  )
                ) : (
                  <div className="py-20 text-center">
                    <p className="text-[15px] font-medium text-text-secondary mb-1">No templates found</p>
                    <p className="text-[13px] text-text-tertiary">Try a different search term.</p>
                  </div>
                )
              ) : viewMode === 'card' ? (
                <>
                  {visiblePinned.length > 0 && (
                    <section className="mb-10">
                      <div className="flex items-center gap-1.5 mb-4">
                        <RiStarLine size={13} className="text-amber-500" />
                        <h2 className="text-[14px] font-semibold text-text-primary tracking-tight">Popular</h2>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 fw-stagger-cards">
                        {visiblePinned.map((t) => <TemplateBrowseCard key={t.id} template={t} />)}
                      </div>
                    </section>
                  )}
                  <div className="space-y-10">
                    {visibleSectors.map((sector) => {
                      const count = bySector[sector].length
                      return (
                        <section key={sector}>
                          <div className="flex items-center gap-2 mb-4 px-1">
                            <h2 className="text-[14px] font-semibold text-text-primary tracking-tight">
                              {sector}
                            </h2>
                            <span className="text-[11px] text-text-tertiary font-normal">
                              {count} template{count !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {bySector[sector].map((t) => <TemplateBrowseCard key={t.id} template={t} />)}
                          </div>
                        </section>
                      )
                    })}
                  </div>
                </>
              ) : (
                <>
                  {visiblePinned.length > 0 && (
                    <section className="mb-8">
                      <div className="flex items-center gap-1.5 mb-3">
                        <RiStarLine size={13} className="text-amber-500" />
                        <h2 className="text-[14px] font-semibold text-text-primary tracking-tight">Popular</h2>
                      </div>
                      <div className="bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm">
                        {visiblePinned.map((t) => <TemplateBrowseRow key={t.id} template={t} />)}
                      </div>
                    </section>
                  )}
                  <div className="rounded-xl border border-border-subtle bg-white/60 overflow-hidden divide-y divide-border-subtle">
                    {visibleSectors.map((sector) => {
                      const isOpen = expandedSectors.has(sector) || sectorFilter !== 'All'
                      const count  = bySector[sector].length
                      return (
                        <section key={sector}>
                          {sectorFilter === 'All' && (
                            <button
                              onClick={() => toggle(sector)}
                              className="w-full flex items-center gap-2 h-14 px-4 hover:bg-black/[0.03] transition-colors group text-left"
                            >
                              {isOpen
                                ? <RiArrowDownSLine size={16} className="text-text-tertiary flex-shrink-0" />
                                : <RiArrowRightSLine size={16} className="text-text-tertiary flex-shrink-0" />
                              }
                              <h2 className="text-[14px] font-semibold text-text-primary tracking-tight group-hover:text-accent transition-colors">
                                {sector}
                              </h2>
                              <span className="ml-1 text-[11px] text-text-tertiary font-normal">
                                {count} template{count !== 1 ? 's' : ''}
                              </span>
                            </button>
                          )}
                          {isOpen && (
                            <div className={sectorFilter !== 'All' ? '' : 'border-t border-border-subtle bg-surface-sunken/30'}>
                              {bySector[sector].map((t) => <TemplateBrowseRow key={t.id} template={t} />)}
                            </div>
                          )}
                        </section>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Guided mode render ─────────────────────────────────────────────────────
  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Find the right workflow</h1>
            <p className="text-[13px] text-text-secondary mt-1">
              Answer a few questions and we'll recommend the best automation for your situation.
            </p>
          </div>
          <button
            onClick={() => setMode('browse')}
            className="flex-shrink-0 text-[13px] text-text-tertiary hover:text-accent transition-colors mt-1"
          >
            Browse all {TEMPLATES.length} templates →
          </button>
        </div>

        {/* Progress bar */}
        {(() => {
          const visibleSteps = industryFromProfile
            ? GUIDED_STEPS.filter((s) => s !== 'industry')
            : GUIDED_STEPS
          const visibleIndex = visibleSteps.indexOf(guidedStep)
          return (
            <div className="flex gap-1.5 mb-8">
              {visibleSteps.map((s, i) => (
                <div
                  key={s}
                  className={[
                    'h-1 flex-1 rounded-full transition-all duration-300',
                    i < visibleIndex    ? 'bg-accent'
                    : i === visibleIndex ? 'bg-accent/50'
                    : 'bg-border-default',
                  ].join(' ')}
                />
              ))}
            </div>
          )
        })()}

        {/* ── Step 1: Industry ──────────────────────────────────────────────── */}
        {guidedStep === 'industry' && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary mb-1">Step 1 of 4</p>
            <h2 className="text-[18px] font-bold text-text-primary mb-1">What industry are you in?</h2>
            <p className="text-[13px] text-text-secondary mb-6">
              We'll narrow down to what matters most for your business.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {GUIDED_DATA.map((industry) => (
                <button
                  key={industry.key}
                  onClick={() => {
                    setSelectedIndustry(industry)
                    setSelectedDept(null)
                    setSelectedGoal(null)
                    setGuidedStep('department')
                  }}
                  className="flex items-start gap-4 rounded-xl border border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200 p-4 text-left transition-all group"
                >
                  <span className="text-[28px] leading-none flex-shrink-0 mt-0.5">{industry.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-text-primary group-hover:text-accent transition-colors leading-snug">
                      {industry.label}
                    </p>
                    <p className="text-[12px] text-text-secondary mt-0.5">{industry.tagline}</p>
                  </div>
                  <RiArrowRightSLine size={15} className="text-text-tertiary group-hover:text-accent transition-colors flex-shrink-0 mt-1" />
                </button>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={() => enterBrowseMode()}
                className="text-[13px] text-text-tertiary hover:text-accent transition-colors"
              >
                Browse all {TEMPLATES.length} templates →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Department ────────────────────────────────────────────── */}
        {guidedStep === 'department' && selectedIndustry && (
          <div>
            {industryFromProfile ? (
              /* Profile-based pre-selection — show badge + change link */
              <div className="flex items-center gap-2 mb-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-[12px] font-semibold text-accent">
                  {selectedIndustry.emoji} {selectedIndustry.label}
                  <span className="font-normal text-accent/70">· from your profile</span>
                </span>
                <button
                  onClick={() => setGuidedStep('industry')}
                  className="text-[12px] text-text-tertiary hover:text-text-primary transition-colors"
                >
                  Change
                </button>
              </div>
            ) : (
              <button
                onClick={() => setGuidedStep('industry')}
                className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-6"
              >
                <RiArrowLeftLine size={14} />
                {selectedIndustry.label}
              </button>
            )}

            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary mb-1">
              {industryFromProfile ? 'Step 1 of 3' : 'Step 2 of 4'}
            </p>
            <h2 className="text-[18px] font-bold text-text-primary mb-1">Which team is this for?</h2>
            <p className="text-[13px] text-text-secondary mb-6">
              Pick the department that owns this process.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {selectedIndustry.departments.map((dept) => (
                <button
                  key={dept.key}
                  onClick={() => {
                    setSelectedDept(dept)
                    setSelectedGoal(null)
                    setGuidedStep('goals')
                  }}
                  className="flex flex-col items-center gap-2.5 rounded-xl border border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200 px-4 py-5 text-center transition-all group"
                >
                  <span className="text-text-tertiary group-hover:text-accent transition-colors">
                    {dept.icon}
                  </span>
                  <span className="text-[13px] font-medium text-text-primary group-hover:text-accent transition-colors leading-snug">
                    {dept.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 3: Goals ─────────────────────────────────────────────────── */}
        {guidedStep === 'goals' && selectedIndustry && selectedDept && (
          <div>
            <button
              onClick={() => setGuidedStep('department')}
              className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-6"
            >
              <RiArrowLeftLine size={14} />
              {selectedDept.label}
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary mb-1">
              {industryFromProfile ? 'Step 2 of 3' : 'Step 3 of 4'}
            </p>
            <h2 className="text-[18px] font-bold text-text-primary mb-1">What do you want to automate?</h2>
            <p className="text-[13px] text-text-secondary mb-6">
              Pick the outcome that best matches what you need.
            </p>

            <div className="space-y-3 mb-6">
              {selectedDept.goals.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => {
                    setSelectedGoal(goal)
                    setGuidedStep('result')
                  }}
                  className="w-full text-left flex items-start justify-between gap-4 p-4 rounded-xl border border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200 transition-all group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-text-primary group-hover:text-accent leading-snug mb-1.5 transition-colors">
                      {goal.label}
                    </p>
                    <p className="text-[12px] text-text-secondary leading-relaxed">
                      {goal.description}
                    </p>
                  </div>
                  <RiArrowRightSLine size={16} className="flex-shrink-0 mt-0.5 text-text-tertiary group-hover:text-accent transition-colors" />
                </button>
              ))}
            </div>

            <div className="text-center">
              <button
                onClick={() => enterBrowseMode(INDUSTRY_TO_SECTOR[selectedIndustry.key])}
                className="text-[13px] text-text-tertiary hover:text-accent transition-colors"
              >
                I don't see my use case — browse all {selectedIndustry.label} templates →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 4: Result ────────────────────────────────────────────────── */}
        {guidedStep === 'result' && selectedGoal && (
          <div>
            <button
              onClick={() => {
                setSelectedGoal(null)
                setGuidedStep('goals')
              }}
              className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-6"
            >
              <RiArrowLeftLine size={14} />
              Back to goals
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary mb-1">
              {industryFromProfile ? 'Step 3 of 3' : 'Step 4 of 4'}
            </p>
            <h2 className="text-[18px] font-bold text-text-primary mb-6">We found your automation</h2>

            {resultTemplate ? (
              <>
                <div className="bg-white rounded-xl border border-border-default shadow-sm p-6 mb-5">
                  {/* Template name */}
                  <h3 className="text-[22px] font-bold text-text-primary leading-snug mb-2">
                    {resultTemplate.name}
                  </h3>
                  <p className="text-[14px] text-text-secondary leading-relaxed mb-5">
                    {resultTemplate.outcome}
                  </p>

                  {/* Stats row */}
                  <div className="flex items-center gap-6 mb-5 pb-5 border-b border-border-subtle text-[13px]">
                    <span className="text-text-secondary">⏱ {resultTemplate.setupTime}</span>
                    {resultTemplate.timeSaved && (
                      <span className="text-emerald-600 font-medium">💚 Saves {resultTemplate.timeSaved}</span>
                    )}
                  </div>

                  {/* Integrations */}
                  {resultTemplate.requiresIntegrations.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap mb-6">
                      <span className="text-[12px] text-text-tertiary">Uses:</span>
                      {resultTemplate.requiresIntegrations.map((tool) => (
                        <span
                          key={tool}
                          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-text-secondary bg-surface-sunken border border-border-subtle px-2 py-1 rounded-full"
                        >
                          <AppLogo app={tool} size={14} />
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* CTA */}
                  <Link
                    href={`/flows/new?templateId=${resultTemplate.id}`}
                    className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg, #f97316 0%, #d946ef 50%, #2563eb 100%)' }}
                  >
                    Set this up
                    <RiArrowRightSLine size={16} />
                  </Link>
                </div>

                <div className="text-center">
                  <button
                    onClick={() => enterBrowseMode(selectedIndustry ? INDUSTRY_TO_SECTOR[selectedIndustry.key] : null)}
                    className="text-[13px] text-text-tertiary hover:text-accent transition-colors"
                  >
                    {selectedIndustry
                      ? `Browse all ${selectedIndustry.label} templates →`
                      : 'Browse all templates →'}
                  </button>
                </div>
              </>
            ) : (
              /* Fallback if templateId doesn't match */
              <div className="bg-white rounded-xl border border-border-default p-6 text-center">
                <p className="text-[14px] text-text-secondary mb-4">
                  Template not found. Browse our full library to find what you need.
                </p>
                <button
                  onClick={() => enterBrowseMode()}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-[14px] font-semibold text-white hover:bg-accent-hover transition-colors"
                >
                  Browse all templates
                  <RiArrowRightSLine size={16} />
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
