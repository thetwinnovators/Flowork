/**
 * Reusable skeleton loading components.
 * Uses a shimmer animation via Tailwind's `animate-pulse`.
 */

interface SkeletonProps {
  className?: string
}

/** Base skeleton block with shimmer. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded bg-surface-sunken ${className}`}
      aria-hidden="true"
    />
  )
}

/** Single text-line placeholder. */
export function SkeletonText({ className = '' }: SkeletonProps) {
  return <Skeleton className={`h-3 rounded ${className}`} />
}

/** Card placeholder with multiple skeleton text lines. */
export function SkeletonCard({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`rounded-lg border border-border-default bg-surface p-5 ${className}`}
      aria-hidden="true"
    >
      {/* Title */}
      <SkeletonText className="mb-4 w-2/5 h-4" />
      {/* Body lines */}
      <SkeletonText className="mb-3 w-full" />
      <SkeletonText className="mb-3 w-4/5" />
      <SkeletonText className="w-3/5" />
    </div>
  )
}
