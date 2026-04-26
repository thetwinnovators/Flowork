'use client'

import { useState, useEffect, useCallback } from 'react'

// ── Constants ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'fw_activity_seen'

// IDs of the 4 "new" demo items (Apr 15, 2026 — today in demo)
export const NEW_ACTIVITY_IDS = ['a01', 'a02', 'a03', 'a04']

const CUSTOM_EVENT = 'fw:activity-seen'

// ── Helpers ───────────────────────────────────────────────────────────────────

function readSeen(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set()
  } catch {
    return new Set()
  }
}

function writeSeen(ids: Set<string>) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useActivityUnread() {
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set())

  // Hydrate from localStorage on mount
  useEffect(() => {
    setSeenIds(readSeen())
  }, [])

  // Keep in sync: react to updates from other components on the same page
  // (custom event) and from other tabs (storage event)
  useEffect(() => {
    function sync() { setSeenIds(readSeen()) }
    window.addEventListener(CUSTOM_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CUSTOM_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const markSeen = useCallback((id: string) => {
    const next = new Set(readSeen())
    next.add(id)
    writeSeen(next)
    setSeenIds(next)
    // Notify same-page listeners (e.g. sidebar) immediately
    window.dispatchEvent(new Event(CUSTOM_EVENT))
  }, [])

  const unreadCount = NEW_ACTIVITY_IDS.filter((id) => !seenIds.has(id)).length

  return { seenIds, markSeen, unreadCount }
}
