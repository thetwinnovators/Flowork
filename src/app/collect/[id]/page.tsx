'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import {
  RiUploadCloud2Line,
  RiFileTextLine,
  RiCheckLine,
  RiShieldCheckLine,
  RiLockLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiMailLine,
  RiTimeLine,
} from '@remixicon/react'

// ─── Types ────────────────────────────────────────────────────────────────────

type PageState = 'upload' | 'submitted' | 'rejected' | 'expired'

interface CollectRequest {
  id:           string
  company:      { name: string; initials: string; color: string; tagline?: string }
  documentType: string
  title:        string
  recipient:    string
  notes?:       string
  dueDate?:     string
  expiresAt:    string
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK: CollectRequest = {
  id:           'f8a2c9e1-3b7d-4f5a-9c2e-1a4b6d8e0f72',
  company: {
    name:     'Riverside Construction',
    initials: 'RC',
    color:    '#177F86',
    tagline:  'General Contractor · Austin, TX',
  },
  documentType: 'Certificate of Insurance',
  title:        'COI Certificate — Downtown Renovation',
  recipient:    'Summit Legal Group',
  notes:        'Please upload your current Certificate of Insurance. The policy must cover general liability of at least $1M and list Riverside Construction as an additional insured.',
  dueDate:      'Apr 30, 2026',
  expiresAt:    'May 22, 2026',
}

const MOCK_REJECTION_REASON =
  'The uploaded certificate does not list Riverside Construction as an additional insured. Please update your COI with your insurance provider and resubmit.'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACCEPTED = '.pdf,.doc,.docx,.jpg,.jpeg,.png'
const MAX_MB   = 25

function formatBytes(bytes: number) {
  if (bytes < 1024)        return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CollectPage() {
  const searchParams = useSearchParams()
  const request      = MOCK

  // Demo: ?status=rejected | expired to preview those states
  const [pageState,  setPageState]  = useState<PageState>('upload')
  const [files,      setFiles]      = useState<File[]>([])
  const [dragging,   setDrag]       = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const s = searchParams.get('status')
    if (s === 'rejected' || s === 'expired') setPageState(s)
  }, [searchParams])

  const addFiles = useCallback((incoming: FileList | null) => {
    if (!incoming) return
    const valid = Array.from(incoming).filter(f => f.size <= MAX_MB * 1024 * 1024)
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name))
      return [...prev, ...valid.filter(f => !names.has(f.name))]
    })
  }, [])

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (files.length === 0) return
    setSubmitting(true)
    setTimeout(() => { setSubmitting(false); setPageState('submitted') }, 1800)
  }

  // ── Expired ──────────────────────────────────────────────────────────────────
  if (pageState === 'expired') {
    return (
      <Shell company={request.company}>
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-sm w-full text-center">
            <div className="w-14 h-14 rounded-full bg-[#F3F0EB] flex items-center justify-center mx-auto mb-4">
              <RiTimeLine size={24} className="text-[#9CA3AF]" />
            </div>
            <h1 className="text-[22px] font-bold text-[#0D1112] tracking-tight mb-2">This link has expired</h1>
            <p className="text-[14px] text-[#6B7280] leading-relaxed">
              This upload link is no longer active. It either expired after 30 days or has already been used.
            </p>
            <p className="text-[13px] text-[#6B7280] mt-3">
              Contact <span className="font-medium text-[#0D1112]">{request.company.name}</span> if you need a new link.
            </p>
          </div>
        </div>
      </Shell>
    )
  }

  // ── Submitted (link now expired — single use) ─────────────────────────────
  if (pageState === 'submitted') {
    return (
      <Shell company={request.company}>
        <div className="flex-1 py-12 w-full">

          {/* Header */}
          <div className="text-center mb-8 px-4 max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <RiCheckLine size={26} className="text-green-600" />
            </div>
            <h1 className="text-[24px] font-bold text-[#0D1112] tracking-tight mb-2">Document received</h1>
            <p className="text-[14px] text-[#6B7280] leading-relaxed max-w-xs mx-auto">
              {request.company.name} has been notified and will review your submission.
            </p>
            {/* Single-use expiry notice */}
            <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 bg-[#F3F0EB] rounded-full">
              <RiTimeLine size={12} className="text-[#9CA3AF]" />
              <span className="text-[11px] text-[#6B7280]">This link has expired — it can only be used once</span>
            </div>
          </div>

          {/* Document preview */}
          <div className="px-4 max-w-3xl mx-auto">
            <div className="rounded-2xl border border-[#E8E3DC] overflow-hidden bg-white shadow-sm">
              <Image src="/w4.png" alt="W-4 form preview" width={1200} height={840} className="w-full h-auto" priority />
            </div>
          </div>

          {/* Submitted files — overlaps image */}
          <div className="px-4 max-w-lg mx-auto -mt-10 relative z-10">
            <div className="bg-white rounded-xl border border-[#E8E3DC] px-4 py-3 shadow-lg mb-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-2">Submitted files</p>
              {files.map((f, i, arr) => (
                <div key={f.name} className={`flex items-center gap-3 py-2.5 ${i < arr.length - 1 ? 'border-b border-[#F3F0EB]' : ''}`}>
                  <RiFileTextLine size={15} className="text-[#177F86] flex-shrink-0" />
                  <p className="text-[13px] text-[#374151] flex-1 min-w-0 truncate">{f.name}</p>
                  <span className="text-[11px] text-[#9CA3AF] flex-shrink-0">{formatBytes(f.size)}</span>
                </div>
              ))}
            </div>

            {/* What happens next */}
            <div className="bg-white rounded-xl border border-[#E8E3DC] px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-3">What happens next</p>
              <div className="space-y-3">
                {[
                  { icon: <RiCheckLine size={13} className="text-green-600" />, bg: 'bg-green-100', text: 'Your document has been submitted successfully.' },
                  { icon: <RiFileTextLine size={13} className="text-[#177F86]" />, bg: 'bg-[var(--accent-light)]', text: `${request.company.name} will review your submission.` },
                  { icon: <RiMailLine size={13} className="text-amber-600" />, bg: 'bg-amber-50', text: "If corrections are needed, you'll receive an email with a new upload link and specific instructions." },
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full ${step.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      {step.icon}
                    </div>
                    <p className="text-[12px] text-[#374151] leading-relaxed">{step.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[12px] text-[#9CA3AF] text-center mt-6">You can safely close this window.</p>
          </div>
        </div>
      </Shell>
    )
  }

  // ── Rejected — resubmission required ─────────────────────────────────────
  if (pageState === 'rejected') {
    return (
      <Shell company={request.company}>
        <div className="flex-1 px-4 py-10 max-w-xl mx-auto w-full">

          {/* Rejection header */}
          <div className="mb-6 p-5 bg-amber-50 border border-amber-200 rounded-2xl">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                <RiErrorWarningLine size={18} className="text-amber-600" />
              </div>
              <div>
                <p className="text-[14px] font-bold text-[#0D1112] mb-1">Resubmission required</p>
                <p className="text-[13px] text-[#6B7280] leading-relaxed">{MOCK_REJECTION_REASON}</p>
              </div>
            </div>
          </div>

          {/* Request details */}
          <div className="mb-6">
            <h1 className="text-[22px] font-bold text-[#0D1112] tracking-tight leading-tight">{request.title}</h1>
            <p className="text-[13px] text-[#6B7280] mt-1.5">
              Requested by <span className="font-medium text-[#0D1112]">{request.company.name}</span>
              {request.dueDate && <> · Due <span className="font-medium text-[#0D1112]">{request.dueDate}</span></>}
            </p>
          </div>

          {/* Original instructions */}
          {request.notes && (
            <div className="mb-6 px-4 py-3.5 bg-white rounded-xl border border-[#E8E3DC]">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-1.5">Instructions</p>
              <p className="text-[13px] text-[#374151] leading-relaxed">{request.notes}</p>
            </div>
          )}

          {/* Upload form — fresh submission */}
          <form onSubmit={handleSubmit}>
            <div
              onDragOver={e => { e.preventDefault(); setDrag(true) }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={[
                'relative mb-4 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all',
                dragging
                  ? 'border-[#177F86] bg-[rgba(23,127,134,0.05)]'
                  : files.length > 0
                    ? 'border-[#D1D5DB] bg-white py-6'
                    : 'border-[#D1D5DB] bg-white py-12 hover:border-[#177F86] hover:bg-[rgba(23,127,134,0.03)]',
              ].join(' ')}
            >
              <input ref={inputRef} type="file" multiple accept={ACCEPTED} className="sr-only" onChange={e => addFiles(e.target.files)} />
              {files.length === 0 ? (
                <>
                  <div className="w-12 h-12 rounded-xl bg-[rgba(23,127,134,0.08)] flex items-center justify-center mb-3">
                    <RiUploadCloud2Line size={24} className="text-[#177F86]" />
                  </div>
                  <p className="text-[14px] font-semibold text-[#0D1112] mb-1">Drop corrected file here or <span className="text-[#177F86]">browse</span></p>
                  <p className="text-[12px] text-[#9CA3AF]">PDF, Word, or image · Max {MAX_MB} MB per file</p>
                </>
              ) : (
                <div className="w-full px-4 space-y-1.5" onClick={e => e.stopPropagation()}>
                  {files.map((f, i) => (
                    <div key={f.name} className="flex items-center gap-3 px-3 py-2.5 bg-[#F8F7F5] rounded-xl border border-[#E8E3DC]">
                      <RiFileTextLine size={15} className="text-[#177F86] flex-shrink-0" />
                      <div className="flex-1 min-w-0 text-left">
                        <p className="text-[12px] font-medium text-[#0D1112] truncate">{f.name}</p>
                        <p className="text-[10px] text-[#9CA3AF]">{formatBytes(f.size)}</p>
                      </div>
                      <button type="button" onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}
                        className="w-5 h-5 rounded-md flex items-center justify-center text-[#9CA3AF] hover:text-[#374151] hover:bg-[#E8E3DC] transition-colors">
                        <RiCloseLine size={13} />
                      </button>
                    </div>
                  ))}
                  <button type="button" onClick={() => inputRef.current?.click()}
                    className="w-full py-2 text-[12px] text-[#177F86] font-medium hover:underline">
                    + Add another file
                  </button>
                </div>
              )}
            </div>

            <button type="submit" disabled={files.length === 0 || submitting}
              className="w-full py-4 rounded-2xl text-white text-[15px] font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)', boxShadow: files.length > 0 ? '0 4px 16px rgba(236,72,153,0.3)' : 'none' }}>
              {submitting
                ? <><span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Uploading…</>
                : <><RiUploadCloud2Line size={16} />Resubmit {files.length > 0 ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Corrected Document'}</>
              }
            </button>

            <TrustRow />
          </form>
        </div>
      </Shell>
    )
  }

  // ── Upload form (default) ─────────────────────────────────────────────────
  return (
    <Shell company={request.company}>
      <div className="flex-1 px-4 py-10 max-w-xl mx-auto w-full">

        <div className="mb-8">
          <h1 className="text-[26px] font-bold text-[#0D1112] tracking-tight leading-tight">{request.title}</h1>
          <p className="text-[13px] text-[#6B7280] mt-1.5">
            Requested by <span className="font-medium text-[#0D1112]">{request.company.name}</span>
            {request.dueDate && <> · Due <span className="font-medium text-[#0D1112]">{request.dueDate}</span></>}
          </p>
        </div>

        {request.notes && (
          <div className="mb-6 px-4 py-3.5 bg-white rounded-xl border border-[#E8E3DC]">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#9CA3AF] mb-1.5">Instructions</p>
            <p className="text-[13px] text-[#374151] leading-relaxed">{request.notes}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div
            onDragOver={e => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={[
              'relative mb-4 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all',
              dragging
                ? 'border-[#177F86] bg-[rgba(23,127,134,0.05)]'
                : files.length > 0
                  ? 'border-[#D1D5DB] bg-white py-6'
                  : 'border-[#D1D5DB] bg-white py-12 hover:border-[#177F86] hover:bg-[rgba(23,127,134,0.03)]',
            ].join(' ')}
          >
            <input ref={inputRef} type="file" multiple accept={ACCEPTED} className="sr-only" onChange={e => addFiles(e.target.files)} />
            {files.length === 0 ? (
              <>
                <div className="w-12 h-12 rounded-xl bg-[rgba(23,127,134,0.08)] flex items-center justify-center mb-3">
                  <RiUploadCloud2Line size={24} className="text-[#177F86]" />
                </div>
                <p className="text-[14px] font-semibold text-[#0D1112] mb-1">Drop files here or <span className="text-[#177F86]">browse</span></p>
                <p className="text-[12px] text-[#9CA3AF]">PDF, Word, or image · Max {MAX_MB} MB per file</p>
              </>
            ) : (
              <div className="w-full px-4 space-y-1.5" onClick={e => e.stopPropagation()}>
                {files.map((f, i) => (
                  <div key={f.name} className="flex items-center gap-3 px-3 py-2.5 bg-[#F8F7F5] rounded-xl border border-[#E8E3DC]">
                    <RiFileTextLine size={15} className="text-[#177F86] flex-shrink-0" />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-[12px] font-medium text-[#0D1112] truncate">{f.name}</p>
                      <p className="text-[10px] text-[#9CA3AF]">{formatBytes(f.size)}</p>
                    </div>
                    <button type="button" onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}
                      className="w-5 h-5 rounded-md flex items-center justify-center text-[#9CA3AF] hover:text-[#374151] hover:bg-[#E8E3DC] transition-colors">
                      <RiCloseLine size={13} />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => inputRef.current?.click()}
                  className="w-full py-2 text-[12px] text-[#177F86] font-medium hover:underline">
                  + Add another file
                </button>
              </div>
            )}
          </div>

          <button type="submit" disabled={files.length === 0 || submitting}
            className="w-full py-4 rounded-2xl text-white text-[15px] font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #F97316, #EC4899, #3B82F6)', boxShadow: files.length > 0 ? '0 4px 16px rgba(236,72,153,0.3)' : 'none' }}>
            {submitting
              ? <><span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Uploading…</>
              : <><RiUploadCloud2Line size={16} />Submit {files.length > 0 ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Document'}</>
            }
          </button>

          <TrustRow />
        </form>
      </div>
    </Shell>
  )
}

// ─── Shared sub-components ────────────────────────────────────────────────────

function Shell({ company, children }: { company: CollectRequest['company']; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col">
      <div className="w-full border-b border-[#E8E3DC] bg-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0"
            style={{ background: company.color }}>
            {company.initials}
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#0D1112] leading-none">{company.name}</p>
            {company.tagline && <p className="text-[11px] text-[#6B7280] mt-0.5">{company.tagline}</p>}
          </div>
        </div>
        <a href="https://flowerk.io" target="_blank" rel="noopener noreferrer"
          className="text-[10px] text-[#9CA3AF] hover:text-[#6B7280] transition-colors flex items-center gap-1">
          Powered by <span className="font-semibold text-[#177F86]">Flowerk</span>
        </a>
      </div>
      {children}
      <div className="border-t border-[#E8E3DC] py-5 text-center">
        <p className="text-[11px] text-[#9CA3AF]">
          Powered by <a href="https://flowerk.io" className="font-semibold text-[#177F86] hover:underline">Flowerk.io</a>
          {' '}· <a href="#" className="hover:text-[#6B7280] transition-colors">Privacy</a>
          {' '}· <a href="#" className="hover:text-[#6B7280] transition-colors">Report issue</a>
        </p>
      </div>
    </div>
  )
}

function TrustRow() {
  return (
    <div className="flex items-center justify-center gap-4 mt-5">
      <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]"><RiLockLine size={11} />SSL encrypted</div>
      <span className="text-[#D1D5DB]">·</span>
      <div className="flex items-center gap-1 text-[10px] text-[#9CA3AF]"><RiShieldCheckLine size={11} />Secure file transfer</div>
    </div>
  )
}
