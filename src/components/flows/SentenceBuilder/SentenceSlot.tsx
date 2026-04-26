'use client'

import { useRef, useState, useEffect } from 'react'
import Link from 'next/link'
import { RiPencilLine, RiArrowRightUpLine } from '@remixicon/react'
import type { SlotDef } from './sentenceMap'
import { InlineConnectModal } from '@/components/integrations/InlineConnectModal'

/** Convert "HH:MM" (24-hour) → "9:30 AM" */
function formatTimeDisplay(value: string): string {
  const [hStr, mStr] = value.split(':')
  const h = parseInt(hStr, 10)
  const m = parseInt(mStr, 10)
  if (isNaN(h) || isNaN(m)) return value
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

/**
 * If `value` looks like a URL (starts with http), return:
 *   - `favicon`: Google favicon service URL for the hostname
 *   - `hostname`: just the bare hostname (e.g. "qbo.intuit.com")
 * Returns null when the value is a template variable or plain text.
 */
function parseUrlMeta(value: string): { favicon: string; hostname: string } | null {
  if (!value || !value.startsWith('http')) return null
  try {
    // Strip {{variables}} so URL() doesn't choke on template syntax
    const clean = value.replace(/\{\{[^}]+\}\}/g, '__var__')
    const url = new URL(clean)
    const hostname = url.hostname
    if (!hostname || hostname === '__var__') return null
    return {
      hostname,
      favicon: `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`,
    }
  } catch {
    return null
  }
}

interface Props {
  slotDef: SlotDef
  value: string
  onChange: (val: string) => void
}

export function SentenceSlot({ slotDef, value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  /** Fixed-position coordinates for the popover, computed when it opens */
  const [popoverCoords, setPopoverCoords] = useState<{
    left: number
    top?: number
    bottom?: number
    maxHeight: number
  } | null>(null)
  const anchorRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  // Integration connection state — persists while popover stays open
  const [expandedConnectId, setExpandedConnectId] = useState<string | null>(null)

  // Inline connect modal state
  const [connectModal, setConnectModal] = useState<{
    id: string; label: string; logo?: string
  } | null>(null)

  // For text slots with suggestions: track whether the manual input is shown.
  // Start in manual mode if the current value doesn't match any suggestion.
  const isSuggestionValue = (v: string) =>
    slotDef.suggestions?.some(s => s.value === v) ?? false
  const [showManualInput, setShowManualInput] = useState(() =>
    Boolean(value && !isSuggestionValue(value))
  )
  // Manual draft — separate from the suggestion draft so clearing it doesn't wipe the selection
  const [manualDraft, setManualDraft] = useState(() =>
    value && !isSuggestionValue(value) ? value : ''
  )

  // Sync draft when value changes externally
  useEffect(() => { setDraft(value) }, [value])

  // Compute fixed-position coordinates when popover opens
  useEffect(() => {
    if (!open || !anchorRef.current) return
    const anchor = anchorRef.current.getBoundingClientRect()
    const MARGIN = 8
    const MIN_HEIGHT = 360
    const MAX_HEIGHT_RATIO = 0.82 // never taller than 82% of viewport
    const maxAllowed = Math.floor(window.innerHeight * MAX_HEIGHT_RATIO)
    const spaceBelow = window.innerHeight - anchor.bottom - MARGIN
    const spaceAbove = anchor.top - MARGIN

    // Open upward if there's more room above OR below space is tight
    const goUp = spaceAbove > spaceBelow && spaceAbove >= MIN_HEIGHT
    const availableSpace = goUp ? spaceAbove : spaceBelow
    const maxHeight = Math.min(maxAllowed, Math.max(MIN_HEIGHT, availableSpace))

    // Clamp left so the popover doesn't overflow the right edge
    const popoverWidth = 320
    const left = Math.min(anchor.left, window.innerWidth - popoverWidth - MARGIN)

    setPopoverCoords(
      goUp
        ? { left, bottom: window.innerHeight - anchor.top + 4, maxHeight }
        : { left, top: anchor.bottom + 4, maxHeight }
    )
  }, [open])

  // Reset coords, connection UI + manual input when popover closes
  useEffect(() => {
    if (!open) {
      setPopoverCoords(null)
      setExpandedConnectId(null)
      // Keep showManualInput in sync with the committed value
      setShowManualInput(Boolean(value && !isSuggestionValue(value)))
      setManualDraft(value && !isSuggestionValue(value) ? value : '')
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close on outside click
  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        commitAndClose()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open, draft]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close on Escape / commit on Enter
  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setOpen(false); setDraft(value) }
      if (e.key === 'Enter' && slotDef.type !== 'textarea') commitAndClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, draft, value, slotDef.type]) // eslint-disable-line react-hooks/exhaustive-deps

  function commitAndClose() {
    onChange(draft)
    setOpen(false)
  }

  const hasValue = Boolean(value)
  const selectedOption = slotDef.options?.find(o => o.value === value)
  const selectedSuggestion = slotDef.suggestions?.find(s => s.value === value)
  const displayLabel = hasValue
    ? slotDef.type === 'time'
      ? formatTimeDisplay(value)
      : (selectedSuggestion?.label ?? selectedOption?.label ?? value)
    : (slotDef.placeholder ?? `set ${slotDef.label}…`)

  // Show logo inside the trigger button when an integration with a logo is selected
  const triggerLogo = hasValue && slotDef.type === 'integration' ? selectedOption?.logo : undefined
  // For plain text/url slots, derive favicon from the URL value itself
  const urlMeta = hasValue && slotDef.type === 'text' ? parseUrlMeta(value) : null
  // When a URL is set, show just the hostname as the label (keeps the sentence readable)
  const resolvedDisplayLabel = urlMeta ? urlMeta.hostname : displayLabel
  // Required + empty = show amber dot on the trigger button
  const showRequiredDot = slotDef.required && !hasValue

  // ── Connection indicator for integration slots ────────────────────────────
  // Always visible on the trigger button — not just inside the popover.
  // true  = connected (green dot)
  // false = chosen but not connected (amber dot + warning)
  // null  = no value set yet (no dot — placeholder text handles it)
  const connectionStatus: boolean | null = slotDef.type === 'integration'
    ? hasValue
      ? (selectedOption?.connected === true)
      : null
    : null

  return (
    <span className="inline-block relative align-baseline">
      <button
        ref={anchorRef}
        onClick={() => setOpen(prev => !prev)}
        className={[
          'inline-flex items-center gap-1 px-0.5 rounded transition-colors cursor-pointer',
          'underline decoration-dotted underline-offset-2',
          // Colour: amber for not-connected integration, teal for value/connected, muted for empty
          connectionStatus === false
            ? 'text-amber-600 decoration-amber-400/60 hover:bg-amber-50'
            : hasValue
              ? 'text-accent decoration-accent/50 hover:bg-accent/8'
              : 'text-text-tertiary decoration-text-tertiary/40 hover:text-text-secondary hover:bg-surface',
        ].join(' ')}
        title={
          connectionStatus === true  ? `${selectedOption?.label ?? value} — connected` :
          connectionStatus === false ? `${selectedOption?.label ?? value} — not connected, click to connect` :
          `Edit: ${slotDef.label}`
        }
      >
        {/* Integration logo */}
        {triggerLogo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={triggerLogo}
            alt=""
            width={12}
            height={12}
            className="rounded-[2px] flex-shrink-0"
            style={{ imageRendering: 'auto' }}
            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
          />
        )}
        {/* URL-derived favicon */}
        {!triggerLogo && urlMeta && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={urlMeta.favicon}
            alt=""
            width={12}
            height={12}
            className="rounded-[2px] flex-shrink-0"
            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
          />
        )}
        {resolvedDisplayLabel}
        {/* Connection status dot — always visible for integration slots with a value */}
        {connectionStatus === true && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0"
            title="Connected"
          />
        )}
        {connectionStatus === false && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0"
            title="Not connected — click to connect"
          />
        )}
        {/* Required-but-empty dot (non-integration slots) */}
        {showRequiredDot && connectionStatus === null && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0"
            title="Required — leave blank and this step will be skipped"
          />
        )}
      </button>

      {/* Inline integration connect modal — portal, renders over everything */}
      {connectModal && (
        <InlineConnectModal
          integrationId={connectModal.id}
          integrationLabel={connectModal.label}
          integrationLogo={connectModal.logo}
          onClose={() => setConnectModal(null)}
        />
      )}

      {open && popoverCoords && (
        <div
          ref={popoverRef}
          className="fixed z-[9990] bg-white rounded-xl shadow-xl border border-border-default flex flex-col"
          style={{
            width: '320px',
            left: `${popoverCoords.left}px`,
            ...(popoverCoords.top    !== undefined ? { top:    `${popoverCoords.top}px`    } : {}),
            ...(popoverCoords.bottom !== undefined ? { bottom: `${popoverCoords.bottom}px` } : {}),
            maxHeight: `${popoverCoords.maxHeight}px`,
          }}
        >
          {/* Label + description header */}
          <div className="px-3 pt-3 pb-2">
            <div className="flex items-center gap-2">
              {/* URL favicon in popover header */}
              {urlMeta && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={urlMeta.favicon}
                  alt=""
                  width={16}
                  height={16}
                  className="rounded-sm flex-shrink-0"
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                />
              )}
              <p className="text-[11px] font-bold text-text-secondary uppercase tracking-wide">
                {slotDef.label}
              </p>
              {slotDef.required && (
                <span className="text-[9px] font-bold uppercase tracking-wide text-rose-500 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-full">
                  Required
                </span>
              )}
            </div>
            {/* When a URL is set, show the full URL as a muted line beneath the label */}
            {urlMeta && (
              <p className="text-[11px] text-text-tertiary mt-0.5 break-all leading-snug font-mono">
                {value}
              </p>
            )}
            {slotDef.description && (
              <p className="text-[12px] text-text-tertiary mt-1 leading-relaxed">
                {slotDef.description}
              </p>
            )}
            {slotDef.helpLink && (
              <Link
                href={slotDef.helpLink.href}
                target="_blank"
                className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-medium text-accent hover:underline"
              >
                {slotDef.helpLink.label}
                <RiArrowRightUpLine size={11} />
              </Link>
            )}
          </div>

          {/* Options / input — scrollable, grows to fill remaining popover height */}
          <div className="overflow-y-auto flex-1 px-3 pb-2" style={{ minHeight: 0 }}>
            {(slotDef.type === 'select' || slotDef.type === 'integration') && slotDef.options ? (
              <div className="flex flex-col gap-0.5">
                {slotDef.options.map(opt => {
                  const isSelected    = draft === opt.value
                  const isIntegration = slotDef.type === 'integration'
                  const isConnected   = opt.connected ?? false
                  const isExpanded    = expandedConnectId === opt.value

                  return (
                    <div key={opt.value}>
                      {/* Option row */}
                      <button
                        onClick={() => {
                          if (!isIntegration || isConnected) {
                            // Connected or plain select → select immediately
                            onChange(opt.value)
                            setOpen(false)
                          } else {
                            // Not connected → toggle the inline connect panel
                            setExpandedConnectId(prev => prev === opt.value ? null : opt.value)
                          }
                        }}
                        className={[
                          'flex items-start justify-between gap-2 text-left px-2.5 py-2 rounded-lg text-[13px] transition-colors w-full',
                          isSelected && isConnected
                            ? 'bg-accent/10 text-accent font-medium'
                            : isExpanded
                              ? 'bg-surface text-text-primary'
                              : 'text-text-primary hover:bg-surface',
                        ].join(' ')}
                      >
                        <span className="flex items-start gap-2 flex-1 min-w-0">
                          {isIntegration && opt.logo && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={opt.logo}
                              alt=""
                              width={16}
                              height={16}
                              className="rounded-sm flex-shrink-0 mt-0.5"
                              onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                            />
                          )}
                          {isIntegration && !opt.logo && (
                            <span className="w-4 h-4 rounded-sm bg-surface-sunken border border-border-subtle flex-shrink-0 mt-0.5" />
                          )}
                          <span className="flex flex-col min-w-0">
                            <span className="truncate leading-tight">{opt.label}</span>
                            {opt.description && (
                              <span className={`text-[11px] leading-snug truncate mt-0.5 ${isSelected && isConnected ? 'text-accent/70' : 'text-text-tertiary'}`}>
                                {opt.description}
                              </span>
                            )}
                          </span>
                        </span>
                        {isIntegration && (
                          isConnected
                            ? (
                              <span className="flex items-center gap-1 flex-shrink-0 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span className="text-[10px] font-medium text-emerald-600">Connected</span>
                              </span>
                            ) : (
                              <span className={`text-[10px] flex-shrink-0 mt-0.5 transition-colors ${isExpanded ? 'text-accent' : 'text-text-tertiary'}`}>
                                {isExpanded ? 'Set up ↓' : 'Connect'}
                              </span>
                            )
                        )}
                      </button>

                      {/* Inline connect panel — opens settings in a new tab */}
                      {isIntegration && !isConnected && isExpanded && (
                        <div className="mx-1 mb-1 rounded-lg border border-border-default bg-surface overflow-hidden">
                          <div className="px-3 py-2.5 flex flex-col gap-2.5">
                            <div className="flex items-center gap-2">
                              {opt.logo && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={opt.logo}
                                  alt=""
                                  width={20}
                                  height={20}
                                  className="rounded flex-shrink-0"
                                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                                />
                              )}
                              <p className="text-[12px] text-text-secondary leading-snug">
                                Connect your <span className="font-medium text-text-primary">{opt.label}</span> account to use it in this step.
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setConnectModal({ id: opt.value, label: opt.label, logo: opt.logo })
                                  setExpandedConnectId(null)
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-[12px] font-medium hover:bg-accent/90 transition-colors"
                              >
                                Connect {opt.label}
                              </button>
                              <button
                                onClick={() => setExpandedConnectId(null)}
                                className="text-[12px] text-text-tertiary hover:text-text-secondary transition-colors px-1"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Footer — only shown when no inline panel is open */}
                {slotDef.type === 'integration' && !expandedConnectId && (
                  <p className="px-2.5 pt-2 pb-1 text-[11px] text-text-tertiary border-t border-border-subtle mt-1">
                    Don&apos;t see your account?{' '}
                    <a href="/settings/integrations" className="text-accent hover:underline">
                      Add it in Settings →
                    </a>
                  </p>
                )}
              </div>
            ) : slotDef.type === 'time' ? (
              <div className="flex flex-col gap-2">
                <input
                  autoFocus
                  type="time"
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  className="w-full text-[14px] text-text-primary bg-surface rounded-lg border border-border-default px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent/15 [color-scheme:light]"
                />
                {draft && (
                  <p className="text-[12px] text-text-tertiary text-center pb-1">
                    {formatTimeDisplay(draft)}
                  </p>
                )}
              </div>
            ) : slotDef.type === 'textarea' ? (
              <textarea
                autoFocus
                rows={3}
                value={draft}
                onChange={e => setDraft(e.target.value)}
                placeholder={slotDef.placeholder}
                className="w-full text-[13px] text-text-primary bg-surface rounded-lg border border-border-default px-2.5 py-1.5 resize-none focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            ) : slotDef.suggestions ? (
              /* ── Hybrid: suggestion list + manual input ── */
              <div className="flex flex-col gap-0.5">
                {slotDef.suggestions.map(opt => {
                  const isSelected = draft === opt.value
                  return (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setDraft(opt.value)
                        setShowManualInput(false)
                        onChange(opt.value)
                        setOpen(false)
                      }}
                      className={[
                        'flex flex-col items-start text-left px-2.5 py-2 rounded-lg transition-colors w-full',
                        isSelected
                          ? 'bg-accent/10 text-accent'
                          : 'text-text-primary hover:bg-surface',
                      ].join(' ')}
                    >
                      <span className="text-[13px] font-medium leading-tight">{opt.label}</span>
                      {opt.description && (
                        <span className={`text-[11px] mt-0.5 leading-snug ${isSelected ? 'text-accent/70' : 'text-text-tertiary'}`}>
                          {opt.description}
                        </span>
                      )}
                    </button>
                  )
                })}

                {/* Manual input toggle */}
                <div className="border-t border-border-subtle mt-1 pt-1">
                  {!showManualInput ? (
                    <button
                      onClick={() => {
                        setShowManualInput(true)
                        setDraft('')
                      }}
                      className="flex items-center gap-1.5 w-full px-2.5 py-2 rounded-lg text-[12px] text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
                    >
                      <RiPencilLine size={13} className="flex-shrink-0" />
                      {slotDef.manualLabel ?? 'Enter a custom value'}
                    </button>
                  ) : (
                    <div className="flex flex-col gap-1.5 pt-0.5">
                      <input
                        autoFocus
                        type="text"
                        value={manualDraft}
                        onChange={e => {
                          setManualDraft(e.target.value)
                          setDraft(e.target.value)
                        }}
                        placeholder={slotDef.placeholder}
                        className="w-full text-[13px] text-text-primary bg-white rounded-lg border border-border-default px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-accent/15"
                      />
                      <button
                        onClick={() => {
                          setShowManualInput(false)
                          setManualDraft('')
                          // Re-select the previously committed suggestion if any
                          if (isSuggestionValue(value)) setDraft(value)
                        }}
                        className="self-start text-[11px] text-text-tertiary hover:text-text-secondary transition-colors"
                      >
                        ← Back to suggestions
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <input
                autoFocus
                type="text"
                value={draft}
                onChange={e => setDraft(e.target.value)}
                placeholder={slotDef.placeholder}
                className="w-full text-[13px] text-text-primary bg-surface rounded-lg border border-border-default px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            )}
          </div>

          {(slotDef.type === 'time' || slotDef.type === 'textarea' || (slotDef.type === 'text' && (!slotDef.suggestions || showManualInput))) && (
            <>
              {/* Empty-field warning for required slots */}
              {slotDef.required && !draft.trim() && (
                <div className="mx-3 mb-2 flex items-start gap-2 px-2.5 py-2 rounded-lg bg-amber-50 border border-amber-200">
                  <span className="text-amber-500 mt-px flex-shrink-0 text-[13px] leading-none">⚠</span>
                  <p className="text-[11px] text-amber-700 leading-snug">
                    {slotDef.emptyWarning ?? 'This field is required — leave it blank and this step will be skipped.'}
                  </p>
                </div>
              )}
              <div className="flex justify-end gap-2 px-3 py-2 border-t border-border-subtle">
                <button
                  onClick={() => { setOpen(false); setDraft(value) }}
                  className="text-[12px] text-text-tertiary hover:text-text-secondary px-2 py-1"
                >
                  Cancel
                </button>
                <button
                  onClick={commitAndClose}
                  className="text-[12px] font-medium text-accent hover:text-accent/80 px-2 py-1"
                >
                  Done
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </span>
  )
}
