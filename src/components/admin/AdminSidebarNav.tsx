'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  RiDashboardLine,
  RiBarChartLine,
  RiBuildingLine,
  RiGroupLine,
  RiMoneyDollarCircleLine,
  RiPriceTag3Line,
  RiToggleLine,
  RiShieldCheckLine,
  RiSpeedLine,
  RiCheckboxLine,
  RiServerLine,
  RiLogoutBoxRLine,
} from '@remixicon/react'
import { mockSignOut, getMockSession } from '@/lib/auth/mock'

const NAV_ITEMS = [
  { label: 'Dashboard',   href: '/admin',              icon: <RiDashboardLine size={14} /> },
  { label: 'Analytics',   href: '/admin/analytics',    icon: <RiBarChartLine size={14} /> },
  { label: 'Tenants',     href: '/admin/tenants',      icon: <RiBuildingLine size={14} /> },
  { label: 'Users',       href: '/admin/users',        icon: <RiGroupLine size={14} /> },
  { label: 'Revenue',     href: '/admin/revenue',      icon: <RiMoneyDollarCircleLine size={14} /> },
  { label: 'Plans',       href: '/admin/plans',        icon: <RiPriceTag3Line size={14} /> },
  { label: 'Features',    href: '/admin/features',     icon: <RiToggleLine size={14} /> },
  { label: 'Security',    href: '/admin/security',     icon: <RiShieldCheckLine size={14} /> },
  { label: 'Rate Limits', href: '/admin/rate-limits',  icon: <RiSpeedLine size={14} /> },
  { label: 'LRC',         href: '/admin/launch-checklist', icon: <RiCheckboxLine size={14} /> },
  { label: 'System',      href: '/admin/system',       icon: <RiServerLine size={14} /> },
]

export function AdminSidebarNav() {
  const pathname = usePathname()
  const [session, setSession] = useState<ReturnType<typeof getMockSession>>(null)

  useEffect(() => {
    setSession(getMockSession())
  }, [])

  function isActive(href: string) {
    if (href === '/admin') return pathname === '/admin'
    return pathname === href || pathname.startsWith(href + '/')
  }

  function handleSignOut() {
    mockSignOut()
    window.location.href = '/login'
  }

  const initials = session?.user.fullName
    ? session.user.fullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : ''

  return (
    <>
      <nav className="flex-1 px-3 overflow-y-auto space-y-0.5">
        <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/30 select-none">
          Navigation
        </p>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                'flex items-center gap-2.5 px-3 py-[7px] rounded-lg text-[13px] font-medium transition-all duration-100',
                active
                  ? 'bg-white/15 text-white'
                  : 'text-white/50 hover:bg-white/8 hover:text-white/80',
              ].join(' ')}
            >
              <span className={active ? 'text-white' : 'text-white/40'}>
                {item.icon}
              </span>
              <span className="flex-1 truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User row + sign out */}
      <div className="px-3 py-3 border-t border-white/10">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg">
          <div className="w-7 h-7 rounded-full bg-teal-500/30 flex items-center justify-center text-[11px] font-bold text-teal-300 flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-medium text-white truncate leading-none">
              {session?.user.fullName ?? 'Founder'}
            </p>
            <p className="text-[10px] text-white/40 mt-0.5 leading-none">Founder</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex-shrink-0 p-1 rounded text-white/30 hover:text-white/70 transition-colors"
            title="Sign out"
          >
            <RiLogoutBoxRLine size={14} />
          </button>
        </div>
      </div>
    </>
  )
}
