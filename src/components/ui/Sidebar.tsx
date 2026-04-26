'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth/context'
import { useState, useRef, useEffect } from 'react'
import {
  RiDashboardLine,
  RiFlashlightLine,
  RiLayoutGridLine,
  RiInboxLine,
  RiReceiptLine,
  RiFolderLine,
  RiFileList3Line,
  RiSettings3Line,
  RiPlugLine,
  RiShieldLine,
  RiBarChartLine,
  RiBuildingLine,
  RiGroupLine,
  RiCheckboxLine,
  RiServerLine,
  RiLogoutBoxRLine,
  RiUserLine,
  RiArrowUpSLine,
  RiCalendarLine,
  RiRobot2Line,
  RiLightbulbLine,
  RiMenuLine,
  RiCloseLine,
} from '@remixicon/react'
import { useTour } from '@/lib/tour/context'
import { useActivityUnread } from '@/lib/activity/useActivityUnread'
import { useDocsUnread } from '@/lib/docs/useDocsUnread'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  adminOnly?: boolean
  tourId?: string
  badge?: number
}

const mainNavItems: NavItem[] = [
  { label: 'Dashboard',    href: '/dashboard',    icon: <RiDashboardLine  size={15} />, tourId: 'nav-dashboard'    },
  { label: 'Triage',       href: '/triage',       icon: <RiInboxLine      size={15} />, tourId: 'nav-triage',      badge: 3 },
  { label: 'Workspaces',   href: '/flows',        icon: <RiFlashlightLine size={15} />, tourId: 'nav-workflows'    },
  { label: 'Records',      href: '/records',      icon: <RiFileList3Line  size={15} />, tourId: 'nav-records'      },
  { label: 'Clients',      href: '/clients',      icon: <RiBuildingLine   size={15} />, tourId: 'nav-clients'      },
  { label: 'Projects',     href: '/projects',     icon: <RiLayoutGridLine size={15} />, tourId: 'nav-projects'     },
  { label: 'Staff Members', href: '/staff',        icon: <RiGroupLine      size={15} />, tourId: 'nav-staff'        },
  { label: 'Schedule',     href: '/calendar',     icon: <RiCalendarLine   size={15} />, tourId: 'nav-calendar'     },
  { label: 'Integrations', href: '/integrations', icon: <RiPlugLine       size={15} />, tourId: 'nav-integrations', adminOnly: true, badge: 3 },
  { label: 'Flow Map',     href: '/intelligence', icon: <RiRobot2Line     size={15} />, tourId: 'nav-flowmap',     adminOnly: true },
]

const bottomNavItems: NavItem[] = [
  { label: 'Settings', href: '/settings/profile', icon: <RiSettings3Line size={15} />, tourId: 'nav-settings' },
]

const adminNavItems: NavItem[] = [
  { label: 'Dashboard',       href: '/admin',                  icon: <RiDashboardLine  size={15} /> },
  { label: 'Analytics',       href: '/admin/analytics',        icon: <RiBarChartLine   size={15} /> },
  { label: 'Tenants',         href: '/admin/tenants',          icon: <RiBuildingLine   size={15} /> },
  { label: 'Users',           href: '/admin/users',            icon: <RiGroupLine      size={15} /> },
  { label: 'Revenue',         href: '/admin/revenue',          icon: <RiReceiptLine    size={15} /> },
  { label: 'Plans',           href: '/admin/plans',            icon: <RiLayoutGridLine size={15} /> },
  { label: 'Features',        href: '/admin/features',         icon: <RiFlashlightLine size={15} /> },
  { label: 'Security',        href: '/admin/security',         icon: <RiShieldLine     size={15} /> },
  { label: 'Rate Limits',     href: '/admin/rate-limits',      icon: <RiInboxLine      size={15} /> },
  { label: 'Launch Checklist', href: '/admin/launch-checklist', icon: <RiCheckboxLine  size={15} /> },
  { label: 'System',          href: '/admin/system',           icon: <RiServerLine     size={15} /> },
]

// ── Logo SVG (reused in desktop sidebar + mobile topbar + mobile drawer) ──────

function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="sb-grad-1" x1="16" y1="8" x2="40" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F97316"/>
          <stop offset="100%" stopColor="#EC4899"/>
        </linearGradient>
        <linearGradient id="sb-grad-2" x1="24" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488"/>
          <stop offset="100%" stopColor="#3B82F6"/>
        </linearGradient>
      </defs>
      <path d="M16 8C16 8 16 20 28 20C40 20 40 32 40 32C40 32 40 44 28 44C16 44 16 56 16 56" stroke="url(#sb-grad-1)" strokeWidth="7" strokeLinecap="round" fill="none"/>
      <path d="M48 8C48 8 48 20 36 20C24 20 24 32 24 32C24 32 24 44 36 44C48 44 48 56 48 56" stroke="url(#sb-grad-2)" strokeWidth="7" strokeLinecap="round" fill="none"/>
    </svg>
  )
}

// ── NavLink ───────────────────────────────────────────────────────────────────

function NavLink({ item, isActive, onClick }: { item: NavItem; isActive: boolean; onClick?: () => void }) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      {...(item.tourId ? { 'data-tour': item.tourId } : {})}
      className={[
        'group relative flex items-center gap-2.5 px-3 py-[7px] rounded-lg text-[13px] font-medium transition-all duration-100',
        isActive
          ? 'bg-[var(--sidebar-active)] text-[var(--sidebar-text-active)]'
          : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text-hover)]',
      ].join(' ')}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[18px] rounded-r bg-[var(--sidebar-accent)]" />
      )}
      <span className="flex-shrink-0 text-[var(--sidebar-accent)]">
        {item.icon}
      </span>
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge != null && item.badge > 0 && (
        <span
          className="flex-shrink-0 text-[10px] font-bold text-white leading-none px-1.5 py-[3px] rounded-full min-w-[18px] text-center"
          style={{ background: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)' }}
        >
          {item.badge > 99 ? '99+' : item.badge}
        </span>
      )}
    </Link>
  )
}

// ── User account menu ─────────────────────────────────────────────────────────

function UserAccountMenu({
  initials,
  tenantName,
  roleLabel,
  email,
  isFounder,
  onSignOut,
  onStartTour,
}: {
  initials: string
  tenantName: string
  roleLabel: string
  email: string
  isFounder: boolean
  onSignOut: () => void
  onStartTour?: () => void
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  return (
    <div className="relative px-3 py-3 border-t border-[var(--sidebar-border)]" ref={menuRef}>
      {/* Dropdown menu — opens upward */}
      {open && (
        <div className="absolute bottom-full left-3 right-3 mb-1 bg-surface rounded-xl border border-border-default shadow-lg overflow-hidden z-50">
          <div className="px-3 py-3 border-b border-border-subtle">
            <p className="text-[12px] font-medium text-text-primary truncate">{tenantName}</p>
            <p className="text-[10px] text-text-tertiary truncate mt-0.5">{email}</p>
          </div>
          <div className="py-1">
            {isFounder ? (
              <Link href="/settings/profile" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-[12px] text-text-secondary hover:bg-surface-sunken hover:text-text-primary transition-colors">
                <RiUserLine size={14} />
                Account Settings
              </Link>
            ) : (
              <>
                <Link href="/settings/profile" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-[12px] text-text-secondary hover:bg-surface-sunken hover:text-text-primary transition-colors">
                  <RiUserLine size={14} />
                  Account Settings
                </Link>
                <Link href="/settings/billing" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-[12px] text-text-secondary hover:bg-surface-sunken hover:text-text-primary transition-colors">
                  <RiSettings3Line size={14} />
                  Plans &amp; Billing
                </Link>
              </>
            )}
          </div>
          {onStartTour && (
            <div className="py-1 border-t border-border-subtle">
              <button onClick={() => { onStartTour(); setOpen(false) }} className="flex items-center gap-2.5 px-3 py-2 w-full text-left text-[12px] text-text-secondary hover:bg-surface-sunken hover:text-text-primary transition-colors">
                <RiLightbulbLine size={14} />
                Product tour
              </button>
            </div>
          )}
          <div className="py-1 border-t border-border-subtle">
            <button onClick={onSignOut} className="flex items-center gap-2.5 px-3 py-2 w-full text-left text-[12px] text-[var(--status-error)] hover:bg-red-50 transition-colors">
              <RiLogoutBoxRLine size={14} />
              Sign out
            </button>
          </div>
        </div>
      )}
      {/* Trigger */}
      <button
        data-tour="user-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 w-full px-2 py-1.5 rounded-xl hover:bg-[var(--sidebar-hover)] transition-colors text-left"
      >
        <div className="w-7 h-7 rounded-full bg-[var(--accent)] flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-medium text-[var(--sidebar-text-active)] truncate leading-none">{tenantName}</p>
          <p className="text-[10px] text-[var(--sidebar-text)] mt-0.5 leading-none truncate">{roleLabel}</p>
        </div>
        <RiArrowUpSLine
          size={14}
          className={`flex-shrink-0 text-[var(--sidebar-text)] transition-transform duration-150 ${open ? '' : 'rotate-180'}`}
        />
      </button>
    </div>
  )
}

// ── Shared nav panel (desktop sidebar + mobile drawer both use this) ──────────

function SidebarNav({
  role,
  isActive,
  pathname,
  startTour,
  user,
  initials,
  fullName,
  tenantName,
  signOut,
  onClose,
}: {
  role: string | null
  isActive: (href: string) => boolean
  pathname: string
  startTour: () => void
  user: { email: string } | null
  initials: string
  fullName: string | null
  tenantName: string
  signOut: () => void
  onClose?: () => void
}) {
  const { unreadCount: activityUnread } = useActivityUnread()
  const { unreadCount: docsUnread }     = useDocsUnread()

  function resolvedBadge(item: NavItem): number | undefined {
    if (item.href === '/flows')    return activityUnread || undefined
    if (item.href === '/records')  return docsUnread     || undefined
    return item.badge
  }

  return (
    <>
      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto space-y-4">
        {role === 'founder' ? (
          <>
            {adminNavItems.map((item) => (
              <NavLink key={item.href} item={item} isActive={isActive(item.href)} onClick={onClose} />
            ))}
          </>
        ) : (
          <>
            {mainNavItems
              .filter((item) => !item.adminOnly || role === 'admin')
              .map((item) => (
                <NavLink key={item.href} item={{ ...item, badge: resolvedBadge(item) }} isActive={isActive(item.href)} onClick={onClose} />
              ))}
          </>
        )}
      </nav>

      {/* Bottom nav — tenant-facing, hidden for founders */}
      {role !== 'founder' && (
        <div className="px-3 py-2 border-t border-[var(--sidebar-border)] space-y-4">
          {bottomNavItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={
                item.href === '/settings/profile'
                  ? pathname.startsWith('/settings')
                  : isActive(item.href)
              }
              onClick={onClose}
            />
          ))}
        </div>
      )}

      {/* User account menu */}
      {user && (
        <UserAccountMenu
          initials={initials}
          tenantName={fullName ?? tenantName}
          roleLabel={role === 'founder' ? 'Founder' : role === 'admin' ? 'Administrator' : 'Team member'}
          email={user.email}
          isFounder={role === 'founder'}
          onSignOut={() => { signOut(); window.location.href = '/login' }}
          onStartTour={role !== 'founder' ? () => { startTour(); onClose?.() } : undefined}
        />
      )}
    </>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────

export function Sidebar() {
  const pathname = usePathname()
  const { tenant, role, signOut, user, fullName } = useAuth()
  const { start: startTour } = useTour()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false) }, [pathname])

  if (pathname === '/onboarding') return null

  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard'
    if (href === '/records')   return pathname.startsWith('/records') || pathname.startsWith('/invoices') || pathname.startsWith('/docs')
    return pathname.startsWith(href)
  }

  const initials = tenant?.name
    ? tenant.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()
    : 'FS'

  const navProps = {
    role,
    isActive,
    pathname,
    startTour,
    user,
    initials,
    fullName,
    tenantName: tenant?.name ?? 'User',
    signOut,
  }

  return (
    <>
      {/* ── Desktop sidebar (md+) ───────────────────────────────────── */}
      <aside
        className="hidden md:flex fixed top-0 left-0 h-screen w-[200px] bg-[var(--sidebar-bg)] flex-col z-40"
        style={{ boxShadow: '1px 0 0 var(--border-subtle)' }}
      >
        {/* Workspace header */}
        <div className="px-4 pt-5 pb-3">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-[var(--sidebar-hover)] cursor-default transition-colors">
            <LogoMark size={24} />
            <div className="flex-1 min-w-0">
              <p className="text-[16px] font-bold text-[var(--sidebar-text-active)] truncate leading-none" style={{ letterSpacing: '-0.03em' }}>
                Flowerk.io
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-4 h-px bg-[var(--sidebar-border)] mb-3" />

        <SidebarNav {...navProps} />
      </aside>

      {/* ── Mobile topbar (< md) ────────────────────────────────────── */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-[var(--sidebar-bg)] flex items-center justify-between px-3"
        style={{ boxShadow: '0 1px 0 var(--border-subtle)' }}
      >
        {/* Left — hamburger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="flex items-center justify-center w-10 h-10 rounded-lg text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] transition-colors"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <RiCloseLine size={20} /> : <RiMenuLine size={20} />}
        </button>

        {/* Centre — logo + wordmark */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <LogoMark size={20} />
          <span className="text-[14px] font-bold text-[var(--sidebar-text-active)]" style={{ letterSpacing: '-0.03em' }}>
            Flowerk.io
          </span>
        </Link>

        {/* Right — user avatar */}
        <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0">
          {initials}
        </div>
      </div>

      {/* ── Mobile drawer backdrop ───────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile drawer ────────────────────────────────────────────── */}
      <div
        className={[
          'md:hidden fixed top-0 left-0 h-screen w-[280px] bg-[var(--sidebar-bg)] flex flex-col z-50',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        style={{
          boxShadow: mobileOpen ? '4px 0 20px rgba(0,0,0,0.12)' : '4px 0 20px rgba(0,0,0,0)',
          transition: 'transform 300ms ease-in-out, box-shadow 300ms ease-in-out',
        }}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-shrink-0">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-2 py-1">
            <LogoMark size={22} />
            <p className="text-[16px] font-bold text-[var(--sidebar-text-active)]" style={{ letterSpacing: '-0.03em' }}>
              Flowerk.io
            </p>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] transition-colors"
            aria-label="Close menu"
          >
            <RiCloseLine size={18} />
          </button>
        </div>

        {/* Divider */}
        <div className="mx-4 h-px bg-[var(--sidebar-border)] mb-3 flex-shrink-0" />

        <SidebarNav {...navProps} onClose={() => setMobileOpen(false)} />
      </div>
    </>
  )
}
