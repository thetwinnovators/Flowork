'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  RiDownloadLine,
  RiCheckLine,
  RiShieldCheckLine,
  RiLockLine,
  RiArrowRightLine,
  RiQuestionLine,
} from '@remixicon/react'

// ─── Mock data ────────────────────────────────────────────────────────────────

interface LineItem   { description: string; quantity: number; rate: number; amount: number }
interface InvoiceData {
  number: string
  company: { name: string; email: string; initials: string; color: string; tagline?: string }
  billTo:  { name: string; email?: string; address?: string; city?: string }
  issueDate: string
  dueDate:   string
  status:    'unpaid' | 'paid' | 'overdue'
  lineItems: LineItem[]
  subtotal:  number
  tax:       number
  total:     number
  notes?:    string
}

const MOCK: InvoiceData = {
  number:    '#0008',
  company: {
    name:     'Riverside Construction',
    email:    'billing@riversideconstruction.com',
    initials: 'RC',
    color:    '#177F86',
    tagline:  'General Contractor · Austin, TX',
  },
  billTo: {
    name:    'Summit Legal Group',
    email:   'accounts@summitlegal.com',
    address: '340 Pine Street, Suite 800',
    city:    'Austin, TX 78701',
  },
  issueDate: 'Apr 15, 2026',
  dueDate:   'Apr 25, 2026',
  status:    'unpaid',
  lineItems: [
    { description: 'Framing & Structural Work',  quantity: 1, rate: 12000, amount: 12000 },
    { description: 'Electrical Rough-In',         quantity: 1, rate:  4500, amount:  4500 },
    { description: 'Materials & Supplies',        quantity: 1, rate:  2400, amount:  2400 },
  ],
  subtotal: 18900,
  tax:          0,
  total:    18900,
  notes: 'Payment due within 10 days. Bank transfer and card payments accepted. For questions contact billing@riversideconstruction.com.',
}

function fmt(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
}

const STATUS_CFG = {
  unpaid:  { label: 'Unpaid',  bg: '#FEF2F2', color: '#DC2626', border: '#FCA5A5' },
  paid:    { label: 'Paid',    bg: '#F0FDF4', color: '#16A34A', border: '#86EFAC' },
  overdue: { label: 'Overdue', bg: '#FEF2F2', color: '#DC2626', border: '#FCA5A5' },
}

export default function PayPage() {
  const invoice = MOCK
  const [paid, setPaid] = useState(invoice.status === 'paid')
  const [paying, setPaying] = useState(false)
  const stCfg = paid ? STATUS_CFG.paid : STATUS_CFG[invoice.status]

  function handlePay() {
    setPaying(true)
    setTimeout(() => { setPaying(false); setPaid(true) }, 1800)
  }

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col">

      {/* Top bar */}
      <div className="w-full border-b border-[#E8E3DC] bg-white px-6 py-4 flex items-center justify-between">
        {/* Company identity */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0"
            style={{ background: invoice.company.color }}
          >
            {invoice.company.initials}
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#0D1112] leading-none">{invoice.company.name}</p>
            {invoice.company.tagline && (
              <p className="text-[11px] text-[#6B7280] mt-0.5">{invoice.company.tagline}</p>
            )}
          </div>
        </div>
        {/* Flowerk credit */}
        <a href="https://flowerk.io" target="_blank" rel="noopener noreferrer"
          className="text-[10px] text-[#9CA3AF] hover:text-[#6B7280] transition-colors flex items-center gap-1">
          Powered by <span className="font-semibold text-[#177F86]">Flowerk</span>
        </a>
      </div>

      {/* Main content */}
      <div className="flex-1 px-4 py-10 max-w-2xl mx-auto w-full">

        {/* Invoice header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-[28px] font-bold text-[#0D1112] tracking-tight leading-none">
              Invoice {invoice.number}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <span
                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border"
                style={{ background: stCfg.bg, color: stCfg.color, borderColor: stCfg.border }}
              >
                {paid && <RiCheckLine size={10} />}
                {stCfg.label}
              </span>
              <span className="text-[12px] text-[#6B7280]">Due {invoice.dueDate}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-[#9CA3AF] uppercase tracking-wider font-medium">Amount due</p>
            <p className="text-[32px] font-bold text-[#0D1112] tracking-tight leading-none mt-1">
              {fmt(invoice.total)}
            </p>
          </div>
        </div>

        {/* Bill from / Bill to */}
        <div className="grid grid-cols-2 gap-6 mb-8 p-5 bg-white rounded-2xl border border-[#E8E3DC]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-2">From</p>
            <p className="text-[13px] font-semibold text-[#0D1112]">{invoice.company.name}</p>
            <p className="text-[12px] text-[#6B7280] mt-0.5">{invoice.company.email}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-2">To</p>
            <p className="text-[13px] font-semibold text-[#0D1112]">{invoice.billTo.name}</p>
            {invoice.billTo.email   && <p className="text-[12px] text-[#6B7280] mt-0.5">{invoice.billTo.email}</p>}
            {invoice.billTo.address && <p className="text-[12px] text-[#6B7280] mt-0.5">{invoice.billTo.address}</p>}
            {invoice.billTo.city    && <p className="text-[12px] text-[#6B7280]">{invoice.billTo.city}</p>}
          </div>
        </div>

        {/* Dates row */}
        <div className="flex gap-6 mb-8">
          {[{ label: 'Issue Date', value: invoice.issueDate }, { label: 'Due Date', value: invoice.dueDate }].map(d => (
            <div key={d.label} className="bg-white rounded-xl border border-[#E8E3DC] px-4 py-3 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF]">{d.label}</p>
              <p className="text-[14px] font-semibold text-[#0D1112] mt-1">{d.value}</p>
            </div>
          ))}
        </div>

        {/* Line items */}
        <div className="bg-white rounded-2xl border border-[#E8E3DC] overflow-hidden mb-6">
          {/* Header */}
          <div className="grid grid-cols-[1fr_80px_100px_100px] gap-4 px-5 py-3 bg-[#F8F7F5] border-b border-[#E8E3DC]">
            {['Description', 'Qty', 'Rate', 'Amount'].map(h => (
              <p key={h} className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF]">{h}</p>
            ))}
          </div>
          {/* Items */}
          {invoice.lineItems.map((item, i) => (
            <div key={i} className={`grid grid-cols-[1fr_80px_100px_100px] gap-4 px-5 py-4 ${i < invoice.lineItems.length - 1 ? 'border-b border-[#F3F0EB]' : ''}`}>
              <p className="text-[13px] font-medium text-[#0D1112]">{item.description}</p>
              <p className="text-[13px] text-[#6B7280]">{item.quantity}</p>
              <p className="text-[13px] text-[#6B7280]">{fmt(item.rate)}</p>
              <p className="text-[13px] font-semibold text-[#0D1112]">{fmt(item.amount)}</p>
            </div>
          ))}
          {/* Totals */}
          <div className="border-t border-[#E8E3DC] px-5 py-4 space-y-2">
            <div className="flex justify-between">
              <p className="text-[12px] text-[#6B7280]">Subtotal</p>
              <p className="text-[12px] text-[#6B7280]">{fmt(invoice.subtotal)}</p>
            </div>
            {invoice.tax > 0 && (
              <div className="flex justify-between">
                <p className="text-[12px] text-[#6B7280]">Tax</p>
                <p className="text-[12px] text-[#6B7280]">{fmt(invoice.tax)}</p>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[#E8E3DC]">
              <p className="text-[14px] font-bold text-[#0D1112]">Total due</p>
              <p className="text-[14px] font-bold text-[#0D1112]">{fmt(invoice.total)}</p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="mb-8 px-5 py-4 bg-white rounded-xl border border-[#E8E3DC]">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-1.5">Notes</p>
            <p className="text-[12px] text-[#6B7280] leading-relaxed">{invoice.notes}</p>
          </div>
        )}

        {/* CTA */}
        {!paid ? (
          <div className="space-y-3">
            <button
              onClick={handlePay}
              disabled={paying}
              className="w-full py-4 rounded-2xl text-white text-[15px] font-bold transition-all disabled:opacity-70 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)', boxShadow: '0 4px 16px rgba(236,72,153,0.3)' }}
            >
              {paying ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Processing…
                </>
              ) : (
                <>Pay {fmt(invoice.total)} <RiArrowRightLine size={16} /></>
              )}
            </button>
            <div className="flex items-center justify-center gap-4">
              <button className="text-[12px] text-[#6B7280] hover:text-[#0D1112] transition-colors flex items-center gap-1.5">
                <RiDownloadLine size={13} />
                Download PDF
              </button>
              <span className="text-[#D1D5DB]">·</span>
              <button className="text-[12px] text-[#6B7280] hover:text-[#0D1112] transition-colors flex items-center gap-1.5">
                <RiQuestionLine size={13} />
                Questions?
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full py-5 rounded-2xl bg-green-50 border border-green-200 flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <RiCheckLine size={20} className="text-green-600" />
            </div>
            <p className="text-[15px] font-bold text-green-800">Payment received — thank you!</p>
            <p className="text-[12px] text-green-700">A receipt has been sent to {invoice.billTo.email}</p>
          </div>
        )}

        {/* Trust row */}
        <div className="flex items-center justify-center gap-4 mt-6">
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
          Invoice sent via <a href="https://flowerk.io" className="font-semibold text-[#177F86] hover:underline">Flowerk.io</a>
          {' '}· <a href="#" className="hover:text-[#6B7280] transition-colors">Privacy</a>
          {' '}· <a href="#" className="hover:text-[#6B7280] transition-colors">Report issue</a>
        </p>
      </div>

    </div>
  )
}
