'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth/context'
import { updateMockTenant } from '@/lib/auth/mock'
import { SECTORS, type SectorKey } from '@/lib/sectors/config'
import { RiBuildingLine, RiGlobalLine, RiSaveLine, RiMailLine } from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'
import { useToast } from '@/components/ui/Toast'

const SECTOR_OPTIONS: { value: SectorKey; label: string }[] = Object.entries(SECTORS).map(
  ([key, cfg]) => ({ value: key as SectorKey, label: cfg.label })
)

const TIMEZONE_OPTIONS = [
  { value: 'America/New_York',    label: 'Eastern (ET)' },
  { value: 'America/Chicago',     label: 'Central (CT)' },
  { value: 'America/Denver',      label: 'Mountain (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific (PT)' },
  { value: 'America/Anchorage',   label: 'Alaska (AKT)' },
  { value: 'Pacific/Honolulu',    label: 'Hawaii (HT)' },
]

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export default function OrganizationPage() {
  const { tenant, isLoading } = useAuth()
  const { toast } = useToast()

  const [companyName,  setCompanyName]  = useState('')
  const [sector,       setSector]       = useState<SectorKey>('other')
  const [timezone,     setTimezone]     = useState(
    typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'America/New_York'
  )
  const [city,         setCity]         = useState('')
  const [state,        setState]        = useState('')
  const [billingEmail, setBillingEmail] = useState('')
  const [supportEmail, setSupportEmail] = useState('')
  const [saveStatus,   setSaveStatus]   = useState<SaveStatus>('idle')

  useEffect(() => {
    if (tenant) {
      setCompanyName(tenant.name ?? '')
      setSector((tenant.sector as SectorKey) ?? 'other')
    }
  }, [tenant])

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaveStatus('saving')
    updateMockTenant({
      name: companyName.trim(),
      sector: sector as 'construction' | 'property' | 'insurance' | 'legal' | 'finance' | 'other',
      timezone,
    })
    setTimeout(() => {
      setSaveStatus('saved')
      toast('Organization settings saved', 'success')
      setTimeout(() => setSaveStatus('idle'), 2500)
    }, 400)
  }

  if (isLoading) {
    return <div className="flex items-center justify-center h-32 text-sm text-text-secondary">Loading…</div>
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Organization</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Your company&apos;s workspace settings and contact information.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">

        {/* Company Info */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Your business name, industry sector, and office location" side="right">
              <RiBuildingLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Company Information</h3>
          </div>
          <div className="px-6 py-5 space-y-4">

            {/* Company name */}
            <div>
              <label htmlFor="companyName" className="block text-[12px] font-medium text-text-secondary mb-1">
                Company Name
              </label>
              <input
                id="companyName"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Corp"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
            </div>

            {/* Industry */}
            <div>
              <label htmlFor="sector" className="block text-[12px] font-medium text-text-secondary mb-1">
                Industry
              </label>
              <select
                id="sector"
                value={sector}
                onChange={(e) => setSector(e.target.value as SectorKey)}
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              >
                {SECTOR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-text-tertiary">
                Controls terminology and recommended workflow templates.
              </p>
            </div>

            {/* Location */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-[12px] font-medium text-text-secondary mb-1">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="New York"
                  className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                />
              </div>
              <div>
                <label htmlFor="state" className="block text-[12px] font-medium text-text-secondary mb-1">
                  State
                </label>
                <input
                  id="state"
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="NY"
                  className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Contact Emails */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Where invoices, payment alerts, and automation digests are sent" side="right">
              <RiMailLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Contact Emails</h3>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Billing Email
              </label>
              <input
                type="email"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                placeholder="billing@yourcompany.com"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
              <p className="mt-1 text-[11px] text-text-tertiary">
                Receives invoices and payment receipts.
              </p>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Support / Ops Email
              </label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                placeholder="ops@yourcompany.com"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
              <p className="mt-1 text-[11px] text-text-tertiary">
                Receives automation alerts, failed job notifications, and digest emails.
              </p>
            </div>
          </div>
        </section>

        {/* Timezone */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Timezone used for scheduling, digests, and date display" side="right">
              <RiGlobalLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Region & Time</h3>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div>
              <label htmlFor="timezone" className="block text-[12px] font-medium text-text-secondary mb-1">
                Timezone
              </label>
              <select
                id="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              >
                {TIMEZONE_OPTIONS.map((tz) => (
                  <option key={tz.value} value={tz.value}>{tz.label}</option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-text-tertiary">
                Affects scheduled flows, digest timing, and date display.
              </p>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Language & Region
              </label>
              <div className="flex items-center gap-2 text-sm text-text-primary">
                <RiGlobalLine size={14} className="text-text-tertiary" />
                <span>English (US)</span>
                <span className="text-[11px] text-text-tertiary ml-1">· USD · MM/DD/YYYY</span>
              </div>
            </div>
          </div>
        </section>

        {/* Save */}
        <div className="flex items-center justify-between gap-4">
          <div>
            {saveStatus === 'saved' && (
              <p className="text-sm font-medium text-[var(--status-success)]">Organization settings saved.</p>
            )}
          </div>
          <button
            type="submit"
            disabled={saveStatus === 'saving'}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <RiSaveLine size={14} />
            {saveStatus === 'saving' ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
