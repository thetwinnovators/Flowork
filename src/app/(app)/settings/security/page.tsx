'use client'

import { useState } from 'react'
import {
  RiShieldKeyholeLine,
  RiSmartphoneLine,
  RiMailLine,
  RiPhoneLine,
  RiComputerLine,
  RiTimeLine,
  RiCloseLine,
  RiCheckLine,
  RiEyeLine,
  RiEyeOffLine,
} from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  badge,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
  badge?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <div>
        <div className="flex items-center gap-2">
          <p className="text-[13px] font-medium text-text-primary">{label}</p>
          {badge}
        </div>
        <p className="text-[11px] text-text-tertiary mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors duration-200',
          checked ? 'bg-accent' : 'bg-border-default',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200',
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]',
          ].join(' ')}
        />
      </button>
    </div>
  )
}

const MOCK_SESSIONS = [
  { id: '1', device: 'Chrome on macOS', location: 'New York, NY', lastActive: 'Now',       current: true  },
  { id: '2', device: 'Safari on iPhone',  location: 'New York, NY', lastActive: '2h ago',    current: false },
  { id: '3', device: 'Chrome on Windows', location: 'Austin, TX',   lastActive: '3 days ago', current: false },
]

export default function SecurityPage() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [smsBackup,        setSmsBackup]        = useState(false)

  const [currentPw,   setCurrentPw]   = useState('')
  const [newPw,       setNewPw]       = useState('')
  const [confirmPw,   setConfirmPw]   = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew,     setShowNew]     = useState(false)

  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [recoveryPhone, setRecoveryPhone] = useState('')

  const [pwStatus,  setPwStatus]  = useState<SaveStatus>('idle')
  const [recStatus, setRecStatus] = useState<SaveStatus>('idle')

  function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault()
    if (newPw !== confirmPw) return
    setPwStatus('saving')
    setTimeout(() => {
      setPwStatus('saved')
      setCurrentPw(''); setNewPw(''); setConfirmPw('')
      setTimeout(() => setPwStatus('idle'), 2500)
    }, 500)
  }

  function handleRecoverySave(e: React.FormEvent) {
    e.preventDefault()
    setRecStatus('saving')
    setTimeout(() => {
      setRecStatus('saved')
      setTimeout(() => setRecStatus('idle'), 2500)
    }, 400)
  }

  const passwordStrength = (() => {
    if (!newPw) return null
    if (newPw.length < 8) return { label: 'Too short', color: 'bg-red-400', width: '25%' }
    if (newPw.length < 12) return { label: 'Moderate', color: 'bg-amber-400', width: '55%' }
    if (/[A-Z]/.test(newPw) && /[0-9]/.test(newPw) && /[^a-zA-Z0-9]/.test(newPw))
      return { label: 'Strong', color: 'bg-emerald-500', width: '100%' }
    return { label: 'Good', color: 'bg-accent', width: '75%' }
  })()

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Security</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Manage your password, two-factor authentication, and active sessions.
        </p>
      </div>

      {/* Two-Factor Authentication */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Require a second verification step at every sign-in" side="right">
            <RiShieldKeyholeLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Two-Factor Authentication</h3>
        </div>
        <div className="divide-y divide-border-subtle">
          <ToggleRow
            label="Authenticator App"
            description="Use an app like Google Authenticator or Authy to generate one-time codes."
            checked={twoFactorEnabled}
            onChange={setTwoFactorEnabled}
            badge={
              twoFactorEnabled
                ? <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full">
                    <RiCheckLine size={9} /> Enabled
                  </span>
                : <span className="inline-flex items-center text-[10px] font-medium bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-full">
                    Recommended
                  </span>
            }
          />
          <ToggleRow
            label="SMS Backup Codes"
            description="Receive a one-time code via text message as a backup method."
            checked={smsBackup}
            onChange={setSmsBackup}
          />
        </div>
        {twoFactorEnabled && (
          <div className="px-6 py-4 bg-emerald-50/60 border-t border-emerald-100">
            <p className="text-[12px] text-emerald-700">
              Two-factor authentication is active. Your account has an extra layer of protection.
            </p>
            <button
              type="button"
              className="mt-2 text-[11px] font-medium text-accent hover:underline"
            >
              View backup codes
            </button>
          </div>
        )}
      </section>

      {/* Recovery */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Backup options to regain access if you lose your password or 2FA" side="right">
            <RiMailLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Account Recovery</h3>
        </div>
        <form onSubmit={handleRecoverySave} className="px-6 py-5 space-y-4">
          <p className="text-[12px] text-text-secondary leading-relaxed">
            Recovery options let you regain access if you lose your password or second factor.
          </p>

          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1">
              <span className="inline-flex items-center gap-1.5"><RiMailLine size={12} /> Recovery Email</span>
            </label>
            <input
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              placeholder="backup@example.com"
              className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
            />
            <p className="mt-1 text-[11px] text-text-tertiary">
              Must be different from your primary email.
            </p>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1">
              <span className="inline-flex items-center gap-1.5"><RiPhoneLine size={12} /> Recovery Phone</span>
            </label>
            <input
              type="tel"
              value={recoveryPhone}
              onChange={(e) => setRecoveryPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              {recStatus === 'saved' && (
                <p className="text-sm font-medium text-[var(--status-success)]">Recovery options saved.</p>
              )}
            </div>
            <button
              type="submit"
              disabled={recStatus === 'saving'}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {recStatus === 'saving' ? 'Saving…' : 'Save Recovery Info'}
            </button>
          </div>
        </form>
      </section>

      {/* Password */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Update the password used to sign in to your account" side="right">
            <RiShieldKeyholeLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Change Password</h3>
        </div>
        <form onSubmit={handlePasswordSave} className="px-6 py-5 space-y-4">
          {/* Current password */}
          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                required
                placeholder="Enter current password"
                className="w-full rounded-lg border border-border-default bg-surface pr-10 pl-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                title={showCurrent ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
              >
                {showCurrent ? <RiEyeOffLine size={15} /> : <RiEyeLine size={15} />}
              </button>
            </div>
          </div>

          {/* New password */}
          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                required
                placeholder="At least 12 characters"
                className="w-full rounded-lg border border-border-default bg-surface pr-10 pl-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                title={showNew ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
              >
                {showNew ? <RiEyeOffLine size={15} /> : <RiEyeLine size={15} />}
              </button>
            </div>
            {passwordStrength && (
              <div className="mt-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-text-tertiary">Password strength</span>
                  <span className="text-[11px] font-medium text-text-secondary">{passwordStrength.label}</span>
                </div>
                <div className="h-1 bg-surface-sunken rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${passwordStrength.color}`}
                    style={{ width: passwordStrength.width }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              required
              placeholder="Repeat new password"
              className={[
                'w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:ring-2 outline-none transition-all',
                confirmPw && confirmPw !== newPw
                  ? 'border-[var(--status-error)] focus:ring-[var(--status-error)]/15'
                  : 'border-border-default focus:border-accent focus:ring-accent/15',
              ].join(' ')}
            />
            {confirmPw && confirmPw !== newPw && (
              <p className="mt-1 text-[11px] text-[var(--status-error)]">Passwords do not match.</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              {pwStatus === 'saved' && (
                <p className="text-sm font-medium text-[var(--status-success)]">Password updated.</p>
              )}
            </div>
            <button
              type="submit"
              disabled={pwStatus === 'saving' || (!!confirmPw && confirmPw !== newPw)}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {pwStatus === 'saving' ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* Active Sessions */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="All devices currently signed in — revoke any you don't recognise" side="right">
            <RiComputerLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Active Sessions</h3>
        </div>
        <div className="divide-y divide-border-subtle">
          {MOCK_SESSIONS.map((session) => (
            <div key={session.id} className="flex items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-surface-sunken flex items-center justify-center flex-shrink-0">
                  {session.device.includes('iPhone') || session.device.includes('Android')
                    ? <RiSmartphoneLine size={14} className="text-text-tertiary" />
                    : <RiComputerLine   size={14} className="text-text-tertiary" />
                  }
                </div>
                <div>
                  <p className="text-[13px] font-medium text-text-primary">
                    {session.device}
                    {session.current && (
                      <span className="ml-2 text-[10px] font-medium bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full">
                        This device
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-text-tertiary flex items-center gap-1.5 mt-0.5">
                    <RiTimeLine size={10} /> {session.lastActive} · {session.location}
                  </p>
                </div>
              </div>
              {!session.current && (
                <button
                  type="button"
                  className="w-7 h-7 rounded-lg hover:bg-red-50 flex items-center justify-center text-text-tertiary hover:text-[var(--status-error)] transition-colors"
                >
                  <RiCloseLine size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-border-subtle">
          <button
            type="button"
            className="text-[12px] font-medium text-[var(--status-error)] hover:underline"
          >
            Sign out all other sessions
          </button>
        </div>
      </section>
    </div>
  )
}
