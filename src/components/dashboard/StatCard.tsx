import React from 'react'

interface StatCardProps {
  label: string
  value: string | number
  /** Optional sparkline data — one number per day, last N days */
  sparkline?: number[]
  color: 'blue' | 'green' | 'indigo' | 'amber' | 'coral' | 'teal'
  delta?: string
  deltaUp?: boolean
  /** @deprecated pass sparkline instead */
  icon?: React.ReactNode
}

const colorMap: Record<
  StatCardProps['color'],
  { line: string; fill: string; deltaColor: string }
> = {
  coral:  { line: 'var(--accent)',    fill: 'rgba(67,97,238,0.10)',   deltaColor: 'text-[var(--accent)]' },
  blue:   { line: '#3B82F6',          fill: 'rgba(59,130,246,0.10)',  deltaColor: 'text-blue-600' },
  green:  { line: '#16A34A',          fill: 'rgba(22,163,74,0.10)',   deltaColor: 'text-emerald-600' },
  teal:   { line: '#0D9488',          fill: 'rgba(13,148,136,0.10)',  deltaColor: 'text-teal-600' },
  indigo: { line: '#177F86',          fill: 'rgba(67,97,238,0.10)',   deltaColor: 'text-indigo-600' },
  amber:  { line: '#D97706',          fill: 'rgba(217,119,6,0.10)',   deltaColor: 'text-amber-600' },
}

/** Renders a tiny SVG sparkline from an array of values */
function Sparkline({ data, line, fill }: { data: number[]; line: string; fill: string }) {
  if (!data || data.length < 2) return null

  const w = 80
  const h = 28
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((v - min) / range) * (h - 4) - 2
    return [x, y] as [number, number]
  })

  const pathD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  // Filled area path: close below
  const areaD = pathD + ` L${w},${h} L0,${h} Z`

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" className="overflow-visible">
      <path d={areaD} fill={fill} />
      <path d={pathD} stroke={line} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* End dot */}
      <circle
        cx={pts[pts.length - 1][0].toFixed(1)}
        cy={pts[pts.length - 1][1].toFixed(1)}
        r="2.5"
        fill={line}
      />
    </svg>
  )
}

export function StatCard({ label, value, sparkline, color, delta, deltaUp }: StatCardProps) {
  const c = colorMap[color] ?? colorMap.coral

  return (
    <div className="app-card bg-surface rounded-xl border border-border-default px-5 pt-5 pb-4 shadow-sm hover:shadow-md transition-all flex flex-col gap-3">
      {/* Label + delta */}
      <div className="flex items-center justify-between gap-2">
        <p className="card-title text-[11px] font-semibold text-text-tertiary uppercase tracking-[0.07em]">{label}</p>
        {delta !== undefined && (
          <span className={`text-[11px] font-semibold ${c.deltaColor}`}>
            {deltaUp !== undefined && (deltaUp ? '↑ ' : '↓ ')}{delta}
          </span>
        )}
      </div>

      {/* Value */}
      <span className="text-[28px] font-bold text-text-primary leading-none tabular-nums tracking-tight">
        {value}
      </span>

      {/* Sparkline */}
      {sparkline && sparkline.length >= 2 && (
        <div className="flex items-end">
          <Sparkline data={sparkline} line={c.line} fill={c.fill} />
          <span className="ml-2 text-[10px] text-text-tertiary whitespace-nowrap self-end pb-0.5">
            MTD
          </span>
        </div>
      )}
    </div>
  )
}
