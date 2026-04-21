'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { RiCloseLine, RiArrowDownSLine, RiArrowRightLine } from '@remixicon/react'
import {
  type ScheduleEvent,
  CATEGORY_CONFIG, STATUS_LABEL, STATUS_COLOR, SEVERITY_COLOR,
} from './scheduleData'

interface EventModalProps {
  event:       ScheduleEvent
  onClose:     () => void
  triggerRef?: React.RefObject<HTMLElement>
}

export function EventModal({ event, onClose, triggerRef }: EventModalProps) {
  const closeRef      = useRef<HTMLButtonElement>(null)
  const dialogRef     = useRef<HTMLDivElement>(null)
  const onCloseRef    = useRef(onClose)
  const triggerRefCb  = useRef(triggerRef)
  const [historyOpen, setHistoryOpen] = useState(false)

  const catCfg = CATEGORY_CONFIG[event.category]
  const stCfg  = STATUS_COLOR[event.status]

  // Keep refs current
  useEffect(() => { onCloseRef.current = onClose }, [onClose])
  useEffect(() => { triggerRefCb.current = triggerRef }, [triggerRef])

  function close() {
    onCloseRef.current()
    setTimeout(() => triggerRefCb.current?.current?.focus(), 0)
  }

  useEffect(() => {
    closeRef.current?.focus()

    function getFocusable(): HTMLElement[] {
      if (!dialogRef.current) return []
      return Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        close()
        return
      }
      if (e.key === 'Tab') {
        const focusable = getFocusable()
        if (focusable.length === 0) return
        const first = focusable[0]
        const last  = focusable[focusable.length - 1]
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit',
    })

  const relatedLabel = event.relatedEntity
    ? `Open ${event.relatedEntity.type}`
    : null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
        onClick={close}
        aria-hidden="true"
      />

      {/* Modal — centered on desktop, bottom sheet on mobile */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        className={[
          'fixed z-50 bg-surface shadow-2xl border border-border-default',
          'bottom-0 left-0 right-0 rounded-t-2xl max-h-[90vh] overflow-y-auto',
          'sm:bottom-auto sm:left-1/2 sm:-translate-x-1/2 sm:top-1/2 sm:-translate-y-1/2',
          'sm:rounded-2xl sm:w-full sm:max-w-lg',
        ].join(' ')}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-5 pb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: catCfg.bg, color: catCfg.color }}
            >
              {catCfg.icon}
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
              {catCfg.label}
            </span>
          </div>
          <button
            ref={closeRef}
            onClick={close}
            aria-label="Close"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors flex-shrink-0"
          >
            <RiCloseLine size={16} />
          </button>
        </div>

        <div className="px-5 pb-5 space-y-4">
          {/* Title + status + time */}
          <div>
            <h2
              id="event-modal-title"
              className="text-[20px] font-bold text-text-primary leading-snug"
              style={{ letterSpacing: '-0.02em' }}
            >
              {event.title}
            </h2>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                style={{ color: stCfg.color, background: stCfg.bg }}
              >
                {STATUS_LABEL[event.status]}
              </span>
              {event.severity && event.severity !== 'low' && (
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: SEVERITY_COLOR[event.severity] }}
                  aria-label={`Severity: ${event.severity}`}
                />
              )}
              <span className="text-[11px] text-text-tertiary">
                {fmtDate(event.datetimeStart)}
              </span>
            </div>
          </div>

          {/* Plain-English summary */}
          {event.summary && (
            <p className="text-[14px] text-text-primary leading-relaxed">{event.summary}</p>
          )}

          {/* Primary action */}
          {event.action && (
            <Link
              href={event.action.href}
              onClick={close}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:brightness-110"
              style={{ background: 'linear-gradient(135deg, var(--accent), #3B82F6)' }}
            >
              {event.action.label}
              <RiArrowRightLine size={14} />
            </Link>
          )}

          {/* Why / metadata */}
          {(event.why || event.source || event.actor || event.owner) && (
            <div className="rounded-xl bg-surface-sunken border border-border-subtle p-3.5 space-y-1.5">
              {event.why && (
                <p className="text-[12px] text-text-secondary">{event.why}</p>
              )}
              {event.source && (
                <p className="text-[11px] text-text-tertiary">Source: {event.source}</p>
              )}
              {event.actor && (
                <p className="text-[11px] text-text-tertiary">Actor: {event.actor}</p>
              )}
              {event.owner && (
                <p className="text-[11px] text-text-tertiary">Owner: {event.owner}</p>
              )}
            </div>
          )}

          {/* Related records */}
          {relatedLabel && event.href && (
            <div>
              <Link
                href={event.href}
                onClick={close}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0891B2] hover:text-[#0E7490] transition-colors"
              >
                {relatedLabel} <RiArrowRightLine size={12} />
              </Link>
            </div>
          )}

          {/* Status history (collapsed) */}
          <div>
            <button
              onClick={() => setHistoryOpen(v => !v)}
              className="flex items-center gap-1 text-[11px] text-text-tertiary hover:text-text-primary transition-colors"
            >
              Show status history
              <RiArrowDownSLine
                size={13}
                className={`transition-transform ${historyOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {historyOpen && (
              <div className="mt-2 space-y-1.5 pl-2 border-l-2 border-border-subtle">
                <p className="text-[11px] text-text-tertiary italic">
                  Status history will appear here when connected to live data.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
