'use server'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { CreateCollectionSchema, UpdateCollectionSchema } from './schemas'

export async function createCollectionRequest(data: unknown) {
  const parsed = CreateCollectionSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid data' }

  const { tenantId, name, requiredDocs, deadline } = parsed.data
  const supabase = await createServerSupabaseClient()

  const { data: collection, error } = await (supabase
    .from('doc_collection_requests') as any)
    .insert({
      tenant_id: tenantId,
      name,
      required_docs: requiredDocs,
      deadline: deadline ?? null,
      status: 'open',
    })
    .select('id')
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (error) return { error: error.message }
  return { id: collection!.id }
}

export async function updateCollectionRequest(requestId: string, data: unknown) {
  const parsed = UpdateCollectionSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid data' }

  const supabase = await createServerSupabaseClient()
  const updates: Record<string, unknown> = {}

  if (parsed.data.name !== undefined) updates.name = parsed.data.name
  if (parsed.data.requiredDocs !== undefined) updates.required_docs = parsed.data.requiredDocs
  if (parsed.data.deadline !== undefined) updates.deadline = parsed.data.deadline

  const { error } = await (supabase
    .from('doc_collection_requests') as any)
    .update(updates)
    .eq('id', requestId) as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}

export async function deleteCollectionRequest(requestId: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await (supabase
    .from('doc_collection_requests') as any)
    .delete()
    .eq('id', requestId) as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}
