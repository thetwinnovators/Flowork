import { createServerSupabaseClient } from '@/lib/supabase/server'
import { PreviewPanel } from '@/components/flows/PreviewPanel'
import { BackLink } from '@/components/ui/BackLink'

export default async function FlowPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: flowId } = await params
  const supabase = await createServerSupabaseClient()

  const { data: flow } = await supabase
    .from('flows')
    .select('*')
    .eq('id', flowId)
    .single() as { data: { id: string; name: string; status: string; version: number; tenant_id: string } | null }

  if (!flow) {
    return (
      <div className="text-center py-16">
        <h1 className="text-xl font-bold text-gray-900">Flow not found</h1>
        <BackLink defaultHref="/flows" defaultLabel="Workspaces" className="text-blue-600 mt-2 inline-flex items-center gap-1" iconSize={12} />
      </div>
    )
  }

  const { data: cards } = await supabase
    .from('flow_cards')
    .select('*')
    .eq('flow_id', flowId)
    .order('sort_order')

  const { data: previews } = await supabase
    .from('preview_runs')
    .select('*')
    .eq('flow_id', flowId)
    .order('created_at', { ascending: false })
    .limit(1)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <BackLink defaultHref={`/flows/${flowId}/edit`} defaultLabel="Flow editor" className="text-sm text-gray-500 hover:text-gray-700 inline-flex items-center gap-1" iconSize={12} />
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Preview: {flow.name}</h1>
        <p className="text-sm text-gray-500 mt-1">
          Run a dry-run to see what this flow will do. Browser steps are simulated, not executed.
        </p>
      </div>

      <PreviewPanel
        flowId={flowId}
        cards={cards ?? []}
        lastPreview={previews?.[0] ?? null}
        flowStatus={flow.status}
      />
    </div>
  )
}
