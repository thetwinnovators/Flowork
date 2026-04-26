'use client'

import { useState } from 'react'
import Link from 'next/link'
import { RiMailSendLine } from '@remixicon/react'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email.trim()) return

    setLoading(true)

    // Simulate network delay (replace with real Supabase call later)
    await new Promise((resolve) => setTimeout(resolve, 800))

    setSubmitted(true)
    setLoading(false)
  }

  // ── Success state ────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-accent-light">
          <RiMailSendLine size={26} className="text-accent" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Check your email
        </h1>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          If an account exists for <span className="font-medium text-text-primary">{email}</span>,
          we sent a password reset link. Check your inbox and spam folder.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg transition-all"
        >
          Back to sign in
        </Link>
      </div>
    )
  }

  // ── Form state ───────────────────────────────────────────────────────
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Reset your password
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Enter the email associated with your account and we will send a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="reset-email"
            className="block text-[13px] font-medium text-text-primary mb-1.5"
          >
            Email address
          </label>
          <input
            id="reset-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="block w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-50 transition-all"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !email.trim()}
          className="flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        >
          {loading ? (
            <>
              <svg
                className="mr-2 h-4 w-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Sending link...
            </>
          ) : (
            'Send reset link'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Remember your password?{' '}
        <Link href="/login" className="font-medium text-accent hover:text-accent-hover transition-colors">
          Sign in
        </Link>
      </p>
    </>
  )
}
