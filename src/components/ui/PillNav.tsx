'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { RiArrowDownSLine } from '@remixicon/react'

export interface PillNavItem {
  key: string
  label: string
  count?: number
  href: string
}

interface PillNavProps {
  items: PillNavItem[]
  activeKey: string
  /** compact = smaller padding, used for period pickers */
  compact?: boolean
  className?: string
}

/**
 * Horizontal pill-tab nav on desktop, native <select> dropdown on mobile.
 * Accepts pre-computed hrefs from server components so it stays a thin
 * client wrapper that only needs router.push for the select onChange.
 */
export function PillNav({ items, activeKey, compact = false, className = '' }: PillNavProps) {
  const router = useRouter()

  const padClass  = compact ? 'px-2.5 py-1'   : 'px-4 py-1.5'
  const textClass = compact ? 'text-[11px]'    : 'text-[13px]'

  return (
    <>
      {/* ── Mobile: native select ──────────────────────────────────────── */}
      <div className={`sm:hidden relative ${className}`}>
        <select
          value={activeKey}
          onChange={(e) => {
            const item = items.find(i => i.key === e.target.value)
            if (item) router.push(item.href)
          }}
          className="w-full bg-white border border-[#D9D4CE] rounded-xl pl-4 pr-9 py-2.5 text-[13px] font-medium text-[#0D1112] shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-[rgba(23,127,134,0.2)] transition-shadow"
        >
          {items.map(item => (
            <option key={item.key} value={item.key}>
              {item.label}{item.count !== undefined ? ` (${item.count})` : ''}
            </option>
          ))}
        </select>
        <RiArrowDownSLine
          size={16}
          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#677174]"
        />
      </div>

      {/* ── Desktop: horizontal pill tabs ─────────────────────────────── */}
      <div className={`hidden sm:flex items-center gap-1 bg-white rounded-xl border border-[#D9D4CE] p-1 w-fit overflow-x-auto shadow-sm ${compact ? 'h-10' : ''} ${className}`}>
        {items.map(item => {
          const isActive = item.key === activeKey
          return (
            <Link
              key={item.key}
              href={item.href}
              className={[
                'flex items-center gap-1.5 rounded-lg font-medium transition-colors whitespace-nowrap',
                padClass,
                textClass,
                isActive
                  ? 'bg-[#0D1112] text-white shadow-sm'
                  : 'text-[#677174] hover:bg-[#F6F3EF] hover:text-[#0D1112]',
              ].join(' ')}
            >
              {item.label}
              {item.count !== undefined && (
                <span className={[
                  'text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none tabular-nums',
                  isActive ? 'bg-white/20 text-white' : 'bg-[#EBE6DF] text-[#8B9193]',
                ].join(' ')}>
                  {item.count}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </>
  )
}
