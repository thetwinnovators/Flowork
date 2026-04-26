import { getTemplate, TEMPLATE_DEFINITIONS } from '@/lib/flows/templates'
import { AppLogo } from '@/components/ui/AppLogos'
import { createFlowFromTemplate } from '@/lib/flows/actions'
import Link from 'next/link'
import { BackLink } from '@/components/ui/BackLink'
import {
  RiArrowLeftLine,
  RiFlashlightLine,
  RiTimeLine,
  RiMailLine,
  RiFileTextLine,
  RiFilterLine,
  RiFileUploadLine,
  RiWebhookLine,
  RiGlobalLine,
  RiReceiptLine,
  RiPlayLine,
  RiArrowRightLine,
  RiCheckLine,
  RiSparkling2Line,
  RiLightbulbFlashLine,
} from '@remixicon/react'

// ─── Outcome-first picker config ─────────────────────────────────────────────
// Plain-English goals mapped to a template, with a short "who this is for" note.

interface Outcome {
  id: string
  goal: string            // "What I want to do"
  description: string     // One-line plain-English description
  templateId: string
  emoji: string
  accentBg: string
  accentText: string
  setupTime: string
  timeSaved: string
}

const OUTCOMES: Outcome[] = [
  {
    id: 'chase-invoices',
    goal: 'Follow up on unpaid invoices',
    description: 'Automatically remind clients with overdue balances — no more manual chasing.',
    templateId: 'payment-reminder-sequence',
    emoji: '💰',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    setupTime: '5 min',
    timeSaved: '3 hrs/week',
  },
  {
    id: 'onboard-client',
    goal: 'Onboard a new client',
    description: 'Collect paperwork, send a welcome email, and get signatures — all in one go.',
    templateId: 'new-client-onboarding',
    emoji: '🤝',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    setupTime: '8 min',
    timeSaved: '2 hrs/client',
  },
  {
    id: 'get-signed',
    goal: 'Get a document signed',
    description: 'Send contracts or NDAs for e-signature and file them automatically when signed.',
    templateId: 'document-review',
    emoji: '✍️',
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    setupTime: '6 min',
    timeSaved: '1 hr/doc',
  },
  {
    id: 'approve-invoice',
    goal: 'Review and approve an invoice',
    description: 'Route invoices for approval before payment. Flag anything that looks wrong.',
    templateId: 'invoice-approval',
    emoji: '📋',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    setupTime: '5 min',
    timeSaved: '2 hrs/week',
  },
  {
    id: 'onboard-sub',
    goal: 'Vet and onboard a subcontractor',
    description: 'Collect insurance, licenses, and qualifications before they step on site.',
    templateId: 'subcontractor-onboarding',
    emoji: '🏗️',
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-700',
    setupTime: '10 min',
    timeSaved: '4 hrs/vendor',
  },
  {
    id: 'collect-docs',
    goal: 'Collect documents from a client',
    description: 'Request tax forms, IDs, or any files. Auto-remind until everything arrives.',
    templateId: 'tax-document-collection',
    emoji: '📁',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-700',
    setupTime: '5 min',
    timeSaved: '1 hr/request',
  },
  {
    id: 'weekly-report',
    goal: 'Send a weekly summary report',
    description: 'Compile activity and email a clean summary to your team every week.',
    templateId: 'weekly-status-report',
    emoji: '📊',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    setupTime: '4 min',
    timeSaved: '2 hrs/week',
  },
  {
    id: 'employee-onboarding',
    goal: 'Set up a new team member',
    description: 'Send HR paperwork, account credentials, and a first-day checklist automatically.',
    templateId: 'employee-onboarding',
    emoji: '👋',
    accentBg: 'bg-pink-50',
    accentText: 'text-pink-700',
    setupTime: '8 min',
    timeSaved: '3 hrs/hire',
  },
]

// ─── Card icons used in template preview ─────────────────────────────────────

const CARD_ICONS: Record<string, React.ReactNode> = {
  ManualTrigger:    <RiPlayLine size={13} />,
  ScheduleTrigger:  <RiTimeLine size={13} />,
  EmailTrigger:     <RiMailLine size={13} />,
  WebhookTrigger:   <RiWebhookLine size={13} />,
  FileUploadInput:  <RiFileUploadLine size={13} />,
  ConditionRule:    <RiFilterLine size={13} />,
  EmailAction:      <RiMailLine size={13} />,
  BrowserAction:    <RiGlobalLine size={13} />,
  GeneratePdfAction:<RiFileTextLine size={13} />,
  WebhookAction:    <RiWebhookLine size={13} />,
  InvoiceAction:    <RiReceiptLine size={13} />,
}

const CARD_LABELS: Record<string, string> = {
  ManualTrigger:    'You start it manually',
  ScheduleTrigger:  'Runs on a schedule',
  EmailTrigger:     'Starts when an email arrives',
  WebhookTrigger:   'Starts from an external event',
  FileUploadInput:  'Someone uploads a file',
  ConditionRule:    'Makes a decision',
  EmailAction:      'Sends an email',
  BrowserAction:    'Fills in a website form',
  GeneratePdfAction:'Creates a PDF',
  WebhookAction:    'Notifies another app',
  InvoiceAction:    'Creates an invoice',
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface PageProps {
  searchParams: Promise<{ templateId?: string; scratch?: string }>
}

export default async function NewFlowPage({ searchParams }: PageProps) {
  const { templateId, scratch } = await searchParams

  const template = templateId ? getTemplate(templateId) : null
  const isScratch = scratch === '1' || (!templateId && !scratch && false)

  // ── View A: Outcome picker (default landing) ──────────────────────────────
  if (!templateId && !scratch) {
    return (
      <div className="min-h-screen page-gradient">
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">

          {/* Back */}
          <BackLink defaultHref="/flows" defaultLabel="Workspaces" className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-accent transition-colors mb-8" iconSize={12} />

          {/* Header */}
          <div className="mb-8">
            <h1
              className="text-[28px] sm:text-[36px] font-bold text-text-primary leading-tight mb-2"
              style={{ letterSpacing: '-0.03em' }}
            >
              Create Automation
            </h1>
            <p className="text-[14px] text-text-secondary">
              How do you want to start?
            </p>
          </div>

          {/* ── Two entry-point tiles ─────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">

            {/* Tile A — Outcome-first (recommended) */}
            <Link href="/templates" className="relative bg-surface border-2 border-accent/30 rounded-2xl p-6 flex flex-col hover:border-accent/60 hover:shadow-md transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <RiSparkling2Line size={20} className="text-accent" />
                </div>
                <span className="text-[10px] font-bold text-accent bg-accent/8 border border-accent/15 rounded-full px-2.5 py-0.5 uppercase tracking-wider">
                  Recommended
                </span>
              </div>
              <h2 className="text-[16px] font-bold text-text-primary mb-1.5">
                Start from a goal
              </h2>
              <p className="text-[13px] text-text-secondary leading-relaxed flex-1">
                Tell us what you want to automate and we&apos;ll set up the trigger, steps, and sample data — ready in minutes.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-[12px] font-semibold text-accent group-hover:gap-2.5 transition-all">
                Find the right workflow <RiArrowRightLine size={13} />
              </div>
            </Link>

            {/* Tile B — Build from scratch */}
            <Link
              href="/flows/new?scratch=1"
              className="group bg-surface border border-border-default rounded-2xl p-6 hover:border-text-primary/20 hover:shadow-md transition-all duration-200 flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-surface-sunken border border-border-default flex items-center justify-center">
                  <RiFlashlightLine size={20} className="text-text-secondary" />
                </div>
              </div>
              <h2 className="text-[16px] font-bold text-text-primary mb-1.5 group-hover:text-accent transition-colors">
                Build from scratch
              </h2>
              <p className="text-[13px] text-text-secondary leading-relaxed flex-1">
                Start with a blank canvas and add exactly the steps you need. Best if you know what you&apos;re building.
              </p>
              <div className="mt-4 flex items-center gap-1 text-[12px] font-semibold text-text-tertiary group-hover:text-accent transition-colors">
                Start blank <RiArrowRightLine size={13} />
              </div>
            </Link>

          </div>

          {/* ── Outcome grid ─────────────────────────────────────────────── */}
          <div id="outcomes">
            <div className="flex items-center gap-3 mb-4">
              <p className="text-[11px] font-bold text-text-tertiary uppercase tracking-widest">
                Popular goals
              </p>
              <div className="flex-1 h-px bg-border-subtle" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {OUTCOMES.map((o) => (
                <Link
                  key={o.id}
                  href={`/flows/new?templateId=${o.templateId}`}
                  className="group relative bg-surface border border-border-default rounded-2xl p-5 hover:border-accent/40 hover:shadow-md transition-all duration-200 flex flex-col"
                >
                  {/* Emoji icon */}
                  <div className={`w-10 h-10 rounded-xl ${o.accentBg} flex items-center justify-center text-[20px] mb-4 flex-shrink-0`}>
                    {o.emoji}
                  </div>

                  {/* Goal */}
                  <h3 className="text-[14px] font-semibold text-text-primary leading-snug mb-1.5 group-hover:text-accent transition-colors">
                    {o.goal}
                  </h3>

                  {/* Description */}
                  <p className="text-[12px] text-text-secondary leading-relaxed flex-1 mb-4">
                    {o.description}
                  </p>

                  {/* Meta */}
                  <div className="flex items-center gap-3 text-[10px] text-text-tertiary mb-3">
                    <span>⏱ {o.setupTime}</span>
                    <span className="text-emerald-600 font-medium">Saves {o.timeSaved}</span>
                  </div>

                  {/* Arrow */}
                  <div className="flex items-center gap-1 text-[12px] font-semibold text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                    Start this <RiArrowRightLine size={13} />
                  </div>
                </Link>
              ))}
            </div>

            {/* Browse all */}
            <div className="mt-5 text-center">
              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-text-primary transition-colors"
              >
                <RiLightbulbFlashLine size={13} />
                Browse all {TEMPLATE_DEFINITIONS.length} templates
              </Link>
            </div>
          </div>

        </div>
      </div>
    )
  }

  // ── View B: Confirm + name (after outcome is chosen) ─────────────────────
  const defaultName = template?.name ?? 'Untitled automation'

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">

        {/* Back — internal step gets a fixed link; scratch/direct entry uses history */}
        {templateId ? (
          <Link
            href="/flows/new"
            className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-accent transition-colors mb-8"
          >
            <RiArrowLeftLine size={12} /> Back to goals
          </Link>
        ) : (
          <BackLink defaultHref="/flows" defaultLabel="Workspaces" className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-accent transition-colors mb-8" iconSize={12} />
        )}

        {/* Header */}
        <div className="mb-6">
          {template && (
            <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1 mb-3">
              <RiCheckLine size={11} className="text-emerald-600" />
              <span className="text-[11px] font-semibold text-emerald-700">Pre-built and ready to go</span>
            </div>
          )}
          <h1
            className="text-[26px] font-bold text-text-primary mb-1"
            style={{ letterSpacing: '-0.03em' }}
          >
            {template ? template.name : 'Build from scratch'}
          </h1>
          <p className="text-[14px] text-text-secondary">
            {template
              ? template.outcome
              : 'Start with a blank flow and add your own steps.'}
          </p>
        </div>

        {/* Template steps preview */}
        {template && template.cards.length > 0 && (
          <div className="bg-surface rounded-xl border border-border-default p-5 mb-5">
            <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest mb-4">
              Here&apos;s what happens
            </p>
            <div className="space-y-0">
              {template.cards.map((card, i) => {
                const label = CARD_LABELS[card.card_kind] ?? card.card_kind
                const icon  = CARD_ICONS[card.card_kind]
                const isLast = i === template.cards.length - 1
                return (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-6 h-6 rounded-md bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
                        {icon ?? <RiFlashlightLine size={11} />}
                      </div>
                      {!isLast && <div className="w-px flex-1 bg-border-default my-1 min-h-[12px]" />}
                    </div>
                    <div className={`flex-1 pb-3 ${isLast ? 'pb-0' : ''}`}>
                      <p className="text-[13px] text-text-primary leading-snug">{label}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="text-[11px] text-text-tertiary mt-4 pt-3 border-t border-border-subtle">
              ✏️ All steps are customizable — add, remove, or reorder after creating.
            </p>
          </div>
        )}

        {/* Time + savings badges */}
        {template && (
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-text-tertiary bg-surface-sunken border border-border-subtle rounded-lg px-2.5 py-1.5">
              ⏱ Setup takes about {template.setupTime}
            </span>
            {template.timeSaved && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1.5">
                Saves {template.timeSaved} of manual work
              </span>
            )}
          </div>
        )}

        {/* Name form */}
        <div className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <form action={createFlowFromTemplate}>
            {templateId && <input type="hidden" name="templateId" value={templateId} />}

            <div className="px-5 py-5">
              <label htmlFor="name" className="block text-[13px] font-semibold text-text-primary mb-1.5">
                Give it a name <span className="font-normal text-text-tertiary">(you can change this later)</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                defaultValue={defaultName}
                placeholder="e.g. Follow up — Acme Corp invoices"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[14px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                autoFocus
              />
            </div>

            <div className="px-5 py-4 bg-surface-sunken border-t border-border-subtle flex items-center justify-between gap-4">
              <Link
                href={templateId ? '/flows/new' : '/flows'}
                className="text-[13px] text-text-secondary hover:text-text-primary transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-[13px] font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg transition-all"
              >
                <RiFlashlightLine size={15} />
                {template ? 'Create & customize' : 'Create flow'}
              </button>
            </div>
          </form>
        </div>

        {/* Connected apps */}
        {template && (() => {
          const tools = (template as any)?.requiresIntegrations as string[] | undefined
          if (!tools || tools.length === 0) return null
          return (
            <div className="mt-5 p-4 bg-surface rounded-xl border border-border-default">
              <p className="text-[11px] font-bold text-text-tertiary uppercase tracking-widest mb-3">
                Connected apps used
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                {tools.map((tool) => (
                  <div key={tool} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface-sunken border border-border-subtle">
                    <AppLogo app={tool} size={18} />
                    <p className="text-[12px] font-medium text-text-primary capitalize">{tool}</p>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}

      </div>
    </div>
  )
}
