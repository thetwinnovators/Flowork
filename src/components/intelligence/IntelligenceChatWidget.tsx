// src/components/intelligence/IntelligenceChatWidget.tsx
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { RiRobot2Line, RiCloseLine, RiCheckLine } from '@remixicon/react'
import {
  fetchSuggestions,
  approveSuggestion,
  dismissSuggestion,
  type IntelligenceSuggestion,
} from '@/lib/intelligence/suggestions'

// ── Types ─────────────────────────────────────────────────────────────────────

type BubbleState = 'idle' | 'approved' | 'declined'

interface BubbleStatus {
  state: BubbleState
  removing: boolean
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getApproveLabel(type: IntelligenceSuggestion['type']): string {
  if (type === 'permission_request') return 'Grant permission'
  if (type === 'action_ready') return 'Do this now'
  return 'Allow this'
}

function formatConfidence(n: number): string {
  return `${Math.round(n * 100)}%`
}

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// ── Component ─────────────────────────────────────────────────────────────────

export function IntelligenceChatWidget() {
  const router = useRouter()
  const mountedRef = useRef(true)
  const [isOpen, setIsOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<IntelligenceSuggestion[]>([])
  const [bubbleStates, setBubbleStates] = useState<Record<string, BubbleStatus>>({})
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)

  const loadSuggestions = useCallback(async () => {
    try {
      const { suggestions: data } = await fetchSuggestions('pending', 10)
      // Widget only shows high-confidence suggestions (≥ 0.70)
      setSuggestions(data.filter((s) => s.confidence >= 0.70))
    } catch {
      // Graceful degradation — widget renders nothing on network failure
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    return () => { mountedRef.current = false }
  }, [])

  useEffect(() => {
    loadSuggestions()
    // Re-fetch every 5 minutes to pick up new suggestions
    const interval = setInterval(loadSuggestions, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [loadSuggestions])

  // Count bubbles that have not been acted on yet
  const pendingCount = suggestions.filter((s) => {
    const bs = bubbleStates[s.id]
    return !bs || (bs.state === 'idle' && !bs.removing)
  }).length

  // ── Action handlers ───────────────────────────────────────────────────────

  async function handleApprove(suggestion: IntelligenceSuggestion) {
    // Optimistic: show approved state immediately
    setBubbleStates((prev) => ({
      ...prev,
      [suggestion.id]: { state: 'approved', removing: false },
    }))
    setActionErrors((prev) => {
      const next = { ...prev }
      delete next[suggestion.id]
      return next
    })

    try {
      const result = await approveSuggestion(suggestion.id)

      // After 1.5s, start collapse animation, then remove from DOM
      setTimeout(() => {
        if (!mountedRef.current) return
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'approved', removing: true },
        }))
        setTimeout(() => {
          if (!mountedRef.current) return
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 1500)

      // Navigate after removal animation completes — close widget first
      if (result.redirectTo) {
        setTimeout(() => {
          if (!mountedRef.current) return
          setIsOpen(false)
          router.push(result.redirectTo!)
        }, 1800)
      }
    } catch {
      // Revert on API failure
      setBubbleStates((prev) => ({
        ...prev,
        [suggestion.id]: { state: 'idle', removing: false },
      }))
      setActionErrors((prev) => ({
        ...prev,
        [suggestion.id]: 'Failed to approve. Try again.',
      }))
    }
  }

  async function handleDecline(suggestion: IntelligenceSuggestion) {
    setBubbleStates((prev) => ({
      ...prev,
      [suggestion.id]: { state: 'declined', removing: false },
    }))
    setActionErrors((prev) => {
      const next = { ...prev }
      delete next[suggestion.id]
      return next
    })

    try {
      await dismissSuggestion(suggestion.id, false)  // snooze for 7 days

      setTimeout(() => {
        if (!mountedRef.current) return
        setBubbleStates((prev) => ({
          ...prev,
          [suggestion.id]: { state: 'declined', removing: true },
        }))
        setTimeout(() => {
          if (!mountedRef.current) return
          setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id))
        }, 300)
      }, 1500)
    } catch {
      setBubbleStates((prev) => ({
        ...prev,
        [suggestion.id]: { state: 'idle', removing: false },
      }))
      setActionErrors((prev) => ({
        ...prev,
        [suggestion.id]: 'Failed to decline. Try again.',
      }))
    }
  }

  // ── Render guard ──────────────────────────────────────────────────────────

  // Render nothing while the initial fetch is running or if no pending items
  if (isLoading || pendingCount === 0) return null

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Slide-up keyframe */}
      <style>{`
        @keyframes intel-slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

        {/* ── Expanded chat window ───────────────────────────────────────── */}
        {isOpen && (
          <div
            className="w-[360px] max-h-[520px] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-border-default"
            style={{ animation: 'intel-slide-up 200ms ease-out' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#0D1112] flex-shrink-0">
              <div className="flex items-center gap-2">
                <RiRobot2Line size={15} className="text-white" />
                <span className="text-[13px] font-semibold text-white">Flowerk Intelligence</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Close"
              >
                <RiCloseLine size={16} />
              </button>
            </div>

            {/* Bubble list */}
            <div className="flex-1 overflow-y-auto bg-[#F8F7F5] p-3 space-y-3">
              {suggestions.length === 0 ? (
                /* All caught up empty state */
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center mb-2">
                    <RiCheckLine size={16} className="text-emerald-600" />
                  </div>
                  <p className="text-[13px] font-semibold text-text-primary">You&apos;re all caught up</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">No pending requests from Flowerk.</p>
                </div>
              ) : (
                suggestions.map((suggestion) => {
                  const bs = bubbleStates[suggestion.id]
                  const isActed = bs?.state === 'approved' || bs?.state === 'declined'
                  const isRemoving = bs?.removing === true
                  const actionError = actionErrors[suggestion.id]

                  return (
                    <div
                      key={suggestion.id}
                      className="transition-all duration-300"
                      style={{
                        opacity: isRemoving ? 0 : isActed ? 0.5 : 1,
                        maxHeight: isRemoving ? '0px' : undefined,
                        overflow: 'hidden',
                      }}
                    >
                      <div className="bg-surface rounded-2xl rounded-tl-sm border border-border-default shadow-sm p-3">
                        {/* Avatar + title row */}
                        <div className="flex items-start gap-2 mb-1.5">
                          <div className="w-5 h-5 rounded-full bg-[#0D1112] flex items-center justify-center flex-shrink-0 mt-0.5">
                            <RiRobot2Line size={10} className="text-white" />
                          </div>
                          <p className="text-[13px] font-semibold text-text-primary leading-snug">
                            {suggestion.title}
                          </p>
                        </div>

                        {/* Body */}
                        <p className="text-[12px] text-text-secondary leading-relaxed mb-1 pl-7">
                          {suggestion.description}
                        </p>

                        {/* Confidence + risk */}
                        <p className="text-[10px] text-text-tertiary pl-7 mb-2.5">
                          Confidence: {formatConfidence(suggestion.confidence)} · Risk: {capitalise(suggestion.riskLevel)}
                        </p>

                        {/* Action row */}
                        {isActed ? (
                          <div className="pl-7">
                            {bs?.state === 'approved' ? (
                              <span className="text-[11px] text-emerald-600 font-medium">✓ Approved</span>
                            ) : (
                              <span className="text-[11px] text-text-tertiary">✗ Declined</span>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 pl-7">
                            <button
                              onClick={() => handleApprove(suggestion)}
                              className="bg-accent text-white rounded-xl px-4 py-1.5 text-[12px] font-semibold hover:brightness-110 transition-all"
                            >
                              {getApproveLabel(suggestion.type)}
                            </button>
                            <button
                              onClick={() => handleDecline(suggestion)}
                              className="border border-border-default text-text-secondary rounded-xl px-4 py-1.5 text-[12px] hover:bg-surface-sunken transition-colors"
                            >
                              Decline
                            </button>
                          </div>
                        )}

                        {/* Inline error */}
                        {actionError && (
                          <p className="text-[11px] text-red-600 pl-7 mt-1">{actionError}</p>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 border-t border-border-default bg-surface px-4 py-2.5 text-center">
              <button
                onClick={() => {
                  setIsOpen(false)
                  router.push('/flows#system-requests')
                }}
                className="text-[11px] text-accent hover:underline"
              >
                See all requests in Workspaces →
              </button>
            </div>
          </div>
        )}

        {/* ── Collapsed pill (always visible when pendingCount > 0) ─────── */}
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0D1112] text-white shadow-lg hover:brightness-110 transition-all"
        >
          <RiRobot2Line size={16} />
          <span className="text-[13px] font-semibold">Flowerk</span>
          <span
            className="text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none text-white"
            style={{ background: 'var(--accent)' }}
          >
            {pendingCount}
          </span>
        </button>
      </div>
    </>
  )
}
