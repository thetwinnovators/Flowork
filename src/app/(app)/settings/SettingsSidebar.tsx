'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth/context'
import {
  RiUserLine,
  RiShieldKeyholeLine,
  RiNotification3Line,
  RiPaletteLine,
  RiKey2Line,
  RiBuildingLine,
  RiGroupLine,
  RiBankCardLine,
  RiCustomerServiceLine,
  RiDatabase2Line,
  RiRobot2Line,
} from '@remixicon/react'

interface NavItem {
  label:      string
  href:       string
  icon:       React.ReactNode
  adminOnly?: boolean
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Account',
    items: [
      { label: 'Profile',  href: '/settings/profile',  icon: <RiUserLine          size={14} /> },
      { label: 'Security', href: '/settings/security', icon: <RiShieldKeyholeLine size={14} /> },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { label: 'Organization', href: '/settings/organization', icon: <RiBuildingLine size={14} /> },
      { label: 'Team',         href: '/settings/team',         icon: <RiGroupLine    size={14} /> },
    ],
  },
  {
    label: 'Platform',
    items: [
      { label: 'API Keys',            href: '/settings/api-keys',      icon: <RiKey2Line          size={14} />, adminOnly: true },
      { label: 'Notifications',       href: '/settings/notifications', icon: <RiNotification3Line size={14} /> },
      { label: 'Intelligence',          href: '/settings/memory',       icon: <RiRobot2Line        size={14} />, adminOnly: true },
    ],
  },
  {
    label: 'Billing',
    items: [
      { label: 'Plan & Billing', href: '/settings/billing', icon: <RiBankCardLine size={14} />, adminOnly: true },
    ],
  },
  {
    label: 'Appearance',
    items: [
      { label: 'Theme', href: '/settings/theme', icon: <RiPaletteLine size={14} /> },
    ],
  },
  {
    label: 'Data',
    items: [
      { label: 'Data & Privacy', href: '/settings/data',    icon: <RiDatabase2Line       size={14} /> },
      { label: 'Support',        href: '/settings/support', icon: <RiCustomerServiceLine size={14} /> },
    ],
  },
]

export function SettingsSidebar() {
  const pathname = usePathname()
  const { role } = useAuth()
  const isAdmin  = role === 'admin' || role === 'founder'

  // Filter items and drop empty groups based on role
  const visibleGroups = NAV_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.adminOnly || isAdmin),
    }))
    .filter((group) => group.items.length > 0)

  // Flat list for the mobile tab strip
  const allVisibleItems = visibleGroups.flatMap((g) => g.items)

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {/* ── Mobile: horizontal scrolling tab strip ─────────────────── */}
      <div className="md:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 overflow-x-auto">
        <div className="flex gap-1 pb-1 min-w-max">
          {allVisibleItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-all',
                  active
                    ? 'bg-gradient-to-r from-accent/15 to-accent/5 text-accent'
                    : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary',
                ].join(' ')}
              >
                <span className={active ? 'text-accent' : 'text-text-tertiary'}>{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </div>
        {/* Divider below tab strip */}
        <div className="h-px bg-border-subtle mt-3 mb-4" />
      </div>

      {/* ── Desktop: vertical sidebar nav ──────────────────────────── */}
      <aside className="hidden md:block w-[180px] flex-shrink-0 sticky top-8 pt-1 pb-10 space-y-5">
        <div className="px-2 mb-4">
          <h1 className="text-[15px] font-bold text-text-primary tracking-tight">Settings</h1>
        </div>

        {visibleGroups.map((group) => (
          <div key={group.label}>
            <p className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      'flex items-center gap-2.5 px-2 py-[7px] rounded-lg text-[13px] font-medium transition-all',
                      active
                        ? 'bg-gradient-to-r from-accent/15 to-accent/5 text-accent'
                        : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary',
                    ].join(' ')}
                  >
                    <span className={active ? 'text-accent' : 'text-text-tertiary'}>
                      {item.icon}
                    </span>
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </aside>
    </>
  )
}
