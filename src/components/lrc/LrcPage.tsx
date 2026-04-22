'use client'

import { useState, useTransition } from 'react'
import { RiScanLine, RiLoader4Line, RiCheckLine } from '@remixicon/react'
import { LrcCategory } from './LrcCategory'
import { scanAll } from '@/app/(app)/admin/launch-checklist/actions'
import type { LrcCategoryWithTasks } from './LrcCategory'

interface LrcPageProps {
  categories: LrcCategoryWithTasks[]
  completionPct: number
  totalTasks: number
  completeTasks: number
}

export function LrcPage({ categories, completionPct, totalTasks, completeTasks }: LrcPageProps) {
  const [isPending, startTransition] = useTransition()
  const [scanMessage, setScanMessage] = useState<string | null>(null)

  function handleScanAll() {
    setScanMessage(null)
    startTransition(async () => {
      const result = await scanAll()
      setScanMessage(`Scanned ${result.scanned} tasks successfully.`)
      setTimeout(() => setScanMessage(null), 4000)
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Launch Readiness Checklist
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Track and verify all pre-launch requirements before going live.
              </p>
            </div>
            <button
              onClick={handleScanAll}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {isPending ? (
                <>
                  <RiLoader4Line size={18} className="animate-spin" />
                  Scanning…
                </>
              ) : (
                <>
                  <RiScanLine size={18} />
                  Scan All
                </>
              )}
            </button>
          </div>

          {/* Overall Progress Bar */}
          <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-700">Overall Progress</span>
              <span className="text-sm font-bold text-gray-900 tabular-nums">
                {completeTasks} / {totalTasks} complete
              </span>
            </div>
            <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${completionPct}%`,
                  background: 'linear-gradient(90deg, #16a34a 0%, #22c55e 50%, #4ade80 100%)',
                  boxShadow: completionPct > 0 ? '0 0 8px rgba(34,197,94,0.5)' : undefined,
                }}
              />
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-400">0%</span>
              <span
                className={`text-lg font-bold tabular-nums ${
                  completionPct === 100
                    ? 'text-green-600'
                    : completionPct >= 50
                    ? 'text-indigo-600'
                    : 'text-gray-600'
                }`}
              >
                {completionPct}%
              </span>
              <span className="text-xs text-gray-400">100%</span>
            </div>
          </div>

          {/* Scan feedback */}
          {scanMessage && (
            <div className="mt-3 flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2.5">
              <RiCheckLine size={16} />
              {scanMessage}
            </div>
          )}
        </div>

        {/* Categories */}
        <div className="space-y-4">
          {categories.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg font-medium">No categories found.</p>
              <p className="text-sm mt-1">Add categories and tasks to get started.</p>
            </div>
          ) : (
            categories.map((category) => (
              <LrcCategory key={category.id} category={category} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

