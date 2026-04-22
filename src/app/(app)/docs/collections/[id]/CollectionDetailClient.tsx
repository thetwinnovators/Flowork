'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useToast } from '@/components/ui/Toast'
import {
  RiArrowLeftLine,
  RiCheckLine,
  RiFileLine,
  RiTimeLine,
  RiMailSendLine,
  RiLinkM,
  RiCheckboxCircleLine,
  RiDownloadLine,
  RiAlertLine,
  RiShieldCheckLine,
  RiRobot2Line,
  RiFlashlightLine,
  RiCalendarLine,
  RiUploadLine,
  RiCloseLine,
  RiInformationLine,
  RiShareLine,
  RiFileList2Line,
  RiFlashlightFill,
  RiEyeLine,
  RiArrowDownSLine,
} from '@remixicon/react'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface CollectionDetailProps {
  id: string
  name: string
  status: string
  deadline: string | null
  requiredDocs: string[]
  contactName?: string | null
  contactEmail?: string | null
  submissions: {
    doc_type: string
    file_name: string
    email: string
    date: string
    storage_url?: string
  }[]
  isDemo?: boolean
}

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  open:     { bg: 'var(--accent-light)',      color: 'var(--accent)',         label: 'Open'     },
  complete: { bg: 'var(--status-success-bg)', color: 'var(--status-success)', label: 'Complete' },
  expired:  { bg: 'var(--status-error-bg)',   color: 'var(--status-error)',   label: 'Expired'  },
}

// ─── Storage source inference ─────────────────────────────────────────────────

function inferStorageSource(sub: { storage_url?: string; file_name: string; doc_type: string }): {
  label: string
  bg: string
  color: string
} {
  const url = sub.storage_url ?? ''
  const dt  = sub.doc_type.toLowerCase()
  const fn  = sub.file_name.toLowerCase()

  if (url.includes('docusign') || dt.includes('agreement') || dt.includes('contract') || fn.includes('sign'))
    return { label: 'DocuSign',         bg: '#EFF6FF', color: '#2563EB' }
  if (url.includes('gmail') || url.includes('googleapis'))
    return { label: 'Gmail',            bg: '#FEF2F2', color: '#DC2626' }
  if (url.includes('drive.google'))
    return { label: 'Google Drive',     bg: '#FEFCE8', color: '#CA8A04' }
  if (url.includes('dropbox'))
    return { label: 'Dropbox',          bg: '#EFF6FF', color: '#0EA5E9' }
  if (url.includes('s3') || url.includes('amazonaws'))
    return { label: 'AWS S3',           bg: '#FFF7ED', color: '#EA580C' }

  return { label: 'Supabase Storage',   bg: '#ECFDF5', color: '#059669' }
}

// ─── Automation config ────────────────────────────────────────────────────────

const AUTOMATIONS = [
  {
    id: 'auto_remind',
    icon: <RiMailSendLine size={14} />,
    label: 'Auto-remind vendors',
    description: '3 days before deadline for each pending document',
    defaultOn: true,
  },
  {
    id: 'auto_complete',
    icon: <RiCheckboxCircleLine size={14} />,
    label: 'Auto-complete',
    description: 'Mark complete when all required documents are received',
    defaultOn: true,
  },
  {
    id: 'auto_triage',
    icon: <RiAlertLine size={14} />,
    label: 'Auto-triage alert',
    description: 'Create a triage item if the deadline passes with missing docs',
    defaultOn: true,
  },
  {
    id: 'ai_verify',
    icon: <RiRobot2Line size={14} />,
    label: 'AI document verification',
    description: 'Verify each submission matches the expected document type using Claude',
    defaultOn: true,
  },
]

// ─── How it works guide panel ────────────────────────────────────────────────

const HOW_STEPS = [
  {
    icon: <RiShareLine size={14} />,
    title: 'Share the link',
    desc: 'Send the submission link to vendors, clients, or employees. They upload directly. No account needed.',
  },
  {
    icon: <RiFileList2Line size={14} />,
    title: 'Track documents',
    desc: 'See exactly which documents have been received and which are still pending, in real time.',
  },
  {
    icon: <RiFlashlightFill size={14} />,
    title: 'Automations handle the rest',
    desc: 'Reminders go out before the deadline. Once all docs are in, the collection auto-completes.',
  },
]

function HowItWorksPanel({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="bg-[#EDF8FB] rounded-xl border border-[#177F86]/20 p-4 mb-4 relative">
      <button
        onClick={onDismiss}
        className="absolute top-3 right-3 p-0.5 text-[#8B9193] hover:text-[#177F86] transition-colors rounded-md hover:bg-[#177F86]/10"
        aria-label="Dismiss guide"
      >
        <RiCloseLine size={15} />
      </button>

      <div className="flex items-center gap-1.5 mb-2">
        <RiInformationLine size={13} className="text-[#177F86]" />
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#177F86]">About Document Collections</p>
      </div>
      <p className="text-[12px] text-[#677174] leading-relaxed mb-3.5 max-w-lg">
        A Collection is a request for specific documents from vendors, clients, or employees.
        You define what's needed and set a deadline. Flowerk.io tracks submissions,
        sends reminders, and keeps a full audit trail automatically.
      </p>

      <div className="grid grid-cols-1 gap-2">
        {HOW_STEPS.map((step, i) => (
          <div key={i} className="flex items-start gap-2.5 bg-white/70 rounded-lg px-3 py-2.5 border border-[#177F86]/10">
            <div className="w-5 h-5 rounded-full bg-[#177F86] text-white flex items-center justify-center flex-shrink-0 mt-0.5">
              {step.icon}
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#0D1112]">{step.title}</p>
              <p className="text-[11px] text-[#677174] mt-0.5 leading-snug">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Status-aware hint ────────────────────────────────────────────────────────

function StatusHint({
  status,
  pendingCount,
  allReceived,
  onCopyLink,
  onSendReminder,
  onMarkComplete,
  onExtend,
}: {
  status: string
  pendingCount: number
  allReceived: boolean
  onCopyLink: () => void
  onSendReminder: () => void
  onMarkComplete: () => void
  onExtend: () => void
}) {
  if (status === 'complete') {
    return (
      <div className="flex items-start gap-2.5 bg-[var(--status-success-bg)] rounded-xl border border-[var(--status-success)]/20 px-4 py-3 mb-4">
        <RiCheckboxCircleLine size={15} className="text-[var(--status-success)] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-[12px] font-semibold text-[var(--status-success)]">Collection complete</p>
          <p className="text-[12px] text-[#677174] mt-0.5">All required documents have been collected. Download any file from the checklist below for your records.</p>
        </div>
      </div>
    )
  }

  if (status === 'expired' && pendingCount > 0) {
    return (
      <div className="bg-[var(--status-warning-bg)] rounded-xl border border-[var(--status-warning)]/20 px-4 py-3 mb-4">
        <div className="flex items-start gap-2.5">
          <RiAlertLine size={15} className="text-[var(--status-warning)] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-[12px] font-semibold text-[var(--status-warning)]">Deadline passed — {pendingCount} document{pendingCount !== 1 ? 's' : ''} still missing</p>
            <p className="text-[12px] text-[#677174] mt-0.5 mb-2.5">This collection expired before all documents were received. Choose what to do next:</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={onExtend} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[var(--status-warning)] text-white hover:opacity-90 transition-opacity">
                <RiCalendarLine size={12} /> Extend deadline
              </button>
              <button onClick={onSendReminder} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[var(--status-warning)]/40 text-[var(--status-warning)] hover:bg-[var(--status-warning)]/10 transition-colors">
                <RiMailSendLine size={12} /> Send final reminder
              </button>
              <button onClick={onMarkComplete} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-[#677174] hover:text-[#0D1112] transition-colors">
                Mark complete anyway →
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'open' && allReceived) {
    return (
      <div className="flex items-start gap-2.5 bg-[var(--status-success-bg)] rounded-xl border border-[var(--status-success)]/20 px-4 py-3 mb-4">
        <RiFlashlightLine size={15} className="text-[var(--status-success)] flex-shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#677174]">
          <span className="font-semibold text-[var(--status-success)]">All documents received — </span>
          the collection will auto-complete shortly. You can also mark it complete manually right now.
        </p>
      </div>
    )
  }

  if (status === 'open' && pendingCount > 0) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl px-4 py-3 mb-4 border border-orange-200/60" style={{ background: 'linear-gradient(135deg, #FFEDD5 0%, #FCE7F3 100%)' }}>
        <RiInformationLine size={15} className="text-orange-400 flex-shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#677174]">
          <span className="font-semibold text-[#0D1112]">Waiting on {pendingCount} document{pendingCount !== 1 ? 's' : ''}. </span>
          Share the <button onClick={onCopyLink} className="text-[#177F86] font-medium hover:underline">submission link</button> with your contacts so they can upload directly. No Flowerk.io account required.
        </p>
      </div>
    )
  }

  return null
}


// ─── Main component ──────────────────────────────────────────────────────────

export function CollectionDetailClient({
  id,
  name,
  status,
  deadline,
  requiredDocs,
  contactName,
  contactEmail,
  submissions,
  isDemo = false,
}: CollectionDetailProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.open

  const { toast } = useToast()
  const [showGuide, setShowGuide] = useState(true)
  const [automations, setAutomations] = useState<Record<string, boolean>>(
    Object.fromEntries(AUTOMATIONS.map((a) => [a.id, a.defaultOn]))
  )
  const [isPending, startTransition] = useTransition()
  const [reminderSent, setReminderSent] = useState(false)
  const [localStatus, setLocalStatus] = useState(status)
  const [localStyle, setLocalStyle] = useState(style)
  const [manuallyCompletedDocs, setManuallyCompletedDocs] = useState<Set<string>>(new Set())
  const [expandedDoc, setExpandedDoc] = useState<number | null>(null)

  const submittedTypes = new Set(submissions.map((s) => s.doc_type.toLowerCase()))
  const pendingDocs = requiredDocs.filter(
    (d) => !submittedTypes.has(d.toLowerCase()) && !manuallyCompletedDocs.has(d.toLowerCase())
  )
  const allReceived = pendingDocs.length === 0

  function handleCopyLink() {
    const link = `${window.location.origin}/submit/${id}`
    navigator.clipboard.writeText(link).then(() => toast('Submission link copied to clipboard', 'success'))
  }

  function handleSendReminder(docName?: string) {
    startTransition(async () => {
      // In real app: call server action to queue reminder email job
      await new Promise((r) => setTimeout(r, 600))
      setReminderSent(true)
      const msg = docName
        ? `Reminder sent for "${docName}"`
        : `Reminder sent for ${pendingDocs.length} pending document${pendingDocs.length !== 1 ? 's' : ''}`
      toast(msg, 'success')
    })
  }

  function handleMarkComplete() {
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 400))
      setManuallyCompletedDocs(new Set(pendingDocs.map((d) => d.toLowerCase())))
      setLocalStatus('complete')
      setLocalStyle(STATUS_STYLES.complete)
      toast('Collection marked as complete', 'success')
    })
  }

  function toggleAutomation(id: string) {
    setAutomations((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      toast(next[id] ? 'Automation enabled' : 'Automation paused', 'info')
      return next
    })
  }

  const daysUntilDeadline = deadline
    ? Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <div className="min-h-screen page-gradient">
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      <Link
        href="/docs/collections"
        className="inline-flex items-center gap-1 text-[13px] text-text-secondary hover:text-text-primary mb-6 transition-colors"
      >
        <RiArrowLeftLine size={14} /> Back to Collections
      </Link>

      <div className="flex flex-col-reverse lg:flex-row gap-6 items-start">
        {/* ── Left column: main content ── */}
        <div className="flex-1 min-w-0 w-full">

      {/* Status-aware hint */}
      <StatusHint
        status={localStatus}
        pendingCount={pendingDocs.length}
        allReceived={allReceived}
        onCopyLink={handleCopyLink}
        onSendReminder={handleSendReminder}
        onMarkComplete={handleMarkComplete}
        onExtend={() => toast('Deadline extension — coming soon', 'info')}
      />

      {/* Main card */}
      <div className="bg-surface rounded-xl border border-border-default shadow-sm mb-4">

        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div>
            <h1 className="text-[20px] font-bold text-text-primary tracking-tight">{name}</h1>
            {contactName && (
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[12px] text-text-secondary font-medium">{contactName}</span>
                {contactEmail && (
                  <span className="text-[12px] text-text-tertiary">· {contactEmail}</span>
                )}
              </div>
            )}
            <div className="flex items-center gap-3 mt-1.5">
              {deadline && (
                <span className={`flex items-center gap-1 text-[12px] ${
                  daysUntilDeadline !== null && daysUntilDeadline < 0
                    ? 'text-[var(--status-error)]'
                    : daysUntilDeadline !== null && daysUntilDeadline <= 3
                    ? 'text-[var(--status-warning)]'
                    : 'text-text-tertiary'
                }`}>
                  <RiTimeLine size={13} />
                  Due {new Date(deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  {daysUntilDeadline !== null && daysUntilDeadline > 0 && daysUntilDeadline <= 7 && (
                    <span className="ml-1 text-[var(--status-warning)] font-medium">({daysUntilDeadline}d left)</span>
                  )}
                  {daysUntilDeadline !== null && daysUntilDeadline < 0 && (
                    <span className="ml-1 font-medium">({Math.abs(daysUntilDeadline)}d overdue)</span>
                  )}
                </span>
              )}
              <span
                className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                style={{ background: localStyle.bg, color: localStyle.color }}
              >
                {localStyle.label}
              </span>
              {allReceived && localStatus === 'open' && (
                <span className="flex items-center gap-1 text-[11px] text-[var(--status-success)] font-medium">
                  <RiFlashlightLine size={12} /> All docs in — auto-completing…
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-2 px-6 pb-5 flex-wrap">
          {/* Send reminder */}
          {pendingDocs.length > 0 && localStatus === 'open' && (
            <button
              onClick={() => handleSendReminder()}
              disabled={isPending || reminderSent}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-accent text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
            >
              <RiMailSendLine size={13} />
              {isPending ? 'Sending…' : reminderSent ? 'Reminder Sent ✓' : `Send Reminder (${pendingDocs.length} pending)`}
            </button>
          )}

          {/* Copy link */}
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border border-border-default text-text-secondary hover:text-text-primary hover:bg-surface-sunken transition-colors"
          >
            <RiLinkM size={13} />
            Copy Submission Link
          </button>

          {/* Mark complete */}
          {!allReceived && localStatus === 'open' && (
            <button
              onClick={handleMarkComplete}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border border-border-default text-text-secondary hover:text-text-primary hover:bg-surface-sunken transition-colors"
            >
              <RiCheckboxCircleLine size={13} />
              Mark Complete
            </button>
          )}

          {/* Extend deadline */}
          {localStatus === 'open' && (
            <button
              onClick={() => toast('Deadline extension — coming soon')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium border border-border-default text-text-secondary hover:text-text-primary hover:bg-surface-sunken transition-colors"
            >
              <RiCalendarLine size={13} />
              Extend Deadline
            </button>
          )}
        </div>

        <div className="mx-6 h-px bg-border-subtle" />

        {/* Required Documents */}
        <div className="p-6 pb-5">
          <div className="mb-3">
            <div className="flex items-baseline gap-2">
              <h2 className="text-[13px] font-semibold text-text-secondary uppercase tracking-wider">Required Documents</h2>
              <span className="normal-case font-normal text-text-tertiary text-[12px] tracking-normal">
                {requiredDocs.length - pendingDocs.length}/{requiredDocs.length} received
              </span>
            </div>
            <p className="text-[11px] text-text-tertiary mt-0.5">
              Documents you&apos;re collecting from vendors, clients, or employees. Share the submission link so they can upload directly.
            </p>
          </div>
          <div className="space-y-2">
            {requiredDocs.map((doc, i) => {
              const sub = submissions.find((s) => s.doc_type.toLowerCase() === doc.toLowerCase())
              const manuallyDone = !sub && manuallyCompletedDocs.has(doc.toLowerCase())
              const received = !!sub || manuallyDone
              const isExpanded = expandedDoc === i
              const storage = sub ? inferStorageSource(sub) : null

              return (
                <div
                  key={i}
                  className={`rounded-xl border overflow-hidden ${
                    received
                      ? 'border-[var(--status-success)]/25'
                      : 'border-border-default'
                  }`}
                >
                  {/* Main row */}
                  <div className={`flex items-center gap-3 px-4 py-3 ${
                    received ? 'bg-[var(--status-success-bg)]' : 'bg-surface-sunken'
                  }`}>
                    <div className={`flex h-6 w-6 items-center justify-center rounded-full flex-shrink-0 ${
                      received ? 'bg-[var(--status-success)] text-white' : 'bg-border-default text-text-tertiary'
                    }`}>
                      {received ? <RiCheckLine size={13} /> : <RiFileLine size={13} />}
                    </div>

                    <span className={`text-[13px] flex-1 min-w-0 ${received ? 'text-text-primary font-medium' : 'text-text-secondary'}`}>
                      {doc}
                    </span>

                    {manuallyDone ? (
                      <div className="flex items-center gap-2 ml-auto flex-shrink-0">
                        <span className="text-[11px] font-medium text-[var(--status-success)]">Marked complete</span>
                      </div>
                    ) : received && sub ? (
                      <div className="flex items-center gap-3 ml-auto flex-shrink-0">
                        <span className="text-[11px] text-text-tertiary hidden sm:block truncate max-w-[160px]">{sub.file_name}</span>
                        {sub.storage_url ? (
                          <a href={sub.storage_url} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-text-secondary hover:text-text-primary transition-colors">
                            <RiEyeLine size={12} /> View
                          </a>
                        ) : (
                          <button onClick={() => toast(`${sub.file_name} — viewer available in production`, 'info')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-text-secondary hover:text-text-primary transition-colors">
                            <RiEyeLine size={12} /> View
                          </button>
                        )}
                        {sub.storage_url ? (
                          <a href={sub.storage_url} download
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline">
                            <RiDownloadLine size={12} /> Download
                          </a>
                        ) : (
                          <button onClick={() => toast(`${sub.file_name} — download available in production`, 'info')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline">
                            <RiDownloadLine size={12} /> Download
                          </button>
                        )}
                        {/* Expand toggle */}
                        <button
                          onClick={() => setExpandedDoc(isExpanded ? null : i)}
                          className="ml-1 p-0.5 rounded text-text-tertiary hover:text-text-primary hover:bg-[var(--status-success)]/15 transition-colors"
                          aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                        >
                          <RiArrowDownSLine
                            size={16}
                            className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                          />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 ml-auto flex-shrink-0">
                        <button
                          onClick={() => toast('Upload for this doc — coming soon', 'info')}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-text-tertiary hover:text-text-primary transition-colors"
                        >
                          <RiUploadLine size={11} /> Upload
                        </button>
                        <button
                          onClick={() => handleSendReminder(doc)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                        >
                          <RiMailSendLine size={11} /> Remind
                        </button>
                        <span className="text-[11px] text-text-tertiary">Pending</span>
                      </div>
                    )}
                  </div>

                  {/* Expanded detail panel */}
                  {isExpanded && sub && storage && (
                    <div className="border-t border-[var(--status-success)]/15 bg-white/60 px-4 py-3 grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-1">Sent by</p>
                        <p className="text-[12px] text-text-primary font-medium truncate">{sub.email}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-1">Received</p>
                        <p className="text-[12px] text-text-primary font-medium">
                          {new Date(sub.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-1">Stored in</p>
                        <span
                          className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border"
                          style={{ background: storage.bg, color: storage.color, borderColor: storage.color + '33' }}
                        >
                          {storage.label}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

        </div>{/* end left column */}

        {/* ── Right column: guide + automations ── */}
        <div className="w-full lg:w-72 lg:flex-shrink-0 lg:sticky lg:top-6 space-y-4">
          {showGuide && (
            <HowItWorksPanel onDismiss={() => setShowGuide(false)} />
          )}

          {/* Automations panel */}
          <div className="bg-surface rounded-xl border border-border-default shadow-sm p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <RiFlashlightLine size={14} className="text-accent" />
                  <h2 className="text-[13px] font-semibold text-text-primary">Automations</h2>
                  <span className="text-[11px] text-text-tertiary">
                    {Object.values(automations).filter(Boolean).length} active
                  </span>
                </div>
                <p className="text-[11px] text-text-tertiary mt-0.5 ml-5">
                  These run in the background. Reminders, alerts, and completion happen without any manual action from you.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {AUTOMATIONS.map((auto) => {
                const on = automations[auto.id]
                return (
                  <div
                    key={auto.id}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 border border-border-subtle hover:border-border-default transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className={`text-[12px] font-medium leading-none ${on ? 'text-text-primary' : 'text-text-tertiary'}`}>
                        {auto.label}
                      </p>
                      <p className="text-[11px] text-text-tertiary mt-0.5 leading-snug">{auto.description}</p>
                    </div>
                    <button
                      onClick={() => toggleAutomation(auto.id)}
                      className={`relative flex-shrink-0 w-9 h-5 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-border-default'}`}
                      role="switch"
                      aria-checked={on}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${on ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                )
              })}
            </div>
            <p className="text-[11px] text-text-tertiary mt-3 flex items-center gap-1.5">
              <RiShieldCheckLine size={11} />
              Automations run in the background. No manual follow-up needed.
            </p>
          </div>
        </div>

      </div>{/* end two-column row */}
    </div>
    </div>
  )
}
