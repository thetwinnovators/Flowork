'use client'

import { useState } from 'react'

interface StepData {
  step?: string
  cardKind?: string
  status?: string
  durationMs?: number
  inputs?: unknown
  outputs?: unknown
  screenshotUrl?: string
  detail?: string
  message?: string
}

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  ok: { bg: 'bg-green-100', text: 'text-green-800', label: 'PASS' },
  pass: { bg: 'bg-green-100', text: 'text-green-800', label: 'PASS' },
  simulated: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'SIMULATED' },
  fail: { bg: 'bg-red-100', text: 'text-red-800', label: 'FAIL' },
  warn: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'WARN' },
  skip: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'SKIP' },
}

export function StepRow({ step, index }: { step: StepData; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const statusStyle = STATUS_STYLES[step.status ?? 'ok'] ?? STATUS_STYLES.ok
  const durationSec = step.durationMs ? (step.durationMs / 1000).toFixed(1) : '0.0'

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400 w-6">{index + 1}.</span>
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
            {statusStyle.label}
          </span>
          <span className="text-sm font-medium text-gray-900">
            {step.step ?? step.cardKind ?? 'Step'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-500">{durationSec}s</span>
          <span className="text-gray-400">{expanded ? '▾' : '▸'}</span>
        </div>
      </button>

      {expanded && (
        <div className="px-6 pb-4 ml-9 space-y-3">
          {step.message && (
            <p className="text-sm text-gray-600">{step.message}</p>
          )}
          {step.detail && (
            <p className="text-sm text-gray-600">{step.detail}</p>
          )}

          {step.status === 'simulated' && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <p className="text-xs text-blue-700">Preview only, this step will run live when the flow is activated.</p>
            </div>
          )}

          {Boolean(step.inputs && Object.keys(step.inputs as object).length > 0) && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">Inputs</p>
              <pre className="text-xs bg-gray-50 rounded-md p-3 overflow-x-auto">
                {JSON.stringify(step.inputs, null, 2)}
              </pre>
            </div>
          )}

          {Boolean(step.outputs && Object.keys(step.outputs as object).length > 0) && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">Outputs</p>
              <pre className="text-xs bg-gray-50 rounded-md p-3 overflow-x-auto">
                {JSON.stringify(step.outputs, null, 2)}
              </pre>
            </div>
          )}

          {step.screenshotUrl && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">Screenshot</p>
              <img
                src={step.screenshotUrl}
                alt={`Screenshot: ${step.step}`}
                className="rounded-md border border-gray-200 max-w-md cursor-pointer hover:opacity-90"
                onClick={() => window.open(step.screenshotUrl, '_blank')}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
