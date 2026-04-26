'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  RiAddLine,
  RiSearchLine,
  RiArrowRightLine,
  RiUserLine,
  RiAlertLine,
  RiTimeLine,
  RiBriefcaseLine,
} from '@remixicon/react'

// ── Demo data ──────────────────────────────────────────────────────────────────

type ClientStatus = 'active' | 'at_risk' | 'overdue'
type RiskLevel = 'low' | 'medium' | 'high'

interface Client {
  id: string
  name: string
  companyType: string
  contactName: string
  email: string
  phone: string
  status: ClientStatus
  locationCity: string
  locationState: string
  openProjects: number
  outstandingInvoices: number
  outstandingAmount: number
  documentRequests: number
  riskLevel: RiskLevel
  lastActivity: string
}

const DEMO_CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Maple Financial',
    companyType: 'Financial Services',
    contactName: 'David Kim',
    email: 'david.kim@maplefinancial.com',
    phone: '(312) 555-0182',
    status: 'active',
    locationCity: 'Chicago',
    locationState: 'IL',
    openProjects: 2,
    outstandingInvoices: 1,
    outstandingAmount: 18900,
    documentRequests: 3,
    riskLevel: 'medium',
    lastActivity: '2026-04-15',
  },
  {
    id: 'c2',
    name: 'Riverside Construction',
    companyType: 'Construction',
    contactName: 'Mark Torres',
    email: 'mark@riversideconstruction.com',
    phone: '(415) 555-0143',
    status: 'active',
    locationCity: 'San Francisco',
    locationState: 'CA',
    openProjects: 2,
    outstandingInvoices: 0,
    outstandingAmount: 0,
    documentRequests: 1,
    riskLevel: 'low',
    lastActivity: '2026-04-14',
  },
  {
    id: 'c3',
    name: 'Summit Legal Group',
    companyType: 'Legal Services',
    contactName: 'Sarah Chen',
    email: 'sarah@summitlegal.com',
    phone: '(212) 555-0194',
    status: 'active',
    locationCity: 'New York',
    locationState: 'NY',
    openProjects: 1,
    outstandingInvoices: 1,
    outstandingAmount: 12500,
    documentRequests: 0,
    riskLevel: 'low',
    lastActivity: '2026-04-13',
  },
  {
    id: 'c4',
    name: 'Bright Realty LLC',
    companyType: 'Real Estate',
    contactName: 'Jennifer Walsh',
    email: 'jennifer@brightrealty.com',
    phone: '(602) 555-0167',
    status: 'at_risk',
    locationCity: 'Phoenix',
    locationState: 'AZ',
    openProjects: 1,
    outstandingInvoices: 2,
    outstandingAmount: 6750,
    documentRequests: 2,
    riskLevel: 'high',
    lastActivity: '2026-04-12',
  },
  {
    id: 'c5',
    name: 'Acme Contractor',
    companyType: 'Construction',
    contactName: 'Bob Martinez',
    email: 'bob@acmecontractor.com',
    phone: '(713) 555-0211',
    status: 'active',
    locationCity: 'Houston',
    locationState: 'TX',
    openProjects: 1,
    outstandingInvoices: 0,
    outstandingAmount: 0,
    documentRequests: 4,
    riskLevel: 'medium',
    lastActivity: '2026-04-10',
  },
  {
    id: 'c6',
    name: 'Miller & Sons Plumbing',
    companyType: 'Trades',
    contactName: 'Terry Miller',
    email: 'terry@millersons.com',
    phone: '(503) 555-0108',
    status: 'overdue',
    locationCity: 'Portland',
    locationState: 'OR',
    openProjects: 0,
    outstandingInvoices: 1,
    outstandingAmount: 4200,
    documentRequests: 1,
    riskLevel: 'high',
    lastActivity: '2026-04-08',
  },
]

// ── Helpers ────────────────────────────────────────────────────────────────────

type FilterKey = 'all' | ClientStatus

const STATUS_CONFIG: Record<ClientStatus, { label: string; color: string; bg: string }> = {
  active:  { label: 'Active',   color: '#15803d', bg: '#dcfce7' },
  at_risk: { label: 'At Risk',  color: '#b45309', bg: '#fef3c7' },
  overdue: { label: 'Overdue',  color: '#dc2626', bg: '#fee2e2' },
}

const RISK_COLORS: Record<RiskLevel, string> = {
  low:    '#15803d',
  medium: '#b45309',
  high:   '#dc2626',
}

function formatAmount(n: number) {
  return '$' + n.toLocaleString('en-US')
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function ClientsPage() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [searchQuery, setSearchQuery]   = useState('')

  const stats = useMemo(() => {
    const atRiskCount = DEMO_CLIENTS.filter(c => c.status === 'at_risk' || c.status === 'overdue').length
    const totalOutstanding = DEMO_CLIENTS.reduce((sum, c) => sum + c.outstandingAmount, 0)
    return {
      total:       DEMO_CLIENTS.length,
      active:      DEMO_CLIENTS.filter(c => c.status === 'active').length,
      atRisk:      atRiskCount,
      outstanding: totalOutstanding,
    }
  }, [])

  const visible = useMemo(() => {
    let list = DEMO_CLIENTS
    if (activeFilter !== 'all') {
      list = list.filter(c => c.status === activeFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.contactName.toLowerCase().includes(q) ||
        c.companyType.toLowerCase().includes(q)
      )
    }
    return list
  }, [activeFilter, searchQuery])

  const FILTER_TABS: { key: FilterKey; label: string }[] = [
    { key: 'all',     label: 'All' },
    { key: 'active',  label: 'Active' },
    { key: 'at_risk', label: 'At Risk' },
    { key: 'overdue', label: 'Overdue' },
  ]

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Clients</h1>
            <p className="text-[13px] text-text-secondary mt-1">
              Manage your client accounts, linked projects, invoices, and document requests.
            </p>
          </div>
          <button type="button" className="btn-primary flex-shrink-0">
            <RiAddLine size={14} />
            Add Client
          </button>
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total',               value: stats.total,      icon: <RiBriefcaseLine size={14} className="text-text-tertiary" /> },
            { label: 'Active',              value: stats.active,     icon: <RiUserLine size={14} className="text-[#15803d]" /> },
            { label: 'At Risk',             value: stats.atRisk,     icon: <RiAlertLine size={14} className="text-[#b45309]" /> },
            { label: 'Outstanding Invoices', value: formatAmount(stats.outstanding), icon: <RiTimeLine size={14} className="text-[#dc2626]" /> },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white border border-border-subtle rounded-lg px-4 py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-[22px] font-bold text-text-primary tabular-nums leading-tight">{value}</p>
                <p className="text-[11px] text-text-tertiary font-medium mt-0.5">{label}</p>
              </div>
              {icon}
            </div>
          ))}
        </div>

        {/* Filters + search */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="flex items-center gap-1 flex-wrap">
            {FILTER_TABS.map(({ key, label }) => {
              const isActive = activeFilter === key
              return (
                <button
                  key={key}
                  onClick={() => setActiveFilter(key)}
                  className={[
                    'px-3 py-1 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-accent/10 text-accent'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-sunken',
                  ].join(' ')}
                >
                  {label}
                </button>
              )
            })}
          </div>
          <div className="relative sm:ml-auto w-full sm:w-64">
            <RiSearchLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
            <input
              type="text"
              placeholder="Search clients…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-4 text-[13px] bg-surface border border-border-default rounded-lg text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-shadow"
            />
          </div>
        </div>

        {/* Client table */}
        <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="hidden md:grid grid-cols-[1fr_140px_110px_90px_80px_100px_60px_60px] gap-3 px-5 py-2.5 border-b border-[#EBE6DF] bg-surface-sunken">
            {['Client', 'Contact', 'Location', 'Status', 'Projects', 'Outstanding', 'Risk', ''].map(h => (
              <p key={h} className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wide">{h}</p>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="py-16 text-center px-8">
              <div className="w-10 h-10 rounded-xl bg-surface-sunken flex items-center justify-center mx-auto mb-3">
                <RiBriefcaseLine size={20} className="text-text-tertiary" />
              </div>
              <p className="text-[14px] font-medium text-text-primary mb-1">No clients found</p>
              <p className="text-[12px] text-text-secondary">Try a different filter or search term.</p>
            </div>
          ) : (
            visible.map((client, idx) => {
              const statusCfg = STATUS_CONFIG[client.status]
              const riskColor = RISK_COLORS[client.riskLevel]
              const isLast    = idx === visible.length - 1

              return (
                <div
                  key={client.id}
                  className={[
                    'flex flex-col md:grid md:grid-cols-[1fr_140px_110px_90px_80px_100px_60px_60px] md:items-center gap-3 px-5 py-3.5 hover:bg-teal-50 transition-colors',
                    !isLast ? 'border-b border-[#EBE6DF]' : '',
                  ].join(' ')}
                >
                  {/* Client name + type */}
                  <div className="min-w-0">
                    <Link
                      href={`/clients/${client.id}`}
                      className="text-[14px] font-semibold text-text-primary hover:text-accent transition-colors truncate block leading-snug"
                    >
                      {client.name}
                    </Link>
                    <p className="text-[12px] text-text-tertiary mt-0.5">{client.companyType}</p>
                  </div>

                  {/* Contact */}
                  <div className="min-w-0">
                    <p className="text-[13px] text-text-primary truncate">{client.contactName}</p>
                    <p className="text-[12px] text-text-tertiary truncate">{client.email}</p>
                  </div>

                  {/* Location */}
                  <p className="text-[12px] text-text-secondary">{client.locationCity}, {client.locationState}</p>

                  {/* Status badge */}
                  <span
                    className="inline-flex w-fit text-[10px] font-semibold px-2 py-0.5 rounded-md"
                    style={{ background: statusCfg.bg, color: statusCfg.color }}
                  >
                    {statusCfg.label}
                  </span>

                  {/* Open projects */}
                  <p className={[
                    'text-[13px] font-semibold tabular-nums',
                    client.openProjects > 0 ? 'text-accent' : 'text-text-tertiary',
                  ].join(' ')}>
                    {client.openProjects}
                  </p>

                  {/* Outstanding amount */}
                  {client.outstandingAmount > 0 ? (
                    <p className="text-[13px] font-semibold text-[#b45309] tabular-nums">
                      {formatAmount(client.outstandingAmount)}
                    </p>
                  ) : (
                    <p className="text-[13px] text-text-tertiary">—</p>
                  )}

                  {/* Risk dot */}
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: riskColor }}
                      title={`${client.riskLevel} risk`}
                    />
                    <span className="text-[11px] capitalize text-text-tertiary hidden lg:inline">{client.riskLevel}</span>
                  </div>

                  {/* View link */}
                  <Link
                    href={`/clients/${client.id}`}
                    className="flex items-center gap-0.5 text-[12px] font-medium text-accent hover:text-accent-hover transition-colors whitespace-nowrap"
                  >
                    View
                    <RiArrowRightLine size={12} />
                  </Link>
                </div>
              )
            })
          )}
        </div>

      </div>
    </div>
  )
}
