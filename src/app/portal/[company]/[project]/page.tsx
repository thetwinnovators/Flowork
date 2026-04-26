'use client'

import { useState } from 'react'
import {
  RiCheckLine,
  RiArrowRightLine,
  RiFileTextLine,
  RiShieldCheckLine,
  RiLockLine,
  RiUploadLine,
  RiMoneyDollarCircleLine,
} from '@remixicon/react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface PortalItem {
  id:        string
  type:      'invoice' | 'document'
  title:     string
  subtitle:  string
  status:    'outstanding' | 'completed'
  ctaLabel?: string
  ctaHref?:  string
}

interface TimelineEvent {
  id:    string
  date:  string
  label: string
}

interface PortalData {
  company:  { name: string; initials: string; color: string; tagline?: string }
  project:  { name: string; client: string }
  items:    PortalItem[]
  timeline: TimelineEvent[]
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK: PortalData = {
  company: {
    name:     'Riverside Construction',
    initials: 'RC',
    color:    '#177F86',
    tagline:  'General Contractor · Austin, TX',
  },
  project: {
    name:   'Downtown Renovation',
    client: 'Summit Legal Group',
  },
  items: [
    { id: '1', type: 'invoice',  title: 'Invoice #0008',           subtitle: '$18,900 due Apr 25, 2026',  status: 'outstanding', ctaLabel: 'Pay now', ctaHref: '/pay/0008' },
    { id: '2', type: 'document', title: 'COI Certificate',         subtitle: '2 of 3 documents uploaded', status: 'outstanding', ctaLabel: 'Upload',  ctaHref: '#' },
    { id: '3', type: 'invoice',  title: 'Invoice #0007',           subtitle: '$4,200 · Paid Apr 18',      status: 'completed' },
    { id: '4', type: 'document', title: 'W-9 Form',                subtitle: 'Received Apr 15',           status: 'completed' },
    { id: '5', type: 'document', title: 'Subcontractor Agreement', subtitle: 'Signed Apr 12',             status: 'completed' },
    { id: '6', type: 'document', title: 'Project Contract',        subtitle: 'Signed Apr 10',             status: 'completed' },
  ],
  timeline: [
    { id: '1', date: 'Apr 22', label: 'Project contract signed' },
    { id: '2', date: 'Apr 18', label: 'Invoice #0007 paid — $4,200' },
    { id: '3', date: 'Apr 15', label: 'W-9 received' },
    { id: '4', date: 'Apr 10', label: 'Project created' },
  ],
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PortalPage() {
  const portal      = MOCK
  const outstanding = portal.items.filter((i) => i.status === 'outstanding')
  const completed   = portal.items.filter((i) => i.status === 'completed')
  const [filter, setFilter] = useState<'outstanding' | 'completed'>('outstanding')
  const shown = filter === 'outstanding' ? outstanding : completed

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col">

      {/* Top bar */}
      <div className="w-full border-b border-[#E8E3DC] bg-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0"
            style={{ background: portal.company.color }}
          >
            {portal.company.initials}
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#0D1112] leading-none">{portal.company.name}</p>
            {portal.company.tagline && (
              <p className="text-[11px] text-[#6B7280] mt-0.5">{portal.company.tagline}</p>
            )}
          </div>
        </div>
        <a
          href="https://flowerk.io"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] text-[#9CA3AF] hover:text-[#6B7280] transition-colors flex items-center gap-1"
        >
          Powered by <span className="font-semibold text-[#177F86]">Flowerk</span>
        </a>
      </div>

      {/* Main content */}
      <div className="flex-1 px-4 py-10 max-w-2xl mx-auto w-full">

        {/* Project header */}
        <div className="mb-8">
          <h1 className="text-[28px] font-bold text-[#0D1112] tracking-tight leading-none">
            {portal.project.name}
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-1.5">
            {portal.project.client} · Managed by {portal.company.name}
          </p>
        </div>

        {/* Summary toggle */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={() => setFilter('outstanding')}
            className={[
              'p-4 rounded-2xl border text-left transition-all',
              filter === 'outstanding'
                ? 'bg-amber-50 border-amber-300 shadow-sm'
                : 'bg-white border-[#E8E3DC] hover:bg-amber-50/40 hover:border-amber-200',
            ].join(' ')}
          >
            <p className="text-[24px] font-bold text-[#0D1112] leading-none">{outstanding.length}</p>
            <p className="text-[10px] font-bold text-amber-600 mt-1.5 uppercase tracking-widest">Outstanding</p>
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={[
              'p-4 rounded-2xl border text-left transition-all',
              filter === 'completed'
                ? 'bg-green-50 border-green-300 shadow-sm'
                : 'bg-white border-[#E8E3DC] hover:bg-green-50/40 hover:border-green-200',
            ].join(' ')}
          >
            <p className="text-[24px] font-bold text-[#0D1112] leading-none">{completed.length}</p>
            <p className="text-[10px] font-bold text-green-600 mt-1.5 uppercase tracking-widest">Completed</p>
          </button>
        </div>

        {/* Items list */}
        <div className="bg-white rounded-2xl border border-[#E8E3DC] overflow-hidden mb-8">
          {shown.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                <RiCheckLine size={20} className="text-green-600" />
              </div>
              <p className="text-[14px] font-semibold text-[#0D1112]">All caught up</p>
              <p className="text-[12px] text-[#6B7280] mt-1">No outstanding items at this time.</p>
            </div>
          ) : (
            shown.map((item, i) => (
              <div
                key={item.id}
                className={`flex items-center gap-4 px-5 py-4 ${i < shown.length - 1 ? 'border-b border-[#F3F0EB]' : ''}`}
              >
                {/* Icon */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${item.status === 'outstanding' ? 'bg-amber-100' : 'bg-green-100'}`}>
                  {item.status === 'completed' ? (
                    <RiCheckLine size={15} className="text-green-600" />
                  ) : item.type === 'invoice' ? (
                    <RiMoneyDollarCircleLine size={15} className="text-amber-600" />
                  ) : (
                    <RiFileTextLine size={15} className="text-amber-600" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#0D1112]">{item.title}</p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5">{item.subtitle}</p>
                </div>

                {/* CTA */}
                {item.ctaLabel && item.ctaHref && (
                  item.type === 'invoice' ? (
                    <a
                      href={item.ctaHref}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-[12px] font-bold flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)', boxShadow: '0 2px 8px rgba(236,72,153,0.25)' }}
                    >
                      {item.ctaLabel} <RiArrowRightLine size={13} />
                    </a>
                  ) : (
                    <button
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-semibold border flex-shrink-0 transition-colors hover:bg-[#177F86]/5"
                      style={{ color: '#177F86', borderColor: 'rgba(23,127,134,0.3)' }}
                    >
                      <RiUploadLine size={13} />
                      {item.ctaLabel}
                    </button>
                  )
                )}
              </div>
            ))
          )}
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-2xl border border-[#E8E3DC] overflow-hidden mb-8">
          <div className="px-5 py-3 border-b border-[#E8E3DC] bg-[#F8F7F5]">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF]">Project Timeline</p>
          </div>
          <div className="px-5 py-5">
            {portal.timeline.map((event, i) => (
              <div key={event.id} className="flex items-start gap-3">
                {/* Date */}
                <span className="w-[40px] flex-shrink-0 text-right text-[11px] text-[#9CA3AF] font-medium pt-0.5">
                  {event.date}
                </span>
                {/* Dot + line */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D1D5DB] mt-0.5 flex-shrink-0" />
                  {i < portal.timeline.length - 1 && (
                    <div className="w-px flex-1 bg-[#E8E3DC] mt-1" style={{ minHeight: '28px' }} />
                  )}
                </div>
                {/* Label */}
                <p className={`text-[12px] text-[#374151] leading-relaxed ${i < portal.timeline.length - 1 ? 'pb-4' : ''}`}>
                  {event.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust row */}
        <div className="flex items-center justify-center gap-4">
          <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]">
            <RiLockLine size={11} />
            SSL encrypted
          </div>
          <span className="text-[#D1D5DB]">·</span>
          <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]">
            <RiShieldCheckLine size={11} />
            Secured by Stripe
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-[#E8E3DC] py-5 text-center">
        <p className="text-[11px] text-[#9CA3AF]">
          Portal by <a href="https://flowerk.io" className="font-semibold text-[#177F86] hover:underline">Flowerk.io</a>
          {' '}· <a href="#" className="hover:text-[#6B7280] transition-colors">Privacy</a>
          {' '}· <a href="#" className="hover:text-[#6B7280] transition-colors">Report issue</a>
        </p>
      </div>

    </div>
  )
}
