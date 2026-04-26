'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { RiArrowRightSLine, RiReceiptLine, RiCloseLine, RiLayoutGridLine, RiListUnordered } from '@remixicon/react'
import { InvoiceStatusBadge } from '@/components/invoices/InvoiceStatusBadge'
import { SearchWithSuggest } from '@/components/ui/SearchWithSuggest'

// ─── Types ────────────────────────────────────────────────────────────────────

export type InvListRow = {
  id: string
  client_name: string
  client_email: string
  total: number
  status: string
  due_date: string | null
  created_at: string
}

type SortKey = 'created_desc' | 'created_asc' | 'amount_desc' | 'amount_asc' | 'due_soonest' | 'client_az'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(date: string, opts?: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString('en-US', opts ?? { month: 'short', day: 'numeric', year: 'numeric' })
}

// ─── Component ────────────────────────────────────────────────────────────────

export function InvoicesClient({
  invoices,
  isDemo,
}: {
  invoices: InvListRow[]
  isDemo: boolean
}) {
  const [search, setSearch]   = useState('')
  const [sort, setSort]       = useState<SortKey>('created_desc')
  const [minAmt, setMinAmt]   = useState('')
  const [maxAmt, setMaxAmt]   = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list')

  // ── Build suggestion list ────────────────────────────────────────────────────
  const suggestions = useMemo(() =>
    invoices.map((inv) => ({
      id: inv.id,
      label: inv.client_name,
      sublabel: `${inv.client_email} · $${Number(inv.total).toLocaleString('en-US', { minimumFractionDigits: 2 })} · ${inv.status}`,
      icon: <RiReceiptLine size={12} />,
    })),
    [invoices]
  )

  // ── Filter ───────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = [...invoices]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (inv) =>
          inv.client_name.toLowerCase().includes(q) ||
          inv.client_email.toLowerCase().includes(q) ||
          inv.status.toLowerCase().includes(q) ||
          String(inv.total).includes(q)
      )
    }

    const min = parseFloat(minAmt)
    const max = parseFloat(maxAmt)
    if (!isNaN(min)) list = list.filter((inv) => Number(inv.total) >= min)
    if (!isNaN(max)) list = list.filter((inv) => Number(inv.total) <= max)

    // ── Sort ─────────────────────────────────────────────────────────────────
    switch (sort) {
      case 'created_desc': list.sort((a, b) => b.created_at.localeCompare(a.created_at)); break
      case 'created_asc':  list.sort((a, b) => a.created_at.localeCompare(b.created_at)); break
      case 'amount_desc':  list.sort((a, b) => Number(b.total) - Number(a.total));         break
      case 'amount_asc':   list.sort((a, b) => Number(a.total) - Number(b.total));         break
      case 'due_soonest':  list.sort((a, b) => {
        if (!a.due_date) return 1
        if (!b.due_date) return -1
        return a.due_date.localeCompare(b.due_date)
      }); break
      case 'client_az':    list.sort((a, b) => a.client_name.localeCompare(b.client_name)); break
    }

    return list
  }, [invoices, search, sort, minAmt, maxAmt])

  const isFiltering = search.trim() !== '' || minAmt !== '' || maxAmt !== ''

  function clearFilters() {
    setSearch('')
    setMinAmt('')
    setMaxAmt('')
  }

  if (invoices.length === 0) return null

  return (
    <>
      {/* ── Toolbar ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">

        {/* Search */}
        <SearchWithSuggest
          value={search}
          onChange={setSearch}
          placeholder="Search invoices…"
          storageKey="invoices"
          className="flex-1 min-w-[200px] max-w-sm"
          suggestions={suggestions}
        />

        {/* Amount range */}
        <div className="flex items-center gap-1.5">
          <span className="text-[12px] text-text-tertiary">$</span>
          <input
            type="number"
            placeholder="Min"
            value={minAmt}
            onChange={(e) => setMinAmt(e.target.value)}
            className="w-20 px-2.5 py-2 rounded-lg border border-border-default bg-surface text-[12px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
          />
          <span className="text-[11px] text-text-tertiary">–</span>
          <input
            type="number"
            placeholder="Max"
            value={maxAmt}
            onChange={(e) => setMaxAmt(e.target.value)}
            className="w-20 px-2.5 py-2 rounded-lg border border-border-default bg-surface text-[12px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
          />
        </div>

        {/* Sort */}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-lg border border-border-default bg-surface pl-3 pr-8 py-2 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none cursor-pointer"
        >
          <option value="created_desc">Sort: Newest first</option>
          <option value="created_asc">Sort: Oldest first</option>
          <option value="amount_desc">Sort: Amount high → low</option>
          <option value="amount_asc">Sort: Amount low → high</option>
          <option value="due_soonest">Sort: Due soonest</option>
          <option value="client_az">Sort: Client A → Z</option>
        </select>

        {/* Clear + count */}
        {isFiltering && (
          <>
            <span className="text-[12px] text-text-tertiary">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-[12px] text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-surface-sunken transition-colors"
            >
              <RiCloseLine size={13} /> Clear
            </button>
          </>
        )}

        {/* View toggle */}
        <div className="ml-auto flex items-center rounded-lg border border-border-default bg-surface p-0.5 gap-0.5">
          <button onClick={() => setViewMode('list')} title="List view"
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
            <RiListUnordered size={14} />
          </button>
          <button onClick={() => setViewMode('card')} title="Card view"
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'card' ? 'bg-[#1C1917] text-white' : 'text-text-tertiary hover:text-text-primary'}`}>
            <RiLayoutGridLine size={14} />
          </button>
        </div>
      </div>

      {/* ── Results ─────────────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[14px] font-medium text-text-secondary mb-1">No invoices match</p>
          <p className="text-[12px] text-text-tertiary mb-4">Try adjusting your search or filters.</p>
          <button onClick={clearFilters} className="text-[12px] text-accent hover:underline">Clear filters</button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Created</th>
                <th style={{ width: 36 }} />
              </tr>
            </thead>
            <tbody className="fw-stagger-cards">
              {filtered.map((inv) => (
                <tr key={inv.id} className="group relative">
                  <td>
                    <Link href={`/invoices/${inv.id}${isDemo ? '?demo=1' : ''}`} className="absolute inset-0" aria-label={`View ${inv.client_name}`} />
                    <p className="font-medium text-text-primary group-hover:text-accent transition-colors relative">{inv.client_name}</p>
                    <p className="text-[11px] text-text-tertiary mt-0.5 relative">{inv.client_email}</p>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span className="font-semibold text-text-primary tabular-nums relative">
                      ${Number(inv.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td>
                    <span className="relative"><InvoiceStatusBadge status={inv.status} /></span>
                  </td>
                  <td className="text-text-secondary">
                    <span className="relative">{inv.due_date ? fmt(inv.due_date) : <span className="text-text-tertiary">—</span>}</span>
                  </td>
                  <td className="text-text-tertiary">
                    <span className="relative">{fmt(inv.created_at, { month: 'short', day: 'numeric' })}</span>
                  </td>
                  <td>
                    <span className="flex items-center justify-center w-7 h-7 rounded-xl text-text-tertiary group-hover:text-accent transition-colors relative">
                      <RiArrowRightSLine size={16} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 h-8 flex items-center border-t border-border-subtle bg-surface-sunken">
            <p className="text-[11px] text-text-tertiary">
              {filtered.length} invoice{filtered.length !== 1 ? 's' : ''}
              {isFiltering && invoices.length !== filtered.length && (
                <span className="ml-1 text-text-tertiary">of {invoices.length}</span>
              )}
              {isDemo && <span className="ml-1 text-amber-600">(demo data)</span>}
            </p>
          </div>
        </div>
      ) : (
        /* ── Card view ──────────────────────────────────────────────────────── */
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 fw-stagger-cards">
            {filtered.map((inv) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}${isDemo ? '?demo=1' : ''}`}
                className="group bg-surface rounded-xl border border-border-default shadow-sm hover:shadow-md hover:border-border-strong transition-all p-4 flex flex-col"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-text-primary group-hover:text-accent transition-colors truncate">{inv.client_name}</p>
                    <p className="text-[11px] text-text-tertiary truncate mt-0.5">{inv.client_email}</p>
                  </div>
                  <InvoiceStatusBadge status={inv.status} />
                </div>
                <p className="text-[22px] font-bold text-text-primary tabular-nums leading-none mb-3">
                  ${Number(inv.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <div className="mt-auto pt-3 border-t border-border-subtle flex items-center justify-between">
                  <span className="text-[11px] text-text-tertiary">
                    {inv.due_date ? `Due ${fmt(inv.due_date, { month: 'short', day: 'numeric' })}` : 'No due date'}
                  </span>
                  <span className="text-[11px] text-text-tertiary">{fmt(inv.created_at, { month: 'short', day: 'numeric' })}</span>
                </div>
              </Link>
            ))}
          </div>
          <p className="text-[11px] text-text-tertiary mt-4">
            {filtered.length} invoice{filtered.length !== 1 ? 's' : ''}
            {isDemo && <span className="ml-1 text-amber-600">(demo data)</span>}
          </p>
        </div>
      )}
    </>
  )
}
