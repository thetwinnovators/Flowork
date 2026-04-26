'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  RiSearchLine,
  RiCloseLine,
  RiTimeLine,
  RiArrowRightLine,
} from '@remixicon/react'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SearchSuggestion {
  id: string
  label: string
  sublabel?: string
  icon?: React.ReactNode
}

interface SearchWithSuggestProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  suggestions: SearchSuggestion[]
  /** Unique key for storing recent searches in localStorage */
  storageKey: string
  className?: string
  maxSuggestions?: number
  /** Optional: bg class for the input (default: bg-surface) */
  inputBg?: string
}

const MAX_RECENT = 5

// ─── Highlight helper ─────────────────────────────────────────────────────────

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-amber-100 text-amber-800 not-italic rounded-[2px] px-0.5">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export function SearchWithSuggest({
  value,
  onChange,
  placeholder = 'Search…',
  suggestions,
  storageKey,
  className = '',
  maxSuggestions = 8,
  inputBg = 'bg-surface',
}: SearchWithSuggestProps) {
  const [open, setOpen]     = useState(false)
  const [cursor, setCursor] = useState(-1)
  const [recents, setRecents] = useState<string[]>([])

  const inputRef     = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // ── Load recents from localStorage ──────────────────────────────────────────
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`fs_srch_${storageKey}`)
      if (raw) setRecents(JSON.parse(raw))
    } catch {}
  }, [storageKey])

  const saveRecent = useCallback((term: string) => {
    if (!term.trim()) return
    setRecents((prev) => {
      const next = [term, ...prev.filter((r) => r !== term)].slice(0, MAX_RECENT)
      try { localStorage.setItem(`fs_srch_${storageKey}`, JSON.stringify(next)) } catch {}
      return next
    })
  }, [storageKey])

  const clearRecents = useCallback(() => {
    setRecents([])
    try { localStorage.removeItem(`fs_srch_${storageKey}`) } catch {}
  }, [storageKey])

  // ── Filter suggestions ───────────────────────────────────────────────────────
  const q = value.trim().toLowerCase()
  const filtered: SearchSuggestion[] = q
    ? suggestions
        .filter((s) =>
          s.label.toLowerCase().includes(q) ||
          (s.sublabel ?? '').toLowerCase().includes(q)
        )
        .slice(0, maxSuggestions)
    : []

  // Items that get keyboard cursor focus
  type DropItem = SearchSuggestion & { isRecent?: boolean }
  const dropItems: DropItem[] = q
    ? filtered
    : recents.map((r, i) => ({ id: `recent:${i}`, label: r, isRecent: true }))

  const showDropdown = open && (dropItems.length > 0 || (q.length > 0 && filtered.length === 0))

  // ── Close on outside click ───────────────────────────────────────────────────
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setCursor(-1)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // ── Select an item ───────────────────────────────────────────────────────────
  function selectItem(label: string) {
    onChange(label)
    saveRecent(label)
    setOpen(false)
    setCursor(-1)
    inputRef.current?.blur()
  }

  // ── Keyboard nav ─────────────────────────────────────────────────────────────
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showDropdown) {
      if (e.key === 'ArrowDown') { setOpen(true); return }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setCursor((c) => Math.min(c + 1, dropItems.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setCursor((c) => Math.max(c - 1, -1))
    } else if (e.key === 'Enter') {
      if (cursor >= 0 && dropItems[cursor]) {
        selectItem(dropItems[cursor].label)
      } else if (value.trim()) {
        saveRecent(value)
        setOpen(false)
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      setCursor(-1)
      inputRef.current?.blur()
    }
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* ── Input ─────────────────────────────────────────────────────────── */}
      <div className="relative">
        <RiSearchLine
          size={13}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none z-10"
        />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => { onChange(e.target.value); setCursor(-1) }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className={`w-full pl-9 ${value ? 'pr-8' : 'pr-4'} py-2 rounded-lg border border-border-default ${inputBg} text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all`}
        />
        {value && (
          <button
            type="button"
            onClick={() => { onChange(''); inputRef.current?.focus() }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-text-tertiary hover:text-text-primary hover:bg-surface-sunken rounded-md transition-colors"
            tabIndex={-1}
            aria-label="Clear search"
          >
            <RiCloseLine size={13} />
          </button>
        )}
      </div>

      {/* ── Dropdown ──────────────────────────────────────────────────────── */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-[var(--surface)] rounded-xl border border-[#D9D4CE] shadow-lg z-50 overflow-hidden">

          {/* Section header */}
          <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
            {q ? (
              <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8B9193]">
                {filtered.length > 0 ? `${filtered.length} suggestion${filtered.length !== 1 ? 's' : ''}` : 'No matches'}
              </span>
            ) : (
              <>
                <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8B9193]">Recent searches</span>
                {recents.length > 0 && (
                  <button
                    type="button"
                    onClick={clearRecents}
                    className="text-[10px] text-[#8B9193] hover:text-[#677174] transition-colors"
                  >
                    Clear
                  </button>
                )}
              </>
            )}
          </div>

          {/* Items */}
          {dropItems.length > 0 ? (
            <ul className="py-1 max-h-72 overflow-y-auto" role="listbox">
              {dropItems.map((item, i) => (
                <li key={item.id} role="option" aria-selected={cursor === i}>
                  <button
                    type="button"
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                      cursor === i ? 'bg-[#F6F3EF]' : 'hover:bg-[#FDFCFA]'
                    }`}
                    onMouseEnter={() => setCursor(i)}
                    onMouseDown={(e) => { e.preventDefault(); selectItem(item.label) }}
                  >
                    <span className="text-[#8B9193] flex-shrink-0 mt-px">
                      {item.isRecent
                        ? <RiTimeLine size={13} />
                        : item.icon ?? <RiSearchLine size={13} />
                      }
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[12px] font-medium text-[#0D1112] truncate">
                        <Highlight text={item.label} query={q} />
                      </span>
                      {item.sublabel && (
                        <span className="block text-[10px] text-[#8B9193] truncate mt-0.5">
                          <Highlight text={item.sublabel} query={q} />
                        </span>
                      )}
                    </span>
                    {!item.isRecent && q && (
                      <RiArrowRightLine size={11} className="text-[#C8C2BB] flex-shrink-0" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            /* No results */
            <div className="px-3 py-5 text-center">
              <p className="text-[12px] text-[#677174]">
                No results for <strong className="text-[#0D1112]">"{value}"</strong>
              </p>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Try a different keyword</p>
            </div>
          )}

          {/* Keyboard hint */}
          <div className="px-3 py-2 border-t border-[#F2EDE8] flex items-center gap-3">
            <span className="text-[10px] text-[#B8B2AA]">↑↓ navigate</span>
            <span className="text-[10px] text-[#B8B2AA]">↵ select</span>
            <span className="text-[10px] text-[#B8B2AA]">esc close</span>
          </div>
        </div>
      )}
    </div>
  )
}
