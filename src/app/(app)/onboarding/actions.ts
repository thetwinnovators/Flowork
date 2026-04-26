'use server'

import { createServiceClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function completeOnboarding(
  tenantId: string,
  sector: string,
  companyName: string,
): Promise<{ error: string | null }> {
  if (!sector) return { error: 'Please select a sector' }
  if (!companyName.trim()) return { error: 'Company name cannot be empty' }

  // In development, skip Supabase — the client will update localStorage directly
  if (process.env.NODE_ENV === 'development') {
    return { error: null }
  }

  if (!tenantId) return { error: 'Missing tenant ID' }

  const supabase = createServiceClient()

  const { error } = await (supabase
    .from('tenants') as any)
    .update({
      sector,
      name: companyName.trim(),
    })
    .eq('id', tenantId) as { error: { message: string } | null }

  if (error) {
    console.error('[completeOnboarding] Supabase error:', error)
    return { error: 'Failed to save your details. Please try again.' }
  }

  revalidatePath('/dashboard')
  revalidatePath('/onboarding')

  return { error: null }
}
