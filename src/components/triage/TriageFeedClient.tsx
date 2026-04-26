'use client'

import { useState, useCallback } from 'react'
import { TriageItem, type TriageItemData } from '@/components/triage/TriageItem'

interface TriageFeedClientProps {
  urgentItems: TriageItemData[]
  otherItems: TriageItemData[]
}

// ── Inline bulk action strip ──────────────────────────────────────────────────

function BulkActionStrip({
  count,
  done,
  onAction,
  onDeselect,
}: {
  count: number
  done: boolean
  onAction: () => void
  onDeselect: () => void
}) {
  return (
    <div className="px-5 py-2 border-b border-[#E8E3DD] bg-white flex items-center gap-2.5">
      {/* Count */}
      <span className="text-[11px] font-semibold text-text-primary whitespace-nowrap min-w-[64px]">
        {done
          ? <span className="text-emerald-600">✓ Done</span>
          : `${count} selected`}
      </span>

      <div className="w-px h-4 bg-[#E5E0DA] flex-shrink-0" />

      {/* Mark Resolved */}
      <button
        type="button"
        onClick={onAction}
        className="text-[11px] font-semibold text-white rounded-md px-2.5 py-1 whitespace-nowrap transition-colors"
        style={{ backgroundColor: 'var(--accent)' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-hover)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent)')}
      >
        Mark Resolved
      </button>

      {/* Snooze */}
      <button
        type="button"
        onClick={onAction}
        className="text-[11px] font-medium text-text-primary bg-surface border border-border-default rounded-md px-2.5 py-1 hover:bg-surface-sunken transition-colors whitespace-nowrap"
      >
        Snooze
      </button>

      {/* Archive */}
      <button
        type="button"
        onClick={onAction}
        className="text-[11px] font-medium text-red-500/80 bg-red-50/60 border border-red-100 rounded-md px-2.5 py-1 hover:bg-red-100/60 transition-colors whitespace-nowrap"
      >
        Archive
      </button>

      {/* Deselect this group */}
      <button
        type="button"
        onClick={onDeselect}
        aria-label="Deselect"
        className="ml-auto flex items-center justify-center w-5 h-5 rounded text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors text-[15px] leading-none font-light flex-shrink-0"
      >
        ×
      </button>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export function TriageFeedClient({ urgentItems, otherItems }: TriageFeedClientProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkDone,    setBulkDone]    = useState(false)

  const allUrgentIds = urgentItems.map((i) => i.id)
  const allOtherIds  = otherItems.map((i) => i.id)

  // Per-group selection counts
  const urgentSelectedCount = allUrgentIds.filter((id) => selectedIds.has(id)).length
  const otherSelectedCount  = allOtherIds.filter((id) => selectedIds.has(id)).length

  const urgentAllSelected = allUrgentIds.length > 0 && allUrgentIds.every((id) => selectedIds.has(id))
  const otherAllSelected  = allOtherIds.length > 0  && allOtherIds.every((id) => selectedIds.has(id))

  const toggleItem = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }, [])

  const toggleGroup = useCallback((ids: string[]) => {
    setSelectedIds((prev) => {
      const allSelected = ids.every((id) => prev.has(id))
      const next = new Set(prev)
      if (allSelected) ids.forEach((id) => next.delete(id))
      else             ids.forEach((id) => next.add(id))
      return next
    })
  }, [])

  const deselectGroup = useCallback((ids: string[]) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => next.delete(id))
      return next
    })
    setBulkDone(false)
  }, [])

  const handleBulkAction = useCallback(() => {
    setBulkDone(true)
    setTimeout(() => {
      setSelectedIds(new Set())
      setBulkDone(false)
    }, 1400)
  }, [])

  return (
    <div className="space-y-6">

      {/* ── Urgent group ──────────────────────────────────────────────── */}
      {urgentItems.length > 0 && (
        <div className="bg-surface rounded-xl border border-[#D9D4CE] overflow-hidden">

          {/* Header */}
          <div className="px-5 py-3 border-b border-red-100 bg-red-50/60 flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggleGroup(allUrgentIds)}
              aria-label={urgentAllSelected ? 'Deselect all urgent' : 'Select all urgent'}
              className="flex-shrink-0 flex items-center justify-center w-4 h-4 rounded border-2 transition-colors"
              style={{
                borderColor:     urgentAllSelected ? 'var(--accent)' : '#C5BFB8',
                backgroundColor: urgentAllSelected ? 'var(--accent)' : 'transparent',
              }}
            >
              {urgentAllSelected && (
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            <div>
              <p className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Urgent · {urgentItems.length}</p>
              <p className="text-[11px] text-red-500 mt-0.5">These items need a fix from you, they couldn&apos;t be resolved automatically.</p>
            </div>
          </div>

          {/* Inline action strip — shown below header when urgent items are selected */}
          {urgentSelectedCount > 0 && (
            <BulkActionStrip
              count={urgentSelectedCount}
              done={bulkDone}
              onAction={handleBulkAction}
              onDeselect={() => deselectGroup(allUrgentIds)}
            />
          )}

          <div className="flex flex-col divide-y divide-[#F2EDE8] fw-stagger-cards">
            {urgentItems.map((item) => (
              <TriageItem
                key={`${item.category}-${item.id}`}
                item={item}
                selected={selectedIds.has(item.id)}
                onToggle={toggleItem}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Review when ready group ────────────────────────────────────── */}
      {otherItems.length > 0 && (
        <div className="bg-surface rounded-xl border border-[#D9D4CE] overflow-hidden">

          {/* Header */}
          <div className="px-5 py-3 border-b border-[#F2EDE8] bg-[#FDFCFA] flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggleGroup(allOtherIds)}
              aria-label={otherAllSelected ? 'Deselect all' : 'Select all in this group'}
              className="flex-shrink-0 flex items-center justify-center w-4 h-4 rounded border-2 transition-colors"
              style={{
                borderColor:     otherAllSelected ? 'var(--accent)' : '#C5BFB8',
                backgroundColor: otherAllSelected ? 'var(--accent)' : 'transparent',
              }}
            >
              {otherAllSelected && (
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            <div>
              <p className="text-[12px] font-semibold text-text-primary">Review when ready · {otherItems.length}</p>
              <p className="text-[11px] text-text-tertiary mt-0.5">Lower priority, these don&apos;t block your workflows but should be addressed soon.</p>
            </div>
          </div>

          {/* Inline action strip — shown below header when items from this group are selected */}
          {otherSelectedCount > 0 && (
            <BulkActionStrip
              count={otherSelectedCount}
              done={bulkDone}
              onAction={handleBulkAction}
              onDeselect={() => deselectGroup(allOtherIds)}
            />
          )}

          <div className="flex flex-col divide-y divide-[#F2EDE8] fw-stagger-cards">
            {otherItems.map((item) => (
              <TriageItem
                key={`${item.category}-${item.id}`}
                item={item}
                selected={selectedIds.has(item.id)}
                onToggle={toggleItem}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  )
}
