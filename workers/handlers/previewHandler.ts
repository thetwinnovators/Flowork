import type { Job } from 'bullmq'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

interface PreviewPayload {
  tenantId: string
  flowId: string
  version: number
  cards: Array<{
    id: string
    type: string
    card_kind: string
    config: Record<string, unknown>
    sort_order: number
  }>
}

interface PreviewStep {
  cardId: string
  cardKind: string
  status: 'pass' | 'simulated' | 'warn' | 'fail'
  inputs: Record<string, unknown>
  outputs: Record<string, unknown>
  durationMs: number
  message: string
}

export async function previewHandler(job: Job<PreviewPayload>) {
  const { tenantId, flowId, version, cards } = job.data
  const steps: PreviewStep[] = []
  const sortedCards = [...cards].sort((a, b) => a.sort_order - b.sort_order)

  for (const card of sortedCards) {
    const stepStart = Date.now()

    switch (card.card_kind) {
      case 'schedule':
      case 'email_trigger':
      case 'webhook_trigger':
      case 'manual_trigger':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: card.config,
          outputs: { triggered: true },
          durationMs: Date.now() - stepStart,
          message: getTriggerMessage(card.card_kind, card.config),
        })
        break

      case 'file_upload':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: card.config,
          outputs: { filesReady: true },
          durationMs: Date.now() - stepStart,
          message: `Would accept files of type: ${(card.config.fileTypes as string[])?.join(', ') ?? 'any'}`,
        })
        break

      case 'api_input':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: { url: card.config.url, method: card.config.method },
          outputs: { sampleData: '{ ... }' },
          durationMs: Date.now() - stepStart,
          message: `Would fetch data from ${card.config.method} ${card.config.url}`,
        })
        break

      case 'condition':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: card.config,
          outputs: { conditionMet: true },
          durationMs: Date.now() - stepStart,
          message: `Would check: ${card.config.field} ${card.config.operator} "${card.config.value}"`,
        })
        break

      case 'email_action':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: { to: card.config.to, subject: card.config.subject },
          outputs: { emailDrafted: true },
          durationMs: Date.now() - stepStart,
          message: `Would send email to ${card.config.to}: "${card.config.subject}"`,
        })
        break

      case 'browser_action':
        // Browser actions are SIMULATED in preview mode
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'simulated',
          inputs: { portalUrl: card.config.portalUrl, workflowId: card.config.workflowId },
          outputs: {},
          durationMs: Date.now() - stepStart,
          message: `Would navigate to ${card.config.portalUrl} and execute workflow "${card.config.workflowId}" — not executed in preview.`,
        })
        break

      case 'generate_pdf':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: card.config,
          outputs: { pdfGenerated: true, fileName: card.config.outputName },
          durationMs: Date.now() - stepStart,
          message: `Would generate PDF: ${card.config.outputName}`,
        })
        break

      case 'webhook_action':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: { url: card.config.url, method: card.config.method },
          outputs: { webhookReady: true },
          durationMs: Date.now() - stepStart,
          message: `Would call webhook: ${card.config.method} ${card.config.url}`,
        })
        break

      case 'invoice_action':
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'pass',
          inputs: { clientName: card.config.clientName, clientEmail: card.config.clientEmail },
          outputs: { invoiceDrafted: true },
          durationMs: Date.now() - stepStart,
          message: `Would generate invoice for ${card.config.clientName} (${card.config.clientEmail})`,
        })
        break

      default:
        steps.push({
          cardId: card.id,
          cardKind: card.card_kind,
          status: 'warn',
          inputs: card.config,
          outputs: {},
          durationMs: Date.now() - stepStart,
          message: `Unknown card kind: ${card.card_kind}`,
        })
    }
  }

  // Store preview run in Supabase
  await supabase.from('preview_runs').insert({
    flow_id: flowId,
    tenant_id: tenantId,
    version,
    steps,
  })

  return { steps }
}

function getTriggerMessage(kind: string, config: Record<string, unknown>): string {
  switch (kind) {
    case 'schedule':
      return `Would trigger on cron schedule: ${config.cron} (${config.timezone ?? 'UTC'})`
    case 'email_trigger':
      return `Would trigger on incoming email${config.filterSubject ? ` matching "${config.filterSubject}"` : ''}`
    case 'webhook_trigger':
      return 'Would trigger on incoming webhook'
    case 'manual_trigger':
      return 'Triggered manually'
    default:
      return `Trigger: ${kind}`
  }
}
