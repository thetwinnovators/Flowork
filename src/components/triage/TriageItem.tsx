'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  RiErrorWarningLine,
  RiAlarmWarningLine,
  RiShieldLine,
  RiReceiptLine,
  RiInboxLine,
  RiArrowRightLine,
  RiArrowDownSLine,
  RiCheckboxCircleLine,
  RiLoader4Line,
  RiRefreshLine,
} from '@remixicon/react'
import { acknowledgeHealthAlert, retryDeadLetterJob, resolveFailedJob } from '@/lib/triage/actions'

export type TriageCategory = 'failed_job' | 'health_alert' | 'expired_coi' | 'overdue_invoice' | 'dead_letter'

export interface TriageItemData {
  id: string
  category: TriageCategory
  title: string
  description: string
  date: string
  linkHref?: string
  linkLabel?: string   // overrides the default label on the "View →" link
}

// ── Error-specific action steps ───────────────────────────────────────────────

function getActionSteps(item: TriageItemData): string[] {
  const desc  = item.description.toLowerCase()
  const title = item.title.toLowerCase()

  // ── Failed jobs ──────────────────────────────────────────────────────────
  if (item.category === 'failed_job') {
    // Credential / login issue
    if (desc.includes('login') || desc.includes('credential') || desc.includes('password') || desc.includes('saved login')) {
      return [
        'Go to Settings → Integrations and find the connection used by this workflow.',
        'Click "Edit" and re-enter your username and password for that portal.',
        'Save the credentials, then return to Workflows and open the failed run.',
        'Click "Run now" to retry, the workflow will use your updated credentials.',
      ]
    }
    // File too large
    if (desc.includes('file') || desc.includes('large') || desc.includes('10mb') || desc.includes('size')) {
      return [
        'The attached document exceeds the portal\'s 10 MB file size limit.',
        'Compress the PDF using Smallpdf, Adobe Acrobat, or your scanner\'s compression setting.',
        'Re-upload the reduced file to your document library in Flowerk.io.',
        'Re-run the workflow, it will automatically pick up the smaller file.',
      ]
    }
    // Portal not accessible
    if (desc.includes('accessible') || desc.includes('not available') || desc.includes('unreachable')) {
      return [
        'Try opening the target portal in your browser to confirm it is accessible.',
        'Check whether your account has been locked or requires a password reset.',
        'If the portal is down, wait for it to recover before retrying.',
        'Once access is confirmed, re-run the workflow manually.',
      ]
    }
    // Portal slow / timeout / will retry
    if (desc.includes('slow') || desc.includes('timeout') || desc.includes('retry') || desc.includes('temporary')) {
      return [
        'This is a temporary portal issue, Flowerk.io will retry the job automatically.',
        'If retries keep failing, check whether the target portal is having an outage.',
        'You can also open the portal directly to confirm your account is accessible.',
        'Once the portal is back up, run the workflow manually to clear the backlog.',
      ]
    }
    // Generic failed job fallback
    return [
      'Open the workflow and click "View run history" to see the full error details.',
      'Identify which step failed, the error message will point to the root cause.',
      'Fix the issue: update credentials in Settings, reduce a file size, or check portal access.',
      'Re-run the workflow manually once the fix is in place.',
    ]
  }

  // ── Health alerts ────────────────────────────────────────────────────────
  if (item.category === 'health_alert') {
    const rateMatch = item.description.match(/(\d+)%/)
    const rate = rateMatch ? `${rateMatch[1]}%` : 'a high percentage'
    const flowMatch = item.description.match(/"([^"]+)"/)
    const flow = flowMatch ? `"${flowMatch[1]}"` : 'this workflow'
    return [
      `Open ${flow} and check the run history, ${rate} of recent runs are failing.`,
      'Find the step that keeps failing, it will appear in red across multiple run logs.',
      'Check Settings → Integrations to confirm the portal credentials are still valid.',
      'Fix the root cause, run the workflow once to confirm it passes, then click "Acknowledge" to clear this alert.',
    ]
  }

  // ── Overdue invoices ─────────────────────────────────────────────────────
  if (item.category === 'overdue_invoice') {
    const clientMatch = item.title.match(/overdue(?:\s+payment)?:\s+(.+)/i)
    const client = clientMatch ? clientMatch[1].trim() : 'the client'
    const amountMatch = item.description.match(/\$[\d,]+\.?\d*/)
    const amount = amountMatch ? amountMatch[0] : 'the outstanding amount'
    return [
      `Open the invoice to verify it was sent to ${client}'s correct billing contact and email address.`,
      `Reach out to ${client} directly, reference the invoice for ${amount} and ask for an ETA on payment.`,
      'Resend the invoice PDF if they claim they never received it.',
      'Once payment is confirmed, mark the invoice as Paid to remove it from Triage.',
    ]
  }

  // ── Expired COI ──────────────────────────────────────────────────────────
  if (item.category === 'expired_coi') {
    const projectMatch = item.title.match(/expired(?:\s+(?:coi|document))?:\s+(.+)/i)
    const project = projectMatch ? projectMatch[1].trim() : 'the project'
    return [
      `Contact the subcontractor working on ${project} and inform them their COI has expired.`,
      'Request a renewed Certificate of Insurance showing current coverage dates.',
      `Once received, upload the new COI to the ${project} record in your document library.`,
      'The item will be automatically resolved once the new certificate is on file.',
    ]
  }

  // ── Dead letter jobs ─────────────────────────────────────────────────────
  if (item.category === 'dead_letter') {
    const flowMatch = item.title.match(/(?:dead letter|needs attention):\s+(.+)/i)
    const flow = flowMatch ? `"${flowMatch[1].trim()}"` : 'this workflow'
    return [
      `Flowerk.io retried ${flow} multiple times but it kept failing, it can no longer recover automatically.`,
      'Go to Settings → Integrations and verify the credentials for this workflow are still valid.',
      'Open the run history to find the specific step and error that caused all the failures.',
      'Fix the root cause, then click "Retry" below to re-queue the job and resume automation.',
    ]
  }

  return []
}

// ── Secondary links shown in the expanded action panel ────────────────────────

function getSecondaryLinks(item: TriageItemData): { label: string; href: string }[] {
  const desc = item.description.toLowerCase()
  if (item.category === 'failed_job') {
    const workflowLink = item.linkHref ? [{ label: item.linkLabel ?? 'View run history', href: item.linkHref }] : [{ label: 'View workflows', href: '/flows' }]
    if (desc.includes('login') || desc.includes('credential') || desc.includes('password') || desc.includes('saved login')) {
      return [...workflowLink, { label: 'Update credentials', href: '/settings/integrations' }]
    }
    return workflowLink
  }
  if (item.category === 'health_alert') {
    return [{ label: 'View workflow', href: item.linkHref ?? '/flows' }]
  }
  if (item.category === 'dead_letter') {
    return [{ label: 'Settings → Integrations', href: '/settings/integrations' }]
  }
  if (item.category === 'overdue_invoice') {
    return [{ label: 'All invoices', href: '/invoices' }]
  }
  if (item.category === 'expired_coi') {
    return [{ label: 'View documents', href: '/docs/collections' }]
  }
  return []
}

const CATEGORY_CONFIG: Record<TriageCategory, {
  icon: React.ReactNode
  fallbackHref: string
  fallbackLabel: string
}> = {
  failed_job:      { icon: <RiErrorWarningLine size={16} />, fallbackHref: '/flows',            fallbackLabel: 'View Workflow'  },
  health_alert:    { icon: <RiAlarmWarningLine size={16} />, fallbackHref: '/flows',            fallbackLabel: 'View Flows'     },
  expired_coi:     { icon: <RiShieldLine       size={16} />, fallbackHref: '/docs/collections', fallbackLabel: 'View Documents' },
  overdue_invoice: { icon: <RiReceiptLine      size={16} />, fallbackHref: '/invoices',         fallbackLabel: 'View Invoices'  },
  dead_letter:     { icon: <RiInboxLine        size={16} />, fallbackHref: '/flows',            fallbackLabel: 'View Flows'     },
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

export function TriageItem({
  item,
  selected,
  onToggle,
}: {
  item: TriageItemData
  selected?: boolean
  onToggle?: (id: string) => void
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [expanded, setExpanded] = useState(false)
  const [actionState, setActionState] = useState<'idle' | 'running' | 'done'>('idle')
  const [fading, setFading] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const config         = CATEGORY_CONFIG[item.category]
  const steps          = getActionSteps(item)
  const secondaryLinks = getSecondaryLinks(item)

  function handleAction() {
    setActionState('running')
    setTimeout(() => setActionState('done'), 1600)
    setTimeout(() => setFading(true), 2400)
    setTimeout(() => {
      setDismissed(true)
      startTransition(async () => {
        if (item.category === 'health_alert') await acknowledgeHealthAlert(item.id)
        else if (item.category === 'dead_letter') await retryDeadLetterJob(item.id)
        else if (item.category === 'failed_job') await resolveFailedJob(item.id)
        router.refresh()
      })
    }, 3000)
  }

  const hasAction  = item.category === 'health_alert' || item.category === 'dead_letter'
  const actionLabel = item.category === 'health_alert' ? 'Acknowledge' : 'Retry'

  if (dismissed) return null

  return (
    <div className={`transition-all duration-500 ${fading ? 'opacity-0 max-h-0 overflow-hidden' : 'opacity-100 max-h-[500px]'}`}>
      {/* ── Main row ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-5 py-4 hover:bg-[#F0FDFA] transition-colors">

        {/* Bulk-select checkbox */}
        {onToggle && (
          <button
            type="button"
            onClick={() => onToggle(item.id)}
            aria-label={selected ? 'Deselect item' : 'Select item'}
            className="flex-shrink-0 flex items-center justify-center w-4 h-4 rounded border-2 transition-colors"
            style={{
              borderColor: selected ? 'var(--accent)' : '#C5BFB8',
              backgroundColor: selected ? 'var(--accent)' : 'transparent',
            }}
          >
            {selected && (
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-text-primary leading-snug">{item.title}</p>
          <p className="text-[12px] text-text-secondary mt-0.5 leading-relaxed">{item.description}</p>
        </div>

        {/* Right: CTA · timestamp · expand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {actionState === 'running' ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-text-secondary">
              <RiLoader4Line size={14} className="text-[var(--accent)] animate-spin" />
              Running…
            </span>
          ) : actionState === 'done' ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-600 fw-pop-in">
              <RiCheckboxCircleLine size={14} className="text-emerald-500" />
              Done!
            </span>
          ) : hasAction ? (
            <button
              onClick={handleAction}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-text-primary bg-surface border border-border-default rounded-lg px-3 py-1.5 hover:bg-surface-sunken disabled:opacity-50 transition-colors"
            >
              {actionLabel === 'Retry' && !isPending && <RiRefreshLine size={13} />}
              {isPending ? '…' : actionLabel}
            </button>
          ) : (
            <Link
              href={item.linkHref ?? config.fallbackHref}
              className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#0891B2] hover:text-[#0E7490] transition-colors whitespace-nowrap"
            >
              {item.linkLabel ?? (item.linkHref ? 'View' : config.fallbackLabel)}
              <RiArrowRightLine size={12} />
            </Link>
          )}
          <span className="text-[11px] text-text-tertiary whitespace-nowrap ml-auto sm:ml-0 sm:w-14 sm:text-right">
            {timeAgo(item.date)}
          </span>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Collapse steps' : 'Show suggested steps'}
            className="flex items-center justify-center w-6 h-6 rounded-md text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors"
          >
            <RiArrowDownSLine
              size={16}
              className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* ── Expanded: step-by-step guidance ───────────────────────────── */}
      {expanded && (
        <div className="px-5 pb-4 bg-[#FDFCFA] border-t border-[#F2EDE8]">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-text-tertiary pt-3.5 pb-2.5">
            Suggested steps
          </p>
          <ol className="space-y-2">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[var(--accent-light)] text-[var(--accent)] text-[10px] font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <p className="text-[12px] text-text-secondary leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
          {/* CTA at bottom of steps */}
          <div className="mt-3.5 pt-3 border-t border-[#F2EDE8] flex items-center flex-wrap gap-x-4 gap-y-2">
            {actionState === 'running' ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-text-secondary">
                <RiLoader4Line size={14} className="text-[var(--accent)] animate-spin" />
                Running…
              </span>
            ) : actionState === 'done' ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-600 fw-pop-in">
                <RiCheckboxCircleLine size={14} className="text-emerald-500" />
                Done!
              </span>
            ) : hasAction ? (
              <button
                onClick={handleAction}
                disabled={isPending}
                className="text-[12px] font-medium text-text-primary bg-surface border border-border-default rounded-lg px-3 py-1.5 hover:bg-surface-sunken disabled:opacity-50 transition-colors"
              >
                {isPending ? '…' : actionLabel}
              </button>
            ) : (
              <Link
                href={item.linkHref ?? config.fallbackHref}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0891B2] hover:text-[#0E7490] transition-colors"
              >
                {item.linkLabel ?? (item.linkHref ? 'View' : config.fallbackLabel)}
                <RiArrowRightLine size={12} />
              </Link>
            )}
            {secondaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-0.5 text-[12px] font-medium text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
              >
                {link.label}
                <RiArrowRightLine size={11} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
