'use client'

import { useState, useEffect, useCallback } from 'react'

// ── Constants ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'fw_docs_seen'

// All 7 "new" items visible on the Documents page:
//   dc-1, dc-2        — collection cards with new submissions
//   gdrive-0/1        — GDrive files modified within 24h
//   docusign-0/1/2    — DocuSign envelopes modified within 24h
export const NEW_DOCS_IDS = [
  'dc-1', 'dc-2',
  'gdrive-0', 'gdrive-1',
  'docusign-0', 'docusign-1', 'docusign-2',
]

const CUSTOM_EVENT = 'fw:docs-seen'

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

export function useDocsUnread() {
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    setSeenIds(readSeen())
  }, [])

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
    window.dispatchEvent(new Event(CUSTOM_EVENT))
  }, [])

  const unreadCount = NEW_DOCS_IDS.filter((id) => !seenIds.has(id)).length

  return { seenIds, markSeen, unreadCount }
}
