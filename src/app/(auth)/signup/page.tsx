'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { mockSignUp } from '@/lib/auth/mock'

// ── Dev hint: the magic verification code ────────────────────────────────────
const DEV_CODE = '777777'

// ── Email verification step ───────────────────────────────────────────────────
function VerifyEmailStep({
  email,
  onVerified,
}: {
  email: string
  onVerified: () => void
}) {
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState<string | null>(null)
  const [resent, setResent] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  function handleDigit(index: number, value: string) {
    const cleaned = value.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[index] = cleaned
    setDigits(next)
    setError(null)
    if (cleaned && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = [...digits]
    for (let i = 0; i < text.length; i++) next[i] = text[i]
    setDigits(next)
    inputRefs.current[Math.min(text.length, 5)]?.focus()
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const code = digits.join('')
    if (code.length < 6) {
      setError('Please enter the full 6-digit code.')
      return
    }
    if (code !== DEV_CODE) {
      setError('Incorrect code. Try 777777 in development.')
      setDigits(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
      return
    }
    onVerified()
  }

  function handleResend() {
    setResent(true)
    setDigits(['', '', '', '', '', ''])
    setError(null)
    inputRefs.current[0]?.focus()
    setTimeout(() => setResent(false), 4000)
  }

  const filled = digits.filter(Boolean).length

  return (
    <>
      {/* Icon */}
      <div className="flex justify-center mb-5">
        <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-accent">
            <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">Check your email</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          We sent a 6-digit verification code to
        </p>
        <p className="text-sm font-medium text-text-primary mt-0.5">{email}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* 6-digit input */}
        <div>
          <div className="flex gap-2 justify-center" onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={(e) => handleDigit(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={[
                  'w-11 h-12 text-center text-lg font-bold rounded-lg border transition-all',
                  'text-text-primary bg-surface',
                  'focus:outline-none focus:ring-2 focus:ring-accent/20',
                  d
                    ? 'border-accent bg-accent/5 text-accent'
                    : 'border-border-default',
                ].join(' ')}
              />
            ))}
          </div>
          <p className="text-center text-[11px] text-text-tertiary mt-2">
            {filled}/6 digits entered
          </p>
        </div>

        <button
          type="submit"
          disabled={filled < 6}
          className="flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Verify email
        </button>
      </form>

      <div className="mt-5 text-center space-y-2">
        <p className="text-sm text-text-secondary">
          Didn&apos;t receive it?{' '}
          <button
            type="button"
            onClick={handleResend}
            className="font-medium text-accent hover:text-accent-hover transition-colors"
          >
            {resent ? 'Sent ✓' : 'Resend code'}
          </button>
        </p>

        {/* Dev hint */}
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
          <span className="text-[11px] text-amber-700 font-medium">Dev: use code <strong>777777</strong></span>
        </div>
      </div>
    </>
  )
}

// ── Signup step ───────────────────────────────────────────────────────────────
export default function SignUpPage() {
  const router = useRouter()
  const [step, setStep] = useState<'signup' | 'verify'>('signup')
  const [pendingEmail, setPendingEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  // Called after form submission — store the new user, then show verify step
  function handleSignupSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setPending(true)

    const form = new FormData(e.currentTarget)
    const fullName    = (form.get('fullName')    as string).trim()
    const companyName = (form.get('companyName') as string).trim()
    const email       = (form.get('email')       as string).trim()
    const password    = (form.get('password')    as string)

    if (!fullName || !companyName || !email || !password) {
      setError('All fields are required.')
      setPending(false)
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      setPending(false)
      return
    }

    const result = mockSignUp(email, password, fullName, companyName)
    if (!result.user) {
      setError(result.error)
      setPending(false)
      return
    }

    // Account created — move to email verification
    setPendingEmail(email)
    setStep('verify')
    setPending(false)
  }

  // Called when the OTP is correct — send new users through onboarding
  function handleVerified() {
    router.push('/onboarding')
    router.refresh()
  }

  if (step === 'verify') {
    return <VerifyEmailStep email={pendingEmail} onVerified={handleVerified} />
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Start automating your workflows in minutes
        </p>
      </div>

      <form onSubmit={handleSignupSubmit} className="space-y-4" noValidate>
        {error && (
          <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-4 py-3">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        <div>
          <label htmlFor="fullName" className="block text-[13px] font-medium text-text-primary mb-1.5">
            Full name
          </label>
          <input
            id="fullName" name="fullName" type="text" autoComplete="name" required
            placeholder="Jane Smith"
            disabled={pending}
            className="block w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-50 transition-all"
          />
        </div>

        <div>
          <label htmlFor="companyName" className="block text-[13px] font-medium text-text-primary mb-1.5">
            Company name
          </label>
          <input
            id="companyName" name="companyName" type="text" autoComplete="organization" required
            placeholder="Acme Corp"
            disabled={pending}
            className="block w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-50 transition-all"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-[13px] font-medium text-text-primary mb-1.5">
            Work email
          </label>
          <input
            id="email" name="email" type="email" autoComplete="email" required
            placeholder="you@company.com"
            disabled={pending}
            className="block w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-50 transition-all"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-[13px] font-medium text-text-primary mb-1.5">
            Password
          </label>
          <input
            id="password" name="password" type="password" autoComplete="new-password" required minLength={6}
            placeholder="Min. 6 characters"
            disabled={pending}
            className="block w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-50 transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        >
          {pending ? (
            <>
              <svg className="mr-2 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Creating account…
            </>
          ) : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-accent hover:text-accent-hover transition-colors">
          Log in
        </Link>
      </p>
    </>
  )
}
