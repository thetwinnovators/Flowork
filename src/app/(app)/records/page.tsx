'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  RiReceiptLine,
  RiFolderLine,
  RiArrowRightLine,
  RiSearchLine,
  RiFileList3Line,
  RiCheckLine,
  RiTimeLine,
  RiAddLine,
  RiCloseLine,
  RiFileCopyLine,
  RiLinksLine,
  RiFileTextLine,
  RiCheckboxCircleLine,
  RiErrorWarningLine,
  RiMailSendLine,
  RiArrowLeftLine,
  RiDownload2Line,
  RiArrowDownSLine,
  RiEyeLine,
  RiSendPlaneLine,
} from '@remixicon/react'

// ─── Demo recent records ──────────────────────────────────────────────────────

type RecordCategory = 'invoice' | 'document'
type FilterKey = 'all' | RecordCategory

interface RecentRecord {
  id: string
  category: RecordCategory
  title: string
  entity: string
  timeAgo: string
  status: string
  statusColor: string
  statusBg: string
  // Populated when a recipient submits via /collect/[id]
  submittedFile?: string
  submittedBy?: string
  // Navigation target for the row
  href?: string
}

const RECENT_RECORDS: RecentRecord[] = [
  {
    id: 'r1',
    category: 'invoice',
    title: 'Invoice #0008 — $18,900.00',
    entity: 'Riverside Construction',
    timeAgo: '2 hours ago',
    status: 'Sent',
    statusColor: 'var(--accent)',
    statusBg: 'var(--accent-light)',
    href: '/invoices/d8',
  },
  {
    id: 'r2',
    category: 'document',
    title: 'W-9 received',
    entity: 'Vendor W-9 Forms collection',
    timeAgo: '5 hours ago',
    status: 'Received',
    statusColor: 'var(--status-success)',
    statusBg: 'var(--status-success-bg)',
    href: '/docs/collections/dc-1',
  },
  {
    id: 'r3',
    category: 'invoice',
    title: 'Invoice #0001 — $4,250.00',
    entity: 'Miller & Sons Plumbing',
    timeAgo: '1 day ago',
    status: 'Paid',
    statusColor: 'var(--status-success)',
    statusBg: 'var(--status-success-bg)',
    href: '/invoices/d1',
  },
  {
    id: 'r4',
    category: 'document',
    title: 'Signed Agreement received',
    entity: 'New Client Onboarding collection',
    timeAgo: '2 days ago',
    status: 'Received',
    statusColor: 'var(--status-success)',
    statusBg: 'var(--status-success-bg)',
    href: '/docs/collections/dc-2',
  },
  {
    id: 'r5',
    category: 'invoice',
    title: 'Invoice #0005 — $6,750.00',
    entity: 'Bright Realty LLC',
    timeAgo: '3 days ago',
    status: 'Overdue',
    statusColor: 'var(--status-error)',
    statusBg: 'var(--status-error-bg)',
    href: '/invoices/d5',
  },
  {
    id: 'r6',
    category: 'document',
    title: 'Employee Benefits Enrollment created',
    entity: 'Benefits Enrollment collection',
    timeAgo: '5 days ago',
    status: 'In progress',
    statusColor: 'var(--status-warning)',
    statusBg: 'var(--status-warning-bg)',
    href: '/docs/collections/dc-6',
  },
  {
    id: 'r7',
    category: 'document',
    title: 'Certificate of Insurance',
    entity: 'Riverside Construction',
    timeAgo: '15 min ago',
    status: 'Pending Review',
    statusColor: '#0369a1',
    statusBg: '#dbeafe',
    submittedFile: 'COI_Riverside_Construction_2024.pdf',
    submittedBy: 'billing@riverside-construction.com',
  },
]

// ─── Category config ──────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<RecordCategory, { label: string; color: string; bg: string }> = {
  invoice:  { label: 'Invoice',  color: 'var(--accent)',          bg: 'var(--accent-light)'      },
  document: { label: 'Document', color: 'var(--status-warning)',  bg: 'var(--status-warning-bg)' },
}

// ─── Invoice builder types + helpers ─────────────────────────────────────────

interface LineItem {
  id: string
  description: string
  quantity: string
  rate: string
}

interface InvoiceClient {
  id: string
  name: string
  email: string
  address?: string
  city?: string
}

const MOCK_CLIENTS: InvoiceClient[] = [
  { id: 'c1', name: 'Riverside Construction', email: 'billing@riversideconstruction.com', address: '842 Commerce Dr, Suite 200', city: 'Austin, TX 78744'    },
  { id: 'c2', name: 'Miller & Sons Plumbing',  email: 'accounts@millersons.com',           address: '1190 Industrial Blvd',       city: 'Round Rock, TX 78664' },
  { id: 'c3', name: 'Bright Realty LLC',       email: 'finance@brightrealtyco.com',        address: '340 Pine Street, Suite 800', city: 'Austin, TX 78701'    },
  { id: 'c4', name: 'Summit Legal Group',      email: 'accounts@summitlegal.com',          address: '500 W 5th Street, Floor 12', city: 'Austin, TX 78701'    },
]

function lineTotal(item: LineItem) {
  return (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0)
}

function fmt(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RecordsPage() {
  const router = useRouter()
  const [activeFilter,    setActiveFilter]    = useState<FilterKey>('all')
  const [searchQuery,     setSearchQuery]     = useState('')
  const [records,         setRecords]         = useState<RecentRecord[]>(RECENT_RECORDS)
  const [showNewInvoice,   setShowNewInvoice]  = useState(false)
  const [showNewDocument,  setShowNewDocument] = useState(false)
  // Invoice builder
  const [invoiceStep,      setInvoiceStep]     = useState<'build' | 'preview'>('build')
  const [clients,          setClients]         = useState<InvoiceClient[]>(MOCK_CLIENTS)
  const [selectedClient,   setSelectedClient]  = useState<InvoiceClient | null>(null)
  const [clientSearch,     setClientSearch]    = useState('')
  const [showClientDrop,   setShowClientDrop]  = useState(false)
  const [addingClient,     setAddingClient]    = useState(false)
  const [newClientName,    setNewClientName]   = useState('')
  const [newClientEmail,   setNewClientEmail]  = useState('')
  const [newClientAddress, setNewClientAddress] = useState('')
  const [newClientCity,    setNewClientCity]    = useState('')
  const [lineItems,        setLineItems]       = useState<LineItem[]>([{ id: 'li0', description: '', quantity: '1', rate: '' }])
  const [invoiceDueDate,   setInvoiceDueDate]  = useState('')
  const [invoiceNotes,     setInvoiceNotes]    = useState('')
  const [docForm,          setDocForm]         = useState({ title: '', type: 'contract', recipient: '', notes: '' })
  const [copiedLink,       setCopiedLink]      = useState(false)
  const [collectToken,     setCollectToken]    = useState('')
  const [showReviewModal,  setShowReviewModal] = useState(false)
  const [reviewingRecord,  setReviewingRecord] = useState<RecentRecord | null>(null)
  const [rejectMode,       setRejectMode]      = useState(false)
  const [rejectionReason,  setRejectionReason] = useState('')

  const collectExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  function openNewDocument() {
    setCollectToken(crypto.randomUUID())
    setShowNewDocument(true)
  }

  const counts = useMemo(() => ({
    all:      records.length,
    invoice:  records.filter(r => r.category === 'invoice').length,
    document: records.filter(r => r.category === 'document').length,
  }), [records])

  const visibleRecords = useMemo(() => {
    let result = records
    if (activeFilter !== 'all') {
      result = result.filter(r => r.category === activeFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.entity.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
      )
    }
    return result
  }, [activeFilter, searchQuery, records])

  const invoiceSubtotalAmt = lineItems.reduce((sum, item) => sum + lineTotal(item), 0)

  function openInvoiceModal() {
    setInvoiceStep('build')
    setSelectedClient(null)
    setClientSearch('')
    setShowClientDrop(false)
    setAddingClient(false)
    setNewClientName('')
    setNewClientEmail('')
    setLineItems([{ id: crypto.randomUUID(), description: '', quantity: '1', rate: '' }])
    setInvoiceDueDate('')
    setInvoiceNotes('')
    setShowNewInvoice(true)
  }

  function closeInvoiceModal() {
    setShowNewInvoice(false)
    setInvoiceStep('build')
    setSelectedClient(null)
    setShowClientDrop(false)
    setAddingClient(false)
  }

  function handleCreateInvoice() {
    const invoiceCount = records.filter(r => r.category === 'invoice').length
    const num          = String(invoiceCount + 1).padStart(4, '0')
    const formatted    = invoiceSubtotalAmt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    const newRecord: RecentRecord = {
      id:          `r${Date.now()}`,
      category:    'invoice',
      title:       `Invoice #${num} — $${formatted}`,
      entity:      selectedClient?.name ?? '',
      timeAgo:     'Just now',
      status:      'Sent',
      statusColor: 'var(--accent)',
      statusBg:    'var(--accent-light)',
    }
    setRecords(prev => [newRecord, ...prev])
    closeInvoiceModal()
  }

  function handleCreateDocument(e: React.FormEvent) {
    e.preventDefault()
    const TYPE_LABELS: Record<string, string> = {
      contract: 'Contract', w9: 'W-9', certificate: 'Certificate', agreement: 'Agreement', other: 'Document',
    }
    const newRecord: RecentRecord = {
      id:          `r${Date.now()}`,
      category:    'document',
      title:       `${TYPE_LABELS[docForm.type] ?? 'Document'} — ${docForm.title}`,
      entity:      docForm.recipient,
      timeAgo:     'Just now',
      status:      'In progress',
      statusColor: 'var(--status-warning)',
      statusBg:    'var(--status-warning-bg)',
    }
    setRecords(prev => [newRecord, ...prev])
    setDocForm({ title: '', type: 'contract', recipient: '', notes: '' })
    setShowNewDocument(false)
  }

  function openReview(record: RecentRecord) {
    setReviewingRecord(record)
    setRejectMode(false)
    setRejectionReason('')
    setShowReviewModal(true)
  }

  function handleApprove() {
    if (!reviewingRecord) return
    setRecords(prev => prev.map(r =>
      r.id === reviewingRecord.id
        ? { ...r, status: 'Received', statusColor: 'var(--status-success)', statusBg: 'var(--status-success-bg)', submittedFile: undefined, submittedBy: undefined }
        : r
    ))
    setShowReviewModal(false)
  }

  function handleRejectSend() {
    if (!reviewingRecord || !rejectionReason.trim()) return
    setRecords(prev => prev.map(r =>
      r.id === reviewingRecord.id
        ? { ...r, status: 'Resubmission requested', statusColor: 'var(--status-warning)', statusBg: 'var(--status-warning-bg)', submittedFile: undefined, submittedBy: undefined }
        : r
    ))
    setShowReviewModal(false)
    setRejectionReason('')
    setRejectMode(false)
  }

  const FILTERS: { key: FilterKey; label: string; icon?: React.ReactNode; count: number }[] = [
    { key: 'all',      label: 'All',       count: counts.all },
    { key: 'invoice',  label: 'Invoices',  icon: <RiReceiptLine size={12} />, count: counts.invoice },
    { key: 'document', label: 'Documents', icon: <RiFolderLine  size={12} />, count: counts.document },
  ]

  return (
    <>
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">

        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Records</h1>
          <p className="text-[13px] text-text-secondary mt-1">Your invoices, documents, and signed files in one place.</p>
        </div>

        {/* Section cards — side by side on desktop, stacked on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10 fw-stagger-cards">

          {/* Card 1 — Invoices */}
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-light)] flex items-center justify-center flex-shrink-0">
                <RiReceiptLine size={20} className="text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-[15px] font-semibold text-text-primary tracking-tight leading-tight">Invoices</h2>
              </div>
              <button
                type="button"
                onClick={openInvoiceModal}
                className="btn-primary !text-[12px] !px-3 !py-1.5 flex-shrink-0"
              >
                <RiAddLine size={13} />
                New Invoice
              </button>
            </div>
            <p className="text-[13px] text-text-secondary leading-relaxed mb-5">
              Track payments, approvals, and overdue accounts.
            </p>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-white border border-border-subtle rounded-lg px-3 py-2.5 text-center">
                <p className="text-[18px] font-bold text-text-primary tabular-nums leading-tight">18</p>
                <p className="text-[10px] text-text-tertiary font-medium mt-0.5 leading-tight">paid this month</p>
              </div>
              <div className="bg-white border border-border-subtle rounded-lg px-3 py-2.5 text-center">
                <p className="text-[15px] font-bold text-text-primary tabular-nums leading-tight">$52.4k</p>
                <p className="text-[10px] text-text-tertiary font-medium mt-0.5 leading-tight">collected</p>
              </div>
              <div className="bg-[var(--status-error-bg)] rounded-lg px-3 py-2.5 text-center">
                <p className="text-[18px] font-bold tabular-nums leading-tight" style={{ color: 'var(--status-error)' }}>3</p>
                <p className="text-[10px] font-medium mt-0.5 leading-tight" style={{ color: 'var(--status-error)' }}>overdue</p>
              </div>
            </div>

            {/* Recent invoice rows */}
            <div className="overflow-hidden mb-4">
              {records.filter(r => r.category === 'invoice').slice(0, 3).map((r, i, arr) => (
                <div key={r.id}
                  onClick={r.href ? () => router.push(r.href!) : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 hover:bg-teal-50 transition-colors ${i < arr.length - 1 ? 'border-b border-[#EBE6DF]' : ''} ${r.href ? 'cursor-pointer' : ''}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-text-primary truncate">{r.title}</p>
                    <p className="text-[11px] text-text-tertiary truncate">{r.entity}</p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md" style={{ background: r.statusBg, color: r.statusColor }}>
                      {r.status}
                    </span>
                    <span className="text-[10px] text-text-tertiary whitespace-nowrap">{r.timeAgo}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-auto">
              <Link href="/invoices" className="inline-flex items-center gap-2 text-[13px] font-semibold text-accent hover:text-accent-hover transition-colors group">
                View all Invoices
                <RiArrowRightLine size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Card 2 — Documents */}
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--status-warning-bg)] flex items-center justify-center flex-shrink-0">
                <RiFolderLine size={20} style={{ color: 'var(--status-warning)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-[15px] font-semibold text-text-primary tracking-tight leading-tight">Documents</h2>
              </div>
              <button
                type="button"
                onClick={openNewDocument}
                className="btn-primary !text-[12px] !px-3 !py-1.5 flex-shrink-0"
              >
                <RiAddLine size={13} />
                Request Doc
              </button>
            </div>
            <p className="text-[13px] text-text-secondary leading-relaxed mb-5">
              Contracts, W-9s, certificates, and collection requests.
            </p>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-white border border-border-subtle rounded-lg px-3 py-2.5 text-center">
                <p className="text-[18px] font-bold text-text-primary tabular-nums leading-tight">24</p>
                <p className="text-[10px] text-text-tertiary font-medium mt-0.5 leading-tight">documents</p>
              </div>
              <div className="bg-white border border-border-subtle rounded-lg px-3 py-2.5 text-center">
                <p className="text-[18px] font-bold text-text-primary tabular-nums leading-tight">6</p>
                <p className="text-[10px] text-text-tertiary font-medium mt-0.5 leading-tight">collections</p>
              </div>
              <div className="bg-[var(--accent-light)] rounded-lg px-3 py-2.5 text-center">
                <p className="text-[18px] font-bold tabular-nums leading-tight text-accent">2</p>
                <p className="text-[10px] font-medium mt-0.5 leading-tight text-accent">awaiting sig.</p>
              </div>
            </div>

            {/* Recent document rows */}
            <div className="overflow-hidden mb-4">
              {records.filter(r => r.category === 'document').slice(0, 3).map((r, i, arr) => (
                <div key={r.id}
                  onClick={r.href ? () => router.push(r.href!) : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 hover:bg-teal-50 transition-colors ${i < arr.length - 1 ? 'border-b border-[#EBE6DF]' : ''} ${r.href ? 'cursor-pointer' : ''}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-text-primary truncate">{r.title}</p>
                    <p className="text-[11px] text-text-tertiary truncate">{r.entity}</p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md" style={{ background: r.statusBg, color: r.statusColor }}>
                      {r.status}
                    </span>
                    <span className="text-[10px] text-text-tertiary whitespace-nowrap">{r.timeAgo}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-auto">
              <Link href="/docs/collections" className="inline-flex items-center gap-2 text-[13px] font-semibold text-accent hover:text-accent-hover transition-colors group">
                View all Documents
                <RiArrowRightLine size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Records section */}
        <div>
          {/* Section header */}
          <div className="flex items-center gap-3 mb-4">
            <RiFileList3Line size={15} className="text-text-tertiary flex-shrink-0" />
            <p className="text-[14px] font-semibold text-text-primary tracking-tight">Recent Records</p>
          </div>

          {/* Filter bar + search */}
          <div className="mb-4 flex flex-col sm:flex-row gap-3">
            {/* Filter pill tabs */}
            <div className="flex items-center gap-1 bg-white rounded-xl border border-[#D9D4CE] p-1 shadow-sm h-10">
              {FILTERS.map(({ key, label, icon, count }) => {
                const isActive = activeFilter === key
                return (
                  <button
                    key={key}
                    onClick={() => setActiveFilter(key)}
                    className={[
                      'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap h-full',
                      isActive
                        ? 'bg-[#0D1112] text-white shadow-sm'
                        : 'text-text-secondary hover:bg-surface-sunken hover:text-text-primary',
                    ].join(' ')}
                  >
                    {icon}
                    {label}
                    <span className={[
                      'text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none tabular-nums',
                      isActive ? 'bg-white/20 text-white' : 'bg-[#EBE6DF] text-[#8B9193]',
                    ].join(' ')}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Search input */}
            <div className="relative flex-1 max-w-sm">
              <RiSearchLine
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none"
              />
              <input
                type="text"
                placeholder="Search records…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-4 text-[13px] bg-surface border border-[#D9D4CE] rounded-lg text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-shadow"
              />
            </div>
          </div>

          {/* Records list */}
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden fw-stagger-cards">
            {visibleRecords.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-[14px] font-medium text-text-secondary">No records found</p>
                <p className="text-[12px] text-text-tertiary mt-1">Try a different filter or search term.</p>
              </div>
            ) : (
              visibleRecords.map((record, idx) => {
                const catCfg   = CATEGORY_CONFIG[record.category]
                const isLast   = idx === visibleRecords.length - 1
                const isPending = record.status === 'Pending Review' && record.category === 'document'
                return (
                  <div
                    key={record.id}
                    onClick={isPending ? () => openReview(record) : record.href ? () => router.push(record.href!) : undefined}
                    className={[
                      'flex items-center gap-4 px-5 py-3.5 transition-colors',
                      !isLast ? 'border-b border-[#EBE6DF]' : '',
                      isPending ? 'hover:bg-blue-50 cursor-pointer' : (record.href ? 'hover:bg-teal-50 cursor-pointer' : 'hover:bg-teal-50'),
                    ].join(' ')}
                  >
                    {/* Category icon */}
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: catCfg.bg }}
                    >
                      {record.category === 'invoice'
                        ? <RiReceiptLine size={13} style={{ color: catCfg.color }} />
                        : <RiFolderLine  size={13} style={{ color: catCfg.color }} />
                      }
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[13px] font-semibold text-text-primary truncate">{record.title}</p>
                      </div>
                      <p className="text-[12px] text-text-secondary mt-0.5 truncate">{record.entity}</p>
                    </div>

                    {/* Right side: status + action */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span
                        className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                        style={{ background: record.statusBg, color: record.statusColor }}
                      >
                        {(record.status === 'Paid' || record.status === 'Received') && <RiCheckLine size={10} />}
                        {(record.status === 'Overdue' || record.status === 'In progress' || record.status === 'Resubmission requested') && <RiTimeLine size={10} />}
                        {record.status === 'Pending Review' && <RiFileTextLine size={10} />}
                        {record.status}
                      </span>
                      {isPending ? (
                        <button
                          onClick={e => { e.stopPropagation(); openReview(record) }}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition-colors whitespace-nowrap"
                        >
                          Review →
                        </button>
                      ) : (
                        <p className="text-[11px] text-text-tertiary whitespace-nowrap">{record.timeAgo}</p>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

      </div>
    </div>

    {/* ── New Document Modal ───────────────────────────────────────────────── */}
    {showNewDocument && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        onClick={() => setShowNewDocument(false)}
      >
        <div
          className="bg-surface w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--status-warning-bg)' }}>
                <RiFolderLine size={14} style={{ color: 'var(--status-warning)' }} />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-text-primary leading-none">Request a Document</h3>
                <p className="text-[11px] text-text-tertiary mt-0.5">The recipient will get an email with a link to upload or complete it.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowNewDocument(false)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors"
            >
              <RiCloseLine size={16} />
            </button>
          </div>

          <form onSubmit={handleCreateDocument} className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
                Document Type <span className="text-[var(--status-error)]">*</span>
              </label>
              <select
                required
                value={docForm.type}
                onChange={e => setDocForm(f => ({ ...f, type: e.target.value }))}
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[13px] text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              >
                <option value="contract">Contract</option>
                <option value="w9">W-9</option>
                <option value="certificate">Certificate</option>
                <option value="agreement">Agreement</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
                Title <span className="text-[var(--status-error)]">*</span>
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Subcontractor Agreement Q2"
                value={docForm.title}
                onChange={e => setDocForm(f => ({ ...f, title: e.target.value }))}
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
                Send to (Recipient) <span className="text-[var(--status-error)]">*</span>
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Bright Realty LLC"
                value={docForm.recipient}
                onChange={e => setDocForm(f => ({ ...f, recipient: e.target.value }))}
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
                Notes <span className="text-text-tertiary font-normal">(optional)</span>
              </label>
              <textarea
                rows={2}
                placeholder="Any instructions or context for the recipient…"
                value={docForm.notes}
                onChange={e => setDocForm(f => ({ ...f, notes: e.target.value }))}
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all resize-none"
              />
            </div>

            {/* Intake link preview */}
            <div className="rounded-xl border border-border-default bg-surface-sunken px-3.5 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-text-tertiary mb-1.5 flex items-center gap-1">
                <RiLinksLine size={11} />
                Recipient upload link
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 min-w-0 truncate text-[11px] font-mono text-text-secondary">
                  flowerk.io/collect/{collectToken}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`https://flowerk.io/collect/${collectToken}`)
                    setCopiedLink(true)
                    setTimeout(() => setCopiedLink(false), 2000)
                  }}
                  className="flex-shrink-0 flex items-center gap-1 text-[11px] font-medium text-accent hover:text-accent-hover transition-colors"
                >
                  {copiedLink ? <RiCheckLine size={12} /> : <RiFileCopyLine size={12} />}
                  {copiedLink ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <p className="text-[10px] text-text-tertiary">Included in the email sent to the recipient.</p>
                <p className="text-[10px] text-text-tertiary flex-shrink-0 ml-3">Expires <span className="font-medium text-text-secondary">{collectExpiry}</span></p>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowNewDocument(false)}
                className="flex-1 py-2.5 rounded-lg border border-border-default text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary flex-1 justify-center">
                Send Request
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ── Document Review Modal ───────────────────────────────────────────── */}
    {showReviewModal && reviewingRecord && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        onClick={() => { setShowReviewModal(false); setRejectMode(false); setRejectionReason('') }}
      >
        <div
          className="bg-surface w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Modal header */}
          <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {rejectMode && (
                <button
                  type="button"
                  onClick={() => setRejectMode(false)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0"
                >
                  <RiArrowLeftLine size={15} />
                </button>
              )}
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#dbeafe' }}>
                <RiFileTextLine size={14} style={{ color: '#0369a1' }} />
              </div>
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold text-text-primary leading-none">
                  {rejectMode ? 'Request Correction' : 'Review Submission'}
                </h3>
                <p className="text-[11px] text-text-tertiary mt-0.5 truncate">
                  {reviewingRecord.title} · {reviewingRecord.entity}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { setShowReviewModal(false); setRejectMode(false); setRejectionReason('') }}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0"
            >
              <RiCloseLine size={16} />
            </button>
          </div>

          {/* ── Review view ── */}
          {!rejectMode && (
            <div className="px-6 py-5 space-y-4">
              {/* Submitted file card */}
              <div className="rounded-xl border border-border-default bg-surface-sunken px-4 py-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <RiFileTextLine size={18} className="text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-text-primary truncate">
                    {reviewingRecord.submittedFile ?? `${reviewingRecord.title}.pdf`}
                  </p>
                  <p className="text-[11px] text-text-tertiary mt-0.5">
                    Submitted by <span className="text-text-secondary">{reviewingRecord.submittedBy ?? 'recipient'}</span>
                  </p>
                  <p className="text-[11px] text-text-tertiary">{reviewingRecord.timeAgo}</p>
                </div>
                <button
                  type="button"
                  className="flex-shrink-0 flex items-center gap-1 text-[11px] font-medium text-accent hover:text-accent-hover transition-colors mt-1"
                >
                  <RiDownload2Line size={13} />
                  Download
                </button>
              </div>

              {/* Info note */}
              <p className="text-[12px] text-text-tertiary leading-relaxed">
                Review the submitted file carefully. <span className="text-text-secondary font-medium">Approving</span> marks this request as received and permanently expires the upload link. <span className="text-text-secondary font-medium">Requesting a correction</span> sends the recipient a new secure link.
              </p>

              {/* Action buttons */}
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-semibold transition-colors"
                >
                  <RiCheckboxCircleLine size={16} />
                  Approve Document
                </button>
                <button
                  type="button"
                  onClick={() => setRejectMode(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#E8E3DC] text-[13px] font-semibold text-text-secondary hover:bg-surface-sunken hover:text-text-primary transition-colors"
                >
                  <RiErrorWarningLine size={15} />
                  Request Correction
                </button>
              </div>
            </div>
          )}

          {/* ── Reject view ── */}
          {rejectMode && (
            <div className="px-6 py-5 space-y-4">
              {/* Warning banner */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-2.5">
                <RiErrorWarningLine size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-[12px] text-amber-800 leading-relaxed">
                  The recipient will receive an email explaining the issue along with a fresh secure link to resubmit. The old link is immediately invalidated.
                </p>
              </div>

              {/* Rejection reason */}
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
                  Reason for rejection <span className="text-[var(--status-error)]">*</span>
                </label>
                <textarea
                  rows={4}
                  autoFocus
                  placeholder="e.g. Certificate does not list Riverside Construction as additional insured. Please resubmit with the corrected policy."
                  value={rejectionReason}
                  onChange={e => setRejectionReason(e.target.value)}
                  className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all resize-none"
                />
                <p className="text-[11px] text-text-tertiary mt-1">This message will be included in the notification email.</p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setRejectMode(false)}
                  className="flex-1 py-2.5 rounded-lg border border-border-default text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRejectSend}
                  disabled={!rejectionReason.trim()}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#177F86] hover:bg-[#0f6e75] disabled:opacity-40 disabled:cursor-not-allowed text-white text-[13px] font-semibold transition-colors"
                >
                  <RiMailSendLine size={14} />
                  Send Notification
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )}

    {/* ── New Invoice Modal ─────────────────────────────────────────────────── */}
    {showNewInvoice && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        onClick={closeInvoiceModal}
      >
        <div
          className="bg-surface w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh]"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-border-subtle flex items-center gap-3 flex-shrink-0">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              {invoiceStep === 'preview' && (
                <button type="button" onClick={() => setInvoiceStep('build')}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0"
                >
                  <RiArrowLeftLine size={15} />
                </button>
              )}
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#177F86] to-[#0FB5B0] flex items-center justify-center flex-shrink-0">
                <RiReceiptLine size={14} className="text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold text-text-primary leading-none">
                  {invoiceStep === 'preview' ? 'Preview Invoice' : 'New Invoice'}
                </h3>
                {invoiceStep === 'preview' && selectedClient && (
                  <p className="text-[11px] text-text-tertiary mt-0.5">
                    This is what {selectedClient.name} will receive.
                  </p>
                )}
              </div>
            </div>
            <button type="button" onClick={closeInvoiceModal}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0"
            >
              <RiCloseLine size={16} />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="overflow-y-auto flex-1">

            {/* ── Step 1: Build ── */}
            {invoiceStep === 'build' && (
              <div className="px-6 py-5 space-y-5">

                {/* Client selector */}
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
                    Client <span className="text-[var(--status-error)]">*</span>
                  </label>
                  <div className="relative">
                    <button type="button"
                      onClick={() => { setShowClientDrop(v => !v); setClientSearch('') }}
                      className={[
                        'w-full flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-[13px] transition-all text-left',
                        selectedClient ? 'text-text-primary' : 'text-text-tertiary',
                        showClientDrop ? 'border-accent ring-2 ring-accent/10' : 'border-border-default',
                      ].join(' ')}
                    >
                      <span>{selectedClient ? selectedClient.name : 'Select a client…'}</span>
                      <RiArrowDownSLine size={15} className="text-text-tertiary flex-shrink-0" />
                    </button>

                    {showClientDrop && !addingClient && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-border-default rounded-xl shadow-lg z-20 overflow-hidden">
                        <div className="p-2 border-b border-border-subtle">
                          <input autoFocus type="text" placeholder="Search clients…"
                            value={clientSearch} onChange={e => setClientSearch(e.target.value)}
                            className="w-full rounded-lg px-3 py-2 text-[12px] bg-surface-sunken border border-border-subtle text-text-primary placeholder-text-tertiary outline-none focus:border-accent"
                          />
                        </div>
                        <div className="max-h-44 overflow-y-auto">
                          {clients
                            .filter(c => c.name.toLowerCase().includes(clientSearch.toLowerCase()))
                            .map(c => (
                              <button key={c.id} type="button"
                                onClick={() => { setSelectedClient(c); setShowClientDrop(false) }}
                                className={[
                                  'w-full text-left px-4 py-2.5 hover:bg-teal-50 transition-colors',
                                  selectedClient?.id === c.id ? 'bg-[var(--accent-light)]' : '',
                                ].join(' ')}
                              >
                                <p className="text-[13px] font-medium text-text-primary">{c.name}</p>
                                <p className="text-[11px] text-text-tertiary">{c.email}</p>
                              </button>
                            ))
                          }
                          {clients.filter(c => c.name.toLowerCase().includes(clientSearch.toLowerCase())).length === 0 && (
                            <p className="px-4 py-3 text-[12px] text-text-tertiary">No clients found.</p>
                          )}
                        </div>
                        <div className="border-t border-border-subtle p-2">
                          <button type="button"
                            onClick={() => { setAddingClient(true); setShowClientDrop(false) }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-medium text-accent hover:bg-[var(--accent-light)] transition-colors"
                          >
                            <RiAddLine size={14} />
                            Add new client
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Add new client inline form */}
                  {addingClient && (
                    <div className="mt-2 rounded-xl border border-border-default bg-surface-sunken p-4 space-y-3">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-text-tertiary">New client</p>
                      <input autoFocus type="text" placeholder="Client name *"
                        value={newClientName} onChange={e => setNewClientName(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none"
                      />
                      <input type="email" placeholder="Email address"
                        value={newClientEmail} onChange={e => setNewClientEmail(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none"
                      />
                      <input type="text" placeholder="Street address"
                        value={newClientAddress} onChange={e => setNewClientAddress(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none"
                      />
                      <input type="text" placeholder="City, State ZIP"
                        value={newClientCity} onChange={e => setNewClientCity(e.target.value)}
                        className="w-full rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none"
                      />
                      <div className="flex gap-2">
                        <button type="button"
                          onClick={() => { setAddingClient(false); setNewClientName(''); setNewClientEmail(''); setNewClientAddress(''); setNewClientCity('') }}
                          className="flex-1 py-2 rounded-lg border border-border-default text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
                        >Cancel</button>
                        <button type="button" disabled={!newClientName.trim()}
                          onClick={() => {
                            if (!newClientName.trim()) return
                            const nc: InvoiceClient = { id: `c${Date.now()}`, name: newClientName.trim(), email: newClientEmail.trim(), address: newClientAddress.trim() || undefined, city: newClientCity.trim() || undefined }
                            setClients(prev => [...prev, nc])
                            setSelectedClient(nc)
                            setAddingClient(false)
                            setNewClientName('')
                            setNewClientEmail('')
                            setNewClientAddress('')
                            setNewClientCity('')
                          }}
                          className="flex-1 py-2 rounded-lg bg-[#177F86] hover:bg-[#0f6e75] disabled:opacity-40 text-white text-[12px] font-semibold transition-colors"
                        >Add Client</button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Due date */}
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1.5">Due Date</label>
                  <input type="date" value={invoiceDueDate} onChange={e => setInvoiceDueDate(e.target.value)}
                    className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[13px] text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                  />
                </div>

                {/* Line items */}
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-2">
                    Line Items <span className="text-[var(--status-error)]">*</span>
                  </label>
                  <div className="grid grid-cols-[1fr_56px_88px_68px_24px] gap-1.5 mb-1.5 px-0.5">
                    {['Description', 'Qty', 'Rate', 'Total', ''].map(h => (
                      <p key={h} className="text-[10px] font-semibold uppercase tracking-widest text-text-tertiary">{h}</p>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {lineItems.map(item => (
                      <div key={item.id} className="grid grid-cols-[1fr_56px_88px_68px_24px] gap-1.5 items-center">
                        <input type="text" placeholder="Item description" value={item.description}
                          onChange={e => setLineItems(prev => prev.map(i => i.id === item.id ? { ...i, description: e.target.value } : i))}
                          className="rounded-lg border border-border-default bg-surface px-2.5 py-2 text-[12px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                        />
                        <input type="number" min="0" step="1" placeholder="1" value={item.quantity}
                          onChange={e => setLineItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: e.target.value } : i))}
                          className="rounded-lg border border-border-default bg-surface px-2 py-2 text-[12px] text-text-primary text-center focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                        />
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-text-tertiary text-[11px]">$</span>
                          <input type="number" min="0" step="0.01" placeholder="0.00" value={item.rate}
                            onChange={e => setLineItems(prev => prev.map(i => i.id === item.id ? { ...i, rate: e.target.value } : i))}
                            className="w-full rounded-lg border border-border-default bg-surface pl-5 pr-2 py-2 text-[12px] text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
                          />
                        </div>
                        <p className="text-[12px] font-semibold text-text-primary tabular-nums text-right">
                          {lineTotal(item) > 0 ? fmt(lineTotal(item)) : '—'}
                        </p>
                        <button type="button"
                          onClick={() => lineItems.length > 1 && setLineItems(prev => prev.filter(i => i.id !== item.id))}
                          className="w-6 h-6 flex items-center justify-center rounded-md text-text-tertiary hover:text-[var(--status-error)] hover:bg-[var(--status-error-bg)] transition-colors"
                        >
                          <RiCloseLine size={13} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <button type="button"
                      onClick={() => setLineItems(prev => [...prev, { id: crypto.randomUUID(), description: '', quantity: '1', rate: '' }])}
                      className="flex items-center gap-1.5 text-[12px] font-medium text-accent hover:text-accent-hover transition-colors"
                    >
                      <RiAddLine size={14} />
                      Add line item
                    </button>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-6 justify-end">
                        <p className="text-[11px] text-text-tertiary">Subtotal</p>
                        <p className="text-[12px] font-semibold text-text-primary tabular-nums w-24 text-right">{fmt(invoiceSubtotalAmt)}</p>
                      </div>
                      <div className="flex items-center gap-6 justify-end border-t border-border-subtle pt-1">
                        <p className="text-[12px] font-bold text-text-primary">Total due</p>
                        <p className="text-[13px] font-bold text-text-primary tabular-nums w-24 text-right">{fmt(invoiceSubtotalAmt)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
                    Notes <span className="text-text-tertiary font-normal">(optional)</span>
                  </label>
                  <textarea rows={2} placeholder="Payment terms, instructions…"
                    value={invoiceNotes} onChange={e => setInvoiceNotes(e.target.value)}
                    className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all resize-none"
                  />
                </div>

                {/* Build footer */}
                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={closeInvoiceModal}
                    className="flex-1 py-2.5 rounded-lg border border-border-default text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
                  >Cancel</button>
                  <button type="button"
                    disabled={!selectedClient || lineItems.every(i => !i.description.trim())}
                    onClick={() => setInvoiceStep('preview')}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#177F86] hover:bg-[#0f6e75] disabled:opacity-40 disabled:cursor-not-allowed text-white text-[13px] font-semibold transition-colors"
                  >
                    <RiEyeLine size={14} />
                    Preview Invoice
                  </button>
                </div>
              </div>
            )}

            {/* ── Step 2: Preview ── */}
            {invoiceStep === 'preview' && (
              <div className="bg-[#F8F7F5] px-5 py-6 space-y-4">
                {/* Invoice heading */}
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <h2 className="text-[20px] font-bold text-[#0D1112] tracking-tight">
                      Invoice #{String(records.filter(r => r.category === 'invoice').length + 1).padStart(4, '0')}
                    </h2>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                        style={{ background: '#FEF2F2', color: '#DC2626', borderColor: '#FCA5A5' }}>
                        Unpaid
                      </span>
                      {invoiceDueDate && (
                        <span className="text-[11px] text-[#6B7280]">
                          Due {new Date(invoiceDueDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#9CA3AF] uppercase tracking-wider font-medium">Amount due</p>
                    <p className="text-[22px] font-bold text-[#0D1112] tracking-tight mt-0.5">{fmt(invoiceSubtotalAmt)}</p>
                  </div>
                </div>

                {/* From / To */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-white rounded-xl border border-[#E8E3DC]">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-1.5">From</p>
                    <p className="text-[12px] font-semibold text-[#0D1112]">Your Company</p>
                    <p className="text-[11px] text-[#6B7280] mt-0.5">billing@yourcompany.com</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-1.5">To</p>
                    <p className="text-[12px] font-semibold text-[#0D1112]">{selectedClient?.name}</p>
                    <p className="text-[11px] text-[#6B7280] mt-0.5">{selectedClient?.email}</p>
                    {selectedClient?.address && <p className="text-[11px] text-[#6B7280]">{selectedClient.address}</p>}
                    {selectedClient?.city    && <p className="text-[11px] text-[#6B7280]">{selectedClient.city}</p>}
                  </div>
                </div>

                {/* Line items */}
                <div className="bg-white rounded-xl border border-[#E8E3DC] overflow-hidden">
                  <div className="grid grid-cols-[1fr_44px_76px_76px] gap-3 px-4 py-2.5 bg-[#F8F7F5] border-b border-[#E8E3DC]">
                    {['Description', 'Qty', 'Rate', 'Amount'].map(h => (
                      <p key={h} className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF]">{h}</p>
                    ))}
                  </div>
                  {lineItems.filter(i => i.description.trim()).map((item, idx, arr) => (
                    <div key={item.id}
                      className={`grid grid-cols-[1fr_44px_76px_76px] gap-3 px-4 py-3 ${idx < arr.length - 1 ? 'border-b border-[#F3F0EB]' : ''}`}
                    >
                      <p className="text-[12px] font-medium text-[#0D1112]">{item.description}</p>
                      <p className="text-[12px] text-[#6B7280]">{item.quantity}</p>
                      <p className="text-[12px] text-[#6B7280]">{item.rate ? fmt(parseFloat(item.rate)) : '—'}</p>
                      <p className="text-[12px] font-semibold text-[#0D1112]">{lineTotal(item) > 0 ? fmt(lineTotal(item)) : '—'}</p>
                    </div>
                  ))}
                  <div className="border-t border-[#E8E3DC] px-4 py-3 flex justify-between">
                    <p className="text-[13px] font-bold text-[#0D1112]">Total</p>
                    <p className="text-[13px] font-bold text-[#0D1112]">{fmt(invoiceSubtotalAmt)}</p>
                  </div>
                </div>

                {invoiceNotes && (
                  <div className="px-4 py-3 bg-white rounded-xl border border-[#E8E3DC]">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-1">Notes</p>
                    <p className="text-[11px] text-[#6B7280] leading-relaxed">{invoiceNotes}</p>
                  </div>
                )}

                {/* Pay button preview — non-interactive */}
                <div className="w-full py-3 rounded-2xl flex items-center justify-center text-white text-[13px] font-bold select-none pointer-events-none"
                  style={{ background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)', boxShadow: '0 4px 14px rgba(236,72,153,0.25)' }}>
                  Pay {fmt(invoiceSubtotalAmt)} →
                </div>
                <p className="text-center text-[10px] text-[#9CA3AF] -mt-2">Preview only — this button is inactive</p>
              </div>
            )}
          </div>

          {/* Preview step footer — pinned */}
          {invoiceStep === 'preview' && (
            <div className="px-6 py-4 border-t border-border-subtle flex gap-3 flex-shrink-0 bg-surface">
              <button type="button" onClick={() => setInvoiceStep('build')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-border-default text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
              >
                <RiArrowLeftLine size={14} />
                Edit
              </button>
              <button type="button" onClick={handleCreateInvoice} className="btn-primary flex-1 justify-center">
                <RiSendPlaneLine size={14} />
                Send Invoice
              </button>
            </div>
          )}
        </div>
      </div>
    )}
    </>
  )
}
