'use client'

import { maskRecord } from '@/lib/logs/maskSensitive'

export function DownloadLogButton({ runId, run }: { runId: string; run: unknown }) {
  function handleDownload() {
    const masked = maskRecord(run)
    const json = JSON.stringify(masked, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `flowstate-run-${runId}-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
    >
      Download Log
    </button>
  )
}
