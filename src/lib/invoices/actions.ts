'use server'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { CreateInvoiceSchema, UpdateInvoiceSchema, type LineItem } from './schemas'

function computeTotals(lineItems: LineItem[], taxRate: number) {
  const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const total = subtotal + subtotal * (taxRate / 100)
  return { subtotal: Math.round(subtotal * 100) / 100, total: Math.round(total * 100) / 100 }
}

export async function createInvoice(data: unknown) {
  const parsed = CreateInvoiceSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid data' }

  const { clientName, clientEmail, lineItems, taxRate, dueDate } = parsed.data
  const { subtotal, total } = computeTotals(lineItems, taxRate)

  const supabase = await createServerSupabaseClient()

  // Resolve tenant ID from the server-side session (never trust client-supplied IDs)
  const { data: { user } } = await supabase.auth.getUser()
  const tenantId: string | undefined = (user as unknown as { app_metadata?: { tenant_id?: string } })?.app_metadata?.tenant_id
    ?? (user?.id)  // fallback: use user id as tenant scope

  const { data: invoice, error } = await (supabase
    .from('invoices') as any)
    .insert({
      tenant_id: tenantId,
      client_name: clientName,
      client_email: clientEmail,
      line_items: lineItems as unknown as import('@/lib/supabase/types').Json,
      subtotal,
      tax_rate: taxRate,
      total,
      due_date: dueDate ?? null,
      status: 'draft',
    })
    .select('id')
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (error) return { error: error.message }
  return { id: invoice!.id }
}

export async function updateInvoice(invoiceId: string, data: unknown) {
  const parsed = UpdateInvoiceSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid data' }

  const supabase = await createServerSupabaseClient()
  const updates: Record<string, unknown> = {}

  if (parsed.data.clientName !== undefined) updates.client_name = parsed.data.clientName
  if (parsed.data.clientEmail !== undefined) updates.client_email = parsed.data.clientEmail
  if (parsed.data.dueDate !== undefined) updates.due_date = parsed.data.dueDate
  if (parsed.data.taxRate !== undefined) updates.tax_rate = parsed.data.taxRate

  if (parsed.data.lineItems !== undefined) {
    updates.line_items = parsed.data.lineItems
    const taxRate = parsed.data.taxRate ?? 0
    const { subtotal, total } = computeTotals(parsed.data.lineItems, taxRate)
    updates.subtotal = subtotal
    updates.total = total
  }

  const { error } = await (supabase
    .from('invoices') as any)
    .update(updates)
    .eq('id', invoiceId) as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}

export async function deleteInvoice(invoiceId: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await (supabase
    .from('invoices') as any)
    .delete()
    .eq('id', invoiceId)
    .eq('status', 'draft') as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}

export async function markInvoicePaid(invoiceId: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await (supabase
    .from('invoices') as any)
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', invoiceId) as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}

export async function sendInvoice(invoiceId: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await (supabase
    .from('invoices') as any)
    .update({ status: 'sent' })
    .eq('id', invoiceId)
    .eq('status', 'draft') as { error: { message: string } | null }

  if (error) return { error: error.message }
  return { success: true }
}
