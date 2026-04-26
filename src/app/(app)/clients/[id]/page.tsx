'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  RiArrowLeftLine,
  RiMailLine,
  RiPhoneLine,
  RiMapPinLine,
  RiBriefcaseLine,
  RiArrowRightLine,
  RiCheckboxCircleLine,
  RiAlertLine,
} from '@remixicon/react'

// ── Demo data ──────────────────────────────────────────────────────────────────

type ClientStatus = 'active' | 'at_risk' | 'overdue'
type RiskLevel    = 'low' | 'medium' | 'high'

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
  { id: 'c1', name: 'Maple Financial', companyType: 'Financial Services', contactName: 'David Kim', email: 'david.kim@maplefinancial.com', phone: '(312) 555-0182', status: 'active', locationCity: 'Chicago', locationState: 'IL', openProjects: 2, outstandingInvoices: 1, outstandingAmount: 18900, documentRequests: 3, riskLevel: 'medium', lastActivity: '2026-04-15' },
  { id: 'c2', name: 'Riverside Construction', companyType: 'Construction', contactName: 'Mark Torres', email: 'mark@riversideconstruction.com', phone: '(415) 555-0143', status: 'active', locationCity: 'San Francisco', locationState: 'CA', openProjects: 2, outstandingInvoices: 0, outstandingAmount: 0, documentRequests: 1, riskLevel: 'low', lastActivity: '2026-04-14' },
  { id: 'c3', name: 'Summit Legal Group', companyType: 'Legal Services', contactName: 'Sarah Chen', email: 'sarah@summitlegal.com', phone: '(212) 555-0194', status: 'active', locationCity: 'New York', locationState: 'NY', openProjects: 1, outstandingInvoices: 1, outstandingAmount: 12500, documentRequests: 0, riskLevel: 'low', lastActivity: '2026-04-13' },
  { id: 'c4', name: 'Bright Realty LLC', companyType: 'Real Estate', contactName: 'Jennifer Walsh', email: 'jennifer@brightrealty.com', phone: '(602) 555-0167', status: 'at_risk', locationCity: 'Phoenix', locationState: 'AZ', openProjects: 1, outstandingInvoices: 2, outstandingAmount: 6750, documentRequests: 2, riskLevel: 'high', lastActivity: '2026-04-12' },
  { id: 'c5', name: 'Acme Contractor', companyType: 'Construction', contactName: 'Bob Martinez', email: 'bob@acmecontractor.com', phone: '(713) 555-0211', status: 'active', locationCity: 'Houston', locationState: 'TX', openProjects: 1, outstandingInvoices: 0, outstandingAmount: 0, documentRequests: 4, riskLevel: 'medium', lastActivity: '2026-04-10' },
  { id: 'c6', name: 'Miller & Sons Plumbing', companyType: 'Trades', contactName: 'Terry Miller', email: 'terry@millersons.com', phone: '(503) 555-0108', status: 'overdue', locationCity: 'Portland', locationState: 'OR', openProjects: 0, outstandingInvoices: 1, outstandingAmount: 4200, documentRequests: 1, riskLevel: 'high', lastActivity: '2026-04-08' },
]

type ProjectStatus = 'active' | 'at_risk' | 'overdue' | 'completed' | 'needs_approval'

interface Project {
  id: string
  name: string
  client: string
  clientId: string
  status: ProjectStatus
  priority: 'low' | 'medium' | 'high'
  dueDate: string
  progress: number
  openTasks: number
  riskLevel: RiskLevel
}

const DEMO_PROJECTS: Project[] = [
  { id: 'p1', name: 'Office Tower Fit-Out', client: 'Riverside Construction', clientId: 'c2', status: 'active', priority: 'high', dueDate: '2026-05-30', progress: 62, openTasks: 7, riskLevel: 'medium' },
  { id: 'p2', name: 'Q2 Lease Renewals', client: 'Maple Financial', clientId: 'c1', status: 'at_risk', priority: 'high', dueDate: '2026-04-28', progress: 41, openTasks: 4, riskLevel: 'high' },
  { id: 'p3', name: 'Vendor Compliance Audit', client: 'Summit Legal Group', clientId: 'c3', status: 'active', priority: 'medium', dueDate: '2026-05-15', progress: 78, openTasks: 2, riskLevel: 'low' },
  { id: 'p4', name: 'New Client Onboarding — Acme Contractor', client: 'Acme Contractor', clientId: 'c5', status: 'active', priority: 'medium', dueDate: '2026-05-01', progress: 25, openTasks: 9, riskLevel: 'medium' },
  { id: 'p5', name: 'Annual Insurance Renewal', client: 'Bright Realty LLC', clientId: 'c4', status: 'overdue', priority: 'high', dueDate: '2026-04-10', progress: 55, openTasks: 3, riskLevel: 'high' },
  { id: 'p6', name: 'Employee Benefits Enrollment', client: 'Maple Financial', clientId: 'c1', status: 'active', priority: 'low', dueDate: '2026-06-01', progress: 10, openTasks: 6, riskLevel: 'low' },
  { id: 'p8', name: 'Subcontractor License Verification', client: 'Riverside Construction', clientId: 'c2', status: 'needs_approval', priority: 'medium', dueDate: '2026-05-10', progress: 85, openTasks: 1, riskLevel: 'low' },
]

// ── Helpers ────────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<ClientStatus, { label: string; color: string; bg: string }> = {
  active:  { label: 'Active',  color: '#15803d', bg: '#dcfce7' },
  at_risk: { label: 'At Risk', color: '#b45309', bg: '#fef3c7' },
  overdue: { label: 'Overdue', color: '#dc2626', bg: '#fee2e2' },
}

const PROJECT_STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bg: string }> = {
  active:         { label: 'Active',         color: '#15803d', bg: '#dcfce7' },
  at_risk:        { label: 'At Risk',        color: '#b45309', bg: '#fef3c7' },
  overdue:        { label: 'Overdue',        color: '#dc2626', bg: '#fee2e2' },
  completed:      { label: 'Completed',      color: '#6b7280', bg: '#f3f4f6' },
  needs_approval: { label: 'Needs Approval', color: '#0369a1', bg: '#dbeafe' },
}

const RISK_COLORS: Record<RiskLevel, string> = {
  low:    '#15803d',
  medium: '#b45309',
  high:   '#dc2626',
}

const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Low', medium: 'Medium', high: 'High',
}

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatAmount(n: number) {
  return '$' + n.toLocaleString('en-US')
}

type TabKey = 'overview' | 'projects' | 'invoices' | 'activity'

// ── Component ──────────────────────────────────────────────────────────────────

export default function ClientDetailPage() {
  const params  = useParams()
  const id      = typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : ''
  const client  = DEMO_CLIENTS.find(c => c.id === id)

  const [activeTab, setActiveTab] = useState<TabKey>('overview')

  if (!client) {
    return (
      <div className="min-h-screen page-gradient">
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
          <Link href="/clients" className="flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary mb-6">
            <RiArrowLeftLine size={14} /> Back to Clients
          </Link>
          <p className="text-[14px] text-text-secondary">Client not found.</p>
        </div>
      </div>
    )
  }

  const statusCfg  = STATUS_CONFIG[client.status]
  const riskColor  = RISK_COLORS[client.riskLevel]
  const clientProjects = DEMO_PROJECTS.filter(p => p.clientId === id)

  const TABS: { key: TabKey; label: string }[] = [
    { key: 'overview',  label: 'Overview' },
    { key: 'projects',  label: 'Projects' },
    { key: 'invoices',  label: 'Invoices & Documents' },
    { key: 'activity',  label: 'Activity' },
  ]

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* Back link */}
        <Link href="/clients" className="flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary mb-5 w-fit">
          <RiArrowLeftLine size={14} /> Back to Clients
        </Link>

        {/* Page heading */}
        <div className="mb-6 flex items-start gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">{client.name}</h1>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                style={{ background: statusCfg.bg, color: statusCfg.color }}
              >
                {statusCfg.label}
              </span>
            </div>
            <p className="text-[13px] text-text-tertiary mt-0.5">{client.companyType}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 border-b border-border-subtle flex-wrap">
          {TABS.map(({ key, label }) => {
            const isActive = activeTab === key
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={[
                  'px-4 py-2 text-[13px] font-medium transition-colors whitespace-nowrap border-b-2 -mb-px',
                  isActive
                    ? 'border-accent text-accent'
                    : 'border-transparent text-text-secondary hover:text-text-primary',
                ].join(' ')}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* ── Overview tab ─────────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Contact card */}
            <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-5">
              <h2 className="text-[13px] font-semibold text-text-primary mb-4">Contact Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <RiBriefcaseLine size={14} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-[11px] text-text-tertiary">Primary Contact</p>
                    <p className="text-[13px] font-medium text-text-primary">{client.contactName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <RiMailLine size={14} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-[11px] text-text-tertiary">Email</p>
                    <p className="text-[13px] font-medium text-text-primary">{client.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <RiPhoneLine size={14} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-[11px] text-text-tertiary">Phone</p>
                    <p className="text-[13px] font-medium text-text-primary">{client.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <RiMapPinLine size={14} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-[11px] text-text-tertiary">Location</p>
                    <p className="text-[13px] font-medium text-text-primary">{client.locationCity}, {client.locationState}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* KPI tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Open Projects',     value: client.openProjects.toString() },
                { label: 'Outstanding',       value: client.outstandingAmount > 0 ? formatAmount(client.outstandingAmount) : '—' },
                { label: 'Doc Requests',      value: client.documentRequests.toString() },
                { label: 'Risk Level',        value: RISK_LABELS[client.riskLevel] },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white border border-border-subtle rounded-lg px-4 py-3">
                  <p className="text-[20px] font-bold text-text-primary tabular-nums leading-tight">{value}</p>
                  <p className="text-[11px] text-text-tertiary font-medium mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            {/* Recent workflows */}
            <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-5">
              <h2 className="text-[13px] font-semibold text-text-primary mb-4">Recent Workflows</h2>
              <div className="space-y-2">
                {[
                  { name: 'Invoice Follow-up Reminder', lastRun: '2 days ago', healthy: true },
                  { name: 'Document Request Tracker', lastRun: '2 days ago', healthy: false },
                ].map(wf => (
                  <div key={wf.name} className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg bg-surface-sunken border border-border-subtle">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-text-primary truncate">{wf.name}</p>
                      <p className="text-[12px] text-text-tertiary">Last run: {wf.lastRun}</p>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md flex-shrink-0 flex items-center gap-1"
                      style={wf.healthy
                        ? { background: '#dcfce7', color: '#15803d' }
                        : { background: '#fef3c7', color: '#b45309' }}
                    >
                      {wf.healthy
                        ? <><RiCheckboxCircleLine size={10} /> Healthy</>
                        : <><RiAlertLine size={10} /> Needs attention</>}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Projects tab ──────────────────────────────────────────────────────── */}
        {activeTab === 'projects' && (
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
            {clientProjects.length === 0 ? (
              <div className="py-16 text-center px-8">
                <p className="text-[14px] font-medium text-text-primary mb-1">No projects linked to this client yet.</p>
                <p className="text-[12px] text-text-secondary">Projects assigned to this client will appear here.</p>
              </div>
            ) : (
              clientProjects.map((project, idx) => {
                const pStatus = PROJECT_STATUS_CONFIG[project.status]
                const pRisk   = RISK_COLORS[project.riskLevel]
                const isLast  = idx === clientProjects.length - 1
                return (
                  <div
                    key={project.id}
                    className={[
                      'flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-3.5 hover:bg-teal-50 transition-colors',
                      !isLast ? 'border-b border-[#EBE6DF]' : '',
                    ].join(' ')}
                  >
                    <div className="flex-1 min-w-0">
                      <Link href={`/projects/${project.id}`} className="text-[14px] font-semibold text-text-primary hover:text-accent transition-colors truncate block">
                        {project.name}
                      </Link>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md w-fit" style={{ background: pStatus.bg, color: pStatus.color }}>{pStatus.label}</span>
                    {/* Progress */}
                    <div className="hidden sm:flex flex-col gap-0.5 w-20 flex-shrink-0">
                      <div className="h-1.5 rounded-full bg-border-default overflow-hidden">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${project.progress}%` }} />
                      </div>
                      <p className="text-[10px] text-text-tertiary">{project.progress}%</p>
                    </div>
                    <p className="hidden md:block text-[12px] text-text-secondary flex-shrink-0">{formatDate(project.dueDate)}</p>
                    <div className="w-2 h-2 rounded-full flex-shrink-0 hidden sm:block" style={{ background: pRisk }} title={`${project.riskLevel} risk`} />
                    <p className="text-[12px] text-text-tertiary flex-shrink-0">{project.openTasks} tasks</p>
                    <Link href={`/projects/${project.id}`} className="flex items-center gap-0.5 text-[12px] font-medium text-accent flex-shrink-0">
                      View <RiArrowRightLine size={12} />
                    </Link>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* ── Invoices & Documents tab ──────────────────────────────────────────── */}
        {activeTab === 'invoices' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Invoices */}
            <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-5">
              <h2 className="text-[13px] font-semibold text-text-primary mb-4">Invoices</h2>
              <div className="space-y-2">
                {[
                  { invoiceNumber: '#1038', amount: 4200,  status: 'overdue', dueDate: '2026-04-08' },
                  { invoiceNumber: '#0008', amount: 18900, status: 'sent',    dueDate: '2026-04-25' },
                ].map(inv => {
                  const cfg = inv.status === 'overdue'
                    ? { label: 'Overdue', color: '#dc2626', bg: '#fee2e2' }
                    : { label: 'Sent',    color: '#0369a1', bg: '#dbeafe' }
                  return (
                    <div key={inv.invoiceNumber} className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-lg bg-surface-sunken border border-border-subtle">
                      <p className="text-[13px] font-semibold text-text-primary">{inv.invoiceNumber}</p>
                      <p className="text-[13px] font-medium text-text-primary tabular-nums">{formatAmount(inv.amount)}</p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                      <p className="text-[12px] text-text-tertiary hidden sm:block">{formatDate(inv.dueDate)}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Documents */}
            <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-5">
              <h2 className="text-[13px] font-semibold text-text-primary mb-4">Documents</h2>
              <div className="space-y-2">
                {[
                  { title: 'W-9 Form',                 type: 'Tax Document', status: 'received', date: '2026-04-14' },
                  { title: 'Certificate of Insurance', type: 'Compliance',   status: 'pending',  date: '2026-04-10' },
                  { title: 'Business License',          type: 'Compliance',   status: 'received', date: '2026-04-05' },
                ].map(doc => {
                  const statusCfgDoc = doc.status === 'received'
                    ? { label: 'Received', color: '#15803d', bg: '#dcfce7' }
                    : { label: 'Pending',  color: '#b45309', bg: '#fef3c7' }
                  return (
                    <div key={doc.title} className="flex items-start justify-between gap-3 py-2.5 px-3 rounded-lg bg-surface-sunken border border-border-subtle">
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-text-primary truncate">{doc.title}</p>
                        <p className="text-[11px] text-text-tertiary mt-0.5">{doc.type}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ background: statusCfgDoc.bg, color: statusCfgDoc.color }}>{statusCfgDoc.label}</span>
                        <p className="text-[11px] text-text-tertiary">{formatDate(doc.date)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── Activity tab ──────────────────────────────────────────────────────── */}
        {activeTab === 'activity' && (
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-5">
            <h2 className="text-[13px] font-semibold text-text-primary mb-5">Recent Activity</h2>
            <div className="space-y-0">
              {[
                { category: 'Invoice',   title: 'Invoice #1038 flagged as overdue',          description: 'Automated reminder sent to contact. Follow-up scheduled in 3 days.', time: '2 days ago' },
                { category: 'Document',  title: 'W-9 Form received and logged',               description: 'Document marked as received and linked to client record.',           time: '4 days ago' },
                { category: 'Project',   title: 'Q2 Lease Renewals moved to At Risk',         description: 'Project progress stalled at 41%. Due date is approaching.',          time: '6 days ago' },
                { category: 'Workflow',  title: 'Document request reminder sent',             description: 'Certificate of Insurance reminder dispatched to client contact.',     time: '8 days ago' },
                { category: 'Contact',   title: 'Client record updated',                     description: 'Contact email and phone number verified and refreshed.',              time: '12 days ago' },
              ].map((entry, idx, arr) => (
                <div key={idx} className="flex gap-4">
                  {/* Dot + line */}
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent mt-1 flex-shrink-0" />
                    {idx < arr.length - 1 && <div className="w-px flex-1 bg-border-subtle mt-1 mb-1" />}
                  </div>
                  {/* Content */}
                  <div className={['pb-5 flex-1 min-w-0', idx === arr.length - 1 ? '' : ''].join('')}>
                    <div className="flex items-start gap-2 flex-wrap">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-accent/10 text-accent flex-shrink-0">{entry.category}</span>
                      <p className="text-[13px] font-semibold text-text-primary flex-1 min-w-0">{entry.title}</p>
                    </div>
                    <p className="text-[12px] text-text-secondary mt-1">{entry.description}</p>
                    <p className="text-[11px] text-text-tertiary mt-1">{entry.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
