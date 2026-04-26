import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import InviteForm from './InviteForm'

interface PageProps {
  params: Promise<{ token: string }>
}

export const metadata = {
  title: "You've been invited — Flowerk.io",
}

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params

  if (!token) notFound()

  const service = createServiceClient()

  // Look up the invite
  const { data: invite, error } = await service
    .from('pending_invites')
    .select('id, email, tenant_id, expires_at')
    .eq('token', token)
    .single() as { data: { id: string; email: string; tenant_id: string; expires_at: string } | null; error: { message: string } | null }

  // Invalid or already consumed invite
  if (error || !invite) {
    return (
      <>
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Invalid invite link</h1>
          <p className="mt-2 text-sm text-gray-500">
            This invite link is invalid or has already been used. Please ask the
            team admin to send you a new invitation.
          </p>
        </div>
      </>
    )
  }

  // Expired invite
  const isExpired = new Date(invite.expires_at) < new Date()
  if (isExpired) {
    return (
      <>
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
            <svg
              className="h-6 w-6 text-amber-600"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Invite expired</h1>
          <p className="mt-2 text-sm text-gray-500">
            This invite link expired on{' '}
            {new Date(invite.expires_at).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
            . Ask your team admin to send a fresh invitation.
          </p>
        </div>
      </>
    )
  }

  // Valid invite — show the sign-up form
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Accept your invitation
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          You&apos;ve been invited to join your team on Flowerk.io. Create a
          password to get started.
        </p>
      </div>

      <InviteForm email={invite.email} token={token} />
    </>
  )
}
