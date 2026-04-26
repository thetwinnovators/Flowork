'use client'

import { useState } from 'react'
import { useTheme } from '@/lib/theme/context'
import {
  RiSunLine,
  RiMoonLine,
  RiComputerLine,
  RiPaletteLine,
  RiTimeLine,
  RiGlobalLine,
  RiSaveLine,
} from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'

type SaveStatus = 'idle' | 'saving' | 'saved'

export default function ThemePage() {
  const { theme, setTheme } = useTheme()
  const [minutesPerFiling, setMinutesPerFiling] = useState(30)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaveStatus('saving')
    setTimeout(() => {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2500)
    }, 300)
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Theme &amp; Display</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Customize the look of the app and your display preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">

        {/* Appearance */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Switch between light, dark, or system-matched color theme" side="right">
              <RiPaletteLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Appearance</h3>
          </div>
          <div className="px-6 py-5">
            <label className="block text-[12px] font-medium text-text-secondary mb-3">
              Color Theme
            </label>
            <div className="flex gap-3">
              {([
                { value: 'light'  as const, label: 'Light',  icon: <RiSunLine      size={15} /> },
                { value: 'dark'   as const, label: 'Dark',   icon: <RiMoonLine     size={15} /> },
                { value: 'system' as const, label: 'System', icon: <RiComputerLine size={15} /> },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  className={[
                    'flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[13px] font-medium transition-all',
                    theme === opt.value
                      ? 'border-accent bg-accent/5 text-accent shadow-sm'
                      : 'border-border-default bg-surface text-text-secondary hover:bg-surface-sunken',
                  ].join(' ')}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-text-tertiary">
              &ldquo;System&rdquo; automatically matches your device&apos;s light/dark mode preference.
            </p>
          </div>
        </section>

        {/* Time Savings */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Set average time per manual task — used to calculate your dashboard savings" side="right">
              <RiTimeLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Productivity Tracking</h3>
          </div>
          <div className="px-6 py-5">
            <label htmlFor="minutesPerFiling" className="block text-[12px] font-medium text-text-secondary mb-1">
              Average time per manual task
            </label>
            <div className="flex items-center gap-3">
              <input
                id="minutesPerFiling"
                type="number"
                min={1}
                max={480}
                value={minutesPerFiling}
                onChange={(e) => setMinutesPerFiling(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-24 rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
              <span className="text-[13px] text-text-tertiary">minutes</span>
            </div>
            <p className="mt-1.5 text-[11px] text-text-tertiary">
              Used to calculate how much time your automations save you each month on the dashboard.
            </p>
          </div>
        </section>

        {/* Language & Region */}
        <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
          <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
            <Tooltip content="Language, currency symbol, and date format preferences" side="right">
              <RiGlobalLine size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Language &amp; Region</h3>
          </div>
          <div className="px-6 py-5">
            <div className="flex items-center gap-3 text-[13px] text-text-primary bg-surface-sunken rounded-lg px-4 py-3 border border-border-default">
              <RiGlobalLine size={15} className="text-text-tertiary" />
              <span>English (US)</span>
              <span className="text-text-tertiary text-[12px]">·</span>
              <span className="text-text-tertiary text-[12px]">USD ($)</span>
              <span className="text-text-tertiary text-[12px]">·</span>
              <span className="text-text-tertiary text-[12px]">MM/DD/YYYY</span>
            </div>
            <p className="mt-2 text-[11px] text-text-tertiary">
              Additional language options coming soon.
            </p>
          </div>
        </section>

        {/* Save */}
        <div className="flex items-center justify-between gap-4">
          <div>
            {saveStatus === 'saved' && (
              <p className="text-sm font-medium text-[var(--status-success)]">Preferences saved.</p>
            )}
          </div>
          <button
            type="submit"
            disabled={saveStatus === 'saving'}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <RiSaveLine size={14} />
            {saveStatus === 'saving' ? 'Saving…' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  )
}
