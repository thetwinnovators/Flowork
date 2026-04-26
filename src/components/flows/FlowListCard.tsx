import Link from 'next/link'
import {
  RiFlashlightLine,
  RiStackLine,
  RiTimeLine,
} from '@remixicon/react'

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  draft: { bg: 'bg-[var(--surface-sunken)]', text: 'text-text-secondary', label: 'Draft' },
  active: { bg: 'bg-[var(--status-success-bg)]', text: 'text-[var(--status-success)]', label: 'Active' },
  paused: { bg: 'bg-[var(--status-warning-bg)]', text: 'text-[var(--status-warning)]', label: 'Paused' },
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

interface FlowListCardProps {
  id: string
  name: string
  description: string | null
  status: string
  version: number
  cardCount: number
  updatedAt: string
}

export function FlowListCard({
  id,
  name,
  description,
  status,
  version,
  cardCount,
  updatedAt,
}: FlowListCardProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.draft

  return (
    <Link
      href={`/flows/${id}/edit`}
      className="app-card group block rounded-xl border border-border-default bg-surface p-5 shadow-sm hover:shadow-md hover:border-border-strong transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-light)] text-accent">
            <RiFlashlightLine size={16} />
          </div>
          <h3 className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors truncate">
            {name}
          </h3>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${style.bg} ${style.text}`}>
          {style.label}
        </span>
      </div>

      {description && (
        <p className="text-xs text-text-tertiary mb-3 line-clamp-2">{description}</p>
      )}

      <div className="flex items-center gap-4 text-xs text-text-tertiary">
        <span className="flex items-center gap-1">
          <RiStackLine size={14} />
          {cardCount} {cardCount === 1 ? 'card' : 'cards'}
        </span>
        <span>v{version}</span>
        <span className="flex items-center gap-1">
          <RiTimeLine size={14} />
          {timeAgo(updatedAt)}
        </span>
      </div>
    </Link>
  )
}
