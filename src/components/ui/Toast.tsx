'use client'

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react'
import {
  RiCheckboxCircleLine,
  RiErrorWarningLine,
  RiInformationLine,
  RiAlertLine,
  RiCloseLine,
} from '@remixicon/react'

// ── Types ────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface ToastItem {
  id: number
  message: string
  type: ToastType
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void
}

// ── Style map using CSS custom properties ────────────────────────────────────

const TOAST_CONFIG: Record<ToastType, { icon: typeof RiCheckboxCircleLine; colorVar: string; bgVar: string }> = {
  success: { icon: RiCheckboxCircleLine, colorVar: '--status-success', bgVar: '--status-success-bg' },
  error:   { icon: RiErrorWarningLine,   colorVar: '--status-error',   bgVar: '--status-error-bg'   },
  warning: { icon: RiAlertLine,          colorVar: '--status-warning', bgVar: '--status-warning-bg' },
  info:    { icon: RiInformationLine,    colorVar: '--status-info',    bgVar: '--status-info-bg'    },
}

// ── Context ──────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue | null>(null)

let nextId = 0

// ── Single toast ─────────────────────────────────────────────────────────────

function ToastMessage({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const config = TOAST_CONFIG[item.type]
  const Icon = config.icon

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(item.id), 4000)
    return () => clearTimeout(timer)
  }, [item.id, onDismiss])

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-border-default bg-surface px-4 py-3 shadow-md fw-slide-in-right"
      style={{ minWidth: 280, maxWidth: 400 }}
    >
      <div
        className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
        style={{ background: `var(${config.bgVar})` }}
      >
        <Icon size={14} style={{ color: `var(${config.colorVar})` }} />
      </div>
      <p className="flex-1 text-sm text-text-primary leading-snug">{item.message}</p>
      <button
        onClick={() => onDismiss(item.id)}
        className="flex-shrink-0 rounded p-0.5 text-text-tertiary hover:text-text-primary transition-colors"
        aria-label="Dismiss"
      >
        <RiCloseLine size={16} />
      </button>
    </div>
  )
}

// ── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback((message: string, type: ToastType = 'info') => {
    const id = nextId++
    setToasts((prev) => [...prev, { id, message, type }])
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      {/* Toast container */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
          {toasts.map((item) => (
            <ToastMessage key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </div>
      )}
    </ToastContext.Provider>
  )
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>')
  }
  return ctx
}
