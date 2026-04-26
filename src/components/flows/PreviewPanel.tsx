'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RiLoader4Line } from '@remixicon/react'
import { StepRow } from '@/components/runs/StepRow'
import { maskSteps } from '@/lib/logs/maskSensitive'

interface PreviewPanelProps {
  flowId: string
  cards: Array<{
    id: string
    type: string
    card_kind: string
    config: Record<string, unknown>
    sort_order: number
  }>
  lastPreview: {
    id: string
    steps: unknown
    created_at: string
  } | null
  flowStatus: string
}

export function PreviewPanel({ flowId, cards, lastPreview, flowStatus }: PreviewPanelProps) {
  const router = useRouter()
  const [running, setRunning] = useState(false)
  const [activating, setActivating] = useState(false)
  const [previewSteps, setPreviewSteps] = useState<unknown[] | null>(
    lastPreview?.steps ? (lastPreview.steps as unknown[]) : null
  )

  async function runPreview() {
    setRunning(true)
    try {
      const response = await fetch(`/api/flows/${flowId}/preview`, { method: 'POST' })
      const data = await response.json()
      setPreviewSteps(data.steps ?? [])
    } catch (error) {
      console.error('Preview failed:', error)
    } finally {
      setRunning(false)
    }
  }

  async function activateFlow() {
    setActivating(true)
    try {
      const response = await fetch(`/api/flows/${flowId}/publish`, { method: 'POST' })
      if (response.ok) {
        router.push(`/flows/${flowId}/edit`)
        router.refresh()
      }
    } catch (error) {
      console.error('Activation failed:', error)
    } finally {
      setActivating(false)
    }
  }

  const maskedSteps = previewSteps
    ? maskSteps(previewSteps as Array<{ inputs?: unknown; outputs?: unknown; detail?: string }>)
    : null

  return (
    <div className="space-y-6">
      {/* Run Preview Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={runPreview}
          disabled={running || cards.length === 0}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {running ? (
            <>
              <RiLoader4Line size={18} className="animate-spin mr-2" />
              Running preview...
            </>
          ) : (
            'Run Preview'
          )}
        </button>

        {cards.length === 0 && (
          <p className="text-sm text-gray-500">Add cards to your flow before running a preview.</p>
        )}
      </div>

      {/* Progress Bar (while running) */}
      {running && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <RiLoader4Line size={18} className="animate-spin text-blue-600" />
            <p className="text-sm text-blue-700">Executing preview, stepping through {cards.length} cards...</p>
          </div>
          <div className="mt-3 h-2 bg-blue-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      )}

      {/* Preview Results */}
      {maskedSteps && !running && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          <div className="px-6 py-4 bg-gray-50 rounded-t-xl">
            <h2 className="font-medium text-gray-900">Preview Results</h2>
            {lastPreview && (
              <p className="text-xs text-gray-500 mt-0.5">
                Last run: {new Date(lastPreview.created_at).toLocaleString()}
              </p>
            )}
          </div>
          {maskedSteps.map((step, index) => (
            <StepRow key={index} step={step as Record<string, unknown>} index={index} />
          ))}
        </div>
      )}

      {/* Activate CTA */}
      {maskedSteps && !running && flowStatus !== 'active' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <h3 className="text-lg font-medium text-green-900">Ready to go live?</h3>
          <p className="text-sm text-green-700 mt-1">
            Review the preview above. When you&apos;re confident, activate this flow to run on its schedule.
          </p>
          <button
            onClick={activateFlow}
            disabled={activating}
            className="mt-4 inline-flex items-center px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"
          >
            {activating ? 'Activating...' : 'Looks good, activate flow'}
          </button>
        </div>
      )}

      {flowStatus === 'active' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-sm text-green-700 font-medium">This flow is active and running on its schedule.</p>
        </div>
      )}
    </div>
  )
}
