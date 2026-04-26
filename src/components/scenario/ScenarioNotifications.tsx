// src/components/scenario/ScenarioNotifications.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  RiFlashlightLine,
  RiTimeLine,
  RiCheckboxCircleLine,
  RiCloseLine,
} from '@remixicon/react'
import { onScenarioStep } from '@/lib/scenario/events'
import type { ScenarioStepEventDetail } from '@/lib/scenario/events'

// ── Toast config by step type ─────────────────────────────────────────────────

const TOAST_CONFIG: Record<string, {
  icon:    React.ReactNode
  color:   string
  border:  string
  bg:      string
  badge:   string
}> = {
  workflow_trigger: {
    icon:   <RiFlashlightLine size={13} />,
    color:  'text-amber-400',
    border: 'border-amber-500/25',
    bg:     'rgba(120,80,0,0.4)',
    badge:  'Workflow Triggered',
  },
  timeline_entry: {
    icon:   <RiTimeLine size={13} />,
    color:  'text-white/50',
    border: 'border-white/10',
    bg:     'rgba(30,32,40,0.85)',
    badge:  'Activity Logged',
  },
  complete: {
    icon:   <RiCheckboxCircleLine size={13} />,
    color:  'text-emerald-400',
    border: 'border-emerald-500/25',
    bg:     'rgba(10,60,35,0.5)',
    badge:  'Scenario Complete',
  },
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface Toast {
  id:     string
  detail: ScenarioStepEventDetail
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ScenarioNotifications() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  useEffect(() => {
    const unsub = onScenarioStep((detail) => {
      // system_request steps are handled by the Intelligence widget — skip here
      if (detail.stepType === 'system_request') return

      const id = `toast-${Date.now()}-${Math.random()}`
      setToasts(prev => [...prev, { id, detail }])

      // Auto-dismiss after 5 s
      setTimeout(() => removeToast(id), 5000)
    })
    return unsub
  }, [removeToast])

  if (toasts.length === 0) return null

  return (
    <>
      <style>{`
        @keyframes notif-in {
          from { opacity: 0; transform: translateX(24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* Fixed stack at top-right, below any header */}
      <div className="fixed top-5 right-5 z-[60] flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map((toast) => {
          const cfg = TOAST_CONFIG[toast.detail.stepType] ?? TOAST_CONFIG.timeline_entry
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto w-[320px] rounded-xl border backdrop-blur-md overflow-hidden shadow-xl ${cfg.border}`}
              style={{ background: cfg.bg, animation: 'notif-in 220ms ease-out' }}
            >
              <div className="px-3.5 py-3 flex items-start gap-2.5">
                {/* Icon */}
                <span className={`flex-shrink-0 mt-0.5 ${cfg.color}`}>{cfg.icon}</span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-[10px] font-bold uppercase tracking-wide mb-0.5 ${cfg.color}`}>
                    {cfg.badge}
                  </p>
                  <p className="text-[12px] font-medium text-white/85 leading-snug">
                    {toast.detail.label}
                  </p>
                  <p className="text-[11px] text-white/45 leading-relaxed mt-0.5 line-clamp-2">
                    {toast.detail.detail}
                  </p>

                  {/* Scenario source */}
                  <p className="text-[10px] text-white/25 mt-1 truncate">
                    Scenario: {toast.detail.scenarioTitle.split('—')[0].trim()}
                  </p>
                </div>

                {/* Dismiss */}
                <button
                  onClick={() => removeToast(toast.id)}
                  className="flex-shrink-0 text-white/20 hover:text-white/60 transition-colors mt-0.5"
                >
                  <RiCloseLine size={13} />
                </button>
              </div>

              {/* Progress bar that empties over the TTL */}
              <div className="h-0.5 w-full"
                style={{ background: cfg.border.replace('border-', '').replace('/25', '/30') }}
              >
                <div
                  className="h-full"
                  style={{
                    background: cfg.color.replace('text-', 'rgba(').replace('-400', ',1)'),
                    width: '100%',
                    animation: `shrink ${toast.detail.stepType === 'system_request' ? 8 : 5}s linear forwards`,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </>
  )
}
