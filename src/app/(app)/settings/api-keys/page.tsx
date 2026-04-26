'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/context'
import {
  RiKey2Line,
  RiAddLine,
  RiDeleteBinLine,
  RiEyeLine,
  RiEyeOffLine,
  RiFileCopyLine,
  RiCheckLine,
  RiWebhookLine,
  RiCloseLine,
} from '@remixicon/react'
import { Tooltip } from '@/components/ui/Tooltip'

interface ApiKey {
  id: string
  name: string
  prefix: string
  created: string
  lastUsed: string | null
  scopes: string[]
}

const MOCK_KEYS: ApiKey[] = [
  { id: '1', name: 'Production',   prefix: 'fs_live_xKj9',  created: 'Jan 3, 2026',  lastUsed: '2 hours ago',  scopes: ['flows:read', 'flows:run', 'webhooks:manage'] },
  { id: '2', name: 'CRM Webhook',  prefix: 'fs_live_mQ2w',  created: 'Feb 12, 2026', lastUsed: 'Yesterday',    scopes: ['flows:run'] },
  { id: '3', name: 'Local Dev',    prefix: 'fs_test_aB7k',  created: 'Mar 28, 2026', lastUsed: null,           scopes: ['flows:read'] },
]

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  function handleCopy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <Tooltip content={copied ? 'Copied!' : 'Copy to clipboard'} side="top">
      <button
        type="button"
        onClick={handleCopy}
        className="w-6 h-6 rounded-lg flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors"
      >
        {copied ? <RiCheckLine size={12} className="text-[var(--status-success)]" /> : <RiFileCopyLine size={12} />}
      </button>
    </Tooltip>
  )
}

function KeyRow({ apiKey, onDelete, isNew }: { apiKey: ApiKey; onDelete: () => void; isNew?: boolean }) {
  const [revealed, setRevealed] = useState(false)
  const masked = apiKey.prefix + '•••••••••••••••••••••'
  const full   = apiKey.prefix + 'XXXX_DEMO_NOT_REAL'

  return (
    <div className={`px-6 py-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4 transition-colors duration-700 ${isNew ? 'bg-emerald-50/60' : ''}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[13px] font-medium text-text-primary">{apiKey.name}</p>
          {isNew && (
            <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full leading-none">New</span>
          )}
          <div className="flex gap-1 flex-wrap">
            {apiKey.scopes.map((s) => (
              <span key={s} className="text-[9px] font-mono font-medium bg-surface-sunken text-text-tertiary px-1.5 py-0.5 rounded border border-border-subtle">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <code className="text-[11px] font-mono text-text-tertiary">
            {revealed ? full : masked}
          </code>
          <Tooltip content={revealed ? 'Hide key' : 'Reveal full key'} side="top">
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              className="text-text-tertiary hover:text-text-primary transition-colors"
            >
              {revealed ? <RiEyeOffLine size={12} /> : <RiEyeLine size={12} />}
            </button>
          </Tooltip>
          {revealed && <CopyButton text={full} />}
        </div>
        <p className="text-[10px] text-text-tertiary mt-0.5">
          Created {apiKey.created} · Last used: {apiKey.lastUsed ?? 'Never'}
        </p>
      </div>
      <Tooltip content="Permanently revoke this API key" side="left">
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-[var(--status-error)] border border-[var(--status-error)]/20 hover:bg-red-50 transition-colors self-start sm:self-auto"
        >
          <RiDeleteBinLine size={12} />
          Revoke
        </button>
      </Tooltip>
    </div>
  )
}

export default function ApiKeysPage() {
  const { role, isLoading } = useAuth()
  const router = useRouter()
  const [keys,       setKeys]      = useState<ApiKey[]>(MOCK_KEYS)
  const [newName,    setNewName]   = useState('')
  const [newScope,   setNewScope]  = useState('flows:read')
  const [creating,   setCreating]  = useState(false)
  const [newKeyVal,  setNewKeyVal] = useState<string | null>(null)
  const [newKeyId,   setNewKeyId]  = useState<string | null>(null)
  const [webhookUrl, setWebhookUrl] = useState('')

  useEffect(() => {
    if (!isLoading && role === 'staff') router.replace('/dashboard')
  }, [role, isLoading, router])

  if (isLoading || role === 'staff') return null

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    setCreating(true)
    setTimeout(() => {
      const fake = 'fs_live_' + Math.random().toString(36).slice(2, 8)
      const id   = String(Date.now())
      setKeys((prev) => [
        ...prev,
        {
          id,
          name: newName.trim(),
          prefix: fake,
          created: 'Just now',
          lastUsed: null,
          scopes: [newScope],
        },
      ])
      setNewKeyVal(fake + '_XXXX_DEMO_NOT_REAL')
      setNewKeyId(id)
      setNewName('')
      setCreating(false)
      // Clear the "new" highlight after 6s
      setTimeout(() => setNewKeyId(null), 6000)
    }, 500)
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">API Keys</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Generate API keys to integrate Flowerk.io with external tools and services.
        </p>
      </div>

      {/* Create new key — always at top */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Generate a new scoped API key for external tools or scripts" side="right">
            <RiAddLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Create New Key</h3>
        </div>
        <form onSubmit={handleCreate} className="px-6 py-5 flex gap-3 flex-wrap">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Key name (e.g. Zapier Integration)"
            className="flex-1 min-w-[200px] rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
          />
          <select
            value={newScope}
            onChange={(e) => setNewScope(e.target.value)}
            className="rounded-lg border border-border-default bg-surface px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
          >
            <option value="flows:read">flows:read</option>
            <option value="flows:run">flows:run</option>
            <option value="flows:write">flows:write</option>
            <option value="webhooks:manage">webhooks:manage</option>
          </select>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
          >
            <RiKey2Line size={14} />
            {creating ? 'Generating…' : 'Generate Key'}
          </button>
        </form>
      </section>

      {/* New key banner — shown once immediately after generation */}
      {newKeyVal && (
        <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4">
          <RiKey2Line size={16} className="text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-emerald-800 mb-1">API key generated — copy it now</p>
            <p className="text-[11px] text-emerald-700 mb-3 leading-relaxed">
              This is the only time it will be shown. Store it somewhere safe — you won't be able to retrieve it again.
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 min-w-0 truncate bg-white border border-emerald-200 rounded-lg px-3 py-2 text-[12px] font-mono text-text-primary">
                {newKeyVal}
              </code>
              <CopyButton text={newKeyVal} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setNewKeyVal(null)}
            className="text-emerald-500 hover:text-emerald-700 transition-colors flex-shrink-0 mt-0.5"
          >
            <RiCloseLine size={16} />
          </button>
        </div>
      )}

      {/* Existing keys */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tooltip content="View, reveal, and revoke existing API keys" side="right">
              <RiKey2Line size={14} className="text-text-tertiary" />
            </Tooltip>
            <h3 className="text-[16px] font-semibold text-text-primary">Active Keys</h3>
          </div>
          <span className="text-[11px] text-text-tertiary">{keys.length} key{keys.length !== 1 ? 's' : ''}</span>
        </div>
        {keys.length === 0 ? (
          <div className="px-6 py-8 text-center text-[13px] text-text-tertiary">
            No API keys yet. Generate one above.
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {keys.map((key) => (
              <KeyRow
                key={key.id}
                apiKey={key}
                isNew={key.id === newKeyId}
                onDelete={() => setKeys((prev) => prev.filter((k) => k.id !== key.id))}
              />
            ))}
          </div>
        )}
      </section>

      {/* Webhook Secret */}
      <section className="bg-surface rounded-xl border border-border-default overflow-hidden">
        <div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
          <Tooltip content="Sign and verify inbound webhook payloads from external services" side="right">
            <RiWebhookLine size={14} className="text-text-tertiary" />
          </Tooltip>
          <h3 className="text-[16px] font-semibold text-text-primary">Inbound Webhook Secret</h3>
        </div>
        <div className="px-6 py-5 space-y-3">
          <p className="text-[12px] text-text-secondary leading-relaxed">
            Use this secret to verify that inbound webhook requests to Flowerk.io are coming from your authorized services.
          </p>
          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1">
              Webhook Endpoint URL
            </label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://yourapp.com/webhook/flowerk"
              className="w-full rounded-lg border border-border-default bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-3">
            <code className="flex-1 bg-[rgba(23,127,134,0.05)] border border-[rgba(23,127,134,0.2)] rounded-lg px-3.5 py-2.5 text-[12px] font-mono text-text-secondary">
              whsec_•••••••••••••••••••••••••
            </code>
            <button
              type="button"
              className="px-3.5 py-2.5 rounded-lg border border-border-default text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
            >
              Rotate Secret
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
