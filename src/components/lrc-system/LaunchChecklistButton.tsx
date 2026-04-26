'use client'

import { RiRocketLine } from '@remixicon/react'

interface Props {
  onClick: () => void
  completedPercentage: number
  criticalIncomplete: number
}

export function LaunchChecklistButton({ onClick, completedPercentage, criticalIncomplete }: Props) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-5 left-5 z-50 flex items-center gap-2.5 rounded-lg bg-surface border border-border-default shadow-lg hover:shadow-xl px-3.5 py-2.5 transition-all duration-200 hover:border-accent/40 group"
      aria-label="Launch Readiness Checklist"
      title="Launch Readiness Checklist"
    >
      {/* Progress ring */}
      <div className="relative w-7 h-7 flex-shrink-0">
        <svg viewBox="0 0 28 28" className="w-7 h-7 -rotate-90">
          {/* Background ring */}
          <circle cx="14" cy="14" r="11" fill="none" stroke="var(--border-default)" strokeWidth="2.5" />
          {/* Progress arc */}
          <circle
            cx="14" cy="14" r="11"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${(completedPercentage / 100) * 69.12} 69.12`}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <RiRocketLine size={12} className="text-accent" />
        </div>
      </div>

      {/* Label */}
      <div className="hidden sm:block">
        <p className="text-[11px] font-semibold text-text-primary leading-none">Launch Ready</p>
        <p className="text-[10px] text-text-tertiary leading-none mt-0.5">{completedPercentage}% complete</p>
      </div>

      {/* Critical badge */}
      {criticalIncomplete > 0 && (
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[var(--status-error)] text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
          {criticalIncomplete}
        </span>
      )}
    </button>
  )
}
