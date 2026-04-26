'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth/context'
import { createClient } from '@/lib/supabase/client'
import {
  RiNotification3Line,
  RiMailLine,
  RiSmartphoneLine,
  RiSlackLine,
  RiSaveLine,
} from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'
import { useToast } from '@/components/ui/Toast'

type SaveStatus = 'idle' | 'saving' | 'saved'

interface NotifRow {
  key: string
  label: string
  description: string
  channels: { inApp: boolean; email: boolean; sms: boolean; slack: boolean }
}

const DEFAULT_NOTIFS: NotifRow[] = [
  {
    key: 'job_failed',
    label: 'Flow Job Failed',
    description: 'Triggered immediately when a workflow run encounters an error.',
    channels: { inApp: true, email: true, sms: false, slack: false },
  },
  {
    key: 'job_completed',
    label: 'Flow Job Completed',
    description: 'Sent when a workflow run finishes successfully.',
    channels: { inApp: true, email: false, sms: false, slack: false },
  },
  {
    key: 'daily_digest',
    label: 'Daily Digest',
    description: 'A brief summary of flow activity sent every weekday at 8 AM ET.',
    channels: { inApp: false, email: true, sms: false, slack: false },
  },
  {
    key: 'weekly_summary',
    label: 'Weekly Summary',
    description: 'Comprehensive week-in-review every Monday.',
    channels: { inApp: false, email: true, sms: false, slack: false },
  },
  {
    key: 'approval_required',
    label: 'Approval Required',
    description: 'Sent when a flow is waiting for a manual approval step.',
    channels: { inApp: true, email: true, sms: true, slack: false },
  },
  {
    key: 'billing_alert',
    label: 'Billing Alerts',
    description: 'Payment failures, upcoming renewals, and plan limit warnings.',
    channels: { inApp: true, email: true, sms: false, slack: false },
  },
]

function FlowStateIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 8C16 8 16 20 28 20C40 20 40 32 40 32C40 32 40 44 28 44C16 44 16 56 16 56" stroke="currentColor" strokeWidth="8" strokeLinecap="round" fill="none"/>
      <path d="M48 8C48 8 48 20 36 20C24 20 24 32 24 32C24 32 24 44 36 44C48 44 48 56 48 56" stroke="currentColor" strokeWidth="8" strokeLinecap="round" fill="none"/>
    </svg>
  )
}

function ChannelToggle({
  checked,
  onChange,
  icon,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <Tooltip content={label} side="top">
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={[
          'w-7 h-7 rounded-lg flex items-center justify-center transition-all',
          checked
            ? 'bg-accent text-white'
            : 'bg-surface-sunken text-text-tertiary hover:text-text-secondary',
        ].join(' ')}
      >
        {icon}
      </button>
    </Tooltip>
  )
}

export default function NotificationsPage() {
  const { tenant } = useAuth()
  const { toast } = useToast()
  const [rows,      setRows]      = useState<NotifRow[]>(DEFAULT_NOTIFS)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')

  useEffect(() => {
    if (!tenant?.id) return
    const supabase = createClient()
    ;(supabase
      .from('email_preferences')
      .select('*')
      .eq('tenant_id', tenant.id)
      .single() as unknown as Promise<{ data: Record<string, boolean> | null }>)
      .then(({ data }) => {
        if (!data) return
        setRows((prev) =>
          prev.map((r) => ({
            ...r,
            channels: {
              inApp: data[r.key + '_in_app'] ?? r.channels.inApp,
              email: data[r.key + '_email']  ?? r.channels.email,
              sms:   data[r.key + '_sms']    ?? r.channels.sms,
              slack: data[r.key + '_slack']  ?? r.channels.slack,
            },
          }))
        )
      })
  }, [tenant?.id])

  async function handleSave() {
    setSaveStatus('saving')
    const payload: Record<string, boolean> = {}
    rows.forEach((r) => {
      payload[r.key + '_in_app'] = r.channels.inApp
      payload[r.key + '_email']  = r.channels.email
      payload[r.key + '_sms']    = r.channels.sms
      payload[r.key + '_slack']  = r.channels.slack
      if (r.key === 'daily_digest')   payload['daily_digest']   = r.channels.email
      if (r.key === 'weekly_summary') payload['weekly_summary'] = r.channels.email
    })
    if (tenant?.id) {
      const supabase = createClient()
      await (supabase.from('email_preferences') as any).upsert({
        tenant_id: tenant.id,
        ...payload,
        updated_at: new Date().toISOString(),
      })
    }
    setSaveStatus('saved')
    toast('Notification preferences saved', 'success')
    setTimeout(() => setSaveStatus('idle'), 2500)
  }

  function toggleChannel(rowKey: string, ch: 'inApp' | 'email' | 'sms' | 'slack', val: boolean) {
    setRows((prev) =>
      prev.map((r) =>
        r.key === rowKey ? { ...r, channels: { ...r.channels, [ch]: val } } : r
      )
    )
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Notification Preferences</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Choose which alerts you receive and how you want to be notified.
        </p>
      </div>

      {/* Channel legend */}
      <div className="flex items-center gap-4 text-[12px] text-text-secondary">
        <span className="font-medium text-text-tertiary text-[11px] uppercase tracking-wider">Channels:</span>
        <span className="flex items-center gap-1.5"><FlowStateIcon size={13} /> In-App</span>
        <span className="flex items-center gap-1.5"><RiMailLine size={13} className="text-accent" /> Email</span>
        <span className="flex items-center gap-1.5"><RiSmartphoneLine size={13} className="text-accent" /> SMS</span>
        <span className="flex items-center gap-1.5"><RiSlackLine size={13} className="text-accent" /> Slack</span>
      </div>

      {/* Notification rows */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Control which events notify you and through which channels" side="right">
            <RiNotification3Line size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Alerts & Notifications</h3>
        </div>

        {/* Column headers */}
        <div className="flex items-center px-6 py-2.5 border-b border-border-subtle bg-surface-sunken/40">
          <div className="flex-1 text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
            Event
          </div>
          <div className="flex items-center gap-2 ml-4">
            <div className="w-7 flex justify-center" title="In-App">
              <FlowStateIcon size={13} />
            </div>
            <div className="w-7 flex justify-center" title="Email">
              <RiMailLine size={13} className="text-text-tertiary" />
            </div>
            <div className="w-7 flex justify-center" title="SMS">
              <RiSmartphoneLine size={13} className="text-text-tertiary" />
            </div>
            <div className="w-7 flex justify-center" title="Slack">
              <RiSlackLine size={13} className="text-text-tertiary" />
            </div>
          </div>
        </div>

        <div className="divide-y divide-border-subtle">
          {rows.map((row) => (
            <div key={row.key} className="flex items-center px-6 py-4 gap-4">
              <div className="flex-1">
                <p className="text-[13px] font-medium text-text-primary">{row.label}</p>
                <p className="text-[11px] text-text-tertiary mt-0.5">{row.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <ChannelToggle
                  checked={row.channels.inApp}
                  onChange={(v) => toggleChannel(row.key, 'inApp', v)}
                  icon={<FlowStateIcon size={13} />}
                  label="In-App"
                />
                <ChannelToggle
                  checked={row.channels.email}
                  onChange={(v) => toggleChannel(row.key, 'email', v)}
                  icon={<RiMailLine size={13} />}
                  label="Email"
                />
                <ChannelToggle
                  checked={row.channels.sms}
                  onChange={(v) => toggleChannel(row.key, 'sms', v)}
                  icon={<RiSmartphoneLine size={13} />}
                  label="SMS"
                />
                <ChannelToggle
                  checked={row.channels.slack}
                  onChange={(v) => toggleChannel(row.key, 'slack', v)}
                  icon={<RiSlackLine size={13} />}
                  label="Slack"
                />
              </div>
            </div>
          ))}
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
          type="button"
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        >
          <RiSaveLine size={14} />
          {saveStatus === 'saving' ? 'Saving…' : 'Save Preferences'}
        </button>
      </div>
    </div>
  )
}
