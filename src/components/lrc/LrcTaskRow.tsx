'use client'

import { useState, useTransition } from 'react'
import {
  RiArrowDownSLine,
  RiFileCopyLine,
  RiScanLine,
  RiRefreshLine,
  RiCheckLine,
} from '@remixicon/react'
import { RedoDialog } from './RedoDialog'
import {
  markReviewed,
  scanTask,
  updateTaskStatus,
} from '@/app/(app)/admin/launch-checklist/actions'
import type { Json } from '@/lib/supabase/types'

export type LrcTaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETE' | 'NEEDS_REWORK'

export interface LrcTask {
  id: string
  title: string
  status: LrcTaskStatus
  description?: string | null
  ai_prompt?: string | null
  acceptance_criteria?: string[] | null
  reviewed_by_admin: boolean
  last_scan_result?: Json | null
  last_scan_at?: string | null
}

interface LrcTaskRowProps {
  task: LrcTask
}

type TaskStatus = LrcTask['status']

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; chip: string; dot: string }
> = {
  NOT_STARTED: {
    label: 'Not Started',
    chip: 'bg-gray-100 text-gray-600',
    dot: 'bg-gray-400',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    chip: 'bg-blue-100 text-blue-700',
    dot: 'bg-blue-500',
  },
  COMPLETE: {
    label: 'Complete',
    chip: 'bg-green-100 text-green-700',
    dot: 'bg-green-500',
  },
  NEEDS_REWORK: {
    label: 'Needs Rework',
    chip: 'bg-amber-100 text-amber-700',
    dot: 'bg-amber-500',
  },
}

const STATUS_OPTIONS: TaskStatus[] = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETE', 'NEEDS_REWORK']

export function LrcTaskRow({ task }: LrcTaskRowProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showRedoDialog, setShowRedoDialog] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [localTask, setLocalTask] = useState(task)

  const config = STATUS_CONFIG[localTask.status]

  function handleReviewed(checked: boolean) {
    if (!checked) return
    startTransition(async () => {
      await markReviewed(localTask.id)
      setLocalTask((prev) => ({ ...prev, reviewed_by_admin: true }))
    })
  }

  function handleStatusChange(newStatus: TaskStatus) {
    startTransition(async () => {
      await updateTaskStatus(localTask.id, newStatus)
      setLocalTask((prev) => ({
        ...prev,
        status: newStatus,
        reviewed_by_admin: newStatus !== 'COMPLETE' ? false : prev.reviewed_by_admin,
      }))
    })
  }

  function handleScan() {
    startTransition(async () => {
      const result = await scanTask(localTask.id)
      setLocalTask((prev) => ({
        ...prev,
        last_scan_result: result as Json,
        last_scan_at: result.scanned_at,
      }))
    })
  }

  function handleCopyPrompt() {
    if (!localTask.ai_prompt) return
    navigator.clipboard.writeText(localTask.ai_prompt).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const scanResult = localTask.last_scan_result as Record<string, unknown> | null

  return (
    <>
      <div className={`transition-colors ${isPending ? 'opacity-60' : ''}`}>
        {/* Collapsed row */}
        <div
          className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 cursor-pointer select-none"
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {/* Expand chevron */}
          <RiArrowDownSLine
            size={14}
            className={`text-gray-300 flex-shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
          />

          {/* Status dot */}
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${config.dot}`} />

          {/* Title */}
          <span className="flex-1 text-sm font-medium text-gray-800 min-w-0 truncate">
            {localTask.title}
          </span>

          {/* Controls — stop propagation so clicks don't toggle expand */}
          <div
            className="flex items-center gap-2 flex-shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Status chip / dropdown */}
            <select
              value={localTask.status}
              onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
              disabled={isPending}
              className={`text-xs font-semibold rounded-full px-2.5 py-1 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400 ${config.chip}`}
              style={{ appearance: 'none', paddingRight: '0.625rem' }}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>

            {/* Reviewed checkbox — only when COMPLETE */}
            {localTask.status === 'COMPLETE' && (
              <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={localTask.reviewed_by_admin}
                  onChange={(e) => handleReviewed(e.target.checked)}
                  disabled={isPending || localTask.reviewed_by_admin}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer disabled:cursor-default"
                />
                Reviewed
              </label>
            )}

            {/* Redo button */}
            <button
              onClick={() => setShowRedoDialog(true)}
              disabled={isPending}
              title="Request rework"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 disabled:opacity-50 transition-colors"
            >
              <RiRefreshLine size={12} />
              Redo
            </button>

            {/* Scan button */}
            <button
              onClick={handleScan}
              disabled={isPending}
              title="Scan this task"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 disabled:opacity-50 transition-colors"
            >
              <RiScanLine size={12} />
              Scan
            </button>
          </div>
        </div>

        {/* Expanded details */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="px-8 pb-5 pt-1 space-y-4 bg-gray-50 border-t border-gray-100">
            {/* Description */}
            {localTask.description && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Description
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed">{localTask.description}</p>
              </div>
            )}

            {/* Acceptance Criteria */}
            {localTask.acceptance_criteria && localTask.acceptance_criteria.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Acceptance Criteria
                </h4>
                <ul className="space-y-1.5">
                  {localTask.acceptance_criteria.map((criterion, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded border border-gray-300 bg-white flex items-center justify-center">
                        {localTask.status === 'COMPLETE' && (
                          <RiCheckLine size={10} className="text-green-600" />
                        )}
                      </span>
                      <span className={localTask.status === 'COMPLETE' ? 'line-through text-gray-400' : ''}>
                        {criterion}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* AI Prompt */}
            {localTask.ai_prompt && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    AI Prompt
                  </h4>
                  <button
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                  >
                    {copied ? <RiCheckLine size={12} /> : <RiFileCopyLine size={12} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="bg-gray-900 text-gray-100 text-xs rounded-lg p-3.5 overflow-x-auto whitespace-pre-wrap leading-relaxed font-mono">
                  {localTask.ai_prompt}
                </pre>
              </div>
            )}

            {/* Last Scan Result */}
            {scanResult && (
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Last Scan Result
                  {localTask.last_scan_at && (
                    <span className="ml-2 font-normal normal-case">
                      — {new Date(localTask.last_scan_at).toLocaleString()}
                    </span>
                  )}
                </h4>
                <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2">
                  {!!scanResult.recommendation && (
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Recommendation:</span>{' '}
                      {String(scanResult.recommendation)}
                    </p>
                  )}
                  {!!scanResult.confidence && (
                    <p className="text-xs text-gray-500">
                      Confidence:{' '}
                      <span
                        className={`font-semibold ${
                          scanResult.confidence === 'high'
                            ? 'text-green-600'
                            : scanResult.confidence === 'medium'
                            ? 'text-amber-600'
                            : 'text-gray-600'
                        }`}
                      >
                        {String(scanResult.confidence).toUpperCase()}
                      </span>
                    </p>
                  )}
                  {Array.isArray(scanResult.flags) && scanResult.flags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(scanResult.flags as string[]).map((flag, i) => (
                        <span
                          key={i}
                          className="inline-block text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5"
                        >
                          {flag}
                        </span>
                      ))}
                    </div>
                  )}
                  {!!scanResult.rework_prompt && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Rework Prompt:</p>
                      <pre className="text-xs text-gray-700 whitespace-pre-wrap bg-amber-50 rounded p-2">
                        {String(scanResult.rework_prompt)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* History section placeholder — loaded lazily via separate component if needed */}
            <HistoryLog taskId={localTask.id} />
          </div>
        </div>
      </div>

      {/* Redo dialog */}
      {showRedoDialog && (
        <RedoDialog
          taskId={localTask.id}
          taskTitle={localTask.title}
          onClose={() => setShowRedoDialog(false)}
          onSubmitted={() => {
            setShowRedoDialog(false)
            setLocalTask((prev) => ({ ...prev, status: 'NEEDS_REWORK', reviewed_by_admin: false }))
          }}
        />
      )}
    </>
  )
}

function HistoryLog({ taskId }: { taskId: string }) {
  const [history, setHistory] = useState<Array<{
    id: string
    status_from: string | null
    status_to: string | null
    actor: string | null
    reason: string | null
    created_at: string
  }> | null>(null)
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)

  async function loadHistory() {
    if (loaded) return
    setLoading(true)
    try {
      const res = await fetch(`/api/lrc/history?taskId=${taskId}`)
      if (res.ok) {
        const data = await res.json()
        setHistory(data)
      }
    } catch {
      setHistory([])
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }

  return (
    <div>
      <button
        onClick={loadHistory}
        className="text-xs text-gray-400 hover:text-gray-600 font-medium transition-colors underline-offset-2 hover:underline"
      >
        {loaded ? 'History' : 'Load history'}
      </button>

      {loading && (
        <p className="text-xs text-gray-400 mt-2">Loading history…</p>
      )}

      {loaded && history && history.length === 0 && (
        <p className="text-xs text-gray-400 mt-2">No history recorded yet.</p>
      )}

      {loaded && history && history.length > 0 && (
        <div className="mt-2 space-y-1.5">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            History
          </h4>
          <div className="border border-gray-200 rounded-lg overflow-hidden divide-y divide-gray-100">
            {history.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 px-3 py-2 bg-white text-xs">
                <span className="text-gray-400 whitespace-nowrap tabular-nums">
                  {new Date(entry.created_at).toLocaleString()}
                </span>
                <span className="text-gray-500">
                  <span className="font-medium text-gray-700">{entry.actor ?? 'system'}</span>
                  {entry.status_from !== entry.status_to
                    ? ` changed status from ${entry.status_from ?? '—'} → ${entry.status_to ?? '—'}`
                    : ` updated task`}
                  {entry.reason ? `: "${entry.reason}"` : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

