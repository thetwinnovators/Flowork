'use client'

import { useState } from 'react'
import {
  RiQuestionLine,
  RiMailLine,
  RiExternalLinkLine,
  RiBookOpenLine,
  RiChat3Line,
  RiFilePaperLine,
  RiAlertLine,
  RiCheckboxCircleLine,
  RiSendPlaneLine,
} from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'

const FAQ_ITEMS = [
  {
    q: 'How do I connect QuickBooks to a flow?',
    a: 'Go to Settings → Integrations, find QuickBooks Online, and enter your OAuth credentials. Once connected, the QuickBooks node will be available in the flow builder.',
  },
  {
    q: 'Why did my automation fail?',
    a: 'Open the Workflows page, click the flow, then go to the Runs tab. Each run shows a step-by-step log with error details. Common causes: expired credentials, portal layout changes, or missing required fields.',
  },
  {
    q: 'Can I run a flow manually?',
    a: 'Yes. From the Workflows page, click the ▶ button on any active flow card. You can also schedule flows using the trigger settings in the flow editor.',
  },
  {
    q: 'How do I upgrade my plan?',
    a: 'Go to Settings → Subscriptions & Billing and click the Upgrade button. Changes take effect immediately.',
  },
  {
    q: 'Is my data encrypted?',
    a: 'Yes. All credentials are encrypted at rest with AES-256-GCM. Data in transit uses TLS 1.3. We never store plain-text passwords or API keys.',
  },
]

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sent,    setSent]    = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSent(true)
    setSubject('')
    setMessage('')
    setTimeout(() => setSent(false), 5000)
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Help &amp; Support</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Documentation, FAQs, and ways to get in touch.
        </p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { icon: <RiBookOpenLine size={16} />, label: 'Documentation', href: '#', sub: 'Guides & API reference' },
          { icon: <RiChat3Line    size={16} />, label: 'Live Chat',      href: '#', sub: 'Mon–Fri 9am–6pm ET' },
          { icon: <RiFilePaperLine size={16}/>, label: 'Changelog',     href: '#', sub: 'What\'s new' },
        ].map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex items-start gap-3 bg-surface rounded-xl border border-border-default p-4 hover:shadow-sm hover:border-border-strong transition-all group"
          >
            <span className="w-8 h-8 rounded-xl bg-accent/8 flex items-center justify-center text-accent flex-shrink-0">
              {item.icon}
            </span>
            <div>
              <p className="text-[13px] font-medium text-text-primary group-hover:text-accent transition-colors flex items-center gap-1">
                {item.label} <RiExternalLinkLine size={11} className="opacity-0 group-hover:opacity-60 transition-opacity" />
              </p>
              <p className="text-[11px] text-text-tertiary mt-0.5">{item.sub}</p>
            </div>
          </a>
        ))}
      </div>

      {/* System Status */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Live operational health of all Flowerk.io platform services" side="right">
            <RiAlertLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">System Status</h3>
        </div>
        <div className="px-6 py-5 space-y-3">
          {[
            { label: 'API & Flow Engine',      status: 'Operational' },
            { label: 'Browser Automation',     status: 'Operational' },
            { label: 'Email Delivery (Resend)', status: 'Operational' },
            { label: 'Database (Supabase)',    status: 'Operational' },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <span className="text-[13px] text-text-secondary">{item.label}</span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--status-success)]">
                <RiCheckboxCircleLine size={13} />
                {item.status}
              </span>
            </div>
          ))}
          <p className="text-[11px] text-text-tertiary pt-1">
            Last checked: just now ·{' '}
            <a href="https://status.flowerk.io" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">View full status page</a>
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Quick answers to common setup and usage questions" side="right">
            <RiQuestionLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Frequently Asked Questions</h3>
        </div>
        <div className="divide-y divide-border-subtle">
          {FAQ_ITEMS.map((item, i) => (
            <div key={i}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-surface-sunken/50 transition-colors"
              >
                <span className="text-[13px] font-medium text-text-primary pr-4">{item.q}</span>
                <span className={`text-text-tertiary flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </button>
              {openFaq === i && (
                <div className="px-6 pb-4">
                  <p className="text-[13px] text-text-secondary leading-relaxed">{item.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Contact form */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Send a message directly to the Flowerk.io support team" side="right">
            <RiMailLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Contact Support</h3>
        </div>
        {sent ? (
          <div className="px-6 py-8 text-center">
            <RiCheckboxCircleLine size={28} className="text-[var(--status-success)] mx-auto mb-2" />
            <p className="text-[14px] font-medium text-text-primary">Message sent!</p>
            <p className="text-[12px] text-text-secondary mt-1">We&apos;ll get back to you within one business day.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief description of your issue"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1">Message</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe what happened, what you expected, and any error messages you saw..."
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all resize-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 transition-all"
              >
                <RiSendPlaneLine size={14} />
                Send Message
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
