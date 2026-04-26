'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth/context'
import {
  RiAlertLine,
  RiCheckLine,
  RiTimeLine,
  RiFlashlightLine,
  RiArrowRightLine,
  RiCloseLine,
} from '@remixicon/react'

// ─── Types ─────────────────────────────────────────────────────────────────────

type HotspotState = 'active' | 'needs-review' | 'at-risk' | 'resolved'

interface HoverData {
  status: string
  activeFlows: number
  waitingItems: number
  blockedItems: number
  latestEvent: string
  waitingAge: string
  nextAction?: string
  quickAction?: { label: string; href: string }
}

interface TimelineItem {
  time: string
  event: string
  type: 'success' | 'warning' | 'error' | 'info'
}

interface PanelData {
  workflow: string
  severity: 'info' | 'warning' | 'critical'
  entity: string
  currentState: string
  department: string
  timeline: TimelineItem[]
  blocker?: string
  recommendation: string
  cta: { label: string; href: string }
  waitingTime?: string
}

interface Hotspot {
  id: string
  label: string          // full zone name — shown in hover card + detail panel
  zone: string           // short name for chip left half (e.g. "Intake")
  chipWorkflow?: string  // if set, replaces zone in the chip (e.g. workflow name)
  chipStatus: string     // status for chip right half
  x: number              // % from left of image
  y: number              // % from top of image
  offsetX?: number       // additional px nudge on x axis
  offsetY?: number       // additional px nudge on y axis
  state: HotspotState
  hover: HoverData
  panel: PanelData
}

// ─── Desk people overlays ──────────────────────────────────────────────────────

const DESK_PEOPLE: { src: string; x: number; y: number; width?: string; anchorBottom?: boolean; flipX?: boolean }[] = [
  { src: '/p8.png',  x: 40.96, y: 25.42, width: '21%' },
  { src: '/p11.png', x: 26.25, y: 49.78,  width: '23%' },
  { src: '/p13.png', x: 58.91, y: 41.42, width: '12%', flipX: true },
  { src: '/p16.png', x: 49.14, y: 61.74, width: '23%' },
  { src: '/p15.png', x: 53.11, y: 100,   width: '25%', anchorBottom: true },
  { src: '/p12.png', x: 92.63, y: 58,   width: '30%', flipX: true },
  { src: '/p9.png',  x: 81.71, y: 74.58, width: '13%' },
  { src: '/p7.png',  x: 75.09, y: 76.90, width: '7.2%', flipX: true },
  { src: '/p6.png',  x: 8.00,  y: 71.00, width: '32%' },
  { src: '/p14.png', x: 29.17, y: 86.31, width: '19%' },
]

// Hotspot → person to spotlight above the scrim when panel opens
const HOTSPOT_SPOTLIGHT: Partial<Record<string, typeof DESK_PEOPLE[number]>> = {
  'client-lounge': { src: '/p11.png', x: 26.25, y: 49.78,  width: '23%' },
  'leadership':    { src: '/p16.png', x: 51.79, y: 58.42,  width: '23%' },
  'compliance':    { src: '/p13.png', x: 58.91, y: 41.42,  width: '12%', flipX: true },
  'intake':        { src: '/p15.png', x: 53.11, y: 100,    width: '25%', anchorBottom: true },
  'review-room':   { src: '/p8.png',  x: 40.96, y: 25.42,  width: '21%' },
  'finance':       { src: '/p14.png', x: 29.17, y: 86.31,  width: '19%' },
  'ops':           { src: '/p6.png',  x: 8.00,  y: 71.00,  width: '32%' },
}

// ─── Zone data ─────────────────────────────────────────────────────────────────

const HOTSPOTS: Hotspot[] = [
  {
    id: 'intake',
    label: 'Intake',
    zone: 'Intake',
    chipWorkflow: 'Timesheet Approval',
    chipStatus: 'overdue',
    x: 49.58, y: 72.37, offsetY: 100,
    state: 'at-risk',
    hover: {
      status: 'At risk',
      activeFlows: 1,
      waitingItems: 3,
      blockedItems: 1,
      latestEvent: '3 timesheets unreviewed for 2+ days',
      waitingAge: '2 days',
      nextAction: 'Send manager a follow-up reminder',
      quickAction: { label: 'Review timesheets', href: '/flows' },
    },
    panel: {
      workflow: 'Timesheet Approval',
      severity: 'critical',
      entity: '3 employees',
      currentState: 'Awaiting manager approval — overdue',
      department: 'HR & Payroll',
      timeline: [
        { time: '2d ago',     event: 'Timesheets submitted by Dave, Jane, and Marcus', type: 'warning' },
        { time: '2d ago',     event: 'Approval request sent to manager via email', type: 'info' },
        { time: '3d ago',     event: 'Overtime flagged on Marcus\'s timesheet', type: 'warning' },
        { time: '1 week ago', event: 'Previous batch of 8 timesheets approved', type: 'success' },
      ],
      blocker: 'Manager has not responded to the approval request for 2 days. Payroll deadline is approaching.',
      recommendation: 'Send a follow-up reminder or approve directly to keep payroll on schedule.',
      cta: { label: 'Approve timesheets', href: '/flows/df-4/runs' },
      waitingTime: '2 days',
    },
  },
  {
    id: 'ops',
    label: 'Ops Desk',
    zone: 'Ops',
    chipWorkflow: 'Invoice Approval',
    chipStatus: 'sync failed',
    x: 6.38, y: 60,
    state: 'needs-review',
    hover: {
      status: 'Needs review',
      activeFlows: 3,
      waitingItems: 2,
      blockedItems: 0,
      latestEvent: 'Invoice sync failed 8 min ago',
      waitingAge: '8 min',
      nextAction: 'Retry portal sync or approve in QuickBooks',
      quickAction: { label: 'Review issue', href: '/triage' },
    },
    panel: {
      workflow: 'Invoice Approval',
      severity: 'warning',
      entity: 'Riverside Construction',
      currentState: 'Waiting for approval — 2 invoices queued',
      department: 'Finance / Ops',
      timeline: [
        { time: '8 min ago',  event: 'Invoice sync attempt failed — portal timeout', type: 'error' },
        { time: '22 min ago', event: 'Invoice #0008 created ($18,900)', type: 'info' },
        { time: '1h ago',     event: 'Invoice approval flow triggered', type: 'info' },
        { time: '3h ago',     event: 'Previous invoice #0007 approved successfully', type: 'success' },
      ],
      blocker: 'Portal timed out after 30s. QuickBooks sync is pending.',
      recommendation: 'Retry the sync or approve manually in QuickBooks to unblock the queue.',
      cta: { label: 'Review in Triage', href: '/triage' },
      waitingTime: '8 min',
    },
  },
  {
    id: 'finance',
    label: 'Finance',
    zone: 'Finance',
    chipWorkflow: 'Permit Filing',
    chipStatus: 'submitting',
    x: 28.72, y: 76.07, offsetX: 24,
    state: 'active',
    hover: {
      status: 'Active',
      activeFlows: 4,
      waitingItems: 1,
      blockedItems: 0,
      latestEvent: 'Permit filing in progress — 45 min',
      waitingAge: '45 min',
      nextAction: 'No action needed — submission in progress',
      quickAction: { label: 'View progress', href: '/flows' },
    },
    panel: {
      workflow: 'Permit Filing',
      severity: 'info',
      entity: 'Highway 12 Project',
      currentState: 'Submitting permit to City of Austin portal',
      department: 'Operations',
      timeline: [
        { time: '45 min ago', event: 'Permit submission started — #BP-2026-0847', type: 'info' },
        { time: '1h ago',     event: 'Documents validated and assembled', type: 'success' },
        { time: '2h ago',     event: 'Permit filing flow triggered manually', type: 'info' },
        { time: 'Yesterday',  event: 'Previous permit approved (Highway 10)', type: 'success' },
      ],
      recommendation: 'Submission in progress. Expect portal confirmation within 2–4 hours.',
      cta: { label: 'View workflow', href: '/flows' },
      waitingTime: '45 min',
    },
  },
  {
    id: 'review-room',
    label: 'Review Room',
    zone: 'Review Room',
    chipWorkflow: 'NDA Review',
    chipStatus: 'e-sign pending',
    x: 42.05, y: 22.58,
    state: 'needs-review',
    hover: {
      status: 'Needs review',
      activeFlows: 2,
      waitingItems: 1,
      blockedItems: 0,
      latestEvent: 'NDA pending signature from Apex Ventures',
      waitingAge: '18 min',
      nextAction: 'Follow up directly with Apex Ventures',
      quickAction: { label: 'Check status', href: '/flows/df-3/runs' },
    },
    panel: {
      workflow: 'Document Review & Sign',
      severity: 'warning',
      entity: 'Apex Ventures',
      currentState: 'Waiting for e-signature via DocuSign',
      department: 'Legal',
      timeline: [
        { time: '18 min ago', event: 'NDA v2.1 sent to signing@apexventures.com', type: 'info' },
        { time: '1h ago',     event: 'Document reviewed and approved internally', type: 'success' },
        { time: '2h ago',     event: 'DocuSign envelope created and verified', type: 'info' },
        { time: 'Yesterday',  event: 'NDA v2.1 uploaded and checksummed', type: 'success' },
      ],
      blocker: 'Awaiting counter-party signature. DocuSign auto-reminder sends in 24h.',
      recommendation: 'Send a direct follow-up email to the Apex Ventures contact to expedite.',
      cta: { label: 'Open workflow', href: '/flows/df-3/runs' },
      waitingTime: '18 min',
    },
  },
  {
    id: 'leadership',
    label: 'Leadership',
    zone: 'Leadership',
    chipWorkflow: 'Invoice Run',
    chipStatus: 'all clear',
    x: 50.47, y: 54.44,
    state: 'resolved',
    hover: {
      status: 'Resolved',
      activeFlows: 0,
      waitingItems: 0,
      blockedItems: 0,
      latestEvent: 'Monthly invoice run completed 4 min ago',
      waitingAge: '4 min',
      nextAction: 'No action — next scheduled run May 1',
    },
    panel: {
      workflow: 'Monthly Invoice Run',
      severity: 'info',
      entity: 'All vendors (April)',
      currentState: 'Completed successfully',
      department: 'Finance / Leadership',
      timeline: [
        { time: '4 min ago',   event: 'All 4 invoices generated and sent — $38,840 total', type: 'success' },
        { time: '6 min ago',   event: 'QuickBooks sync completed without errors', type: 'success' },
        { time: '9 min ago',   event: 'Monthly invoice run triggered (scheduled)', type: 'info' },
        { time: '1 month ago', event: 'Previous run: $34,200 dispatched to 4 vendors', type: 'success' },
      ],
      recommendation: 'No action needed. Next scheduled run: May 1 at 9:00 AM.',
      cta: { label: 'View invoices', href: '/invoices' },
    },
  },
  {
    id: 'compliance',
    label: 'Compliance',
    zone: 'Compliance',
    chipWorkflow: 'System Health',
    chipStatus: 'queue alert',
    x: 58.91, y: 22.85,
    state: 'at-risk',
    hover: {
      status: 'At risk',
      activeFlows: 1,
      waitingItems: 1,
      blockedItems: 1,
      latestEvent: 'Worker queue depth exceeded threshold',
      waitingAge: '12 min',
      nextAction: 'Clear dead-letter queue · monitor Redis',
      quickAction: { label: 'Open triage', href: '/triage' },
    },
    panel: {
      workflow: 'System Health Alert',
      severity: 'critical',
      entity: 'BullMQ / Redis',
      currentState: 'Queue depth >500 jobs · Redis at 88% memory',
      department: 'IT & Internal',
      timeline: [
        { time: '12 min ago', event: 'Queue depth exceeded 500 jobs — alert fired', type: 'error' },
        { time: '14 min ago', event: 'Redis memory reached 88% utilization', type: 'warning' },
        { time: '30 min ago', event: 'Spike in job submissions (portal automation batch)', type: 'info' },
        { time: '1h ago',     event: 'System health nominal — all checks green', type: 'success' },
      ],
      blocker: 'Job queue backlog may delay automations. Redis approaching memory limit — risk of OOM.',
      recommendation: 'Clear dead-letter jobs and monitor Redis memory. Scale worker capacity if backlog persists.',
      cta: { label: 'Open Triage', href: '/triage' },
      waitingTime: '12 min',
    },
  },
  {
    id: 'client-lounge',
    label: 'Client Lounge',
    zone: 'Client',
    chipWorkflow: 'Onboarding',
    chipStatus: 'docs pending',
    x: 26.25, y: 41.16,
    state: 'needs-review',
    hover: {
      status: 'Needs review',
      activeFlows: 2,
      waitingItems: 1,
      blockedItems: 0,
      latestEvent: 'Greenfield Dental onboarding in progress',
      waitingAge: '22 min',
      nextAction: 'Await document submission — auto-reminder set',
      quickAction: { label: 'View onboarding', href: '/flows/df-2/runs' },
    },
    panel: {
      workflow: 'New Client Onboarding',
      severity: 'info',
      entity: 'Greenfield Dental',
      currentState: 'Welcome email sent · Document collection pending',
      department: 'Sales & CRM',
      timeline: [
        { time: '22 min ago', event: 'Welcome email sent to Greenfield Dental', type: 'success' },
        { time: '24 min ago', event: 'CRM record created in HubSpot', type: 'success' },
        { time: '25 min ago', event: 'Onboarding flow triggered', type: 'info' },
        { time: '2h ago',     event: 'Previous client (Apex Logistics) fully onboarded', type: 'success' },
      ],
      recommendation: 'Waiting on client document submission. Auto-reminder fires in 24h if not received.',
      cta: { label: 'View workflow', href: '/flows/df-2/runs' },
      waitingTime: '22 min',
    },
  },
]

// ─── Visual config ─────────────────────────────────────────────────────────────

const STATE_CFG: Record<HotspotState, {
  ring: string
  label: string
  bg: string
  text: string
}> = {
  'active':       { ring: '#3B82F6', label: 'Active',       bg: '#EFF6FF', text: '#2563EB' },
  'needs-review': { ring: '#F59E0B', label: 'Needs Review', bg: '#FFFBEB', text: '#D97706' },
  'at-risk':      { ring: '#EF4444', label: 'At Risk',      bg: '#FEF2F2', text: '#DC2626' },
  'resolved':     { ring: '#10B981', label: 'Resolved',     bg: '#F0FDF4', text: '#059669' },
}

const SEV_CFG = {
  info:     { color: '#2563EB', bg: '#EFF6FF', label: 'Info',     gradient: 'linear-gradient(135deg,#3B82F6,#6366F1)' },
  warning:  { color: '#D97706', bg: '#FFFBEB', label: 'Warning',  gradient: 'linear-gradient(135deg,#F59E0B,#F97316)' },
  critical: { color: '#DC2626', bg: '#FEF2F2', label: 'Critical', gradient: 'linear-gradient(135deg,#EF4444,#EC4899)' },
}

const TL_COLOR: Record<TimelineItem['type'], string> = {
  success: '#10B981',
  warning: '#F59E0B',
  error:   '#EF4444',
  info:    '#94A3B8',
}

// ─── Hover card ────────────────────────────────────────────────────────────────

function HoverCard({ hotspot, cardSide }: { hotspot: Hotspot; cardSide: 'left' | 'right' }) {
  const cfg = STATE_CFG[hotspot.state]
  return (
    <div
      className={[
        'absolute z-30 w-[220px] bg-surface/97 backdrop-blur-sm rounded-2xl border border-border-default shadow-xl p-3.5 pointer-events-none',
        'animate-in fade-in slide-in-from-bottom-1 duration-150',
        cardSide === 'right' ? 'left-full ml-3' : 'right-full mr-3',
      ].join(' ')}
      style={{ top: '50%', transform: 'translateY(-50%)' }}
    >
      {/* Zone header */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-semibold text-text-primary">{hotspot.label}</p>
        <span
          className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md"
          style={{ background: cfg.bg, color: cfg.ring }}
        >
          {cfg.label}
        </span>
      </div>

      {/* Three-column stat grid: active / waiting / blocked */}
      <div className="grid grid-cols-3 gap-1.5 mb-3">
        <div className="bg-surface-sunken rounded-lg px-1.5 py-2 text-center">
          <p className="text-[17px] font-bold text-text-primary leading-none tabular-nums">{hotspot.hover.activeFlows}</p>
          <p className="text-[9px] text-text-tertiary mt-0.5">Active</p>
        </div>
        <div className="bg-surface-sunken rounded-lg px-1.5 py-2 text-center">
          <p className="text-[17px] font-bold leading-none tabular-nums" style={{ color: hotspot.hover.waitingItems > 0 ? '#D97706' : undefined }}>
            {hotspot.hover.waitingItems}
          </p>
          <p className="text-[9px] text-text-tertiary mt-0.5">Waiting</p>
        </div>
        <div className="bg-surface-sunken rounded-lg px-1.5 py-2 text-center">
          <p className="text-[17px] font-bold leading-none tabular-nums" style={{ color: hotspot.hover.blockedItems > 0 ? '#DC2626' : undefined }}>
            {hotspot.hover.blockedItems}
          </p>
          <p className="text-[9px] text-text-tertiary mt-0.5">Blocked</p>
        </div>
      </div>

      {/* Latest event */}
      <p className="text-[11px] text-text-secondary leading-snug">
        <span className="text-text-tertiary">Latest: </span>
        {hotspot.hover.latestEvent}
      </p>
      <p className="text-[10px] text-text-tertiary mt-0.5 mb-2.5">
        Oldest waiting: <span className="font-medium text-text-secondary">{hotspot.hover.waitingAge}</span>
      </p>

      {/* Recommended next action */}
      {hotspot.hover.nextAction && (
        <div
          className="flex items-start gap-1.5 rounded-lg px-2 py-1.5 mt-1"
          style={{ background: `${cfg.ring}10` }}
        >
          <RiArrowRightLine size={11} className="flex-shrink-0 mt-0.5" style={{ color: cfg.ring }} />
          <span className="text-[10px] font-semibold leading-snug" style={{ color: cfg.ring }}>
            {hotspot.hover.nextAction}
          </span>
        </div>
      )}
    </div>
  )
}

// ─── Detail panel (right-side drawer) ─────────────────────────────────────────

function DetailPanel({ hotspot, onClose, isClosing }: { hotspot: Hotspot; onClose: () => void; isClosing?: boolean }) {
  const p = hotspot.panel
  const sev = SEV_CFG[p.severity]

  // Notify the Intelligence widget so it slides left / right to avoid overlap.
  // Dispatch 'open' immediately on mount; dispatch 'close' the moment closing begins.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('flowerk:detail-panel', { detail: { open: true, width: 400 } }))
    return () => {
      window.dispatchEvent(new CustomEvent('flowerk:detail-panel', { detail: { open: false, width: 0 } }))
    }
  }, [])

  useEffect(() => {
    if (isClosing) {
      window.dispatchEvent(new CustomEvent('flowerk:detail-panel', { detail: { open: false, width: 0 } }))
    }
  }, [isClosing])

  return (
    <div
      className="fixed top-0 right-0 h-screen z-[9999] w-[400px] max-w-[90vw] bg-surface shadow-2xl flex flex-col overflow-hidden"
      style={{
        animation: isClosing
          ? 'liveOfficeSlideOut 0.3s cubic-bezier(0.42,0,0.58,1) forwards'
          : 'liveOfficeSlideIn 0.22s cubic-bezier(0.32,0.72,0,1)',
      }}
    >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border-default flex-shrink-0">
          <div className="flex items-center gap-2">
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider"
              style={{ background: sev.bg, color: sev.color }}
            >
              {sev.label}
            </span>
            <span className="text-[13px] font-semibold text-text-primary">{hotspot.label}</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-text-tertiary hover:bg-surface-sunken transition-colors"
          >
            <RiCloseLine size={15} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">

          {/* Workflow + current state */}
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: sev.bg }}>
              <RiFlashlightLine size={14} style={{ color: sev.color }} />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-text-primary leading-tight">{p.workflow}</p>
              <p className="text-[12px] text-text-secondary mt-0.5">{p.currentState}</p>
            </div>
          </div>

          {/* Entity / Dept / Waiting */}
          <div className="bg-surface-sunken rounded-xl divide-y divide-border-subtle">
            {[
              { label: 'Entity',      value: p.entity },
              { label: 'Department',  value: p.department },
              ...(p.waitingTime ? [{ label: 'Waiting', value: p.waitingTime }] : []),
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between px-3 py-2">
                <span className="text-[11px] text-text-tertiary">{label}</span>
                <span className="text-[12px] font-medium text-text-primary">{value}</span>
              </div>
            ))}
          </div>

          {/* Blocker alert */}
          {p.blocker && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
              <RiAlertLine size={14} className="text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-[12px] text-red-700 leading-relaxed">{p.blocker}</p>
            </div>
          )}

          {/* Timeline */}
          <div>
            <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest mb-2.5">Timeline</p>
            <div>
              {p.timeline.map((item, i) => {
                const isLast = i === p.timeline.length - 1
                return (
                  <div key={i} className="flex gap-2.5">
                    {/* Icon + vertical connector */}
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `${TL_COLOR[item.type]}18`, color: TL_COLOR[item.type] }}
                      >
                        {item.type === 'success' && <RiCheckLine size={9} />}
                        {item.type === 'error'   && <RiAlertLine size={9} />}
                        {item.type === 'warning' && <RiAlertLine size={9} />}
                        {item.type === 'info'    && <RiTimeLine  size={9} />}
                      </div>
                      {!isLast && (
                        <div className="w-px flex-1 mt-1" style={{ background: 'var(--border-subtle)', minHeight: '20px' }} />
                      )}
                    </div>
                    {/* Content */}
                    <div className={`flex-1 min-w-0 ${isLast ? '' : 'pb-3'}`}>
                      <p className="text-[12px] text-text-primary leading-snug mt-0.5">{item.event}</p>
                      <p className="text-[10px] text-text-tertiary mt-0.5">{item.time}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Recommendation */}
          <div className="rounded-xl px-3 py-3 border" style={{ background: `${sev.bg}`, borderColor: `${sev.color}30` }}>
            <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: sev.color }}>
              Recommended action
            </p>
            <p className="text-[12px] text-text-secondary leading-relaxed">{p.recommendation}</p>
          </div>

        </div>

        {/* Footer CTA */}
        <div className="flex-shrink-0 px-5 py-4 border-t border-border-default bg-surface space-y-2">
          <Link
            href={p.cta.href}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:brightness-110 hover:shadow-lg"
            style={{ background: sev.gradient }}
          >
            {p.cta.label}
            <RiArrowRightLine size={14} />
          </Link>
          <button
            onClick={onClose}
            className="w-full py-1.5 text-[12px] text-text-tertiary hover:text-text-secondary transition-colors"
          >
            Dismiss
          </button>
        </div>
    </div>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

export function LiveOffice({ onHotspotSelect }: {
  onHotspotSelect?: (id: string | null) => void
}) {
  const { tenant } = useAuth()
  const orgName = tenant?.name ?? null

  const [hovered,   setHovered]   = useState<string | null>(null)
  const [selected,  setSelected]  = useState<string | null>(null)
  const [isClosing, setIsClosing] = useState(false)

  const canvasRef  = useRef<HTMLDivElement>(null)
  const [canvasRect, setCanvasRect] = useState<DOMRect | null>(null)

  useEffect(() => {
    const update = () => {
      if (canvasRef.current) setCanvasRect(canvasRef.current.getBoundingClientRect())
    }
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [])

  // Refresh rect when a panel opens so position is accurate
  useEffect(() => {
    if (selected && canvasRef.current) {
      setCanvasRect(canvasRef.current.getBoundingClientRect())
    }
  }, [selected])

  const selectedHotspot = selected ? HOTSPOTS.find((h) => h.id === selected) ?? null : null
  const spotlightPerson = selected ? (HOTSPOT_SPOTLIGHT[selected] ?? null) : null

  const handleClick = useCallback((id: string) => {
    setSelected((prev) => (prev === id ? null : id))
    setHovered(null)
    onHotspotSelect?.(id)
  }, [onHotspotSelect])

  const handleClose = useCallback(() => {
    setIsClosing(true)
    setTimeout(() => {
      setSelected(null)
      setIsClosing(false)
      onHotspotSelect?.(null)
    }, 300)
  }, [onHotspotSelect])

  return (
    <>
      {/* Keyframe injection */}
      <style>{`
        @keyframes liveOfficeSlideIn {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @keyframes liveOfficeSlideOut {
          from { transform: translateX(0);    opacity: 1; }
          to   { transform: translateX(100%); opacity: 0; }
        }
        @keyframes scrimFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes scrimFadeOut {
          from { opacity: 1; }
          to   { opacity: 0; }
        }
      `}</style>

      <div className="mb-10">

        {/* Canvas: image as CSS background so children can overflow the rounded corners */}
        <div
          ref={canvasRef}
          className="relative border border-border-default shadow-sm"
          style={{
            backgroundImage:  'url(/office.png)',
            backgroundSize:   '100% 100%',
            backgroundRepeat: 'no-repeat',
            aspectRatio:      '1510 / 603',
          }}
        >
          {/* Header overlay — sits on top of the office image */}
          <div
            className="absolute top-0 left-0 right-0 flex flex-col px-6 py-3 z-[9998]"
            style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, transparent 100%)' }}
          >
            {/* Row 1: title + LIVE + hint */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <h2
                  className="text-[18px] font-bold text-white"
                  style={{ letterSpacing: '-0.03em', textShadow: '0 1px 3px rgba(0,0,0,0.4)' }}
                >
                  {orgName ? `${orgName}'s` : 'Live'} Workspace
                </h2>
                <span
                  className="inline-flex items-center gap-1 text-[9px] font-bold text-white px-2 py-[3px] rounded-full"
                  style={{ background: '#10B981' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  LIVE
                </span>
              </div>
              <span className="hidden sm:block text-[11px] text-white/70">
                Hover a zone to inspect · Click to open detail
              </span>
            </div>
            {/* Row 2: CTA button */}
            <div className="mt-2">
              <Link
                href="/flows"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-[13px] font-medium text-[#0D1112] shadow-md hover:bg-white/90 hover:shadow-lg transition-colors whitespace-nowrap"
              >
                View all Workspace Activities
              </Link>
            </div>
          </div>

          {/* Desk people overlays */}
          {DESK_PEOPLE.map((p, i) => (
            <img
              key={i}
              src={p.src}
              alt=""
              aria-hidden="true"
              className="absolute pointer-events-none select-none"
              style={{
                left:      `${p.x}%`,
                top:       `${p.y}%`,
                transform: `${p.anchorBottom ? 'translate(-50%, -100%)' : 'translate(-50%, -50%)'}${p.flipX ? ' scaleX(-1)' : ''}`,
                width:     p.width ?? '20%',
                height:    'auto',
                zIndex:    (i + 1) * 10,
              }}
            />
          ))}

          {/* Zone markers */}
          {HOTSPOTS.map((h) => {
            const cfg        = STATE_CFG[h.state]
            const isHovered  = hovered  === h.id
            const isSelected = selected === h.id
            const cardSide   = h.x > 58 ? 'left' : 'right'

            return (
              <div
                key={h.id}
                className="absolute"
                style={{
                  left:      h.offsetX ? `calc(${h.x}% + ${h.offsetX}px)` : `${h.x}%`,
                  top:       h.offsetY ? `calc(${h.y}% + ${h.offsetY}px)` : `${h.y}%`,
                  transform: 'translate(-50%, -50%)',
                  zIndex:    isHovered || isSelected ? 210 : 200,
                }}
              >
                {/* Two-part contextual chip: [Zone] — [Status] */}
                <button
                  className="inline-flex items-center gap-1 px-2.5 py-[5px] rounded-full border whitespace-nowrap transition-all duration-150 focus:outline-none cursor-pointer"
                  style={{
                    background:  isSelected ? cfg.ring : cfg.bg,
                    borderColor: isSelected ? cfg.ring : `${cfg.ring}45`,
                    boxShadow:   isSelected
                      ? `0 0 0 3px ${cfg.ring}28, 0 2px 8px rgba(0,0,0,0.14)`
                      : isHovered
                        ? `0 0 0 2px ${cfg.ring}28, 0 2px 6px rgba(0,0,0,0.12)`
                        : '0 1px 4px rgba(0,0,0,0.12)',
                    transform: isHovered || isSelected ? 'scale(1.06)' : 'scale(1)',
                  }}
                  onMouseEnter={() => setHovered(h.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => handleClick(h.id)}
                  aria-label={`Open ${h.label} details`}
                >
                  {/* Urgency pulse — at-risk zones only */}
                  {h.state === 'at-risk' && (
                    <span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse"
                      style={{ background: isSelected ? 'rgba(255,255,255,0.8)' : cfg.ring }}
                    />
                  )}

                  {/* Zone name — muted, medium weight */}
                  <span
                    className="text-[10px] font-semibold"
                    style={{ color: isSelected ? 'rgba(255,255,255,0.88)' : `${cfg.text}CC` }}
                  >
                    {h.chipWorkflow ?? h.zone}
                  </span>

                  {/* Em dash separator */}
                  <span
                    className="text-[10px] select-none"
                    style={{ color: isSelected ? 'rgba(255,255,255,0.45)' : `${cfg.text}66` }}
                  >
                    —
                  </span>

                  {/* Status — bold, full colour */}
                  <span
                    className="text-[11px] font-bold"
                    style={{ color: isSelected ? '#fff' : cfg.text }}
                  >
                    {h.chipStatus}
                  </span>
                </button>

                {/* Hover card */}
                {isHovered && !selected && (
                  <HoverCard hotspot={h} cardSide={cardSide} />
                )}
              </div>
            )
          })}

{/* Bottom-left: color legend */}
          <div className="absolute bottom-3 left-3 pointer-events-none">
            <div className="flex items-center gap-2.5 bg-black/25 backdrop-blur-sm rounded-lg px-2.5 py-1.5">
              {([
                { color: '#EF4444', label: 'Alert' },
                { color: '#F59E0B', label: 'Attention' },
                { color: '#3B82F6', label: 'Running' },
                { color: '#10B981', label: 'Done' },
              ] as const).map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
                  <span className="text-[9px] font-medium text-white/70">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom-right: workspace count */}
          <div className="absolute bottom-3 right-3 pointer-events-none">
            <span className="text-[9px] font-medium text-white/80 bg-black/25 backdrop-blur-sm rounded-lg px-2 py-1">
              {HOTSPOTS.length} zones monitored
            </span>
          </div>

          {/* Scrim — covers only the office canvas */}
          {selectedHotspot && (() => {
            const cx = spotlightPerson && canvasRect
              ? canvasRect.width  * (spotlightPerson.x / 100)
              : null
            const cy = spotlightPerson && canvasRect
              ? canvasRect.height * (spotlightPerson.y / 100)
              : null
            const isP15 = spotlightPerson?.src === '/p15.png'
            const scrimStop = isP15 ? '36%' : '25%'
            const blurStop  = isP15 ? '50%' : '35%'
            const bg = cx !== null && cy !== null
              ? `radial-gradient(circle at ${cx}px ${cy}px, transparent 2%, rgba(0,0,0,0.50) ${scrimStop})`
              : 'rgba(0,0,0,0.2)'
            return (
              <div
                className="absolute inset-0 z-[9997]"
                style={{
                  background:           bg,
                  backdropFilter:       'blur(4px)',
                  WebkitBackdropFilter: 'blur(4px)',
                  maskImage:            cx !== null ? `radial-gradient(circle at ${cx}px ${cy}px, transparent 2%, black ${blurStop})` : undefined,
                  WebkitMaskImage:      cx !== null ? `radial-gradient(circle at ${cx}px ${cy}px, transparent 2%, black ${blurStop})` : undefined,
                  animation:            isClosing ? 'scrimFadeOut 0.3s ease-in-out forwards' : 'scrimFadeIn 0.2s ease-out',
                  pointerEvents:        isClosing ? 'none' : 'auto',
                }}
                onClick={handleClose}
              />
            )
          })()}
        </div>
      </div>

      {/* Detail panel */}
      {(selectedHotspot || isClosing) && selectedHotspot && (
        <DetailPanel hotspot={selectedHotspot} onClose={handleClose} isClosing={isClosing} />
      )}
    </>
  )
}
