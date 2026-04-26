'use client'

import { useState, useEffect, useMemo, type ReactElement } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth/context'
import { humanizeJobType, humanizeError } from '@/lib/utils/humanize'
import { StatCard } from './StatCard'
import { LiveOffice } from './LiveOffice'
import {
  RiFlashlightLine,
  RiFolderLine,
  RiFileList3Line,
  RiBankCardLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiLoader4Line,
  RiSeedlingLine,
  RiArrowRightLine,
  RiReceiptLine,
  RiAlertLine,
  RiCloseLine,
  RiCalendarLine,
  RiSettings3Line,
  RiHeartPulseLine,
} from '@remixicon/react'

// ── Status styles ─────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  completed: { bg: 'bg-[var(--status-success-bg)]', text: 'text-[var(--status-success)]', dot: 'bg-[var(--status-success)]', label: 'Completed' },
  failed:    { bg: 'bg-[var(--status-error-bg)]',   text: 'text-[var(--status-error)]',   dot: 'bg-[var(--status-error)]',   label: 'Failed' },
  active:    { bg: 'bg-[var(--status-info-bg)]',    text: 'text-[var(--status-info)]',    dot: 'bg-[var(--status-info)]',    label: 'Running' },
  queued:    { bg: 'bg-[var(--status-neutral-bg)]', text: 'text-[var(--status-neutral)]', dot: 'bg-[var(--status-neutral)]', label: 'Queued' },
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

// ── Sector-specific demo data ─────────────────────────────────────────────────

const SECTOR_DEMO: Record<string, {
  stats: { filings: number; hours: string; flows: number; upcoming: number }
  sparklines: { filings: number[]; hours: number[]; flows: number[]; upcoming: number[] }
  // Rich KPI cards
  kpis: {
    label: string
    value: string | number
    subLabel: string
    timeframe: string           // "This month" | "This week" | "Right now"
    trend?: 'up' | 'down' | 'flat'
    trendLabel?: string
    status?: 'good' | 'warning' | 'urgent'
    ctaLabel?: string
    ctaHref?: string
    sparkline?: number[]        // 7-14 data points for mini graph
  }[]
  // Upcoming schedule
  schedule: {
    time: string
    title: string
    entity: string
    type: 'deadline' | 'task' | 'meeting' | 'reminder'
    href?: string
  }[]
  activity: {
    id: string
    flowName: string
    job_type: string
    status: string
    error: string | null
    created_at: string
    // Rich context fields
    summary: string        // "Invoice #1042 approved for Miller & Sons Plumbing"
    entity?: string        // "Miller & Sons Plumbing"
    deliverable?: string   // "Invoice #1042"
    ctaLabel?: string      // "View invoice"
    ctaHref?: string       // "/invoices/d1"
    needsAction?: boolean  // true if user should do something
  }[]
  quickActions: { label: string; href: string; accent?: boolean }[]
}> = {
  construction: {
    stats: { filings: 47, hours: '23.5', flows: 8, upcoming: 3 },
    sparklines: {
      filings:  [2,3,1,4,3,5,4,6,5,7,6,8,9,7],
      hours:    [1,1.5,0.5,2,1.5,2.5,2,3,2.5,3.5,3,4,4.5,3.5],
      flows:    [4,4,5,5,5,6,6,6,7,7,7,8,8,8],
      upcoming: [0,1,0,2,1,0,1,2,1,0,1,2,3,3],
    },
    kpis: [
      { label: 'Invoices paid', value: '$48,200', subLabel: '12 invoices paid', timeframe: 'This month', trend: 'up', trendLabel: '+3 vs last month', status: 'good', ctaLabel: 'View invoices', ctaHref: '/invoices', sparkline: [5,7,6,8,9,8,10,11,10,12,11,12,11,12] },
      { label: 'Tasks due', value: 3, subLabel: '1 permit, 1 inspection, 1 filing', timeframe: 'This week', status: 'warning', ctaLabel: 'View tasks', ctaHref: '/flows', sparkline: [2,3,1,4,2,3,3] },
      { label: 'Hours saved', value: '23.5', subLabel: 'vs ~47 hrs manual work', timeframe: 'This month', trend: 'up', trendLabel: '+18%', status: 'good', sparkline: [4,6,8,10,12,14,15,17,18,19,20,21,22,23.5] },
      { label: 'Approvals waiting', value: 2, subLabel: '1 timesheet, 1 expense report', timeframe: 'Right now', status: 'urgent', ctaLabel: 'Review now', ctaHref: '/triage' },
      { label: 'Documents missing', value: 4, subLabel: 'From 3 vendors', timeframe: 'Outstanding', status: 'warning', ctaLabel: 'Follow up', ctaHref: '/docs/collections' },
      { label: 'Compliance deadlines', value: 1, subLabel: 'COI renewal due Apr 22', timeframe: 'Next 30 days', status: 'urgent', ctaLabel: 'View deadline', ctaHref: '/triage' },
    ],
    schedule: [
      { time: 'Today, 2:00 PM',    title: 'Permit inspection, Highway 12',    entity: 'City of Austin Inspector', type: 'task',     href: '/flows' },
      { time: 'Tomorrow, 9:00 AM', title: 'Timesheet approval deadline',       entity: '8 employees',              type: 'deadline', href: '/flows' },
      { time: 'Wed, Apr 16',       title: 'Safety walkthrough, Elm St site', entity: 'OSHA compliance',           type: 'task',     href: '/flows' },
      { time: 'Thu, Apr 17',       title: 'Subcontractor COI renewal',         entity: 'BlueSky Logistics',        type: 'deadline', href: '/docs/collections' },
      { time: 'Fri, Apr 18',       title: 'Weekly status report auto-sends',   entity: 'All stakeholders',         type: 'reminder', href: '/flows' },
    ],
    activity: [
      { id: '1', flowName: 'Invoice Approval',    job_type: 'invoice_approval',  status: 'completed', error: null, created_at: new Date(Date.now() - 4*60*1000).toISOString(),
        summary: 'Invoice #1042 for Miller & Sons Plumbing ($4,250), approved by Maria Garcia and posted to QuickBooks',
        entity: 'Client: Miller & Sons Plumbing · Approved by: Maria Garcia', deliverable: 'Invoice #1042', ctaLabel: 'View invoice', ctaHref: '/invoices/d1' },
      { id: '2', flowName: 'Timesheet Approval',  job_type: 'timesheet',         status: 'completed', error: null, created_at: new Date(Date.now() - 22*60*1000).toISOString(),
        summary: 'Dave Wilson\'s weekly timesheet approved, 38 hours logged, no overtime flagged',
        entity: 'Employee: Dave Wilson', deliverable: 'Week of Apr 7 timesheet', ctaLabel: 'View timesheet', ctaHref: '/flows' },
      { id: '3', flowName: 'Permit Filing',        job_type: 'permit_filing',     status: 'active',    error: null, created_at: new Date(Date.now() - 45*60*1000).toISOString(),
        summary: 'Building permit #BP-2026-0847 for Highway 12 Project is being submitted to the City of Austin portal',
        entity: 'Project: Highway 12, 4200 E Riverside Dr', deliverable: 'Permit #BP-2026-0847', ctaLabel: 'View progress', ctaHref: '/flows' },
      { id: '4', flowName: 'Supplier Onboarding', job_type: 'supplier_onboard',  status: 'failed',    error: 'Portal timeout after 30s', created_at: new Date(Date.now() - 90*60*1000).toISOString(),
        summary: 'Couldn\'t reach the portal for BlueSky Logistics, we\'ll retry automatically in 10 minutes',
        entity: 'Vendor: BlueSky Logistics', deliverable: 'Compliance packet', ctaLabel: 'Check settings', ctaHref: '/settings/integrations', needsAction: true },
      { id: '5', flowName: 'W-9 Collection',       job_type: 'w9_collection',     status: 'completed', error: null, created_at: new Date(Date.now() - 3*60*60*1000).toISOString(),
        summary: 'W-9 form received and filed from Greenfield Dental',
        entity: 'Greenfield Dental', deliverable: 'W-9 form', ctaLabel: 'View document', ctaHref: '/docs/collections' },
    ],
    quickActions: [
      { label: 'Create Automation', href: '/flows/new', accent: true },
      { label: 'Browse Automation Templates', href: '/templates' },
      { label: 'View All Flows', href: '/flows' },
      { label: 'View Invoices', href: '/invoices' },
    ],
  },

  property: {
    stats: { filings: 31, hours: '15.5', flows: 6, upcoming: 5 },
    sparklines: {
      filings:  [1,2,2,3,2,4,3,4,4,5,4,5,6,5],
      hours:    [0.5,1,1,1.5,1,2,1.5,2,2,2.5,2,2.5,3,2.5],
      flows:    [3,3,4,4,4,5,5,5,6,6,6,6,6,6],
      upcoming: [1,2,1,3,2,1,2,3,2,1,2,3,4,5],
    },
    kpis: [
      { label: 'Rent collected', value: '$18,400', subLabel: 'of $22,500 expected', timeframe: 'This month', trend: 'flat', status: 'warning', ctaLabel: 'View payments', ctaHref: '/invoices', sparkline: [12000,14000,15500,16000,17200,18000,18400] },
      { label: 'Leases expiring', value: 5, subLabel: 'Within next 60 days', timeframe: 'Next 60 days', status: 'warning', ctaLabel: 'View renewals', ctaHref: '/flows' },
      { label: 'Open maintenance', value: 3, subLabel: '1 urgent, 2 routine', timeframe: 'Right now', status: 'urgent', ctaLabel: 'View requests', ctaHref: '/triage' },
      { label: 'Hours saved', value: '15.5', subLabel: 'vs ~31 hrs manual work', timeframe: 'This month', trend: 'up', trendLabel: '+12%', status: 'good', sparkline: [2,4,6,8,9,11,12,13,14,14.5,15,15.5] },
      { label: 'Move-ins scheduled', value: 2, subLabel: 'James Park, Unit 12A', timeframe: 'This week', status: 'good', ctaLabel: 'View checklist', ctaHref: '/flows' },
      { label: 'Inspections due', value: 1, subLabel: 'Unit 7C, annual inspection', timeframe: 'This week', status: 'warning', ctaLabel: 'Schedule', ctaHref: '/flows' },
    ],
    schedule: [
      { time: 'Today, 10:00 AM', title: 'Tenant move-in, Unit 12A',           entity: 'James Park',     type: 'task',     href: '/flows' },
      { time: 'Today, 3:00 PM',  title: 'HVAC repair follow-up',               entity: 'ProTemp Services', type: 'task',   href: '/flows' },
      { time: 'Wed, Apr 16',     title: 'Lease renewal deadline, Unit 4B',    entity: 'Sarah Chen',     type: 'deadline', href: '/flows' },
      { time: 'Thu, Apr 17',     title: 'Property inspection, Unit 7C',       entity: 'Annual review',  type: 'task',     href: '/flows' },
      { time: 'Fri, Apr 18',     title: 'Rent collection reminder auto-sends', entity: '4 tenants',      type: 'reminder', href: '/flows' },
    ],
    activity: [
      { id: '1', flowName: 'Lease Renewal, Unit 4B', job_type: 'lease_renewal', status: 'completed', error: null, created_at: new Date(Date.now() - 8*60*1000).toISOString(),
        summary: 'Renewal notice sent to tenant Sarah Chen, lease expires May 15',
        entity: 'Sarah Chen (Unit 4B)', deliverable: 'Renewal agreement', ctaLabel: 'View lease', ctaHref: '/docs/collections' },
      { id: '2', flowName: 'Maintenance Request', job_type: 'maintenance_request', status: 'active', error: null, created_at: new Date(Date.now() - 30*60*1000).toISOString(),
        summary: 'HVAC repair request assigned to ProTemp Services, awaiting vendor response',
        entity: 'Unit 12A, James Park', deliverable: 'Work order #WO-394', ctaLabel: 'Track request', ctaHref: '/flows', needsAction: false },
      { id: '3', flowName: 'Tenant Onboarding, 12A', job_type: 'client_onboarding', status: 'completed', error: null, created_at: new Date(Date.now() - 2*60*60*1000).toISOString(),
        summary: 'Move-in checklist completed, deposit received, keys distributed',
        entity: 'James Park (Unit 12A)', deliverable: 'Move-in packet', ctaLabel: 'View checklist', ctaHref: '/docs/collections' },
      { id: '4', flowName: 'Lease Renewal, Unit 7C', job_type: 'lease_renewal', status: 'queued', error: null, created_at: new Date(Date.now() - 3*60*60*1000).toISOString(),
        summary: 'Renewal notice queued, will send to Maria Lopez tomorrow at 9 AM',
        entity: 'Maria Lopez (Unit 7C)', deliverable: 'Renewal notice' },
      { id: '5', flowName: 'Rent Invoice Processing', job_type: 'invoice_approval', status: 'failed', error: 'Credential decryption', created_at: new Date(Date.now() - 5*60*60*1000).toISOString(),
        summary: 'Can\'t access your saved login for the billing portal, update your credentials',
        entity: 'Bright Realty billing', deliverable: 'April rent invoices', ctaLabel: 'Fix in Settings', ctaHref: '/settings/integrations', needsAction: true },
    ],
    quickActions: [
      { label: 'Create Automation', href: '/flows/new', accent: true },
      { label: 'Browse Automation Templates', href: '/templates' },
      { label: 'View All Flows', href: '/flows' },
      { label: 'View Invoices', href: '/invoices' },
    ],
  },

  legal: {
    stats: { filings: 62, hours: '31.0', flows: 11, upcoming: 4 },
    sparklines: {
      filings:  [3,4,2,5,4,6,5,7,6,8,7,9,10,8],
      hours:    [1.5,2,1,2.5,2,3,2.5,3.5,3,4,3.5,4.5,5,4],
      flows:    [6,7,7,8,8,9,9,9,10,10,11,11,11,11],
      upcoming: [1,1,2,2,1,2,3,2,2,3,3,4,4,4],
    },
    kpis: [
      { label: 'Documents signed', value: 18, subLabel: 'NDAs, contracts, agreements', timeframe: 'This month', trend: 'up', trendLabel: '+5', status: 'good', ctaLabel: 'View documents', ctaHref: '/docs/collections', sparkline: [6,8,9,10,12,13,14,15,16,16,17,17,18,18] },
      { label: 'Contracts expiring', value: 4, subLabel: 'Within next 30 days', timeframe: 'Next 30 days', status: 'warning', ctaLabel: 'Review renewals', ctaHref: '/flows' },
      { label: 'Signatures pending', value: 2, subLabel: '1 NDA, 1 retainer agreement', timeframe: 'Right now', status: 'urgent', ctaLabel: 'Follow up', ctaHref: '/flows' },
      { label: 'Hours saved', value: '31.0', subLabel: 'vs ~62 hrs manual work', timeframe: 'This month', trend: 'up', trendLabel: '+22%', status: 'good', sparkline: [5,8,12,15,18,20,22,24,26,27,28,29,30,31] },
      { label: 'Filing deadlines', value: 2, subLabel: 'Court filings due Apr 16, Apr 18', timeframe: 'This week', status: 'urgent', ctaLabel: 'View deadlines', ctaHref: '/triage' },
      { label: 'Active client matters', value: 11, subLabel: '3 new this month', timeframe: 'All active', trend: 'up', status: 'good', sparkline: [7,7,8,8,8,9,9,10,10,10,11,11,11,11] },
    ],
    schedule: [
      { time: 'Today, 11:00 AM', title: 'NDA deadline, Apex Ventures',        entity: 'Waiting for signature', type: 'deadline', href: '/flows/df-3/runs' },
      { time: 'Wed, Apr 16',     title: 'Court filing due, Chen v. Parkside', entity: 'Case #24-CV-1847',       type: 'deadline', href: '/flows' },
      { time: 'Thu, Apr 17',     title: 'Client meeting, Thompson Industries', entity: 'Retainer review',       type: 'meeting',  href: '/flows' },
      { time: 'Fri, Apr 18',     title: 'Motion deadline, Rivera matter',      entity: 'Federal court',          type: 'deadline', href: '/flows' },
    ],
    activity: [
      { id: '1', flowName: 'Document Review & Sign', job_type: 'doc_review', status: 'completed', error: null, created_at: new Date(Date.now() - 5*60*1000).toISOString(),
        summary: 'Employment agreement signed by Robert Kim, filed to client folder',
        entity: 'Robert Kim', deliverable: 'Employment agreement', ctaLabel: 'View document', ctaHref: '/docs/collections' },
      { id: '2', flowName: 'Client Onboarding, NDA', job_type: 'client_onboarding', status: 'active', error: null, created_at: new Date(Date.now() - 18*60*1000).toISOString(),
        summary: 'NDA sent to Apex Ventures, waiting for signature',
        entity: 'Apex Ventures', deliverable: 'NDA v2.1', ctaLabel: 'Check status', ctaHref: '/flows', needsAction: false },
      { id: '3', flowName: 'Invoice Approval', job_type: 'invoice_approval', status: 'completed', error: null, created_at: new Date(Date.now() - 60*60*1000).toISOString(),
        summary: 'Retainer invoice for $12,500 approved and sent to Summit Legal Group',
        entity: 'Summit Legal Group', deliverable: 'Invoice #INV-2026-003', ctaLabel: 'View invoice', ctaHref: '/invoices/d3' },
      { id: '4', flowName: 'Court Filing Reminder', job_type: 'deadline_reminder', status: 'queued', error: null, created_at: new Date(Date.now() - 2*60*60*1000).toISOString(),
        summary: 'Filing deadline reminder scheduled for Chen v. Parkside, due April 22',
        entity: 'Chen v. Parkside (Case #24-CV-1847)', deliverable: 'Filing reminder' },
      { id: '5', flowName: 'Retainer Agreement', job_type: 'doc_review', status: 'failed', error: 'File size exceeds 10MB limit', created_at: new Date(Date.now() - 4*60*60*1000).toISOString(),
        summary: 'Retainer agreement too large to process, try compressing the PDF',
        entity: 'Thompson Industries', deliverable: 'Retainer agreement (14.2MB)', ctaLabel: 'Re-upload', ctaHref: '/flows', needsAction: true },
    ],
    quickActions: [
      { label: 'Create Automation', href: '/flows/new', accent: true },
      { label: 'Browse Automation Templates', href: '/templates' },
      { label: 'View All Flows', href: '/flows' },
      { label: 'View Invoices', href: '/invoices' },
    ],
  },

  finance: {
    stats: { filings: 54, hours: '27.0', flows: 9, upcoming: 6 },
    sparklines: {
      filings:  [2,3,3,4,3,5,4,6,5,7,6,8,9,8],
      hours:    [1,1.5,1.5,2,1.5,2.5,2,3,2.5,3.5,3,4,4.5,4],
      flows:    [5,5,6,6,6,7,7,7,8,8,8,9,9,9],
      upcoming: [1,2,2,3,2,3,4,3,3,4,4,5,5,6],
    },
    kpis: [
      { label: 'Invoices paid', value: '$52,400', subLabel: '18 invoices paid', timeframe: 'This month', trend: 'up', trendLabel: '+$8,200', status: 'good', ctaLabel: 'View invoices', ctaHref: '/invoices', sparkline: [8,9,10,11,12,13,14,15,15,16,17,17,18,18] },
      { label: 'Overdue payments', value: '$9,950', subLabel: '3 invoices', timeframe: 'Right now', status: 'urgent', ctaLabel: 'Send reminders', ctaHref: '/invoices', sparkline: [5200, 7100, 6800, 8200, 9950] },
      { label: 'Expense reports', value: '$3,200', subLabel: '5 reports', timeframe: 'To review', status: 'warning', ctaLabel: 'Review now', ctaHref: '/triage', sparkline: [1800, 2400, 2100, 2800, 3200] },
      { label: 'Hours saved', value: '27.0', subLabel: 'vs ~54 hrs manual work', timeframe: 'This month', trend: 'up', trendLabel: '+15%', status: 'good', sparkline: [4,7,10,13,15,17,19,20,22,23,24,25,26,27] },
      { label: 'Tax docs collected', value: '4 of 6', subLabel: 'W-9s for Q1 vendors', timeframe: 'In progress', status: 'warning', ctaLabel: 'Follow up', ctaHref: '/docs/collections' },
      { label: 'Payroll due', value: 1, subLabel: 'Friday, 12 employees', timeframe: 'This week', status: 'warning', ctaLabel: 'Review payroll', ctaHref: '/flows' },
    ],
    schedule: [
      { time: 'Today, 2:00 PM', title: 'Expense report review deadline', entity: '5 pending reports',    type: 'deadline', href: '/flows' },
      { time: 'Wed, Apr 16',    title: 'Quarterly tax estimate due',      entity: 'Federal + State',      type: 'deadline', href: '/flows' },
      { time: 'Thu, Apr 17',    title: 'Vendor payment batch runs',       entity: '6 invoices scheduled', type: 'task',     href: '/invoices' },
      { time: 'Fri, Apr 18',    title: 'Payroll processing',              entity: '12 employees',         type: 'task',     href: '/flows' },
      { time: 'Mon, Apr 21', title: 'Monthly financial close', entity: 'All departments', type: 'deadline', href: '/flows' },
    ],
    activity: [
      { id: '1', flowName: 'Invoice Approval', job_type: 'invoice_approval', status: 'completed', error: null, created_at: new Date(Date.now() - 3*60*1000).toISOString(),
        summary: 'Invoice #2340 for $2,340 approved and posted, payment due March 22',
        entity: 'Maple Financial', deliverable: 'Invoice #INV-2026-007', ctaLabel: 'View invoice', ctaHref: '/invoices/d7' },
      { id: '2', flowName: 'Tax Filing Prep', job_type: 'tax_filing', status: 'active', error: null, created_at: new Date(Date.now() - 25*60*1000).toISOString(),
        summary: 'Collecting Q1 tax documents from 6 vendors, 4 of 6 received so far',
        entity: '6 vendors', deliverable: 'Q1 tax packet', ctaLabel: 'View progress', ctaHref: '/docs/collections', needsAction: false },
      { id: '3', flowName: 'Expense Reconciliation', job_type: 'expense_review', status: 'completed', error: null, created_at: new Date(Date.now() - 90*60*1000).toISOString(),
        summary: 'March expense report reconciled, $8,420 in total expenses, 3 flagged for review',
        entity: 'March 2026', deliverable: 'Expense summary', ctaLabel: 'Review flagged', ctaHref: '/flows', needsAction: true },
      { id: '4', flowName: 'Payroll Approval', job_type: 'payroll_approval', status: 'queued', error: null, created_at: new Date(Date.now() - 3*60*60*1000).toISOString(),
        summary: 'Payroll for 12 employees ready for your approval, scheduled to run Friday',
        entity: '12 employees', deliverable: 'Bi-weekly payroll', ctaLabel: 'Review payroll', ctaHref: '/flows', needsAction: true },
      { id: '5', flowName: 'Vendor Invoice, Q2', job_type: 'invoice_approval', status: 'failed', error: 'Duplicate invoice ID', created_at: new Date(Date.now() - 6*60*60*1000).toISOString(),
        summary: 'Invoice number already exists in your system, check for a duplicate entry',
        entity: 'Riverside Construction', deliverable: 'Invoice #INV-2026-008', ctaLabel: 'Review duplicate', ctaHref: '/invoices/d8', needsAction: true },
    ],
    quickActions: [
      { label: 'Create Automation', href: '/flows/new', accent: true },
      { label: 'Browse Automation Templates', href: '/templates' },
      { label: 'View All Flows', href: '/flows' },
      { label: 'View Invoices', href: '/invoices' },
    ],
  },
}

// Fallback for unknown sectors
const DEFAULT_DEMO = SECTOR_DEMO.construction

// ── Upcoming calendar events ──────────────────────────────────────────────────

type UpcomingKind = 'invoice' | 'collection' | 'workflow'

const UPCOMING_EVENTS: { id: string; title: string; subtitle: string; date: string; kind: UpcomingKind; href: string }[] = [
  { id: 'i3', title: 'Summit Legal Group',          subtitle: '$12,500.00, Invoice due',        date: '2026-04-18', kind: 'invoice',    href: '/invoices/d3' },
  { id: 'i4', title: 'BlueSky Logistics',            subtitle: '$3,200.00, Invoice due',         date: '2026-04-20', kind: 'invoice',    href: '/invoices/d4' },
  { id: 'c2', title: 'New Client Onboarding',        subtitle: 'Document collection deadline',    date: '2026-04-20', kind: 'collection', href: '/docs/collections/dc-2' },
  { id: 'w2', title: 'COI Renewal Check',            subtitle: 'Workflow scheduled',              date: '2026-04-22', kind: 'workflow',   href: '/flows' },
  { id: 'i7', title: 'Riverside Construction',       subtitle: '$18,900.00, Invoice due',        date: '2026-04-25', kind: 'invoice',    href: '/invoices/d8' },
  { id: 'c4', title: 'Employee Benefits Enrollment', subtitle: 'Document collection deadline',    date: '2026-04-25', kind: 'collection', href: '/docs/collections/dc-6' },
  { id: 'c1', title: 'Vendor W-9 Forms',             subtitle: 'Document collection deadline',    date: '2026-04-30', kind: 'collection', href: '/docs/collections/dc-1' },
  { id: 'w1', title: 'Monthly Invoice Run',          subtitle: 'Workflow scheduled',              date: '2026-05-01', kind: 'workflow',   href: '/flows' },
]

const UPCOMING_KIND_CFG: Record<UpcomingKind, { bg: string; color: string; icon: ReactElement }> = {
  invoice:    { bg: 'var(--accent-light)',          color: 'var(--accent)',          icon: <RiReceiptLine size={12} /> },
  collection: { bg: 'var(--status-warning-bg)',     color: 'var(--status-warning)',  icon: <RiFolderLine size={12} /> },
  workflow:   { bg: 'var(--status-success-bg)',     color: 'var(--status-success)',  icon: <RiFlashlightLine size={12} /> },
}

function fmtEventDate(date: string) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── Activity timeline helpers ─────────────────────────────────────────────────

type DashActivityCategory = 'workflow' | 'invoice' | 'collection' | 'triage'
type DashActivityStatus   = 'success' | 'error' | 'warning' | 'info' | 'neutral'

const DASH_CATEGORY_CONFIG: Record<DashActivityCategory, { label: string; icon: React.ReactNode; dotBg: string }> = {
  workflow:   { label: 'Workflow',   icon: <RiFlashlightLine size={11} />, dotBg: 'var(--accent)'         },
  invoice:    { label: 'Invoice',    icon: <RiReceiptLine    size={11} />, dotBg: 'var(--status-info)'    },
  collection: { label: 'Collection', icon: <RiFolderLine     size={11} />, dotBg: 'var(--status-warning)' },
  triage:     { label: 'Triage',     icon: <RiAlertLine      size={11} />, dotBg: 'var(--status-error)'   },
}

const DASH_STATUS_CONFIG: Record<DashActivityStatus, { label: string; color: string; bg: string }> = {
  success: { label: 'Success', color: 'var(--status-success)', bg: 'var(--status-success-bg)' },
  error:   { label: 'Failed',  color: 'var(--status-error)',   bg: 'var(--status-error-bg)'   },
  warning: { label: 'Action',  color: 'var(--status-warning)', bg: 'var(--status-warning-bg)' },
  info:    { label: 'Running', color: 'var(--accent)',         bg: 'var(--accent-light)'      },
  neutral: { label: '',        color: 'var(--text-tertiary)',  bg: 'transparent'              },
}

const JOB_TYPE_CATEGORY: Record<string, DashActivityCategory> = {
  invoice_approval:    'invoice',
  w9_collection:       'collection',
  supplier_onboard:    'collection',
  maintenance_request: 'collection',
  client_onboarding:   'workflow',
  doc_review:          'workflow',
  tax_filing:          'workflow',
  expense_review:      'workflow',
  payroll_approval:    'workflow',
  deadline_reminder:   'workflow',
  timesheet:           'workflow',
  permit_filing:       'workflow',
  lease_renewal:       'workflow',
}

function runStatusToActivityStatus(status: string, needsAction?: boolean): DashActivityStatus {
  if (needsAction && status === 'failed') return 'error'
  if (needsAction) return 'warning'
  switch (status) {
    case 'completed': return 'success'
    case 'failed':    return 'error'
    case 'active':    return 'info'
    default:          return 'neutral'
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

interface ActivityItem {
  id: string; flowName: string; job_type: string; status: string; error: string | null; created_at: string
  summary?: string; entity?: string; deliverable?: string; ctaLabel?: string; ctaHref?: string; needsAction?: boolean
}

interface Props {
  isDemo: boolean
  /** Passed from server when live data is available */
  serverTenantName?: string
  serverStats?: { filings: number; hours: string; flows: number; upcoming: number }
  serverActivity?: ActivityItem[]
  serverAlerts?: { id: string; flowName: string; errorRate: number }[]
}

// ─── Card Mini Sparkline ─────────────────────────────────────────────────────

function MiniSparkline({ values, color }: { values: number[]; color: string }) {
  const w = 48, h = 20
  const min = Math.min(...values), max = Math.max(...values)
  const range = max - min || 1
  const pts = values.map((v, i) => [
    (i / (values.length - 1)) * w,
    h - ((v - min) / range) * (h - 4) - 2,
  ])
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length-1][0].toFixed(1)} cy={pts[pts.length-1][1].toFixed(1)} r="2" fill={color} />
    </svg>
  )
}

// ─── KPI Mini Sparkline ──────────────────────────────────────────────────────

function KpiSparkline({ data, status }: { data: number[]; status: string }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Double rAF: ensure browser paints the initial (hidden) state before triggering transitions
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    return () => cancelAnimationFrame(id)
  }, [])

  const w = 100
  const h = 40
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((v - min) / range) * (h - 4) - 2
    return [x, y] as [number, number]
  })

  const pathD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const areaD = pathD + ` L${w},${h} L0,${h} Z`

  // Unique IDs per instance to avoid SVG gradient collisions
  const uid = `${status}-${data.length}-${data[0]}`
  const gradId = `spark-fill-${uid}`
  const gradStroke = `spark-line-${uid}`

  const gradColors = status === 'urgent' || status === 'warning'
    ? { from: '#F97316', to: '#EC4899', fillFrom: 'rgba(249,115,22,0.18)', fillTo: 'rgba(236,72,153,0.03)' }
    : { from: '#0D9488', to: '#3B82F6', fillFrom: 'rgba(13,148,136,0.18)', fillTo: 'rgba(59,130,246,0.03)' }

  // Duration scales slightly with number of data points so longer lines feel natural
  const dur = 0.55 + data.length * 0.012
  const lastPt = pts[pts.length - 1]

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" className="overflow-visible flex-shrink-0">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={gradColors.fillFrom} />
          <stop offset="100%" stopColor={gradColors.fillTo} />
        </linearGradient>
        <linearGradient id={gradStroke} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={gradColors.from} />
          <stop offset="100%" stopColor={gradColors.to} />
        </linearGradient>
      </defs>

      {/* Area fill — fades in once line is mostly drawn */}
      <path
        d={areaD}
        fill={`url(#${gradId})`}
        style={{
          opacity: ready ? 1 : 0,
          transition: `opacity ${(dur * 0.7).toFixed(2)}s ease ${(dur * 0.45).toFixed(2)}s`,
        }}
      />

      {/* Line — draws left to right using pathLength normalization */}
      <path
        d={pathD}
        stroke={`url(#${gradStroke})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={ready ? 0 : 1}
        style={{
          transition: `stroke-dashoffset ${dur.toFixed(2)}s cubic-bezier(0.4, 0, 0.2, 1)`,
        }}
      />

      {/* Dot — pops in at the tip after line finishes */}
      <circle
        cx={lastPt[0].toFixed(1)}
        cy={lastPt[1].toFixed(1)}
        r="3"
        fill={gradColors.to}
        style={{
          opacity: ready ? 1 : 0,
          transform: `scale(${ready ? 1 : 0})`,
          transformBox: 'fill-box',
          transformOrigin: 'center',
          transition: `opacity 0.25s ease ${(dur * 0.88).toFixed(2)}s, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) ${(dur * 0.88).toFixed(2)}s`,
        }}
      />
    </svg>
  )
}

export function DashboardClientShell({
  isDemo,
  serverTenantName,
  serverStats,
  serverActivity = [],
}: Props) {
  const { tenant, fullName } = useAuth()

  // Use user's name (not company name) for the greeting
  const userName = fullName ?? serverTenantName ?? 'there'
  const sector = (tenant?.sector ?? 'construction') as string
  const demo = SECTOR_DEMO[sector] ?? DEFAULT_DEMO

  const stats = isDemo ? demo.stats : (serverStats ?? demo.stats)
  const activity = isDemo ? demo.activity : (serverActivity.length > 0 ? serverActivity : demo.activity)
  const sparklines = isDemo ? demo.sparklines : undefined
  const kpis = demo.kpis ?? []
  const schedule = demo.schedule ?? []

  // ── Flow Health Score ─────────────────────────────────────────────────────────
  const healthScore = useMemo(() => {
    const total = activity.length
    const completed = activity.filter(a => a.status === 'completed').length
    const failed = activity.filter(a => a.status === 'failed' || a.status === 'error').length
    const active = activity.filter(a => a.status === 'active' || a.status === 'running').length
    const needsAttention = activity.filter(a => a.needsAction).length
    const successRate = total > 0 ? Math.round((completed / total) * 100) : 0
    return { successRate, failed, active, needsAttention }
  }, [activity])

  // ── KPI customization ────────────────────────────────────────────────────────
  const [customizing, setCustomizing] = useState(false)
  const [selectedKpiIndices, setSelectedKpiIndices] = useState<number[]>([0, 1, 3])

  // Load saved selection from localStorage after mount
  // v2 key — drops any stale "all selected" value saved before the default was narrowed
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`kpi-sel-v2-${sector}`)
      if (stored) {
        const parsed: number[] = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) setSelectedKpiIndices(parsed)
      }
    } catch { /* ignore */ }
  }, [sector])

  // Persist whenever selection changes
  useEffect(() => {
    try { localStorage.setItem(`kpi-sel-v2-${sector}`, JSON.stringify(selectedKpiIndices)) } catch { /* ignore */ }
  }, [selectedKpiIndices, sector])

  function toggleKpi(idx: number) {
    setSelectedKpiIndices(prev =>
      prev.includes(idx)
        ? prev.length > 1 ? prev.filter(x => x !== idx) : prev   // keep at least 1
        : [...prev, idx].sort((a, b) => a - b)
    )
  }

  // Sorted list of { kpi, origIdx } to render
  const visibleKpis = selectedKpiIndices
    .slice()
    .sort((a, b) => a - b)
    .filter(i => i < kpis.length)
    .map(i => ({ kpi: kpis[i], origIdx: i }))

  return (
    <div className="relative z-0">

      {/* ── Flow Health — slim dark utility bar ──────────────────────── */}
      <div
        role="region"
        aria-label="Flow Health"
        className="bg-[#161C2C] border-b border-white/5 px-4 py-0 overflow-x-auto dash-fade"
        style={{ animationDelay: '0s' }}
      >
        <div className="max-w-6xl mx-auto flex items-center h-9 gap-4">
          {/* Label */}
          <div className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
            <RiHeartPulseLine size={11} className="text-slate-500" />
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.12em]">Flow Health</span>
          </div>
          <div className="w-px h-3.5 bg-white/10 flex-shrink-0" aria-hidden="true" />
          {/* Metrics */}
          <dl className="flex items-center gap-5 flex-1 m-0">
            {/* Success rate */}
            <div className="flex items-center gap-1.5">
              <dt className="text-[10px] text-slate-500 uppercase tracking-wider">Success</dt>
              <dd className="text-[12px] font-semibold text-white tabular-nums m-0">{healthScore.successRate}%</dd>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" aria-hidden="true" style={{ background: 'var(--status-success)' }} />
            </div>
            <div className="w-px h-3 bg-white/10 flex-shrink-0" aria-hidden="true" />
            {/* Failed */}
            <div className="flex items-center gap-1.5">
              <dt className="text-[10px] text-slate-500 uppercase tracking-wider">Failed</dt>
              <dd className="text-[12px] font-semibold text-white tabular-nums m-0">{healthScore.failed}</dd>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" aria-hidden="true" style={{ background: healthScore.failed > 0 ? 'var(--status-error)' : 'var(--status-success)' }} />
            </div>
            <div className="w-px h-3 bg-white/10 flex-shrink-0" aria-hidden="true" />
            {/* Active */}
            <div className="flex items-center gap-1.5">
              <dt className="text-[10px] text-slate-500 uppercase tracking-wider">Active</dt>
              <dd className="text-[12px] font-semibold text-white tabular-nums m-0">{healthScore.active}</dd>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" aria-hidden="true" style={{ background: 'var(--status-info)' }} />
            </div>
            <div className="w-px h-3 bg-white/10 flex-shrink-0" aria-hidden="true" />
            {/* Needs attention */}
            <div className="flex items-center gap-1.5">
              <dt className="text-[10px] text-slate-500 uppercase tracking-wider">Attention</dt>
              <dd className="text-[12px] font-semibold text-white tabular-nums m-0">{healthScore.needsAttention}</dd>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" aria-hidden="true" style={{ background: healthScore.needsAttention > 0 ? 'var(--status-warning)' : 'var(--status-success)' }} />
            </div>
          </dl>
          {/* Triage link */}
          <Link
            href="/triage"
            aria-label={`Go to Triage — ${healthScore.needsAttention} item${healthScore.needsAttention !== 1 ? 's' : ''} need attention`}
            className="flex-shrink-0 flex items-center gap-1 text-[10px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-wider"
          >
            <span aria-hidden="true">Triage <RiArrowRightLine size={11} className="inline" /></span>
          </Link>
        </div>
      </div>

      {/* Hero band — teal background */}
      <div style={{ background: '#E0F0F3' }}>
        <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header with quick actions */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8 dash-fade" style={{ animationDelay: '0s' }}>
        <div>
          <h1 className="font-bold text-text-primary text-[28px] sm:text-[36px] lg:text-[40px]" style={{ letterSpacing: '-0.04em', lineHeight: 1.1 }}>
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Here&apos;s what&apos;s happening across your automation flows.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link href="/flows/new" className="inline-flex items-center gap-1.5 rounded-lg bg-[linear-gradient(135deg,#F97316,#EC4899,#3B82F6)] px-3.5 py-2 text-[13px] font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg transition-colors">
            <RiFlashlightLine size={14} />
            Create Automation
          </Link>
          <Link href="/templates" className="inline-flex items-center gap-1.5 rounded-lg shadow-sm bg-surface px-3.5 py-2 text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors">
            <RiFolderLine size={14} className="text-text-tertiary" />
            Automation Templates
          </Link>
        </div>
      </div>

      {/* KPI Cards — actionable business metrics */}
      <div className="mb-8">

        {/* Section header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">Key Metrics</p>
            {selectedKpiIndices.length < kpis.length && (
              <span className="text-[11px] text-text-tertiary tabular-nums">{selectedKpiIndices.length} of {kpis.length}</span>
            )}
          </div>
          <button
            onClick={() => setCustomizing(c => !c)}
            className={`inline-flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-1 rounded-lg border transition-colors ${customizing ? 'border-accent bg-accent/10 text-accent' : 'border-border-default text-text-secondary hover:border-accent hover:text-accent'}`}
          >
            <RiSettings3Line size={13} />
            {customizing ? 'Done' : 'Customize KPIs'}
          </button>
        </div>

        {/* Picker panel (shown while customizing) */}
        {customizing && (
          <div className="mb-5 rounded-xl bg-surface border border-border-subtle p-4 dash-fade" style={{ animationDelay: '0s' }}>
            <p className="text-[12px] text-text-secondary mb-3">Choose which metrics to display on your dashboard.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {kpis.map((kpi, i) => {
                const isOn = selectedKpiIndices.includes(i)
                return (
                  <button
                    key={i}
                    onClick={() => toggleKpi(i)}
                    className={`text-left rounded-lg border p-3 transition-all ${
                      isOn
                        ? 'border-[var(--accent)] bg-[var(--accent-light)]'
                        : 'border-border-subtle bg-surface-sunken hover:border-border-default'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className={`text-[11px] font-semibold leading-snug ${isOn ? 'text-[var(--accent)]' : 'text-text-secondary'}`}>
                        {kpi.label}
                      </span>
                      {/* Checkbox circle */}
                      <div className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${
                        isOn ? 'border-[var(--accent)] bg-[var(--accent)]' : 'border-border-default bg-surface'
                      }`}>
                        {isOn && <RiCheckLine size={8} className="text-white" />}
                      </div>
                    </div>
                    <span className={`text-[18px] font-bold mt-1 block tabular-nums leading-tight ${isOn ? 'text-[var(--accent)]' : 'text-text-primary'}`}>
                      {kpi.value}
                    </span>
                    <span className="text-[10px] text-text-tertiary mt-0.5 block">{kpi.timeframe}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* KPI grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {visibleKpis.map(({ kpi, origIdx }, i) => (
            <div key={origIdx} className="bg-surface rounded-xl px-4 py-3.5 transition-all duration-200 dash-fade border border-border-subtle hover:border-border-default hover:shadow-md hover:-translate-y-0.5 group" style={{ animationDelay: `${i * 0.05}s` }}>
              {/* Label + timeframe */}
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-text-secondary">{kpi.label}</p>
                <span
                  className="text-[9px] font-medium text-white px-2 py-0.5 rounded"
                  style={
                    kpi.status === 'warning' || kpi.status === 'urgent'
                      ? { background: 'linear-gradient(135deg, #F97316, #EC4899)' }
                      : { background: 'var(--accent)' }
                  }
                >{kpi.timeframe}</span>
              </div>

              {/* Value + trend + sparkline */}
              <div className="flex items-end justify-between mt-1">
                <div>
                  <p className="text-[24px] font-bold text-text-primary leading-none tabular-nums">{kpi.value}</p>
                  {kpi.trend && (
                    <span className={`text-[10px] font-semibold ${kpi.trend === 'up' ? 'text-[var(--accent)]' : kpi.trend === 'down' ? 'text-[var(--status-error)]' : 'text-text-tertiary'}`}>
                      {kpi.trend === 'up' ? '↑' : kpi.trend === 'down' ? '↓' : '→'} {kpi.trendLabel ?? ''}
                    </span>
                  )}
                </div>
                {/* Mini sparkline */}
                {kpi.sparkline && kpi.sparkline.length >= 2 && (
                  <KpiSparkline data={kpi.sparkline} status={kpi.status ?? 'good'} />
                )}
              </div>

              <p className="text-[11px] text-text-tertiary mt-1.5">{kpi.subLabel}</p>
              {kpi.ctaLabel && kpi.ctaHref && (
                <Link href={kpi.ctaHref} className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#0891B2] hover:text-[#0E7490] group-hover:gap-1 mt-2 transition-all duration-150">
                  {kpi.ctaLabel}<RiArrowRightLine size={12} />
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
        </div>
      </div>

      {/* Live Activity Office — full bleed */}
      <div>
        <LiveOffice />
      </div>

      {/* Rest of page — warm cream background */}
      <div className="px-6 lg:px-8 max-w-6xl mx-auto">

      {/* Schedule — horizontal card layout */}
      {schedule.length > 0 && (
        <div className="mb-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[18px] font-bold text-text-primary" style={{ letterSpacing: '-0.03em' }}>Your week ahead</h2>
            <Link href={`/calendar${isDemo ? '?demo=1' : ''}`} className="inline-flex items-center gap-1 text-[11px] text-text-tertiary hover:text-accent transition-colors">
              <RiCalendarLine size={12} />
              Apr 14 — Apr 18, 2026
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {schedule.map((item, i) => {
              const day = item.time.split(',')[0] ?? item.time
              const timeOnly = item.time.includes(',') ? item.time.split(',')[1]?.trim() : ''
              const isToday = day === 'Today'
              const isTomorrow = day === 'Tomorrow'
              // Map day labels to dates for display
              const dateLabel = isToday ? 'Apr 14' : isTomorrow ? 'Apr 15' : day === 'Wed' ? 'Apr 16' : day === 'Thu' ? 'Apr 17' : day === 'Fri' ? 'Apr 18' : day
              const cardContent = (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[11px] font-bold uppercase tracking-wider ${isToday ? 'text-accent' : 'text-text-tertiary'}`}>
                        {isToday ? 'Today' : isTomorrow ? 'Tomorrow' : day}
                      </span>
                      <span className={`text-[13px] font-bold tabular-nums ${isToday ? 'text-accent' : 'text-text-secondary'}`} style={{ letterSpacing: '-0.02em' }}>
                        {dateLabel}
                      </span>
                    </div>
                    <p className="card-title text-[14px] font-semibold text-text-primary group-hover:text-accent leading-snug transition-colors" style={{ letterSpacing: '-0.02em' }}>
                      {item.title}
                    </p>
                    <p className="text-[11px] text-text-tertiary mt-1">{item.entity}</p>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-border-subtle">
                    <span className="text-[20px] font-bold text-text-primary tabular-nums" style={{ letterSpacing: '-0.04em' }}>
                      {timeOnly || dateLabel}
                    </span>
                    {isToday && <span className="text-[9px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-full">Now</span>}
                  </div>
                </>
              )
              const cardClass = "app-card group rounded-2xl p-4 flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all cursor-pointer dash-fade"
              const cardStyle = isToday
                ? { background: 'linear-gradient(135deg, #EDF8FB 0%, #FDF2F8 100%)', animationDelay: `${0.32 + i * 0.05}s` }
                : { background: '#FFFFFF', animationDelay: `${0.32 + i * 0.05}s` }
              return item.href ? (
                <Link key={i} href={item.href} className={cardClass} style={cardStyle}>
                  {cardContent}
                </Link>
              ) : (
                <div key={i} className={cardClass} style={cardStyle}>
                  {cardContent}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div>
        {/* Unified Activity + Upcoming timeline */}
        <div className="bg-surface rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] shadow-sm overflow-hidden dash-fade" style={{ animationDelay: '0.6s' }}>
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-text-primary">Activity</h2>
            <div className="flex items-center gap-3">
              <Link href={`/activity${isDemo ? '?demo=1' : ''}`} className="text-[11px] font-semibold text-accent hover:underline">All activity →</Link>
              <span className="text-border-default">·</span>
              <Link href={`/calendar${isDemo ? '?demo=1' : ''}`} className="text-[11px] font-semibold text-accent hover:underline">Calendar →</Link>
            </div>
          </div>
          {activity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
              <div className="w-14 h-14 bg-surface-sunken rounded-xl flex items-center justify-center mb-4 text-text-tertiary">
                <RiSeedlingLine size={32} />
              </div>
              <p className="text-sm font-medium text-text-primary">No activity yet.</p>
              <p className="text-sm text-text-secondary mt-1">Create your first flow to get started.</p>
            </div>
          ) : (
            <div className="px-6 py-4">
              {[...activity.slice(0, 5)].reverse().map((run) => {
                const category  = JOB_TYPE_CATEGORY[run.job_type] ?? 'workflow'
                const catCfg    = DASH_CATEGORY_CONFIG[category]
                const actStatus = runStatusToActivityStatus(run.status, run.needsAction)
                const stCfg     = DASH_STATUS_CONFIG[actStatus]
                return (
                  <div key={run.id} className="flex group">
                    {/* LEFT: source + time */}
                    <div className="hidden sm:block w-[120px] flex-shrink-0 text-right pr-4 pt-1.5 pb-5">
                      <p className="text-[11px] font-semibold text-text-primary leading-none truncate" title={run.flowName}>{run.flowName}</p>
                      <p className="text-[11px] text-text-tertiary mt-1 leading-none tabular-nums">{timeAgo(run.created_at)}</p>
                    </div>
                    {/* CENTER: dot + vertical line (always solid — all connect down to NOW) */}
                    <div className="flex flex-col items-center flex-shrink-0 w-5">
                      <div className="w-3 h-3 rounded-full ring-2 ring-[var(--surface)] mt-1.5 z-10 flex-shrink-0" style={{ background: catCfg.dotBg }} />
                      <div className="w-px flex-1 bg-border-subtle mt-1" />
                    </div>
                    {/* RIGHT: content card */}
                    <div className="flex-1 pl-4 pb-5 min-w-0">
                      <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3 transition-all">
                        <div className="flex items-start gap-2 justify-between">
                          <div className="flex-1 min-w-0">
                            {/* Mobile: source + time */}
                            <div className="flex items-center gap-1.5 mb-1.5 sm:hidden">
                              <p className="text-[11px] font-semibold text-text-primary truncate">{run.flowName}</p>
                              <span className="text-text-tertiary">·</span>
                              <p className="text-[11px] text-text-tertiary tabular-nums">{timeAgo(run.created_at)}</p>
                            </div>
                            {/* Category pill */}
                            <div className="mb-1">
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                                style={{ background: catCfg.dotBg + '20', color: catCfg.dotBg }}
                              >
                                {catCfg.icon}
                                {catCfg.label}
                              </span>
                            </div>
                            <p className="text-[13px] font-semibold text-text-primary leading-snug">{run.flowName}</p>
                            {run.summary && (
                              <p className="text-[12px] text-text-secondary mt-0.5 leading-snug">{run.summary}</p>
                            )}
                            {(run.entity || run.deliverable) && (
                              <p className="text-[11px] text-text-tertiary mt-0.5">
                                {run.entity}{run.entity && run.deliverable ? ' · ' : ''}{run.deliverable ?? ''}
                              </p>
                            )}
                          </div>
                          {/* Status badge + hover CTA */}
                          <div className="flex items-center gap-1.5 flex-shrink-0 ml-2 mt-0.5">
                            {actStatus !== 'neutral' && (
                              <span
                                className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                                style={{ background: stCfg.bg, color: stCfg.color }}
                              >
                                {actStatus === 'success' && <RiCheckLine size={10} />}
                                {actStatus === 'error'   && <RiCloseLine size={10} />}
                                {actStatus === 'warning' && <RiAlertLine size={10} />}
                                {actStatus === 'info' && (
                                  <span className="relative flex w-1.5 h-1.5 flex-shrink-0">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background: stCfg.color }} />
                                    <span className="relative inline-flex rounded-full w-1.5 h-1.5" style={{ background: stCfg.color }} />
                                  </span>
                                )}
                                {stCfg.label}
                              </span>
                            )}
                            {run.ctaHref && (
                              <Link
                                href={run.ctaHref}
                                className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-surface-sunken text-text-tertiary hover:text-accent transition-all"
                              >
                                <RiArrowRightLine size={14} />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
              {/* NOW divider */}
              <div className="flex items-center">
                <div className="hidden sm:block w-[120px] flex-shrink-0 text-right pr-4">
                  <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Now</span>
                </div>
                <div className="flex flex-col items-center w-5 flex-shrink-0">
                  <div className="w-3.5 h-3.5 rounded-full bg-accent ring-4 ring-accent/15 z-10 flex-shrink-0" />
                  <div className="w-px flex-1 mt-1" style={{ backgroundImage: 'repeating-linear-gradient(to bottom, var(--color-border-default, #e2e8f0) 0px, var(--color-border-default, #e2e8f0) 4px, transparent 4px, transparent 8px)' }} />
                </div>
                <div className="pl-4 py-3">
                  <span className="text-[11px] font-semibold text-text-tertiary tracking-wide">Upcoming</span>
                </div>
              </div>

              {/* Upcoming events on the same timeline */}
              {UPCOMING_EVENTS.map((e, idx) => {
                const cfg    = UPCOMING_KIND_CFG[e.kind]
                const isLast = idx === UPCOMING_EVENTS.length - 1
                return (
                  <div key={e.id} className="flex group">
                    <div className="hidden sm:block w-[120px] flex-shrink-0 text-right pr-4 pt-1.5 pb-5">
                      <p className="text-[11px] font-semibold text-text-secondary leading-none tabular-nums">{fmtEventDate(e.date)}</p>
                    </div>
                    <div className="flex flex-col items-center flex-shrink-0 w-5">
                      <div className="w-3 h-3 rounded-full mt-1.5 z-10 flex-shrink-0" style={{ background: cfg.bg, border: `2px solid ${cfg.color}` }} />
                      {!isLast && (
                        <div className="w-px flex-1 mt-1" style={{ backgroundImage: 'repeating-linear-gradient(to bottom, var(--color-border-default, #e2e8f0) 0px, var(--color-border-default, #e2e8f0) 4px, transparent 4px, transparent 8px)' }} />
                      )}
                    </div>
                    <div className="flex-1 pl-4 pb-4 min-w-0">
                      <Link
                        href={`${e.href}${isDemo ? '?demo=1' : ''}`}
                        className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3 hover:bg-teal-50 transition-all"
                      >
                        <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: cfg.bg, color: cfg.color }}>
                          {cfg.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-text-primary truncate">{e.title}</p>
                          <p className="text-[11px] text-text-tertiary mt-0.5">{e.subtitle}</p>
                        </div>
                        <span className="text-[11px] text-text-tertiary tabular-nums flex-shrink-0">{fmtEventDate(e.date)}</span>
                      </Link>
                    </div>
                  </div>
                )
              })}

              {/* Bottom end-cap */}
              <div className="flex">
                <div className="hidden sm:block w-[120px] flex-shrink-0" />
                <div className="flex flex-col items-center w-5 flex-shrink-0">
                  <div className="w-3 h-3 rounded-full border-2 border-border-default bg-surface" />
                </div>
                <div className="pl-4 pb-1 flex items-center gap-3">
                  <Link href={`/activity${isDemo ? '?demo=1' : ''}`} className="text-[11px] font-semibold text-accent hover:underline">
                    Full activity log →
                  </Link>
                  <span className="text-border-default">·</span>
                  <Link href={`/calendar${isDemo ? '?demo=1' : ''}`} className="text-[11px] font-semibold text-accent hover:underline">
                    View calendar →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
      </div>
    </div>
  )
}
