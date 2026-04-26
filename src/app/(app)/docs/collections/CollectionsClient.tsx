'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useDocsUnread } from '@/lib/docs/useDocsUnread'
import Link from 'next/link'
import {
  RiFolderLine,
  RiCheckLine,
  RiTimeLine,
  RiExternalLinkLine,
  RiLayoutGridLine,
  RiListUnordered,
  RiFilePdfLine,
  RiFileZipLine,
  RiFileTextLine,
  RiCheckboxCircleLine,
  RiTimerLine,
  RiCloseCircleLine,
  RiBellLine,
  RiCalendarLine,
  RiDownloadLine,
  RiEyeLine,
  RiInboxLine,
} from '@remixicon/react'
import { SearchWithSuggest } from '@/components/ui/SearchWithSuggest'

// ─── External storage demo data ──────────────────────────────────────────────

const GDRIVE_RECENT = [
  { name: 'Invoice #1042 — Miller & Sons Plumbing.pdf', type: 'pdf',  modified: '2h ago',  size: '248 KB', sharedWith: 'Maria Garcia' },
  { name: 'Q1 Compliance Audit Pack.zip',               type: 'zip',  modified: '1d ago',  size: '4.1 MB', sharedWith: '3 people' },
  { name: 'Highway 12 Permit Application.pdf',          type: 'pdf',  modified: '2d ago',  size: '1.2 MB', sharedWith: 'City of Austin' },
  { name: 'W-9 Form — Greenfield Dental.pdf',           type: 'pdf',  modified: '3d ago',  size: '180 KB', sharedWith: 'Greenfield Dental' },
  { name: 'Safety Walkthrough Report — Apr 2026.docx',  type: 'doc',  modified: '4d ago',  size: '92 KB',  sharedWith: 'OSHA Compliance' },
]

const DOCUSIGN_RECENT = [
  { name: 'Employment Agreement — Robert Kim',        status: 'signed',   signers: 2, modified: '5m ago',  envelope: 'ENV-0041' },
  { name: 'NDA — Apex Ventures LLC',                  status: 'pending',  signers: 1, modified: '2h ago',  envelope: 'ENV-0042' },
  { name: 'Retainer Agreement — Summit Legal Group',  status: 'pending',  signers: 3, modified: '1d ago',  envelope: 'ENV-0039' },
  { name: 'Equipment Lease — BlueSky Logistics',      status: 'signed',   signers: 2, modified: '3d ago',  envelope: 'ENV-0037' },
  { name: 'Subcontractor COI — Ironwood Builders',    status: 'voided',   signers: 1, modified: '5d ago',  envelope: 'ENV-0033' },
]

// Items modified within ~24h are considered "new"
function isNew(modified: string): boolean {
  return modified.includes('m ago') || modified.includes('h ago') || modified === '1d ago'
}

function FileIcon({ type }: { type: string }) {
  if (type === 'pdf') return <RiFilePdfLine size={13} className="text-red-400 flex-shrink-0" />
  if (type === 'zip') return <RiFileZipLine size={13} className="text-amber-400 flex-shrink-0" />
  return <RiFileTextLine size={13} className="text-blue-400 flex-shrink-0" />
}

function DocuSignStatusIcon({ status }: { status: string }) {
  if (status === 'signed')  return <RiCheckboxCircleLine size={13} className="text-emerald-500 flex-shrink-0" />
  if (status === 'voided')  return <RiCloseCircleLine    size={13} className="text-red-400 flex-shrink-0" />
  return <RiTimerLine size={13} className="text-amber-500 flex-shrink-0" />
}

function StorageCard({
  service,
  connected,
  onItemSeen,
}: {
  service: 'gdrive' | 'docusign'
  connected: boolean
  onItemSeen: (id: string) => void
}) {
  const isGDrive = service === 'gdrive'

  const recentItems = isGDrive ? GDRIVE_RECENT : DOCUSIGN_RECENT
  const newCount = recentItems.filter((d) => isNew(d.modified)).length

  const gdriveMeta = { files: 24, storage: '4.2 GB', synced: '3m ago', totalSize: '4.2 GB / 15 GB' }
  const docusignMeta = {
    pending: DOCUSIGN_RECENT.filter((d) => d.status === 'pending').length,
    signed:  DOCUSIGN_RECENT.filter((d) => d.status === 'signed').length,
    voided:  DOCUSIGN_RECENT.filter((d) => d.status === 'voided').length,
    synced: '12m ago',
  }

  return (
    <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
      {/* Card header */}
      <div className="px-5 pt-4 pb-3 border-b border-[#F2EDE8]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {isGDrive ? (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 bg-white border border-[#E8E3DD] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logos/google-drive.svg" alt="Google Drive" width={22} height={22} />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 bg-white border border-[#E8E3DD] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logos/docusign.png" alt="DocuSign" width={22} height={22} style={{ objectFit: 'contain' }} />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[24px] font-semibold text-[#0D1112]">{isGDrive ? 'Google Drive' : 'DocuSign'}</p>
                {newCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white leading-none"
                    style={{ background: 'linear-gradient(135deg, #F97316, #EC4899)' }}>
                    {newCount} new
                  </span>
                )}
              </div>
              <p className="text-[10px] text-[#8B9193] mt-0.5">{isGDrive ? 'Cloud file storage' : 'eSignature & envelopes'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Connected
            </span>
            <a
              href={isGDrive ? 'https://drive.google.com/drive/my-drive' : 'https://app.docusign.com/documents'}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#677174] hover:text-[#177F86] transition-colors"
            >
              Open <RiExternalLinkLine size={11} />
            </a>
          </div>
        </div>

        {/* KPIs */}
        <div className="flex items-center gap-5 mt-3.5">
          {isGDrive ? (
            <>
              <div>
                <p className="text-[18px] font-bold text-[#0D1112] leading-none">{gdriveMeta.files}</p>
                <p className="text-[10px] text-[#8B9193] mt-0.5">files synced</p>
              </div>
              <div className="w-px h-7 bg-[#F2EDE8]" />
              <div>
                <p className="text-[18px] font-bold text-[#0D1112] leading-none">{gdriveMeta.storage}</p>
                <p className="text-[10px] text-[#8B9193] mt-0.5">storage used</p>
              </div>
              <div className="w-px h-7 bg-[#F2EDE8]" />
              <div>
                <p className="text-[12px] font-medium text-[#677174] leading-none">Synced <span className="text-[#0D1112]">{gdriveMeta.synced}</span></p>
                <div className="mt-1 w-28 h-1 bg-[#F2EDE8] rounded-full">
                  <div className="h-full w-[28%] rounded-full" style={{ background: '#177F86' }} />
                </div>
                <p className="text-[9px] text-[#8B9193] mt-0.5">{gdriveMeta.totalSize}</p>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-[18px] font-bold text-amber-600 leading-none">{docusignMeta.pending}</p>
                <p className="text-[10px] text-[#8B9193] mt-0.5">awaiting signature</p>
              </div>
              <div className="w-px h-7 bg-[#F2EDE8]" />
              <div>
                <p className="text-[18px] font-bold text-emerald-600 leading-none">{docusignMeta.signed}</p>
                <p className="text-[10px] text-[#8B9193] mt-0.5">signed</p>
              </div>
              <div className="w-px h-7 bg-[#F2EDE8]" />
              <div>
                <p className="text-[18px] font-bold text-[#8B9193] leading-none">{docusignMeta.voided}</p>
                <p className="text-[10px] text-[#8B9193] mt-0.5">voided</p>
              </div>
              <div className="ml-auto text-[10px] text-[#8B9193]">Synced {docusignMeta.synced}</div>
            </>
          )}
        </div>
      </div>

      {/* Recent documents list */}
      <div>
        <div className="px-5 pt-3 pb-1.5 flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-[0.07em] text-[#8B9193]">Recent documents</p>
          {newCount > 0 && (
            <span className="text-[10px] text-[#8B9193]">{newCount} updated recently</span>
          )}
        </div>
        {(isGDrive ? GDRIVE_RECENT : DOCUSIGN_RECENT).map((doc, i) => {
          const itemIsNew = isNew(doc.modified)
          const itemId = `${isGDrive ? 'gdrive' : 'docusign'}-${i}`
          return (
            <a
              key={i}
              href={isGDrive ? 'https://drive.google.com/drive/my-drive' : 'https://app.docusign.com/documents'}
              target="_blank" rel="noopener noreferrer"
              onClick={() => { if (itemIsNew) onItemSeen(itemId) }}
              className={`flex items-center gap-2.5 px-5 h-12 border-t border-[#F2EDE8] hover:bg-[#FDFCFA] transition-colors group ${itemIsNew ? 'bg-[#FDFCFA]' : ''}`}
            >
              {isGDrive ? (
                <FileIcon type={(doc as typeof GDRIVE_RECENT[0]).type} />
              ) : (
                <DocuSignStatusIcon status={(doc as typeof DOCUSIGN_RECENT[0]).status} />
              )}
              <span className="flex-1 text-[12px] text-[#0D1112] truncate group-hover:text-[#177F86] transition-colors">
                {doc.name}
              </span>
              {itemIsNew && (
                <span className="flex-shrink-0 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full text-white leading-none"
                  style={{ background: 'linear-gradient(135deg, #F97316, #EC4899)' }}>
                  New
                </span>
              )}
              {isGDrive ? (
                <span className="text-[10px] text-[#8B9193] flex-shrink-0">{(doc as typeof GDRIVE_RECENT[0]).size}</span>
              ) : (
                <span className={`text-[10px] font-medium flex-shrink-0 capitalize ${
                  (doc as typeof DOCUSIGN_RECENT[0]).status === 'signed'  ? 'text-emerald-600' :
                  (doc as typeof DOCUSIGN_RECENT[0]).status === 'voided'  ? 'text-red-400' : 'text-amber-600'
                }`}>{(doc as typeof DOCUSIGN_RECENT[0]).status}</span>
              )}
              <span className="text-[10px] text-[#8B9193] flex-shrink-0 w-10 text-right">{doc.modified}</span>
              <RiExternalLinkLine size={10} className="text-[#C8C2BB] group-hover:text-[#177F86] flex-shrink-0 transition-colors" />
            </a>
          )
        })}
        <div className="px-5 py-2.5 border-t border-[#F2EDE8] flex justify-end">
          <a
            href={isGDrive ? 'https://drive.google.com/drive/my-drive' : 'https://app.docusign.com/documents'}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#177F86] hover:text-[#125D63] transition-colors"
          >
            View all in {isGDrive ? 'Drive' : 'DocuSign'} <RiExternalLinkLine size={11} />
          </a>
        </div>
      </div>
    </div>
  )
}

// ─── Received documents demo data ────────────────────────────────────────────

const RECEIVED_DOCS = [
  { id: 'r1', docType: 'W-9 Form',           fileName: 'w9_millers.pdf',         collectionId: 'dc-1', collectionName: 'Vendor W-9 Forms',        contact: 'Miller & Sons Plumbing', email: 'vendor@millersons.com',     date: '2026-04-08' },
  { id: 'r2', docType: 'Signed Agreement',   fileName: 'agreement_signed.pdf',   collectionId: 'dc-2', collectionName: 'New Client Onboarding',    contact: 'Robert Kim',             email: 'robert.kim@example.com',    date: '2026-04-05' },
  { id: 'r3', docType: 'ID Verification',    fileName: 'id_scan.jpg',            collectionId: 'dc-2', collectionName: 'New Client Onboarding',    contact: 'Robert Kim',             email: 'robert.kim@example.com',    date: '2026-04-02' },
  { id: 'r4', docType: 'Employee List',      fileName: 'employees_q1.xlsx',      collectionId: 'dc-3', collectionName: 'Q1 Compliance Audit',      contact: 'Acme Contractor',        email: 'hr@acme.test',              date: '2026-03-20' },
  { id: 'r5', docType: 'Safety Cert',        fileName: 'osha_cert.pdf',          collectionId: 'dc-3', collectionName: 'Q1 Compliance Audit',      contact: 'Acme Contractor',        email: 'safety@acme.test',          date: '2026-03-15' },
  { id: 'r6', docType: 'Insurance Policy',   fileName: 'policy_2026.pdf',        collectionId: 'dc-3', collectionName: 'Q1 Compliance Audit',      contact: 'Acme Contractor',        email: 'ops@acme.test',             date: '2026-03-12' },
  { id: 'r7', docType: 'Annual Report',      fileName: 'annual_2025.pdf',        collectionId: 'dc-3', collectionName: 'Q1 Compliance Audit',      contact: 'Acme Contractor',        email: 'ops@acme.test',             date: '2026-03-10' },
  { id: 'r8', docType: 'Signed Lease',       fileName: 'lease_12a.pdf',          collectionId: 'dc-5', collectionName: 'Lease Documentation, 12A', contact: 'Bright Realty LLC',      email: 'finance@brightrealty.com',  date: '2026-03-05' },
] as const

type ReceivedDoc = typeof RECEIVED_DOCS[number]

function docFileIcon(fileName: string) {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf')  return <RiFilePdfLine  size={14} className="text-red-400  flex-shrink-0" />
  if (ext === 'zip')  return <RiFileZipLine  size={14} className="text-amber-400 flex-shrink-0" />
  if (['jpg','jpeg','png'].includes(ext)) return <RiFileTextLine size={14} className="text-purple-400 flex-shrink-0" />
  return <RiFileTextLine size={14} className="text-blue-400 flex-shrink-0" />
}

const PAGE_SIZE = 20

function PaginationBar({
  page, totalPages, total, onPage,
}: {
  page: number; totalPages: number; total: number; onPage: (p: number) => void
}) {
  if (total === 0) return null
  const start = (page - 1) * PAGE_SIZE + 1
  const end   = Math.min(page * PAGE_SIZE, total)
  return (
    <div className="flex items-center justify-between py-2.5 px-1">
      <span className="text-[12px] text-text-tertiary">
        {start}–{end} of {total} document{total !== 1 ? 's' : ''}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1 rounded-lg border border-border-default text-[12px] text-text-secondary hover:bg-surface-sunken disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          ← Prev
        </button>
        <span className="px-3 py-1 text-[12px] text-text-tertiary">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          className="px-3 py-1 rounded-lg border border-border-default text-[12px] text-text-secondary hover:bg-surface-sunken disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  )
}

function ReceivedDocsTab({ allCollectionNames }: { allCollectionNames: string[] }) {
  const [search,    setSearch]    = useState('')
  const [colFilter, setColFilter] = useState('all')
  const [sortBy,    setSortBy]    = useState<'newest' | 'oldest' | 'company'>('newest')
  const [page,      setPage]      = useState(1)

  const q = search.trim().toLowerCase()
  const filtered = [...RECEIVED_DOCS].filter((d) => {
    const matchesSearch = !q || d.fileName.toLowerCase().includes(q) || d.docType.toLowerCase().includes(q) || d.contact.toLowerCase().includes(q)
    const matchesCol    = colFilter === 'all' || d.collectionId === colFilter
    return matchesSearch && matchesCol
  }).sort((a, b) => {
    if (sortBy === 'company') return a.contact.localeCompare(b.contact)
    if (sortBy === 'oldest')  return new Date(a.date).getTime() - new Date(b.date).getTime()
    return new Date(b.date).getTime() - new Date(a.date).getTime() // newest
  })

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage    = Math.min(page, totalPages)
  const pageItems   = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function handleFilter(newSearch: string, newCol: string) {
    setSearch(newSearch); setColFilter(newCol); setPage(1)
  }

  const collectionOptions = Array.from(new Map(RECEIVED_DOCS.map((d) => [d.collectionId, d.collectionName])).entries())

  const cols = '2fr 1.4fr 1.4fr 90px 80px'

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <RiInboxLine size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
          <input
            value={search}
            onChange={(e) => handleFilter(e.target.value, colFilter)}
            placeholder="Search by file, doc type, contact…"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border-default bg-surface text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
          />
        </div>
        <select
          value={colFilter}
          onChange={(e) => handleFilter(search, e.target.value)}
          className="rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="all">All collections</option>
          {collectionOptions.map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value as typeof sortBy); setPage(1) }}
          className="rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="company">Company A–Z</option>
        </select>
        {(search || colFilter !== 'all') && (
          <button onClick={() => handleFilter('', 'all')}
            className="text-[12px] text-text-tertiary hover:text-text-secondary transition-colors">
            Clear
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <RiInboxLine size={32} className="mx-auto mb-3 text-text-tertiary/40" />
          <p className="text-[14px] font-medium text-text-secondary">No documents found</p>
          <p className="text-[12px] text-text-tertiary mt-1">Try adjusting your search or filter.</p>
        </div>
      ) : (
        <>
          {/* Top pagination */}
          <PaginationBar page={safePage} totalPages={totalPages} total={filtered.length} onPage={setPage} />

          <div className="bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm">
            {/* Header */}
            <div className="px-5 h-10 border-b border-border-subtle bg-surface-sunken grid items-center gap-4"
                 style={{ gridTemplateColumns: cols }}>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">Document</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">Collection</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">From</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide pl-2">Received</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">Actions</span>
            </div>

            {/* Rows */}
            <div className="divide-y divide-border-subtle">
              {pageItems.map((doc) => (
                <div key={doc.id} className="group px-5 py-3 grid items-center gap-4 hover:bg-teal-50 transition-colors"
                     style={{ gridTemplateColumns: cols }}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    {docFileIcon(doc.fileName)}
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-text-primary truncate">{doc.fileName}</p>
                      <p className="text-[11px] text-text-tertiary truncate">{doc.docType}</p>
                    </div>
                  </div>
                  <Link href={`/docs/collections/${doc.collectionId}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[12px] text-accent hover:underline truncate">
                    {doc.collectionName}
                  </Link>
                  <div className="min-w-0">
                    <p className="text-[12px] text-text-primary truncate">{doc.contact}</p>
                    <p className="text-[11px] text-text-tertiary truncate">{doc.email}</p>
                  </div>
                  <p className="text-[12px] text-text-secondary pl-2">
                    {new Date(doc.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                  <div className="flex items-center gap-2">
                    <button onClick={() => {}} title="View"
                      className="inline-flex items-center gap-1 text-[11px] text-text-secondary hover:text-text-primary transition-colors">
                      <RiEyeLine size={13} />
                    </button>
                    <button onClick={() => {}} title="Download"
                      className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline transition-colors">
                      <RiDownloadLine size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom pagination */}
          <PaginationBar page={safePage} totalPages={totalPages} total={filtered.length} onPage={setPage} />
        </>
      )}
    </div>
  )
}

// ─── Types ───────────────────────────────────────────────────────────────────

export type ColRow = {
  id: string
  name: string
  required_docs: string[]
  deadline: string | null
  status: string
  created_at: string
  gdrive_folder_url?: string | null
  contact_name?: string | null
  contact_email?: string | null
}

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  open:     { bg: 'var(--accent-light)',      color: 'var(--accent)',         label: 'Open'     },
  complete: { bg: 'var(--status-success-bg)', color: 'var(--status-success)', label: 'Complete' },
  expired:  { bg: 'var(--status-error-bg)',   color: 'var(--status-error)',   label: 'Expired'  },
}

const GROUP_STATUS_ORDER = ['open', 'expired', 'complete']

// ─── Collection card ─────────────────────────────────────────────────────────

function CollectionCard({
  col,
  submissionCounts,
  newDocCount = 0,
  onSeen,
}: {
  col: ColRow
  submissionCounts: Record<string, number>
  newDocCount?: number
  onSeen?: () => void
}) {
  const router = useRouter()
  const style = STATUS_STYLES[col.status] ?? STATUS_STYLES.open
  const received = submissionCounts[col.id] ?? 0
  const total = col.required_docs.length
  const pct = total > 0 ? Math.round((received / total) * 100) : 0
  const hasNew = newDocCount > 0

  function handleClick() {
    if (hasNew) onSeen?.()
    router.push(`/docs/collections/${col.id}`)
  }

  return (
    <div
      className="relative"
      style={hasNew ? { padding: '1px', background: 'linear-gradient(45deg, #F97316, #EC4899)', borderRadius: '13px' } : undefined}
    >
      {/* "New" pulse dot — top-right corner */}
      {hasNew && (
        <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center z-10">
          <span className="absolute inline-flex w-4 h-4 rounded-full opacity-40 animate-ping" style={{ background: 'linear-gradient(45deg, #F97316, #EC4899)' }} />
          <span className="relative inline-flex w-3.5 h-3.5 rounded-full border-2 border-[var(--surface)]" style={{ background: 'linear-gradient(45deg, #F97316, #EC4899)' }} />
        </span>
      )}
      <div
        onClick={handleClick}
        onKeyDown={(e) => { if (e.key === 'Enter') handleClick() }}
        role="link"
        tabIndex={0}
        className={`app-card group relative flex flex-col gap-4 cursor-pointer ${hasNew ? 'rounded-[11px]' : 'rounded-xl'} shadow-sm bg-surface p-5 hover:shadow-md transition-all`}
      >
        {/* Badges row — top */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className="text-[11px] font-medium px-2 py-0.5 rounded-full"
            style={{ background: style.bg, color: style.color }}
          >
            {style.label}
          </span>
          {hasNew && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: 'linear-gradient(45deg, #F97316, #EC4899)' }}>
              {newDocCount} New
            </span>
          )}
          {col.gdrive_folder_url && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => { e.stopPropagation(); window.open(col.gdrive_folder_url!, '_blank', 'noopener,noreferrer') }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); window.open(col.gdrive_folder_url!, '_blank', 'noopener,noreferrer') } }}
              title="Open folder in Google Drive"
              className="inline-flex items-center gap-0.5 text-[10px] font-medium text-text-tertiary hover:text-accent transition-colors px-1.5 py-0.5 rounded-lg border border-border-subtle hover:border-accent/30 hover:bg-surface-sunken cursor-pointer"
            >
              Drive <RiExternalLinkLine size={10} />
            </span>
          )}
        </div>

        {/* Title */}
        <div>
          <h3 className="text-[14px] font-semibold text-text-primary group-hover:text-accent transition-colors truncate leading-snug">
            {col.name}
          </h3>
          {col.contact_name && (
            <p className="text-[12px] text-text-tertiary truncate mt-1">{col.contact_name}</p>
          )}
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-[11px] text-text-tertiary mb-1.5">
            <span>{received} of {total} received</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 bg-surface-sunken rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-4 text-[11px] text-text-tertiary">
          <span className="flex items-center gap-1">
            <RiCheckLine size={13} />
            {total} docs required
          </span>
          {col.deadline && (
            <span className="flex items-center gap-1">
              <RiTimeLine size={13} />
              Due {new Date(col.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main client component ────────────────────────────────────────────────────

export function CollectionsClient({
  collections,
  submissionCounts,
  newDocCounts = {},
  gdriveConnected = false,
  docusignConnected = false,
}: {
  collections: ColRow[]
  submissionCounts: Record<string, number>
  newDocCounts?: Record<string, number>
  gdriveConnected?: boolean
  docusignConnected?: boolean
}) {
  const { markSeen } = useDocsUnread()
  const router = useRouter()

  const [activeTab, setActiveTab]     = useState<'collections' | 'received'>('collections')
  const [search, setSearch]           = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy]           = useState<'newest' | 'deadline' | 'progress' | 'business'>('newest')
  const [groupBy, setGroupBy]         = useState<'none' | 'status'>('none')
  const [localStatus, setLocalStatus] = useState<Record<string, string>>({})
  const [remindSent, setRemindSent]   = useState<Record<string, boolean>>({})
  const [viewMode, setViewMode] = useState<'card' | 'list'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('collections-view') as 'card' | 'list') ?? 'list'
    }
    return 'list'
  })

  // ── Filter ──────────────────────────────────────────────────────────────────
  let result = collections
  if (search.trim()) {
    const q = search.toLowerCase()
    result = result.filter((c) => c.name.toLowerCase().includes(q))
  }
  if (statusFilter !== 'all') {
    result = result.filter((c) => c.status === statusFilter)
  }

  // ── Sort ────────────────────────────────────────────────────────────────────
  if (sortBy === 'deadline') {
    result = [...result].sort((a, b) => {
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })
  } else if (sortBy === 'progress') {
    result = [...result].sort((a, b) => {
      const pct = (c: ColRow) =>
        c.required_docs.length > 0 ? (submissionCounts[c.id] ?? 0) / c.required_docs.length : 0
      return pct(b) - pct(a)
    })
  } else if (sortBy === 'business') {
    result = [...result].sort((a, b) => a.name.localeCompare(b.name))
  } else {
    // newest
    result = [...result].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  }

  // ── Group ───────────────────────────────────────────────────────────────────
  const grouped: Record<string, ColRow[]> = {}
  if (groupBy === 'status') {
    for (const c of result) {
      ;(grouped[c.status] ??= []).push(c)
    }
  } else {
    grouped['all'] = result
  }
  const groupKeys =
    groupBy === 'status'
      ? GROUP_STATUS_ORDER.filter((k) => (grouped[k]?.length ?? 0) > 0)
      : ['all']

  const isFiltering = search.trim() !== '' || statusFilter !== 'all'

  const totalReceived = RECEIVED_DOCS.length

  return (
    <div>
      {/* Tab switcher */}
      <div className="flex items-center gap-1 border-b border-border-subtle mb-6">
        <button
          onClick={() => setActiveTab('collections')}
          className={[
            'px-4 py-2.5 text-[13px] font-medium transition-colors border-b-2 -mb-px',
            activeTab === 'collections'
              ? 'border-accent text-accent'
              : 'border-transparent text-text-secondary hover:text-text-primary',
          ].join(' ')}
        >
          Collections
          <span className={`ml-1.5 text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${activeTab === 'collections' ? 'bg-accent/10 text-accent' : 'bg-surface-sunken text-text-tertiary'}`}>
            {collections.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('received')}
          className={[
            'px-4 py-2.5 text-[13px] font-medium transition-colors border-b-2 -mb-px',
            activeTab === 'received'
              ? 'border-accent text-accent'
              : 'border-transparent text-text-secondary hover:text-text-primary',
          ].join(' ')}
        >
          Received Documents
          <span className={`ml-1.5 text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${activeTab === 'received' ? 'bg-accent/10 text-accent' : 'bg-surface-sunken text-text-tertiary'}`}>
            {totalReceived}
          </span>
        </button>
      </div>

      {/* Received Documents tab */}
      {activeTab === 'received' && (
        <ReceivedDocsTab allCollectionNames={collections.map((c) => c.name)} />
      )}

      {/* Collections tab */}
      {activeTab === 'collections' && <>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        {/* Search */}
        <SearchWithSuggest
          value={search}
          onChange={setSearch}
          placeholder="Search collections…"
          storageKey="collections"
          className="flex-1 min-w-[180px] max-w-xs"
          suggestions={collections.map((c) => ({
            id: c.id,
            label: c.name,
            sublabel: `${c.status}${c.deadline ? ` · Due ${new Date(c.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}`,
            icon: <RiFolderLine size={12} />,
          }))}
        />

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="complete">Complete</option>
          <option value="expired">Expired</option>
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="newest">Sort: Newest</option>
          <option value="business">Sort: Business A–Z</option>
          <option value="deadline">Sort: Due soonest</option>
          <option value="progress">Sort: Most complete</option>
        </select>

        {/* Group by */}
        <select
          value={groupBy}
          onChange={(e) => setGroupBy(e.target.value as typeof groupBy)}
          className="rounded-lg border border-border-default bg-surface px-3 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="none">Group: None</option>
          <option value="status">Group: By status</option>
        </select>

        {/* Clear + count when filtering */}
        {isFiltering && (
          <>
            <span className="text-[12px] text-text-tertiary">
              {result.length} result{result.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={() => { setSearch(''); setStatusFilter('all') }}
              className="text-[12px] text-text-tertiary hover:text-text-secondary transition-colors"
            >
              Clear
            </button>
          </>
        )}

        {/* View toggle */}
        <div className="ml-auto flex items-center rounded-lg border border-border-default bg-surface p-0.5 gap-0.5">
          <button onClick={() => { setViewMode('card'); localStorage.setItem('collections-view', 'card') }} title="Card view"
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'card' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
            <RiLayoutGridLine size={14} />
          </button>
          <button onClick={() => { setViewMode('list'); localStorage.setItem('collections-view', 'list') }} title="List view"
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
            <RiListUnordered size={14} />
          </button>
        </div>
      </div>

      {/* Results */}
      {result.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[15px] font-medium text-text-secondary mb-1">No collections found</p>
          <p className="text-[13px] text-text-tertiary">Try adjusting your search or filters.</p>
        </div>
      ) : viewMode === 'card' ? (
          <div className="space-y-8">
            {groupKeys.map((key) => (
              <div key={key}>
                {groupBy === 'status' && (
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary mb-3 px-1">
                    {STATUS_STYLES[key]?.label ?? key}
                    <span className="ml-1.5 font-normal normal-case">({grouped[key]?.length ?? 0})</span>
                  </h3>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 fw-stagger-cards">
                  {(grouped[key] ?? []).map((col) => (
                    <CollectionCard key={col.id} col={col} submissionCounts={submissionCounts} newDocCount={newDocCounts[col.id] ?? 0} onSeen={() => markSeen(col.id)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── List view ──────────────────────────────────────────────────────── */
          <div className="bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm">
            <div className="px-5 h-10 border-b border-border-subtle bg-surface-sunken grid gap-4 items-center"
                 style={{ gridTemplateColumns: '1fr 200px 100px 80px 80px' }}>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">Collection</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">Contact</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">Progress</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide pl-2">Due</span>
              <span className="text-[11px] font-medium text-text-tertiary uppercase tracking-wide">Status</span>
            </div>
            <div className="divide-y divide-border-subtle fw-stagger-cards">
              {result.map((col) => {
                const effectiveStatus = localStatus[col.id] ?? col.status
                const style    = STATUS_STYLES[effectiveStatus] ?? STATUS_STYLES.open
                const received = submissionCounts[col.id] ?? 0
                const total    = col.required_docs.length
                const pct      = total > 0 ? Math.round((received / total) * 100) : 0
                const hasNew   = (newDocCounts[col.id] ?? 0) > 0
                return (
                  <div key={col.id} className="relative group hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transition-colors cursor-pointer" onClick={() => { if (hasNew) markSeen(col.id); router.push(`/docs/collections/${col.id}`) }}>
                    <div className="px-5 py-3.5 grid gap-4 items-center relative" style={{ gridTemplateColumns: '1fr 200px 100px 80px 80px' }}>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-semibold text-text-primary group-hover:text-accent transition-colors truncate">{col.name}</p>
                          {hasNew && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold text-white flex-shrink-0" style={{ background: 'linear-gradient(45deg, #F97316, #EC4899)' }}>
                              {newDocCounts[col.id]} New
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-[12px] text-text-secondary truncate relative">{col.contact_name ?? '—'}</p>
                      <div className="relative">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-surface-sunken rounded-full overflow-hidden">
                            <div className="h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-[11px] text-text-tertiary w-7 text-right flex-shrink-0">{pct}%</span>
                        </div>
                        <p className="text-[10px] text-text-tertiary mt-0.5">{received}/{total} docs</p>
                      </div>
                      <p className="text-[12px] text-text-secondary relative pl-2">
                        {col.deadline ? new Date(col.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
                      </p>
                      <span className="relative text-[11px] font-medium px-2 py-0.5 rounded-full w-fit transition-colors" style={{ background: style.bg, color: style.color }}>
                        {style.label}
                      </span>
                    </div>

                    {/* Hover action buttons */}
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                      {effectiveStatus === 'open' && (
                        <>
                          <button
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              setRemindSent(prev => ({ ...prev, [col.id]: true }))
                              setTimeout(() => setRemindSent(prev => ({ ...prev, [col.id]: false })), 2500)
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white border border-border-default shadow-sm hover:border-accent/50 hover:text-accent text-text-secondary transition-colors"
                          >
                            {remindSent[col.id] ? (
                              <><RiCheckLine size={11} className="text-emerald-500" /><span className="text-emerald-600">Sent!</span></>
                            ) : (
                              <><RiBellLine size={11} /> Remind</>
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              setLocalStatus(prev => ({ ...prev, [col.id]: 'complete' }))
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white border border-border-default shadow-sm hover:border-emerald-400 hover:text-emerald-600 text-text-secondary transition-colors"
                          >
                            <RiCheckboxCircleLine size={11} /> Complete
                          </button>
                        </>
                      )}
                      {effectiveStatus === 'expired' && (
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            setLocalStatus(prev => ({ ...prev, [col.id]: 'open' }))
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white border border-border-default shadow-sm hover:border-amber-400 hover:text-amber-600 text-text-secondary transition-colors"
                        >
                          <RiCalendarLine size={11} /> Extend
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="px-5 h-9 flex items-center border-t border-border-subtle bg-surface-sunken">
              <p className="text-[11px] text-text-tertiary">{result.length} collection{result.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
      )}

      </>}

      {/* External Storage section */}
      {activeTab === 'collections' && (gdriveConnected || docusignConnected) && (
        <div className="mt-16">
          <h2 className="text-[14px] font-semibold text-text-primary tracking-tight mb-3">External Storage</h2>
          <div className={`grid gap-4 ${gdriveConnected && docusignConnected ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-lg'}`}>
            {gdriveConnected && <StorageCard service="gdrive" connected={gdriveConnected} onItemSeen={markSeen} />}
            {docusignConnected && <StorageCard service="docusign" connected={docusignConnected} onItemSeen={markSeen} />}
          </div>
        </div>
      )}
    </div>
  )
}
