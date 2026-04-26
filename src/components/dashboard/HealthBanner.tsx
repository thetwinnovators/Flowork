'use client'

import { useState } from 'react'

interface FlowAlert {
  id: string
  flowName: string
  errorRate: number
}

interface HealthBannerProps {
  alerts: FlowAlert[]
}

export function HealthBanner({ alerts }: HealthBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (alerts.length === 0 || dismissed) {
    return null
  }

  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 flex items-start gap-3 shadow-sm">
      {/* Warning icon */}
      <div className="flex-shrink-0 mt-0.5">
        <svg
          className="h-5 w-5 text-amber-500"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
            clipRule="evenodd"
          />
        </svg>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-800">
          {alerts.length === 1
            ? '1 flow is experiencing errors'
            : `${alerts.length} flows are experiencing errors`}
        </p>
        <p className="mt-0.5 text-sm text-amber-700">
          {alerts
            .slice(0, 3)
            .map((a) => `${a.flowName} (${a.errorRate.toFixed(0)}% error rate)`)
            .join(', ')}
          {alerts.length > 3 && ` and ${alerts.length - 3} more`}
        </p>
      </div>

      {/* Actions */}
      <div className="flex-shrink-0 flex items-center gap-2 ml-2">
        <a
          href="/flows"
          className="text-sm font-medium text-amber-800 underline underline-offset-2 hover:text-amber-900 whitespace-nowrap"
        >
          View details
        </a>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-sm font-medium text-amber-700 hover:text-amber-900 whitespace-nowrap"
          aria-label="Dismiss alert"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}
