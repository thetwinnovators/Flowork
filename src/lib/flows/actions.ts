'use server'

import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { CARD_KINDS, validateFlow } from './schemas'
import { getTemplate } from './templates'

// ─── Auth helper ─────────────────────────────────────────────────────────────
// Resolves the authenticated user's tenant ID from their JWT claims.
// Throws if the request is unauthenticated or the tenant cannot be resolved.
// Call this in every write action — never accept tenantId from the caller.

async function getAuthTenantId(): Promise<string> {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')
  const tenantId = (
    user.user_metadata?.tenant_id ?? user.app_metadata?.tenant_id
  ) as string | undefined
  if (!tenantId) throw new Error('Tenant not resolved')
  return tenantId
}

// ============================================================================
// createFlowFromTemplate
// Creates a new flow pre-seeded with cards from a template, then redirects
// to the editor. Designed to be called from a form action.
// ============================================================================

export async function createFlowFromTemplate(formData: FormData): Promise<void> {
  const name = (formData.get('name') as string | null)?.trim()
  const templateId = formData.get('templateId') as string | null

  if (!name) {
    throw new Error('Name is required')
  }

  // In development without a real Supabase connection, skip DB and redirect to
  // a placeholder editor so the UI flow can be previewed.
  if (process.env.NODE_ENV === 'development') {
    redirect(`/flows/demo-${templateId ?? 'new'}/edit`)
  }

  // Resolve tenant from the authenticated session — never trust caller-supplied tenantId
  const tenantId = await getAuthTenantId()

  const supabase = await createServerSupabaseClient()

  // 1. Create the flow
  const { data, error } = await (supabase
    .from('flows') as any)
    .insert({ name, tenant_id: tenantId, status: 'draft', version: 0 })
    .select('id')
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to create flow')
  }

  const flowId = data.id

  // 2. Seed cards from the template (if any)
  if (templateId) {
    const template = getTemplate(templateId)
    if (template && template.cards.length > 0) {
      const cardInserts = template.cards.map((card, index) => ({
        flow_id: flowId,
        tenant_id: tenantId,
        type: card.type,
        card_kind: card.card_kind,
        sort_order: index,
        config: card.config,
      }))

      await (supabase.from('flow_cards') as any).insert(cardInserts)
    }
  }

  redirect(`/flows/${flowId}/edit`)
}

// ============================================================================
// createFlow
// Creates a new flow row for a tenant and returns its id.
// ============================================================================

export async function createFlow(name: string): Promise<{ id: string }> {
  // Dev bypass — return a stub id so callers can redirect without a DB
  if (process.env.NODE_ENV === 'development') {
    return { id: 'demo-new' }
  }

  // Resolve tenant from the authenticated session — never trust caller-supplied tenantId
  const tenantId = await getAuthTenantId()
  const supabase = await createServerSupabaseClient()

  const { data, error } = await (supabase
    .from('flows') as any)
    .insert({ name, tenant_id: tenantId, status: 'draft', version: 0 })
    .select('id')
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to create flow')
  }

  return { id: data.id }
}

// ============================================================================
// updateFlow
// Updates mutable metadata fields on a flow.
// ============================================================================

export async function updateFlow(
  flowId: string,
  data: { name?: string; description?: string }
): Promise<void> {
  if (!data.name && data.description === undefined) return

  const supabase = await createServerSupabaseClient()

  const { error } = await (supabase
    .from('flows') as any)
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', flowId) as { error: { message: string } | null }

  if (error) {
    throw new Error(error.message)
  }
}

// ============================================================================
// deleteFlow
// Soft-deletes a flow by setting its status to 'archived'.
// ============================================================================

export async function deleteFlow(flowId: string): Promise<void> {
  const supabase = await createServerSupabaseClient()

  const { error } = await (supabase
    .from('flows') as any)
    .update({ status: 'archived', updated_at: new Date().toISOString() })
    .eq('id', flowId) as { error: { message: string } | null }

  if (error) {
    throw new Error(error.message)
  }
}

// ============================================================================
// addCard
// Appends a new flow_card at the end of the flow's sort order.
// ============================================================================

export async function addCard(
  flowId: string,
  type: string,
  cardKind: string
): Promise<{ id: string }> {
  // Resolve tenant from the authenticated session — never trust caller-supplied tenantId
  const tenantId = await getAuthTenantId()
  const supabase = await createServerSupabaseClient()

  // Determine the current maximum sort_order for this flow
  const { data: existingRaw, error: countError } = await supabase
    .from('flow_cards')
    .select('sort_order')
    .eq('flow_id', flowId)
    .order('sort_order', { ascending: false })
    .limit(1) as unknown as { data: { sort_order: number }[] | null; error: { message: string } | null }

  if (countError) {
    throw new Error(countError.message)
  }

  const existing = existingRaw ?? []
  const nextOrder = existing.length > 0 ? existing[0].sort_order + 1 : 0

  const { data, error } = await (supabase
    .from('flow_cards') as any)
    .insert({
      flow_id: flowId,
      tenant_id: tenantId,
      type: type as 'trigger' | 'input' | 'rule' | 'action',
      card_kind: cardKind,
      sort_order: nextOrder,
      config: {},
    })
    .select('id')
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (error || !data) {
    throw new Error(error?.message ?? 'Failed to add card')
  }

  return { id: data.id }
}

// ============================================================================
// updateCard
// Validates the config against the card_kind schema, then persists it.
// ============================================================================

export async function updateCard(cardId: string, config: unknown): Promise<void> {
  const supabase = await createServerSupabaseClient()

  // Fetch the card to know its kind so we can validate
  const { data: card, error: fetchError } = await supabase
    .from('flow_cards')
    .select('card_kind')
    .eq('id', cardId)
    .single() as { data: { card_kind: string } | null; error: { message: string } | null }

  if (fetchError || !card) {
    throw new Error(fetchError?.message ?? 'Card not found')
  }

  const definition = CARD_KINDS[card.card_kind]
  if (!definition) {
    throw new Error(`Unknown card kind: "${card.card_kind}"`)
  }

  const result = definition.schema.safeParse(config)
  if (!result.success) {
    const messages = result.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : ''
      return `${path}${issue.message}`
    })
    throw new Error(`Invalid config for ${card.card_kind}: ${messages.join('; ')}`)
  }

  const { error } = await (supabase
    .from('flow_cards') as any)
    .update({ config: result.data as Record<string, unknown> })
    .eq('id', cardId) as { error: { message: string } | null }

  if (error) {
    throw new Error(error.message)
  }
}

// ============================================================================
// deleteCard
// Hard-deletes a flow_card row.
// ============================================================================

export async function deleteCard(cardId: string): Promise<void> {
  const supabase = await createServerSupabaseClient()

  const { error } = await (supabase.from('flow_cards') as any).delete().eq('id', cardId) as { error: { message: string } | null }

  if (error) {
    throw new Error(error.message)
  }
}

// ============================================================================
// reorderCards
// Bulk-updates sort_order for each card id in the provided ordered array.
// ============================================================================

export async function reorderCards(
  flowId: string,
  cardIds: string[]
): Promise<void> {
  const supabase = await createServerSupabaseClient()

  // Execute all updates in parallel
  const updates = cardIds.map((id, index) =>
    (supabase
      .from('flow_cards') as any)
      .update({ sort_order: index })
      .eq('id', id)
      .eq('flow_id', flowId) as Promise<{ error: { message: string } | null }>
  )

  const results = await Promise.all(updates)
  const failed = results.find((r) => r.error)
  if (failed?.error) {
    throw new Error(failed.error.message)
  }
}

// ============================================================================
// publishFlow
// Validates all cards, increments the version, writes a snapshot to
// flow_versions, and sets the flow status to 'active'.
// ============================================================================

export async function publishFlow(flowId: string): Promise<{ version: number }> {
  const supabase = await createServerSupabaseClient()

  // 1. Load the flow and all its cards
  type FlowRow = { id: string; tenant_id: string; name: string; description: string | null; status: string; version: number }
  type CardRow = { id: string; type: string; card_kind: string; sort_order: number; config: unknown }

  const flowRes = await supabase
    .from('flows')
    .select('id, tenant_id, name, description, status, version')
    .eq('id', flowId)
    .single() as { data: FlowRow | null; error: { message: string } | null }

  const cardsRes = await supabase
    .from('flow_cards')
    .select('id, type, card_kind, sort_order, config')
    .eq('flow_id', flowId)
    .order('sort_order', { ascending: true }) as unknown as { data: CardRow[] | null; error: { message: string } | null }

  if (flowRes.error || !flowRes.data) {
    throw new Error(flowRes.error?.message ?? 'Flow not found')
  }
  if (cardsRes.error) {
    throw new Error(cardsRes.error.message)
  }

  const flow = flowRes.data
  const cards = cardsRes.data ?? []

  // 2. Validate every card's config against its schema
  const validation = validateFlow(
    cards.map((c) => ({ card_kind: c.card_kind, config: c.config }))
  )

  if (!validation.valid) {
    const summary = validation.errors
      .map(
        (e) =>
          `Card ${e.cardIndex} (${cards[e.cardIndex]?.card_kind ?? 'unknown'}): ${e.errors.join(', ')}`
      )
      .join(' | ')
    throw new Error(`Flow has invalid cards — cannot publish. ${summary}`)
  }

  // 3. Increment version
  const nextVersion = (flow.version ?? 0) + 1

  // 4. Write immutable snapshot
  const snapshot = {
    flow: {
      id: flow.id,
      name: flow.name,
      description: flow.description,
    },
    cards: cards.map((c) => ({
      id: c.id,
      type: c.type,
      card_kind: c.card_kind,
      sort_order: c.sort_order,
      config: c.config,
    })),
    published_at: new Date().toISOString(),
  }

  const { error: versionError } = await (supabase.from('flow_versions') as any).insert({
    flow_id: flowId,
    tenant_id: flow.tenant_id,
    version: nextVersion,
    snapshot,
  }) as { error: { message: string } | null }

  if (versionError) {
    throw new Error(`Failed to create version snapshot: ${versionError.message}`)
  }

  // 5. Update flow row: bump version and set status to active
  const { error: updateError } = await (supabase
    .from('flows') as any)
    .update({
      version: nextVersion,
      status: 'active',
      updated_at: new Date().toISOString(),
    })
    .eq('id', flowId) as { error: { message: string } | null }

  if (updateError) {
    throw new Error(`Failed to activate flow: ${updateError.message}`)
  }

  return { version: nextVersion }
}
