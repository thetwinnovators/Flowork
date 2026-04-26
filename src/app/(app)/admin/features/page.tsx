'use client'

import { useState } from 'react'
import {
  RiRobot2Line,
  RiComputerLine,
  RiWebhookLine,
  RiFilePdf2Line,
  RiMailLine,
  RiBarChartLine,
  RiInformationLine,
} from '@remixicon/react'

interface FeatureFlag {
  key: string
  label: string
  description: string
  icon: React.ReactNode
  enabled: boolean
  rollout: number
  access: string[]
  category: string
}

const INITIAL_FLAGS: FeatureFlag[] = [
  {
    key: 'ai_classification',
    label: 'AI Classification',
    description: 'Use Claude API to classify and route incoming documents and job requests automatically.',
    icon: <RiRobot2Line size={16} />,
    enabled: true,
    rollout: 100,
    access: ['Pro', 'Enterprise'],
    category: 'AI',
  },
  {
    key: 'browser_automation',
    label: 'Browser Automation',
    description: 'Playwright-based headless browser automation for portal form submissions and portal scraping.',
    icon: <RiComputerLine size={16} />,
    enabled: true,
    rollout: 100,
    access: ['Pro', 'Enterprise'],
    category: 'Automation',
  },
  {
    key: 'webhook_triggers',
    label: 'Webhook Triggers',
    description: 'Allow flows to be triggered via inbound HTTP webhooks from third-party systems.',
    icon: <RiWebhookLine size={16} />,
    enabled: true,
    rollout: 100,
    access: ['Starter', 'Pro', 'Enterprise'],
    category: 'Integrations',
  },
  {
    key: 'pdf_generation',
    label: 'PDF Generation',
    description: 'Generate PDF documents from templates as part of flow execution steps.',
    icon: <RiFilePdf2Line size={16} />,
    enabled: true,
    rollout: 75,
    access: ['Pro', 'Enterprise'],
    category: 'Documents',
  },
  {
    key: 'email_triggers',
    label: 'Email Triggers',
    description: 'Trigger flows based on inbound email parsing using Resend inbound hooks.',
    icon: <RiMailLine size={16} />,
    enabled: false,
    rollout: 25,
    access: ['Pro', 'Enterprise'],
    category: 'Integrations',
  },
  {
    key: 'advanced_analytics',
    label: 'Advanced Analytics',
    description: 'Tenant-facing analytics dashboards with detailed flow performance metrics and trends.',
    icon: <RiBarChartLine size={16} />,
    enabled: false,
    rollout: 0,
    access: ['Enterprise'],
    category: 'Analytics',
  },
]

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={[
        'relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#177F86]/30',
        enabled ? 'bg-[#177F86]' : 'bg-[#D9D4CE]',
      ].join(' ')}
      role="switch"
      aria-checked={enabled}
    >
      <span
        className={[
          'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200',
          enabled ? 'translate-x-4' : 'translate-x-0',
        ].join(' ')}
      />
    </button>
  )
}

function RolloutBar({ pct }: { pct: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-[#EBE6DF] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#177F86] rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[11px] font-medium text-[#677174] w-8 text-right">{pct}%</span>
    </div>
  )
}

export default function AdminFeaturesPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>(INITIAL_FLAGS)

  function toggle(key: string) {
    setFlags((prev) => prev.map((f) => f.key === key ? { ...f, enabled: !f.enabled } : f))
  }

  const enabledCount = flags.filter((f) => f.enabled).length
  const categories = [...new Set(flags.map((f) => f.category))]

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">Feature Flags</h1>
          <p className="mt-1 text-sm text-[#677174]">Control feature rollout and plan-based access.</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-[#D9D4CE] rounded-lg px-4 py-2">
          <span className="text-[13px] text-[#677174]">{enabledCount} of {flags.length} enabled</span>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-[#EDF8FB] border border-[#B4DDE0] rounded-lg px-4 py-3 mb-6">
        <RiInformationLine size={16} className="text-[#177F86] flex-shrink-0 mt-0.5" />
        <p className="text-[13px] text-[#0D1112]">
          Toggling flags here affects the global feature state. Changes are visual only in this demo —
          in production these would persist to a feature flags table with Supabase RLS.
        </p>
      </div>

      {/* Flags grouped by category */}
      {categories.map((category) => (
        <div key={category} className="mb-6">
          <h2 className="text-[14px] font-semibold text-text-primary tracking-tight mb-3">{category}</h2>
          <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-[32px_1fr_90px_120px_140px_80px] gap-4 px-5 py-3 border-b border-[#EBE6DF] bg-[#F6F3EF]">
              {['', 'Flag', 'Status', 'Rollout %', 'Access', 'Toggle'].map((h) => (
                <span key={h} className="text-[11px] font-semibold text-[#8B9193] uppercase tracking-wider">{h}</span>
              ))}
            </div>

            <div className="divide-y divide-[#EBE6DF]">
              {flags.filter((f) => f.category === category).map((flag) => (
                <div
                  key={flag.key}
                  className="grid grid-cols-[32px_1fr_90px_120px_140px_80px] gap-4 px-5 py-4 items-center hover:bg-[#F6F3EF] transition-colors"
                >
                  {/* Icon */}
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${flag.enabled ? 'bg-[#EDF8FB] text-[#177F86]' : 'bg-[#F6F3EF] text-[#8B9193]'}`}>
                    {flag.icon}
                  </div>

                  {/* Name + description */}
                  <div>
                    <p className="text-[13px] font-semibold text-[#0D1112]">{flag.label}</p>
                    <p className="text-[11px] text-[#8B9193] mt-0.5 leading-relaxed max-w-md">{flag.description}</p>
                    <code className="text-[10px] text-[#8B9193] font-mono bg-[#F6F3EF] px-1.5 py-0.5 rounded mt-1 inline-block">{flag.key}</code>
                  </div>

                  {/* Status */}
                  <span className={[
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium w-fit',
                    flag.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500',
                  ].join(' ')}>
                    <span className={`w-1.5 h-1.5 rounded-full ${flag.enabled ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                    {flag.enabled ? 'Enabled' : 'Disabled'}
                  </span>

                  {/* Rollout */}
                  <div className="w-full">
                    <RolloutBar pct={flag.rollout} />
                  </div>

                  {/* Access */}
                  <div className="flex flex-wrap gap-1">
                    {flag.access.map((a) => (
                      <span key={a} className="text-[10px] font-medium text-[#177F86] bg-[#EDF8FB] rounded-full px-2 py-0.5">
                        {a}
                      </span>
                    ))}
                  </div>

                  {/* Toggle */}
                  <Toggle enabled={flag.enabled} onToggle={() => toggle(flag.key)} />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
