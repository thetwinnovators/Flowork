'use client'

import { useState } from 'react'
import {
  RiDatabase2Line,
  RiDownloadLine,
  RiDeleteBinLine,
  RiShieldLine,
  RiFileLine,
  RiCheckLine,
  RiAlertLine,
} from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'

export default function DataPrivacyPage() {
  const [exporting, setExporting]   = useState(false)
  const [exported,  setExported]    = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  function handleExport() {
    setExporting(true)
    setTimeout(() => {
      setExporting(false)
      setExported(true)
      setTimeout(() => setExported(false), 4000)
    }, 1500)
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Data &amp; Privacy</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Export your data, manage privacy settings, and delete your account.
        </p>
      </div>

      {/* Privacy overview */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="How Flowerk.io stores, encrypts, and protects your workspace data" side="right">
            <RiShieldLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">How We Handle Your Data</h3>
        </div>
        <div className="px-6 py-5 space-y-3">
          {[
            { icon: <RiShieldLine size={14} />, text: 'Portal credentials are encrypted at rest using AES-256-GCM.' },
            { icon: <RiFileLine   size={14} />, text: 'Flowerk.io never stores plain-text portal passwords.' },
            { icon: <RiShieldLine size={14} />, text: 'Data in transit is encrypted using TLS.' },
            { icon: <RiFileLine   size={14} />, text: 'AI is used only for advisory classification — never for submitting data to portals.' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2.5 text-[12px] text-text-secondary">
              <span className="text-accent flex-shrink-0 mt-0.5">{item.icon}</span>
              {item.text}
            </div>
          ))}
          <a
            href="#"
            className="inline-flex items-center gap-1 text-[12px] text-accent hover:underline mt-1"
          >
            Read our full Privacy Policy →
          </a>
        </div>
      </section>

      {/* Export data */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Download a complete JSON archive of your workspace" side="right">
            <RiDownloadLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Export Your Data</h3>
        </div>
        <div className="px-6 py-5 space-y-4">
          <p className="text-[13px] text-text-secondary leading-relaxed">
            Download a complete copy of your workspace data including flows, run history, templates, and settings. Exported as a JSON archive.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Workflows',    count: '8 flows' },
              { label: 'Run History',  count: '340 runs' },
              { label: 'Templates',    count: '12 saved' },
              { label: 'Integrations', count: 'Config only' },
              { label: 'Settings',     count: 'All settings' },
              { label: 'Documents',    count: 'Metadata only' },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-2 text-[12px]">
                <RiCheckLine size={13} className="text-[var(--status-success)] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-text-primary">{item.label}</p>
                  <p className="text-text-tertiary">{item.count}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
            >
              <RiDownloadLine size={14} />
              {exporting ? 'Preparing export…' : 'Request Export'}
            </button>
            {exported && (
              <p className="text-[12px] font-medium text-[var(--status-success)] flex items-center gap-1.5">
                <RiCheckLine size={13} />
                Export ready — check your email.
              </p>
            )}
          </div>
          <p className="text-[11px] text-text-tertiary">
            We&apos;ll email you a download link within a few minutes.
          </p>
        </div>
      </section>

      {/* Danger zone */}
      <section className="bg-surface rounded-xl border border-[var(--status-error)]/20 overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--status-error)]/15 bg-red-50/60 flex items-center gap-2">
          <Tooltip content="Permanently delete your account and all associated data — irreversible" side="right">
            <RiAlertLine size={14} className="text-[var(--status-error)]" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-[var(--status-error)]">Danger Zone</h3>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <p className="text-[13px] font-medium text-text-primary">Delete Account &amp; Workspace</p>
            <p className="text-[12px] text-text-secondary mt-0.5 leading-relaxed">
              Permanently delete your account, all flows, run history, credentials, and connected integrations.
              This action cannot be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--status-error)]/30 bg-red-50 text-[var(--status-error)] px-4 py-2.5 text-[13px] font-medium hover:bg-red-100 transition-colors"
          >
            <RiDeleteBinLine size={14} />
            Delete My Account
          </button>
        </div>
      </section>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: 'rgba(0,0,0,0.4)' }}
          onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }}
        >
          <div
            className="bg-surface rounded-2xl shadow-2xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <RiDeleteBinLine size={18} className="text-[var(--status-error)]" />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-text-primary">Delete Account</h3>
                <p className="text-[11px] text-text-tertiary">This cannot be undone.</p>
              </div>
            </div>
            <p className="text-[13px] text-text-secondary leading-relaxed mb-4">
              All your flows, run history, documents, credentials, and account data will be permanently deleted. Your subscription will be cancelled.
            </p>
            <div className="mb-4">
              <label className="block text-[12px] font-medium text-text-secondary mb-1">
                Type <strong className="font-mono">DELETE</strong> to confirm
              </label>
              <input
                type="text"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="DELETE"
                className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-[var(--status-error)] outline-none transition-all"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }}
                className="flex-1 rounded-lg border border-border-default py-2.5 text-[13px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirm !== 'DELETE'}
                className="flex-1 rounded-lg bg-[var(--status-error)] text-white py-2.5 text-[13px] font-medium disabled:opacity-40 hover:brightness-110 transition-all"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
