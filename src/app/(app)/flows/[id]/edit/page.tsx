import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { FlowEditor } from '@/components/flows/FlowEditor'
import SentenceBuilder from '@/components/flows/SentenceBuilder'
import { TEMPLATE_DEFINITIONS } from '@/lib/flows/templates'
import {
  RiFlashlightLine,
  RiFileTextLine,
  RiFilterLine,
  RiCheckboxCircleLine,
  RiPlayCircleLine,
} from '@remixicon/react'
import { BackLink } from '@/components/ui/BackLink'
import type { Database } from '@/lib/supabase/types'

type FlowRow = Database['public']['Tables']['flows']['Row']
type FlowCardRow = Database['public']['Tables']['flow_cards']['Row']

interface PageProps {
  params:       Promise<{ id: string }>
  searchParams: Promise<{ open?: string }>
}

// Icon + color per card type
const STEP_META: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  trigger: { icon: <RiPlayCircleLine size={16} />,     color: 'text-amber-600',  bg: 'bg-amber-50' },
  input:   { icon: <RiFileTextLine size={16} />,       color: 'text-blue-600',   bg: 'bg-blue-50' },
  rule:    { icon: <RiFilterLine size={16} />,         color: 'text-orange-600', bg: 'bg-orange-50' },
  action:  { icon: <RiCheckboxCircleLine size={16} />, color: 'text-teal-600',   bg: 'bg-teal-50' },
}

// Humanise a card_kind into readable text
function humanize(kind: string): string {
  return kind.replace(/([A-Z])/g, ' $1').replace(/^\s/, '').trim()
}

// Demo flow data — mirrors the DEMO_FLOWS in flows/page.tsx
const DEMO_FLOW_DATA: Record<string, { name: string; description: string; status: string; templateId?: string }> = {
  'df-1': { name: 'Invoice Approval',       description: 'Route incoming invoices for multi-step approval.',        status: 'active', templateId: 'invoice-approval' },
  'df-2': { name: 'New Client Onboarding',  description: 'Automate welcome emails and CRM record creation.',       status: 'active', templateId: 'new-client-onboarding' },
  'df-3': { name: 'Document Review & Sign', description: 'Send documents for e-signature and track status.',       status: 'active', templateId: 'document-review' },
  'df-4': { name: 'Timesheet Approval',     description: 'Collect and approve weekly timesheets.',                 status: 'paused', templateId: 'timesheet-approval' },
  'df-5': { name: 'Lease Renewal',          description: 'Trigger renewal reminders and collect signatures.',      status: 'active', templateId: 'lease-renewal' },
  'df-6': { name: 'Supplier Onboarding',    description: 'Collect W-9s and compliance documents.',                 status: 'draft',  templateId: 'supplier-onboarding' },
  'df-7': { name: 'Maintenance Request',    description: 'Log requests, assign vendors, and track resolution.',    status: 'active', templateId: 'maintenance-request' },
  'df-8': { name: 'Returns Processing',     description: 'Automate return authorization and refund issuance.',     status: 'draft',  templateId: 'returns-processing' },
}

// Card kind descriptions for the detail panel
const CARD_DESCRIPTIONS: Record<string, string> = {
  ManualTrigger: 'Starts the flow when a user clicks Run manually.',
  ScheduleTrigger: 'Runs the flow automatically on a set schedule.',
  EmailTrigger: 'Triggers when a matching email arrives.',
  WebhookTrigger: 'Starts when an external webhook event is received.',
  FileUploadInput: 'Collects a file upload from the user or client.',
  ConditionRule: 'Routes the flow based on if/else logic.',
  EmailAction: 'Sends an email notification to recipients.',
  BrowserAction: 'Automates actions on a website via headless browser.',
  GeneratePdfAction: 'Creates a PDF document from flow data.',
  WebhookAction: 'Sends data to an external service via HTTP.',
  InvoiceAction: 'Generates and sends a client invoice.',
}

// Visual canvas-style flow editor
function DemoFlowEditor({ id }: { id: string }) {
  const demoFlow = DEMO_FLOW_DATA[id]
  const templateId = demoFlow?.templateId ?? id.replace(/^demo-/, '')
  const template = TEMPLATE_DEFINITIONS.find((t) => t.id === templateId)

  const flowName = demoFlow?.name ?? (template
    ? template.name
    : templateId.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '))
  const flowStatus = demoFlow?.status ?? 'draft'
  const cards = template?.cards ?? []

  const statusColors: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700',
    draft: 'bg-surface-sunken text-text-tertiary',
    paused: 'bg-amber-100 text-amber-700',
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* ── Top toolbar ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border-default bg-surface sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <BackLink defaultHref="/flows" defaultLabel="Workspaces" iconSize={16} className="flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors" />
          <div className="w-px h-5 bg-border-default" />
          <div className="flex items-center gap-2">
            <RiFlashlightLine size={16} className="text-accent" />
            <span className="text-[14px] font-semibold text-text-primary">{flowName}</span>
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${statusColors[flowStatus] ?? statusColors.draft}`}>
              {flowStatus}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 rounded-lg border border-border-default bg-surface text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors">
            Save Draft
          </button>
          <button className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-accent text-[13px] font-medium text-white shadow-sm shadow-accent/20 hover:bg-accent-hover transition-colors">
            <RiFlashlightLine size={14} />
            Publish
          </button>
        </div>
      </div>

      {/* ── Main area: canvas + panel ────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas area */}
        <div className="flex-1 overflow-auto relative" style={{ background: '#FAFBFD' }}>
          {/* Dot grid background */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="editor-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="1" fill="#D0D5DD" fillOpacity="0.4" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#editor-dots)" />
          </svg>

          {/* Flow nodes — centered vertical layout */}
          <div className="relative z-10 flex flex-col items-center py-12 px-8 min-h-full">
            {cards.length > 0 ? cards.map((card, i) => {
              const meta = STEP_META[card.type] ?? STEP_META.action
              const isLast = i === cards.length - 1
              return (
                <div key={i} className="flex flex-col items-center">
                  {/* Node card */}
                  <div className="w-[320px] bg-surface rounded-xl border-2 border-border-default shadow-sm hover:border-accent/40 hover:shadow-md transition-all cursor-pointer group">
                    <div className="flex items-center gap-3 px-4 py-3.5">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${meta.bg} flex-shrink-0`}>
                        <span className={meta.color}>{meta.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-text-primary group-hover:text-accent transition-colors">{humanize(card.card_kind)}</p>
                        <p className="text-[11px] text-text-tertiary capitalize">{card.type}</p>
                      </div>
                      <span className="text-[10px] font-bold text-text-tertiary bg-surface-sunken rounded px-1.5 py-0.5">{i + 1}</span>
                    </div>
                    {/* Mini description */}
                    {CARD_DESCRIPTIONS[card.card_kind] && (
                      <div className="px-4 pb-3 -mt-1">
                        <p className="text-[11px] text-text-tertiary leading-relaxed">{CARD_DESCRIPTIONS[card.card_kind]}</p>
                      </div>
                    )}
                  </div>

                  {/* Connector line + arrow */}
                  {!isLast && (
                    <div className="flex flex-col items-center">
                      <div className="w-px h-6 bg-border-default" />
                      <svg width="12" height="8" viewBox="0 0 12 8" className="text-border-default -mt-px">
                        <path d="M6 8L0 0h12L6 8z" fill="currentColor" />
                      </svg>
                      <div className="w-px h-2 bg-border-default" />
                    </div>
                  )}
                </div>
              )
            }) : (
              <div className="text-center py-20">
                <p className="text-sm text-text-secondary">No steps defined yet.</p>
                <p className="text-xs text-text-tertiary mt-1">Add a trigger to get started.</p>
              </div>
            )}

            {/* Add step button */}
            {cards.length > 0 && (
              <>
                <div className="w-px h-4 bg-border-default" />
                <button className="w-[320px] flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-border-default text-[13px] font-medium text-text-tertiary hover:border-accent/40 hover:text-accent hover:bg-accent/5 transition-all">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                  Add Step
                </button>
              </>
            )}
          </div>
        </div>

        {/* ── Right detail panel ─────────────────────────────────────────── */}
        <div className="w-[300px] border-l border-border-default bg-surface overflow-y-auto flex-shrink-0">
          <div className="px-5 py-4 border-b border-border-subtle">
            <h3 className="text-[13px] font-semibold text-text-primary">Flow Details</h3>
          </div>

          <div className="px-5 py-4 space-y-4">
            {/* Name */}
            <div>
              <label className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider block mb-1.5">Name</label>
              <input
                type="text"
                defaultValue={flowName}
                className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
              />
            </div>

            {/* Status */}
            <div>
              <label className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider block mb-1.5">Status</label>
              <span className={`inline-flex text-[11px] font-medium px-2.5 py-1 rounded-full capitalize ${statusColors[flowStatus] ?? statusColors.draft}`}>
                {flowStatus}
              </span>
            </div>

            {/* Steps summary */}
            <div>
              <label className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider block mb-1.5">Steps</label>
              <div className="space-y-1.5">
                {cards.map((card, i) => {
                  const meta = STEP_META[card.type] ?? STEP_META.action
                  return (
                    <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-surface-sunken transition-colors cursor-pointer">
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${meta.bg}`}>
                        <span className={meta.color} style={{ fontSize: 10 }}>{meta.icon}</span>
                      </div>
                      <span className="text-[12px] text-text-primary">{humanize(card.card_kind)}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Trigger info */}
            <div className="pt-3 border-t border-border-subtle">
              <label className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider block mb-1.5">Trigger</label>
              <p className="text-[12px] text-text-secondary">
                {cards[0] ? `${humanize(cards[0].card_kind)} — ${CARD_DESCRIPTIONS[cards[0].card_kind] ?? 'No description'}` : 'No trigger configured'}
              </p>
            </div>

            {/* Execution info */}
            <div className="pt-3 border-t border-border-subtle">
              <label className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider block mb-1.5">Execution</label>
              <div className="space-y-1 text-[12px] text-text-secondary">
                <p>Timeout: 30 seconds per step</p>
                <p>Retries: 3 attempts with exponential backoff</p>
                <p>Concurrency: 1 (sequential)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default async function FlowEditPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { open } = await searchParams
  const autoOpenModal = open === '1'

  // Dev mode: render interactive canvas editor for demo flows
  if (id.startsWith('demo-') || id.startsWith('df-')) {
    const demoFlow = DEMO_FLOW_DATA[id]
    const tplId = demoFlow?.templateId ?? id.replace(/^demo-/, '')
    const tpl = TEMPLATE_DEFINITIONS.find((t) => t.id === tplId)
    const name = demoFlow?.name ?? tpl?.name ?? tplId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    const status = demoFlow?.status ?? 'draft'
    const steps = (tpl?.cards ?? []).map((c, i) => ({
      id: `step-${i}`,
      type: c.type,
      card_kind: c.card_kind,
      config: c.config as Record<string, unknown> | undefined,
      description: c.description,
    }))
    return <SentenceBuilder flowName={name} flowStatus={status} initialSteps={steps} autoOpenModal={autoOpenModal} />
  }

  const supabase = await createServerSupabaseClient()

  const { data: flowData, error: flowError } = await supabase
    .from('flows')
    .select('*')
    .eq('id', id)
    .single()

  if (flowError || !flowData) {
    notFound()
  }

  const { data: cardsData } = await supabase
    .from('flow_cards')
    .select('*')
    .eq('flow_id', id)
    .order('sort_order', { ascending: true })

  const flow = flowData as FlowRow
  const cards = (cardsData ?? []) as FlowCardRow[]

  return (
    <div className="min-h-screen bg-background">
      <FlowEditor flow={flow} initialCards={cards} />
    </div>
  )
}
