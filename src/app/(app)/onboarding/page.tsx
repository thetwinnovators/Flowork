'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/lib/auth/context'
import { updateMockTenant } from '@/lib/auth/mock'
import { SECTORS, type SectorKey } from '@/lib/sectors/config'
import { useTour } from '@/lib/tour/context'
import {
  RiArrowRightLine,
  RiArrowLeftLine,
  RiCheckLine,
  RiBuilding2Line,
  RiHome4Line,
  RiShieldLine,
  RiFlashlightLine,
  RiFileTextLine,
  RiMoneyDollarCircleLine,
  RiUserAddLine,
  RiBarChartLine,
  RiMailLine,
  RiNotification3Line,
  RiSettings4Line,
  RiCheckboxCircleLine,
  RiRocketLine,
  RiLayoutMasonryLine,
  RiDashboardLine,
  RiPlugLine,
  RiTimeLine,
  RiCloseLine,
  RiUpload2Line,
  RiCompass3Line,
  RiUserLine,
  RiPhoneLine,
  RiBriefcaseLine,
  RiShieldCheckLine,
  RiSmartphoneLine,
  RiDownloadLine,
} from '@remixicon/react'

// ── Data ──────────────────────────────────────────────────────────────────────

const SECTOR_CARDS: { value: SectorKey; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: 'construction', label: 'Construction & Trades', icon: <RiBuilding2Line size={20} />, desc: 'Permits, compliance, subcontractors' },
  { value: 'property',     label: 'Property Management',   icon: <RiHome4Line     size={20} />, desc: 'Leases, inspections, tenants' },
  { value: 'insurance',    label: 'Insurance & Broking',   icon: <RiShieldLine    size={20} />, desc: 'Renewals, intake, compliance' },
  { value: 'other',        label: 'Other / General',       icon: <RiFlashlightLine size={20} />, desc: 'Build custom flows from scratch' },
]

const TEAM_SIZES = ['Just me', '2–10', '11–50', '51–200', '200+']

const GOALS = [
  { id: 'permits',   icon: <RiBuilding2Line         size={18} />, label: 'Permit filing & renewals' },
  { id: 'docs',      icon: <RiFileTextLine          size={18} />, label: 'Document generation' },
  { id: 'invoices',  icon: <RiMoneyDollarCircleLine size={18} />, label: 'Invoice processing' },
  { id: 'intake',    icon: <RiUserAddLine           size={18} />, label: 'Client intake' },
  { id: 'reporting', icon: <RiBarChartLine          size={18} />, label: 'Compliance reporting' },
  { id: 'email',     icon: <RiMailLine              size={18} />, label: 'Email automation' },
  { id: 'notifs',    icon: <RiNotification3Line     size={18} />, label: 'Team notifications' },
  { id: 'custom',    icon: <RiSettings4Line         size={18} />, label: 'Custom workflows' },
]

const WIZARD_STEPS = ['Business', 'Goals', 'Plan', 'Profile', '2FA', 'Invite team']

const JOB_TITLES = [
  'Owner', 'Co-Owner', 'Operations Manager', 'Office Manager', 'Project Manager',
  'Site Supervisor', 'Estimator', 'Property Manager', 'Leasing Manager',
  'Account Manager', 'Sales Manager', 'Insurance Broker', 'Claims Manager',
  'Compliance Officer', 'Bookkeeper', 'Controller', 'Administrative Assistant',
  'Business Development Manager', 'Director of Operations',
]

const PLANS = [
  {
    id:         'free',
    name:       'Free',
    price:      '$0',
    period:     'forever',
    maxUsers:   1,
    usersLabel: 'Solo — 1 user only',
    flows:      '3 active flows',
    popular:    false,
    features:   ['Basic portal automation', 'Community support', '7-day run history'],
  },
  {
    id:         'pro',
    name:       'Pro',
    price:      '$49',
    period:     '/mo',
    maxUsers:   5,
    usersLabel: 'Up to 5 team members',
    flows:      '25 active flows',
    popular:    true,
    features:   ['All integrations', 'Email support', '30-day run history'],
  },
  {
    id:         'business',
    name:       'Business',
    price:      '$149',
    period:     '/mo',
    maxUsers:   25,
    usersLabel: 'Up to 25 team members',
    flows:      'Unlimited flows',
    popular:    false,
    features:   ['Priority support', 'Advanced analytics', 'Custom branding'],
  },
] as const

type PlanId = typeof PLANS[number]['id']

// ── Step components ───────────────────────────────────────────────────────────

function StepWelcome({ name, onNext }: { name: string; onNext: () => void }) {
  return (
    <div className="text-center space-y-6">
      <div className="flex justify-center">
        <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ob-lg1" x1="16" y1="8" x2="40" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F97316"/>
              <stop offset="100%" stopColor="#EC4899"/>
            </linearGradient>
            <linearGradient id="ob-lg2" x1="24" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0D9488"/>
              <stop offset="100%" stopColor="#3B82F6"/>
            </linearGradient>
          </defs>
          <path d="M16 8C16 8 16 20 28 20C40 20 40 32 40 32C40 32 40 44 28 44C16 44 16 56 16 56"
            stroke="url(#ob-lg1)" strokeWidth="7" strokeLinecap="round" fill="none"/>
          <path d="M48 8C48 8 48 20 36 20C24 20 24 32 24 32C24 32 24 44 36 44C48 44 48 56 48 56"
            stroke="url(#ob-lg2)" strokeWidth="7" strokeLinecap="round" fill="none"/>
        </svg>
      </div>

      <div>
        <h1 className="text-[26px] font-bold text-text-primary tracking-tight">
          Welcome{name ? `, ${name.split(' ')[0]}` : ''}!
        </h1>
        <p className="mt-2 text-[14px] text-text-secondary">
          Let&apos;s get your workspace set up in about 3 minutes.
        </p>
      </div>

      <div className="rounded-xl overflow-hidden border border-border-subtle shadow-sm">
        <Image
          src="/w1.png"
          alt="Flowerk.io workspace preview"
          width={560}
          height={320}
          className="w-full h-auto object-cover"
          priority
        />
      </div>

      <div className="bg-surface-sunken rounded-xl border border-border-subtle p-5 text-left space-y-3.5">
        {[
          { icon: <RiFlashlightLine size={15} />, text: 'Build automation flows without writing code' },
          { icon: <RiPlugLine        size={15} />, text: 'Connect your portals, tools & integrations' },
          { icon: <RiTimeLine        size={15} />, text: 'Track time saved and run history on the dashboard' },
        ].map((item) => (
          <div key={item.text} className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-md bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
              {item.icon}
            </span>
            <p className="text-[13px] text-text-secondary">{item.text}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="w-full flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-[14px] font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg transition-all"
        style={{ background: 'linear-gradient(45deg, #f97316, #d946ef, #14b8a6)' }}
      >
        Let&apos;s go
        <RiArrowRightLine size={15} />
      </button>
    </div>
  )
}

function StepBusiness({
  sector, setSector,
  teamSize, setTeamSize,
}: {
  sector: SectorKey; setSector: (v: SectorKey) => void
  teamSize: string; setTeamSize: (v: string) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Tell us about your business</h2>
        <p className="mt-1 text-[13px] text-text-secondary">We&apos;ll tailor your templates and terminology to your industry.</p>
      </div>

      <div>
        <label className="block text-[12px] font-medium text-text-secondary mb-2">Industry</label>
        <div className="grid grid-cols-1 gap-2.5">
          {SECTOR_CARDS.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setSector(s.value)}
              className={[
                'flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all',
                sector === s.value
                  ? 'border-orange-300 shadow-sm'
                  : 'border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200',
              ].join(' ')}
              style={sector === s.value
                ? { background: 'linear-gradient(135deg, rgba(249,115,22,0.07) 0%, rgba(236,72,153,0.07) 100%)' }
                : undefined}
            >
              <span className={`mt-0.5 flex-shrink-0 ${sector === s.value ? 'text-orange-500' : 'text-text-tertiary'}`}>{s.icon}</span>
              <div>
                <p className={`text-[12px] font-semibold ${sector === s.value ? 'text-orange-600' : 'text-text-primary'}`}>{s.label}</p>
                <p className="text-[11px] text-text-tertiary mt-0.5">{s.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-medium text-text-secondary mb-2">Team size</label>
        <div className="flex flex-wrap gap-2">
          {TEAM_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setTeamSize(size)}
              className={[
                'rounded-lg border px-3.5 py-2 text-[13px] font-medium transition-all',
                teamSize === size
                  ? 'border-accent bg-accent/5 text-accent shadow-sm'
                  : 'border-border-default bg-surface text-text-secondary hover:bg-teal-50 hover:border-teal-200',
              ].join(' ')}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function StepGoals({ goals, setGoals }: { goals: Set<string>; setGoals: (v: Set<string>) => void }) {
  function toggle(id: string) {
    const next = new Set(goals)
    next.has(id) ? next.delete(id) : next.add(id)
    setGoals(next)
  }
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">What will you automate?</h2>
        <p className="mt-1 text-[13px] text-text-secondary">Select all that apply — we&apos;ll surface the right templates.</p>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-text-tertiary">{goals.size} selected</span>
        <button
          type="button"
          onClick={() => setGoals(goals.size === GOALS.length ? new Set() : new Set(GOALS.map((g) => g.id)))}
          className="text-[12px] font-medium text-accent hover:text-accent-hover transition-colors"
        >
          {goals.size === GOALS.length ? 'Deselect all' : 'Select all'}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2.5">
        {GOALS.map((goal) => {
          const active = goals.has(goal.id)
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => toggle(goal.id)}
              className={[
                'flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all',
                active
                  ? 'border-accent bg-accent/5 shadow-sm'
                  : 'border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200',
              ].join(' ')}
            >
              <span className={active ? 'text-accent flex-shrink-0' : 'text-text-tertiary flex-shrink-0'}>{goal.icon}</span>
              <span className={`text-[13px] font-medium flex-1 ${active ? 'text-accent' : 'text-text-primary'}`}>{goal.label}</span>
              {active && <RiCheckLine size={13} className="ml-auto text-accent flex-shrink-0" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function StepPlan({ plan, setPlan }: { plan: PlanId; setPlan: (v: PlanId) => void }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Choose your plan</h2>
        <p className="mt-1 text-[13px] text-text-secondary">You can upgrade or downgrade at any time from Settings → Billing.</p>
      </div>
      <div className="space-y-3">
        {PLANS.map((p) => {
          const selected = plan === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlan(p.id)}
              className={[
                'w-full flex items-start gap-4 rounded-xl border p-4 text-left transition-all relative',
                selected
                  ? 'border-orange-300 shadow-sm'
                  : 'border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200',
              ].join(' ')}
              style={selected ? { background: 'linear-gradient(135deg, rgba(249,115,22,0.08) 0%, rgba(236,72,153,0.07) 50%, rgba(13,148,136,0.07) 100%)' } : undefined}
            >
              {p.popular && (
                <span className="absolute top-3.5 right-3.5 text-[10px] font-semibold bg-accent text-white px-2 py-0.5 rounded-full">
                  Popular
                </span>
              )}
              {/* Radio indicator */}
              <div className={[
                'mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all',
                selected ? 'border-accent' : 'border-border-strong',
              ].join(' ')}>
                {selected && <div className="w-2 h-2 rounded-full bg-accent" />}
              </div>
              {/* Plan details */}
              <div className="flex-1 min-w-0 pr-12">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className={`text-[15px] font-bold ${selected ? 'text-accent' : 'text-text-primary'}`}>{p.name}</span>
                  <span className="text-[14px] font-semibold text-text-primary">{p.price}</span>
                  <span className="text-[11px] text-text-tertiary">{p.period}</span>
                </div>
                <p className="text-[12px] text-text-secondary mt-0.5">{p.usersLabel} · {p.flows}</p>
                <ul className="mt-2 space-y-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-1.5 text-[11px] text-text-tertiary">
                      <RiCheckLine size={11} className="text-accent flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          )
        })}
      </div>
      <p className="text-[11px] text-text-tertiary text-center">Free plan requires no credit card. Paid plans billed monthly, cancel anytime.</p>
    </div>
  )
}

// ── Mock QR code SVG ─────────────────────────────────────────────────────────

function MockQRCode() {
  const N = 21; const C = 7
  const grid: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false))
  // Finder patterns (top-left, top-right, bottom-left)
  const finder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++)
      grid[r0 + r][c0 + c] = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)
  }
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0)
  // Timing
  for (let i = 8; i < N - 8; i++) { grid[6][i] = i % 2 === 0; grid[i][6] = i % 2 === 0 }
  // Data fill
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
    if (!grid[r][c] && !(r < 9 && c < 9) && !(r < 9 && c >= N - 8) && !(r >= N - 8 && c < 9))
      grid[r][c] = ((r * 31 + c * 17 + r * c) % 5) < 2
  return (
    <svg width={N * C} height={N * C} viewBox={`0 0 ${N * C} ${N * C}`} className="mx-auto rounded">
      <rect width={N * C} height={N * C} fill="white" />
      {grid.flatMap((row, r) => row.map((on, c) =>
        on ? <rect key={`${r}-${c}`} x={c * C} y={r * C} width={C} height={C} fill="#0f172a" /> : null
      ))}
    </svg>
  )
}

// ── Profile step ─────────────────────────────────────────────────────────────

function StepProfile({
  displayName, setDisplayName,
  jobTitle,    setJobTitle,
  phone,       setPhone,
  email,
}: {
  displayName: string; setDisplayName: (v: string) => void
  jobTitle:    string; setJobTitle:    (v: string) => void
  phone:       string; setPhone:       (v: string) => void
  email:       string
}) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [jobSuggestions, setJobSuggestions] = useState<string[]>([])

  function handleJobTitleChange(v: string) {
    setJobTitle(v)
    const q = v.trim().toLowerCase()
    setJobSuggestions(q.length === 0 ? [] : JOB_TITLES.filter(t => t.toLowerCase().includes(q)))
  }
  const photoRef = useRef<HTMLInputElement>(null)

  const initials = displayName.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setPhotoUrl(url)
    e.target.value = ''
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Set up your profile</h2>
        <p className="mt-1 text-[13px] text-text-secondary">This is how your teammates will see you in Flowerk.io.</p>
      </div>

      {/* Avatar + upload */}
      <div className="flex flex-col items-center gap-3">
        <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
        <div
          className="relative group cursor-pointer"
          onClick={() => photoRef.current?.click()}
        >
          {/* Avatar circle */}
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Profile photo"
              className="w-20 h-20 rounded-full object-cover shadow-md ring-2 ring-accent/20"
            />
          ) : (
            <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-[26px] font-bold select-none shadow-md"
              style={{ background: 'linear-gradient(135deg, #F97316 0%, #EC4899 100%)' }}>
              {initials}
            </div>
          )}
          {/* Hover overlay */}
          <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <RiUpload2Line size={18} className="text-white" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => photoRef.current?.click()}
            className="text-[12px] font-medium text-accent hover:text-accent-hover transition-colors"
          >
            Upload photo
          </button>
          {photoUrl && (
            <>
              <span className="text-text-tertiary text-[11px]">·</span>
              <button
                type="button"
                onClick={() => setPhotoUrl(null)}
                className="text-[12px] text-text-tertiary hover:text-[var(--status-error)] transition-colors"
              >
                Remove
              </button>
            </>
          )}
        </div>
        <p className="text-[11px] text-text-tertiary -mt-1">JPG, PNG or GIF · Max 5 MB</p>
      </div>

      {/* Display name */}
      <div>
        <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
          Display name
        </label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Enter a name"
          className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
        />
      </div>

      {/* Email — read-only */}
      <div>
        <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
          Email address
        </label>
        <div className="relative">
          <RiMailLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
          <input
            type="email"
            value={email}
            readOnly
            className="w-full rounded-lg border border-border-subtle bg-surface-sunken pl-9 pr-10 py-2.5 text-sm text-text-secondary outline-none cursor-default select-all"
          />
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-text-tertiary bg-border-subtle px-1.5 py-0.5 rounded">
            locked
          </span>
        </div>
        <p className="mt-1 text-[11px] text-text-tertiary">To change your email, go to Settings → Profile.</p>
      </div>

      {/* Job title */}
      <div>
        <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
          Job title <span className="text-text-tertiary font-normal">(optional)</span>
        </label>
        <div className="relative">
          <RiBriefcaseLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
          <input
            type="text"
            value={jobTitle}
            onChange={(e) => handleJobTitleChange(e.target.value)}
            onBlur={() => setTimeout(() => setJobSuggestions([]), 150)}
            placeholder="Enter job title"
            className="w-full rounded-lg border border-border-default bg-surface pl-9 pr-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
          />
          {jobSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-surface rounded-lg border border-border-default shadow-lg z-20 overflow-hidden">
              {jobSuggestions.map((title) => (
                <button
                  key={title}
                  type="button"
                  onMouseDown={() => { setJobTitle(title); setJobSuggestions([]) }}
                  className="w-full px-3.5 py-2 text-[13px] text-text-primary text-left hover:bg-teal-50 transition-colors"
                >
                  {title}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Phone */}
      <div>
        <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
          Phone number <span className="text-text-tertiary font-normal">(optional)</span>
        </label>
        <div className="relative">
          <RiPhoneLine size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 000-0000"
            className="w-full rounded-lg border border-border-default bg-surface pl-9 pr-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
          />
        </div>
      </div>
    </div>
  )
}

// ── 2FA step ─────────────────────────────────────────────────────────────────

const DEV_2FA_CODE = '123456'

function StepTwoFactor({
  enabled,    setEnabled,
}: {
  enabled: boolean | null; setEnabled: (v: boolean) => void
}) {
  const [digits,   setDigits]   = useState(['', '', '', '', '', ''])
  const [verified, setVerified] = useState(false)
  const [err,      setErr]      = useState('')
  const [copied,   setCopied]   = useState(false)

  function copySecret() {
    navigator.clipboard.writeText('JBSWY3DPEHPK3PXP').then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  function handleDigit(i: number, val: string) {
    const c = val.replace(/\D/g, '').slice(-1)
    const next = [...digits]; next[i] = c; setDigits(next); setErr('')
    if (c && i < 5) inputRefs.current[i + 1]?.focus()
  }
  function handleKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputRefs.current[i - 1]?.focus()
  }
  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = [...digits]; for (let i = 0; i < text.length; i++) next[i] = text[i]
    setDigits(next); inputRefs.current[Math.min(text.length, 5)]?.focus()
  }
  function verify() {
    if (digits.join('') === DEV_2FA_CODE) { setVerified(true); setErr('') }
    else { setErr('Incorrect code. Try 123456 in dev.'); setDigits(['', '', '', '', '', '']); inputRefs.current[0]?.focus() }
  }
  const filled = digits.filter(Boolean).length

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Add a second lock to your account</h2>
        <p className="mt-1 text-[13px] text-text-secondary">
          Two-factor authentication (2FA) means you&apos;ll need your phone to sign in — even if someone steals your password.
        </p>
      </div>

      {/* Enable card */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => setEnabled(true)}
          className={[
            'w-full flex items-start gap-3.5 rounded-xl border p-4 text-left transition-all',
            enabled === true
              ? 'border-accent bg-accent/5 shadow-sm'
              : 'border-border-default bg-surface hover:bg-teal-50 hover:border-teal-200',
          ].join(' ')}
        >
          <div className={[
            'mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all',
            enabled === true ? 'border-accent' : 'border-border-strong',
          ].join(' ')}>
            {enabled === true && <div className="w-2 h-2 rounded-full bg-accent" />}
          </div>
          <span className={`flex-shrink-0 mt-0.5 ${enabled === true ? 'text-accent' : 'text-text-tertiary'}`}>
            <RiShieldCheckLine size={20} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[13px] font-semibold ${enabled === true ? 'text-accent' : 'text-text-primary'}`}>
                Yes, protect my account
              </span>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-accent/10 text-accent">Recommended</span>
            </div>
            <p className="text-[12px] text-text-tertiary mt-0.5 leading-relaxed">
              Each time you sign in, you&apos;ll enter a 6-digit code from your phone. Takes 30 seconds to set up.
            </p>
          </div>
        </button>
      </div>

      {/* Enable flow */}
      {enabled === true && !verified && (
        <div className="space-y-4">
          <div className="rounded-xl border border-border-default bg-surface-sunken p-4 space-y-4">
            {/* Step 1 */}
            <div className="space-y-2">
              <div className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">1</div>
              <div>
                <p className="text-[12px] font-semibold text-text-primary mb-0.5">Download an authenticator app</p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {['Google Authenticator', 'Authy', '1Password'].map((app) => (
                    <span key={app} className="inline-flex items-center gap-1.5 text-[11px] font-medium bg-surface border border-border-default rounded-full px-2.5 py-1 text-text-secondary">
                      <RiSmartphoneLine size={11} />
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="space-y-2">
              <div className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">2</div>
              <div className="flex-1">

                {/* Desktop — scan QR code */}
                <div className="hidden sm:block">
                  <p className="text-[12px] font-semibold text-text-primary mb-2">Scan this QR code</p>
                  <div className="inline-block p-3 bg-white rounded-xl border border-border-default shadow-sm">
                    <MockQRCode />
                  </div>
                  <p className="text-[10px] text-text-tertiary mt-1.5">
                    Or enter code manually: <code className="font-mono bg-surface border border-border-subtle rounded px-1 py-0.5 text-[10px]">JBSWY3DPEHPK3PXP</code>
                  </p>
                </div>

                {/* Mobile — can't scan own screen, show manual key */}
                <div className="sm:hidden">
                  <p className="text-[12px] font-semibold text-text-primary mb-1">Copy this key into your app</p>
                  <p className="text-[11px] text-text-tertiary mb-2.5 leading-relaxed">
                    Open your authenticator app, tap <strong>Add account → Enter a setup key</strong>, then paste this code:
                  </p>
                  <div className="flex items-center gap-2 bg-surface border border-border-default rounded-xl px-3 py-2.5">
                    <code className="font-mono text-[13px] font-semibold text-text-primary flex-1 tracking-wider">
                      JBSWY3D PEHPK3PXP
                    </code>
                    <button
                      type="button"
                      onClick={copySecret}
                      className="flex-shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all"
                      style={copied ? { background: 'var(--status-success-bg)', color: 'var(--status-success)' } : { background: 'var(--accent-light)', color: 'var(--accent)' }}
                    >
                      {copied ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="text-[10px] text-text-tertiary mt-1.5">
                    Account name: <span className="font-medium">Flowerk.io</span>
                  </p>
                </div>

              </div>
            </div>

            {/* Step 3 */}
            <div className="space-y-2">
              <div className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">3</div>
              <div className="flex-1">
                <p className="text-[12px] font-semibold text-text-primary mb-2">Enter the 6-digit code to verify</p>
                {err && <p className="text-[11px] text-[var(--status-error)] mb-2">{err}</p>}
                <div className="flex flex-col gap-2">
                  {/* OTP digits — fluid, fill available width */}
                  <div className="flex gap-1.5" onPaste={handlePaste}>
                    {digits.map((d, i) => (
                      <input
                        key={i}
                        ref={(el) => { inputRefs.current[i] = el }}
                        type="text" inputMode="numeric" maxLength={1} value={d}
                        onChange={(e) => handleDigit(i, e.target.value)}
                        onKeyDown={(e) => handleKey(i, e)}
                        className={[
                          'flex-1 min-w-0 h-11 text-center text-[16px] font-bold rounded-lg border transition-all',
                          'bg-surface text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/20',
                          d ? 'border-accent bg-accent/5 text-accent' : 'border-border-default',
                        ].join(' ')}
                      />
                    ))}
                  </div>
                  {/* Verify button — full width below inputs */}
                  <button
                    type="button"
                    onClick={verify}
                    disabled={filled < 6}
                    className="w-full rounded-lg bg-accent py-2.5 text-[13px] font-semibold text-white hover:bg-accent-hover disabled:opacity-40 transition-all"
                  >
                    Verify
                  </button>
                </div>
                <p className="text-[10px] text-amber-600 mt-1.5">Dev: use code <strong>123456</strong></p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Verified state */}
      {enabled === true && verified && (
        <div className="flex items-center gap-3 rounded-xl bg-[var(--status-success)]/10 border border-[var(--status-success)]/30 px-4 py-3">
          <RiShieldCheckLine size={18} className="text-[var(--status-success)] flex-shrink-0" />
          <div>
            <p className="text-[13px] font-semibold text-text-primary">2FA enabled successfully</p>
            <p className="text-[11px] text-text-tertiary">Your account is now protected with two-factor authentication.</p>
          </div>
        </div>
      )}

      {/* Skip notice */}
      {enabled === false && (
        <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-1.5" />
          <p className="text-[12px] text-amber-800">
            You can enable 2FA at any time from <strong>Settings → Security</strong>.
          </p>
        </div>
      )}

      {enabled === null && (
        <p className="text-center text-[12px] text-text-tertiary">Choose an option above to continue.</p>
      )}
    </div>
  )
}

function StepInvite({ invites, setInvites, maxUsers }: { invites: string[]; setInvites: (v: string[]) => void; maxUsers: number }) {
  const [email,     setEmail]     = useState('')
  const [error,     setError]     = useState('')
  const [uploadMsg, setUploadMsg] = useState<{ count: number; skipped: number } | null>(null)
  const [dragging,  setDragging]  = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function processFile(file: File) {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g
      const found = [...new Set((text.match(EMAIL_RE) ?? []).map((e) => e.toLowerCase()))]
      const fresh = found.filter((e) => !invites.includes(e))
      setInvites([...invites, ...fresh])
      setUploadMsg({ count: fresh.length, skipped: found.length - fresh.length })
      setTimeout(() => setUploadMsg(null), 4000)
    }
    reader.readAsText(file)
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) processFile(file)
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  function add() {
    const parts = email.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
    if (!parts.length) return
    const invalid = parts.find((e) => !/^[^@]+@[^@]+\.[^@]+$/.test(e))
    if (invalid) { setError(`"${invalid}" is not a valid email address.`); return }
    const fresh = parts.filter((e) => !invites.includes(e))
    if (!fresh.length) { setError('All emails already added.'); return }
    setInvites([...invites, ...fresh])
    setEmail('')
    setError('')
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Invite your team</h2>
        <p className="mt-1 text-[13px] text-text-secondary">
          Add colleagues who&apos;ll use Flowerk.io with you. You can always do this later in Settings → Team.
        </p>
      </div>

      {/* Plan seat limit hint */}
      {maxUsers === 1 ? (
        <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-1.5" />
          <p className="text-[12px] text-amber-800">
            Your <strong>Free plan</strong> is solo — 1 user only. Upgrade to Pro or Business in Settings to add team members.
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg bg-accent/5 border border-accent/20 px-4 py-2.5">
          <RiCheckLine size={13} className="text-accent flex-shrink-0" />
          <p className="text-[12px] text-text-secondary">
            Your plan supports <strong className="text-text-primary">up to {maxUsers} team members</strong>.
          </p>
        </div>
      )}

      {/* Email input row */}
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError('') }}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder="colleague@company.com, another@company.com"
          className="flex-1 rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
        />
        <button
          type="button"
          onClick={add}
          disabled={!email.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <RiUserAddLine size={14} />
          Add
        </button>
      </div>
      {error && <p className="text-[12px] text-[var(--status-error)] -mt-2">{error}</p>}

      {/* Drag-and-drop / click-to-upload zone */}
      <input ref={fileRef} type="file" accept=".csv,.txt,.tsv" className="hidden" onChange={handleFile} />
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragEnter={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={[
          'w-full flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 cursor-pointer transition-all',
          dragging
            ? 'border-accent bg-accent/5 scale-[1.01]'
            : 'border-border-default bg-surface-sunken hover:border-accent hover:bg-accent/5',
        ].join(' ')}
      >
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${dragging ? 'bg-accent text-white' : 'bg-surface border border-border-default text-text-tertiary'}`}>
          <RiUpload2Line size={16} />
        </div>
        <p className={`text-[13px] font-medium transition-colors ${dragging ? 'text-accent' : 'text-text-secondary'}`}>
          {dragging ? 'Drop your file here' : 'Drag & drop a file, or click to browse'}
        </p>
        <p className="text-[11px] text-text-tertiary">CSV, TXT or TSV — any file with email addresses</p>
      </div>
      {uploadMsg && (
        <p className="text-[12px] text-[var(--status-success)] -mt-2">
          ✓ Added {uploadMsg.count} email{uploadMsg.count !== 1 ? 's' : ''}
          {uploadMsg.skipped > 0 ? ` — ${uploadMsg.skipped} duplicate${uploadMsg.skipped !== 1 ? 's' : ''} skipped` : ''}.
        </p>
      )}

      {/* Pending list */}
      {invites.length > 0 ? (
        <div className="space-y-2">
          {invites.map((inv) => (
            <div key={inv} className="flex items-center justify-between gap-3 rounded-lg bg-teal-50/60 border border-teal-200/70 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-surface border border-dashed border-border-default flex items-center justify-center flex-shrink-0">
                  <RiMailLine size={12} className="text-text-tertiary" />
                </div>
                <span className="text-[13px] text-text-primary truncate">{inv}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] font-medium bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-full">Pending</span>
                <button
                  type="button"
                  onClick={() => setInvites(invites.filter((e) => e !== inv))}
                  className="w-5 h-5 rounded flex items-center justify-center text-text-tertiary hover:text-[var(--status-error)] hover:bg-red-50 transition-colors"
                >
                  <RiCloseLine size={13} />
                </button>
              </div>
            </div>
          ))}
          <p className="text-[11px] text-text-tertiary">They&apos;ll receive an invite email once your workspace is fully set up.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border-default bg-surface-sunken px-5 py-6 text-center">
          <RiUserAddLine size={20} className="mx-auto mb-2 text-text-tertiary" />
          <p className="text-[13px] text-text-secondary font-medium">No teammates added yet</p>
          <p className="text-[12px] text-text-tertiary mt-0.5">That&apos;s fine — you can invite people any time from Settings → Team.</p>
        </div>
      )}
    </div>
  )
}

function StepDone({ name, onBack, backLabel, onDashboard, onCreateFlow, onTemplates, onTour }: {
  name: string
  onBack: () => void
  backLabel: string
  onDashboard: () => void
  onCreateFlow: () => void
  onTemplates: () => void
  onTour: () => void
}) {
  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors"
      >
        <RiArrowLeftLine size={14} />
        {backLabel}
      </button>

      <div className="text-center space-y-6">

      <div>
        <h2 className="text-[32px] font-bold text-text-primary tracking-tight">
          You&apos;re all set{name ? `, ${name.split(' ')[0]}` : ''}! 🎉
        </h2>
        <p className="mt-1.5 text-[13px] text-text-secondary">Your Flowerk.io workspace is ready. Here&apos;s what to do next:</p>
      </div>
      <div className="rounded-xl overflow-hidden border border-border-subtle shadow-sm">
        <Image
          src="/w3.png"
          alt="Flowerk.io workspace ready"
          width={560}
          height={320}
          className="w-full h-auto object-cover"
        />
      </div>
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onCreateFlow}
          className="w-full flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-4 text-left text-white shadow-md hover:brightness-110 transition-all"
        >
          <div className="flex items-center gap-3">
            <RiRocketLine size={18} />
            <div>
              <p className="text-[13px] font-semibold">Create your first flow</p>
              <p className="text-[11px] text-white/80">Build an automation from scratch</p>
            </div>
          </div>
          <RiArrowRightLine size={15} className="opacity-80 flex-shrink-0" />
        </button>
        <button
          type="button"
          onClick={onTemplates}
          className="w-full flex items-center justify-between gap-3 rounded-xl border border-border-default bg-surface px-5 py-4 text-left hover:bg-teal-50 hover:border-teal-200 transition-all"
        >
          <div className="flex items-center gap-3 text-text-primary">
            <RiLayoutMasonryLine size={18} className="text-text-tertiary flex-shrink-0" />
            <div>
              <p className="text-[13px] font-semibold">Browse templates</p>
              <p className="text-[11px] text-text-tertiary">Start from a pre-built workflow</p>
            </div>
          </div>
          <RiArrowRightLine size={15} className="text-text-tertiary flex-shrink-0" />
        </button>
        <button
          type="button"
          onClick={onDashboard}
          className="w-full flex items-center justify-between gap-3 rounded-xl border border-border-default bg-surface px-5 py-4 text-left hover:bg-teal-50 hover:border-teal-200 transition-all"
        >
          <div className="flex items-center gap-3 text-text-primary">
            <RiDashboardLine size={18} className="text-text-tertiary flex-shrink-0" />
            <div>
              <p className="text-[13px] font-semibold">Go to dashboard</p>
              <p className="text-[11px] text-text-tertiary">See your workspace overview</p>
            </div>
          </div>
          <RiArrowRightLine size={15} className="text-text-tertiary flex-shrink-0" />
        </button>
      </div>

      {/* Tour divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-border-subtle" />
        <span className="text-[11px] text-text-tertiary">or</span>
        <div className="flex-1 h-px bg-border-subtle" />
      </div>

      {/* Tour CTA */}
      <button
        type="button"
        onClick={onTour}
        className="w-full flex items-center justify-center gap-2.5 rounded-xl border-2 border-dashed border-accent/40 bg-accent/5 px-5 py-3.5 text-left hover:bg-accent/10 hover:border-accent/60 transition-all"
      >
        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
          <RiCompass3Line size={16} className="text-accent" />
        </div>
        <div className="flex-1 text-left">
          <p className="text-[13px] font-semibold text-accent">Take a guided tour</p>
          <p className="text-[11px] text-text-tertiary">6-step walkthrough of your workspace</p>
        </div>
        <RiArrowRightLine size={14} className="text-accent/60 flex-shrink-0" />
      </button>

      </div>
    </div>
  )
}

// ── Main wizard ───────────────────────────────────────────────────────────────

// ── Neural topology helper ────────────────────────────────────────────────────
function neuralPath(bp: number[][], s: number, cx: number, cy: number): string {
  const pts = bp.map(([x, y]) => [cx + x * s, cy + y * s])
  const n = pts.length
  let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let j = 0; j < n; j++) {
    const p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d + ' Z'
}

const NP_LEFT_OUTER  = [[0,-300],[200,-240],[250,20],[200,280],[20,320],[-180,250],[-250,0],[-150,-280]]
const NP_LEFT_INNER  = [[30,-260],[240,-160],[280,60],[190,270],[0,300],[-170,240],[-270,20],[-200,-200]]
const NP_RIGHT_OUTER = [[0,-300],[-200,-240],[-250,20],[-200,280],[-20,320],[180,250],[250,0],[150,-280]]
const NP_RIGHT_INNER = [[-30,-260],[-240,-160],[-280,60],[-190,270],[0,300],[170,240],[270,20],[200,-200]]
const NP_CEREB       = [[0,-120],[120,-80],[170,0],[120,90],[0,130],[-120,90],[-170,0],[-120,-80]]

export default function OnboardingPage() {
  const router                     = useRouter()
  const { fullName, tenant, user } = useAuth()

  const [step,        setStep]        = useState(0)
  const [companyName, setCompanyName] = useState(tenant?.name ?? '')
  const [sector,      setSector]      = useState<SectorKey>('other')
  const [teamSize,    setTeamSize]    = useState('')
  const [goals,       setGoals]       = useState<Set<string>>(new Set())
  const [plan,        setPlan]        = useState<PlanId>('free')
  const [displayName, setDisplayName] = useState(fullName ?? '')
  const [jobTitle,    setJobTitle]    = useState('')
  const [phone,       setPhone]       = useState('')
  const [twoFA,       setTwoFA]       = useState<boolean | null>(null)
  const [invites,     setInvites]     = useState<string[]>([])
  const { start: startTour }          = useTour()

  // Pre-populate display name once auth data loads (fullName is null on first render)
  useEffect(() => {
    if (fullName && !displayName) setDisplayName(fullName)
  }, [fullName])

  const selectedPlan = PLANS.find((p) => p.id === plan) ?? PLANS[0]

  function handleNext() {
    // After invite step → done
    if (step === 6) {
      updateMockTenant({ name: companyName.trim() || tenant?.name, sector })
      setStep(7)
      return
    }
    // After 2FA → skip invite if free
    if (step === 5 && plan === 'free') {
      updateMockTenant({ name: companyName.trim() || tenant?.name, sector })
      setStep(7)
      return
    }
    setStep((s) => s + 1)
  }

  function canAdvance() {
    if (step === 1) return !!teamSize
    if (step === 5) return twoFA === true         // Continue only after selecting enable; Skip handles the other path
    return true
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10" style={{ background: 'linear-gradient(150deg, #C5EBEA 0%, #F6F3EF 100%)' }}>

      <div className="w-full max-w-xl">
        {/* Card */}
        <div className="bg-surface rounded-2xl border border-border-default shadow-[0_4px_24px_rgba(0,0,0,0.07)] overflow-hidden flex flex-col" style={{ maxHeight: 'calc(100dvh - 5rem)' }}>

          {/* Progress bar — steps 1–6 */}
          {step > 0 && step < 7 && (
            <div className="px-5 pt-5 pb-0 sm:px-8 sm:pt-6">
              <div className="flex items-center gap-2 mb-1.5">
                {WIZARD_STEPS.map((label, i) => (
                  <div key={label} className="flex-1">
                    <div
                      className={[
                        'h-1.5 rounded-full transition-all duration-300',
                        i + 1 <  step ? 'bg-accent' :
                        i + 1 === step ? '' :
                                          'bg-border-default',
                      ].join(' ')}
                      style={i + 1 === step ? { background: 'linear-gradient(90deg, #F97316, #EC4899)' } : undefined}
                    />
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-text-tertiary">
                Step {step} of {WIZARD_STEPS.length} — {WIZARD_STEPS[step - 1]}
              </p>
            </div>
          )}

          {/* Content — scrolls when taller than viewport */}
          <div className="px-5 py-6 sm:px-8 sm:py-8 overflow-y-auto flex-1">
            {step === 0 && <StepWelcome name={fullName ?? ''} onNext={handleNext} />}
            {step === 1 && (
              <StepBusiness
                sector={sector}           setSector={setSector}
                teamSize={teamSize}       setTeamSize={setTeamSize}
              />
            )}
            {step === 2 && <StepGoals goals={goals} setGoals={setGoals} />}
            {step === 3 && <StepPlan plan={plan} setPlan={setPlan} />}
            {step === 4 && (
              <StepProfile
                displayName={displayName} setDisplayName={setDisplayName}
                jobTitle={jobTitle}       setJobTitle={setJobTitle}
                phone={phone}             setPhone={setPhone}
                email={user?.email ?? ''}
              />
            )}
            {step === 5 && <StepTwoFactor enabled={twoFA} setEnabled={setTwoFA} />}
            {step === 6 && <StepInvite invites={invites} setInvites={setInvites} maxUsers={selectedPlan.maxUsers} />}
            {step === 7 && (
              <StepDone
                name={displayName || fullName || ''}
                onBack={() => setStep(plan === 'free' ? 5 : 6)}
                backLabel={plan === 'free' ? 'Back to 2FA setup' : 'Back to invite team'}
                onDashboard={() => router.push('/dashboard')}
                onCreateFlow={() => router.push('/flows/new')}
                onTemplates={() => router.push('/templates')}
                onTour={() => { startTour(); router.push('/dashboard') }}
              />
            )}
          </div>

          {/* Footer nav — steps 1–6 */}
          {step > 0 && step < 7 && (
            <div className="px-5 pb-6 pt-4 sm:px-8 sm:pb-7 sm:pt-5 border-t border-border-subtle flex items-center justify-between gap-4 flex-shrink-0 bg-surface">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                <RiArrowLeftLine size={14} /> Back
              </button>
              <div className="flex items-center gap-3">
                {step >= 2 && step < 7 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 5) setTwoFA(false)
                      handleNext()
                    }}
                    className="text-[13px] font-medium text-text-tertiary hover:text-text-secondary transition-colors"
                  >
                    Skip
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canAdvance()}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {step === 6 ? 'Finish' : 'Continue'}
                  <RiArrowRightLine size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Escape hatch */}
        {step < 7 && (
          <p className="mt-5 text-center text-[16px] text-text-tertiary">
            Already set up?{' '}
            <Link href="/dashboard" className="text-accent hover:text-accent-hover transition-colors font-medium">
              Go to dashboard →
            </Link>
          </p>
        )}
      </div>

    </div>
  )
}
