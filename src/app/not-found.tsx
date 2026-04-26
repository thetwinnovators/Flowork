import Link from 'next/link'
import { RiSearchLine } from '@remixicon/react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        {/* Illustration icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-accent-light">
          <RiSearchLine size={36} className="text-accent" />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          The page you are looking for does not exist or has been moved.
          Check the URL or head back to your dashboard.
        </p>

        <Link
          href="/dashboard"
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-accent/20 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-all"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  )
}
