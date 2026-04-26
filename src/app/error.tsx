'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { RiAlertLine } from '@remixicon/react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log to an error reporting service in production
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        {/* Error icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl" style={{ background: 'var(--status-error-bg)' }}>
          <RiAlertLine size={36} style={{ color: 'var(--status-error)' }} />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          {error.message || 'An unexpected error occurred. Please try again.'}
        </p>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-accent/20 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-all"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-border-default bg-surface px-5 py-2.5 text-sm font-medium text-text-secondary shadow-sm hover:bg-surface-sunken hover:text-text-primary hover:border-border-strong transition-all"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  )
}
