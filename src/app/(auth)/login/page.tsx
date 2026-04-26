'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { mockSignIn } from '@/lib/auth/mock'

// ── Google G icon ─────────────────────────────────────────────────────────────

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

// ── Persona switcher ──────────────────────────────────────────────────────────

interface PersonaAccount {
  label:    string
  email:    string
  password: string
  badge:    string
  signup?:  true
}

const PERSONAS: { group: string; accounts: PersonaAccount[] }[] = [
  {
    group: '🛡️ Founder Portal',
    accounts: [
      { label: 'Flowerk.io Founder', email: 'jenouchetv@gmail.com', password: 'founder123', badge: 'Founder' },
    ],
  },
  {
    group: '🏗️ Acme Contractor',
    accounts: [
      { label: 'Maria Garcia, Admin', email: 'admin@flowstate.test', password: 'admin123', badge: 'Admin' },
      { label: 'Dave Wilson, Staff',  email: 'staff@flowstate.test', password: 'staff123', badge: 'Staff' },
    ],
  },
  {
    group: '🏠 Bright Realty LLC',
    accounts: [
      { label: 'Priya Patel, Admin', email: 'admin@bright.test', password: 'bright123', badge: 'Admin' },
    ],
  },
  {
    group: '⚖️ Summit Legal',
    accounts: [
      { label: 'James Chen, Admin', email: 'admin@summit.test', password: 'summit123', badge: 'Admin' },
    ],
  },
  {
    group: '💰 Maple Financial',
    accounts: [
      { label: 'Sofia Morales, Admin', email: 'admin@maple.test', password: 'maple123', badge: 'Admin' },
    ],
  },
  {
    group: '🆕 Onboarding',
    accounts: [
      { label: 'New user, full signup flow', email: '', password: '', badge: 'New', signup: true },
    ],
  },
]

const BADGE_STYLES: Record<string, string> = {
  Founder: 'bg-teal-100 text-teal-700',
  Admin:   'bg-blue-100 text-blue-700',
  Staff:   'bg-stone-100 text-stone-600',
  New:     'bg-purple-100 text-purple-700',
}

function PersonaSwitcher({ onSelect }: { onSelect: (email: string, password: string) => void }) {
  const [open,     setOpen]     = useState(false)
  const [selected, setSelected] = useState<string | null>(null)

  function pick(account: PersonaAccount) {
    if (account.signup) {
      setOpen(false)
      window.location.href = '/signup'
      return
    }
    onSelect(account.email, account.password)
    setSelected(account.label)
    setOpen(false)
  }

  const allAccounts = PERSONAS.flatMap((g) => g.accounts)
  const current     = allAccounts.find((a) => a.label === selected)

  return (
    <div className="rounded-lg border border-border-subtle bg-surface-sunken p-4">
      <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-2.5">
        Dev, Switch Account
      </p>
      <div className="relative">
        {/* Trigger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 rounded-lg border border-border-default bg-surface px-3 py-2 text-left text-xs text-text-secondary hover:border-border-strong transition-colors"
        >
          <span className="flex items-center gap-2 min-w-0">
            {current ? (
              <>
                <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold flex-shrink-0 ${BADGE_STYLES[current.badge] ?? ''}`}>
                  {current.badge}
                </span>
                <span className="truncate text-text-primary font-medium">{current.label}</span>
              </>
            ) : (
              <span className="text-text-tertiary">Select a test persona…</span>
            )}
          </span>
          <svg
            width="12" height="12" viewBox="0 0 12 12"
            className={`flex-shrink-0 text-text-tertiary transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          >
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute z-50 mt-1.5 w-full rounded-lg border border-border-default bg-surface shadow-lg overflow-hidden">
            {PERSONAS.map((group) => (
              <div key={group.group}>
                <p className="px-3 pt-2 pb-0.5 text-[9px] font-bold text-text-tertiary uppercase tracking-widest select-none">
                  {group.group}
                </p>
                {group.accounts.map((account) => (
                  <button
                    key={account.label}
                    type="button"
                    onClick={() => pick(account)}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-surface-sunken transition-colors"
                  >
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold flex-shrink-0 ${BADGE_STYLES[account.badge] ?? ''}`}>
                      {account.badge}
                    </span>
                    <span className="text-[12px] font-medium text-text-primary truncate flex-shrink-0">{account.label}</span>
                    {account.signup ? (
                      <span className="text-[11px] text-purple-500 truncate">→ opens /signup</span>
                    ) : (
                      <span className="text-[11px] text-text-tertiary truncate">{account.email}</span>
                    )}
                  </button>
                ))}
                <div className="mx-3 h-px bg-border-subtle last:hidden" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const router = useRouter()
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [error,     setError]     = useState<string | null>(null)
  const [loading,   setLoading]   = useState(false)
  const [googleMsg, setGoogleMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const result = mockSignIn(email, password)

    if (!result.user) {
      setError(result.error)
      setLoading(false)
      return
    }

    // Trigger sign-out page animation before navigating
    const dest = result.user.role === 'founder' ? '/admin' : '/dashboard'
    const authPage = document.getElementById('auth-page')
    if (authPage) authPage.classList.add('auth-exiting')
    await new Promise((resolve) => setTimeout(resolve, 380))
    router.push(dest)
    router.refresh()
  }

  function handleGoogleSSO() {
    setGoogleMsg('Google SSO isn\'t connected in dev mode, use email/password below.')
    setTimeout(() => setGoogleMsg(null), 5000)
  }

  async function handlePersonaSelect(personaEmail: string, personaPassword: string) {
    setEmail(personaEmail)
    setPassword(personaPassword)
    setError(null)
    setLoading(true)
    const result = mockSignIn(personaEmail, personaPassword)
    if (!result.user) {
      setError(result.error)
      setLoading(false)
      return
    }
    const dest = result.user.role === 'founder' ? '/admin' : '/dashboard'
    const authPage = document.getElementById('auth-page')
    if (authPage) authPage.classList.add('auth-exiting')
    await new Promise((resolve) => setTimeout(resolve, 300))
    router.push(dest)
    router.refresh()
  }

  return (
    <>
      {/* Dev persona switcher — top of page */}
      <PersonaSwitcher onSelect={handlePersonaSelect} />

      <div className="mt-6 mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Sign in to your Flowerk.io account
        </p>
      </div>

      {/* Google SSO */}
      <button
        type="button"
        onClick={handleGoogleSSO}
        className="flex w-full items-center justify-center gap-3 rounded-lg border border-border-default bg-surface px-4 py-2.5 text-sm font-medium text-text-primary shadow-sm hover:bg-surface-sunken hover:border-border-strong transition-all"
      >
        <GoogleIcon />
        Continue with Google
      </button>
      {googleMsg && (
        <p className="mt-2 text-center text-[12px] text-text-tertiary animate-fade-in">
          {googleMsg}
        </p>
      )}

      {/* Divider */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-border-subtle" />
        <span className="text-[12px] text-text-tertiary">or</span>
        <div className="flex-1 h-px bg-border-subtle" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-4 py-3">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-[13px] font-medium text-text-primary mb-1.5"
          >
            Email address
          </label>
          <input
            id="email"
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

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="password"
              className="block text-[13px] font-medium text-text-primary"
            >
              Password
            </label>
            <Link
              href="/auth/reset-password"
              className="text-xs font-medium text-accent hover:text-accent-hover transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="block w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-50 transition-all"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          style={{ background: 'linear-gradient(135deg, #F97316 0%, #EC4899 50%, #3B82F6 100%)' }}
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
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-medium text-accent hover:text-accent-hover transition-colors">
          Sign up
        </Link>
      </p>

    </>
  )
}
