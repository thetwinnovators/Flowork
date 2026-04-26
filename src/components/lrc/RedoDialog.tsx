'use client'

import { useState, useTransition, useRef, useEffect } from 'react'
import { RiCloseLine, RiErrorWarningLine, RiLoader4Line } from '@remixicon/react'
import { submitRedo } from '@/app/(app)/admin/launch-checklist/actions'

interface RedoDialogProps {
  taskId: string
  taskTitle: string
  onClose: () => void
  onSubmitted: () => void
}

export function RedoDialog({ taskId, taskTitle, onClose, onSubmitted }: RedoDialogProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  // Focus textarea on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !isPending) onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isPending, onClose])

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current && !isPending) onClose()
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = reason.trim()
    if (!trimmed) {
      setError('Please provide a reason for the rework request.')
      textareaRef.current?.focus()
      return
    }
    setError(null)
    startTransition(async () => {
      try {
        await submitRedo(taskId, trimmed)
        onSubmitted()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      }
    })
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="redo-dialog-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Dialog header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 id="redo-dialog-title" className="text-lg font-bold text-gray-900">
              Request Rework
            </h2>
            <p className="text-sm text-gray-500 mt-0.5 truncate max-w-xs" title={taskTitle}>
              {taskTitle}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isPending}
            className="ml-4 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-40"
            aria-label="Close dialog"
          >
            <RiCloseLine size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="px-6 py-5">
            <label
              htmlFor="redo-reason"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Why does this task need rework?
            </label>
            <textarea
              ref={textareaRef}
              id="redo-reason"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                if (error) setError(null)
              }}
              disabled={isPending}
              placeholder="Describe what needs to be changed or improved…"
              rows={5}
              className={`w-full rounded-xl border px-3.5 py-3 text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 transition-colors ${
                error
                  ? 'border-red-300 focus:ring-red-400 bg-red-50'
                  : 'border-gray-300 focus:ring-indigo-400 focus:border-indigo-400 bg-white'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
            />
            {error && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <RiErrorWarningLine size={12} />
                {error}
              </p>
            )}
            <p className="mt-2 text-xs text-gray-400">
              This will set the task status to{' '}
              <span className="font-semibold text-amber-600">Needs Rework</span> and generate a
              rework prompt based on your reason.
            </p>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !reason.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {isPending ? (
                <>
                  <RiLoader4Line size={14} className="animate-spin" />
                  Submitting…
                </>
              ) : (
                'Submit Rework Request'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

