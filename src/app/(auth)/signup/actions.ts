'use server'

import { redirect } from 'next/navigation'
import { createServerSupabaseClient, createServiceClient } from '@/lib/supabase/server'

export type SignUpState = {
  error: string | null
}

export async function signUp(
  _prevState: SignUpState,
  formData: FormData
): Promise<SignUpState> {
  const fullName = (formData.get('fullName') as string | null)?.trim() ?? ''
  const companyName = (formData.get('companyName') as string | null)?.trim() ?? ''
  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const password = (formData.get('password') as string | null) ?? ''

  // Basic validation
  if (!fullName) return { error: 'Full name is required.' }
  if (!companyName) return { error: 'Company name is required.' }
  if (!email) return { error: 'Email address is required.' }
  if (password.length < 8) return { error: 'Password must be at least 8 characters.' }

  // 1. Create the auth user via the cookie-aware server client
  const supabase = await createServerSupabaseClient()
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  })

  if (authError) {
    return { error: authError.message }
  }

  const userId = authData.user?.id
  if (!userId) {
    return { error: 'Sign-up succeeded but no user ID was returned. Please try again.' }
  }

  // 2. Use the service-role client for privileged inserts (bypasses RLS)
  const service = createServiceClient()

  // Create tenant
  const { data: tenant, error: tenantError } = await (service
    .from('tenants') as any)
    .insert({ name: companyName, plan: 'free' })
    .select('id')
    .single() as { data: { id: string } | null; error: { message: string } | null }

  if (tenantError || !tenant) {
    // Best-effort cleanup: delete the auth user so the account isn't orphaned
    await service.auth.admin.deleteUser(userId)
    return { error: tenantError?.message ?? 'Failed to create your organisation.' }
  }

  // Create user profile row (admin role for the account creator)
  const { error: userError } = await (service.from('users') as any).insert({
    id: userId,
    tenant_id: tenant.id,
    role: 'admin',
    full_name: fullName,
  }) as { error: { message: string } | null }

  if (userError) {
    // Cleanup both tenant and auth user on failure
    await (service.from('tenants') as any).delete().eq('id', tenant.id)
    await service.auth.admin.deleteUser(userId)
    return { error: userError.message }
  }

  // 3. All good — redirect to onboarding
  redirect('/onboarding')
}

// ─── Invite sign-up ──────────────────────────────────────────────────────────

export type InviteSignUpState = {
  error: string | null
}

export async function signUpViaInvite(
  _prevState: InviteSignUpState,
  formData: FormData
): Promise<InviteSignUpState> {
  const fullName = (formData.get('fullName') as string | null)?.trim() ?? ''
  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const password = (formData.get('password') as string | null) ?? ''
  const token = (formData.get('token') as string | null)?.trim() ?? ''

  if (!fullName) return { error: 'Full name is required.' }
  if (password.length < 8) return { error: 'Password must be at least 8 characters.' }
  if (!token) return { error: 'Invalid invite link.' }

  const service = createServiceClient()

  // Validate the invite token
  const { data: invite, error: inviteError } = await service
    .from('pending_invites')
    .select('id, email, tenant_id, expires_at')
    .eq('token', token)
    .single() as { data: { id: string; email: string; tenant_id: string; expires_at: string } | null; error: { message: string } | null }

  if (inviteError || !invite) {
    return { error: 'This invite link is invalid or has already been used.' }
  }

  if (new Date(invite.expires_at) < new Date()) {
    return { error: 'This invite link has expired. Please ask the team admin to resend it.' }
  }

  // Create the auth user
  const supabase = await createServerSupabaseClient()
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: invite.email,
    password,
    options: {
      data: { full_name: fullName },
    },
  })

  if (authError) return { error: authError.message }

  const userId = authData.user?.id
  if (!userId) return { error: 'Sign-up failed. Please try again.' }

  // Create user profile with staff role on the inviter's tenant
  const { error: userError } = await (service.from('users') as any).insert({
    id: userId,
    tenant_id: invite.tenant_id,
    role: 'staff',
    full_name: fullName,
  }) as { error: { message: string } | null }

  if (userError) {
    await service.auth.admin.deleteUser(userId)
    return { error: userError.message }
  }

  // Delete the consumed invite
  await (service.from('pending_invites') as any).delete().eq('id', invite.id)

  redirect('/dashboard')
}
