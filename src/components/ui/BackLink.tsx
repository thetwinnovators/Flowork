'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { RiArrowLeftLine } from '@remixicon/react'
import { STORAGE_KEY } from '@/lib/navigation'

interface BackLinkProps {
  /** Fallback href when no navigation history exists (e.g. direct load). */
  defaultHref:  string
  /** Fallback label when no navigation history exists. */
  defaultLabel: string
  /** Override Tailwind classes. Defaults to the standard page back-link style. */
  className?:   string
  /** Icon size in px. Defaults to 13. */
  iconSize?:    number
}

/**
 * A "go back" link that reflects the actual previous page the user visited.
 * Falls back to defaultHref/defaultLabel on direct navigation or hard refresh.
 */
export function BackLink({
  defaultHref,
  defaultLabel,
  className,
  iconSize = 13,
}: BackLinkProps) {
  const [nav, setNav] = useState<{ href: string; label: string } | null>(null)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      if (raw) setNav(JSON.parse(raw))
    } catch {
      // sessionStorage unavailable (private mode, etc.) — keep defaults
    }
  }, [])

  const href  = nav?.href  ?? defaultHref
  const label = nav?.label ?? defaultLabel

  return (
    <Link
      href={href}
      className={
        className ??
        'inline-flex items-center gap-1.5 text-[13px] text-text-tertiary hover:text-text-primary mb-5 transition-colors'
      }
    >
      <RiArrowLeftLine size={iconSize} />
      {label}
    </Link>
  )
}
