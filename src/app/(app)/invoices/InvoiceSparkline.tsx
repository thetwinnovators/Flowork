'use client'

import { useState, useEffect } from 'react'

export function InvoiceSparkline({ values, color = '#0891B2' }: { values: number[]; color?: string }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    return () => cancelAnimationFrame(id)
  }, [])

  if (values.length < 2) return null

  const w = 64, h = 28
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const pts = values.map((v, i) => [
    parseFloat(((i / (values.length - 1)) * w).toFixed(1)),
    parseFloat((h - ((v - min) / range) * (h - 6) - 3).toFixed(1)),
  ] as [number, number])

  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ')
  const area = `${line}L${w},${h}L0,${h}Z`
  const dur  = 0.5 + values.length * 0.015
  const last = pts[pts.length - 1]

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="flex-shrink-0" fill="none">
      {/* Area fill — fades in after line is mostly drawn */}
      <path
        d={area}
        fill={color}
        fillOpacity="0.1"
        style={{
          opacity:    ready ? 1 : 0,
          transition: `opacity ${(dur * 0.7).toFixed(2)}s ease ${(dur * 0.45).toFixed(2)}s`,
        }}
      />

      {/* Line — draws left to right */}
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={ready ? 0 : 1}
        style={{
          transition: `stroke-dashoffset ${dur.toFixed(2)}s cubic-bezier(0.4, 0, 0.2, 1)`,
        }}
      />

      {/* Dot — springs in at the tip */}
      <circle
        cx={last[0]}
        cy={last[1]}
        r="2"
        fill={color}
        style={{
          opacity:         ready ? 1 : 0,
          transform:       `scale(${ready ? 1 : 0})`,
          transformBox:    'fill-box',
          transformOrigin: 'center',
          transition: `opacity 0.2s ease ${(dur * 0.88).toFixed(2)}s, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) ${(dur * 0.88).toFixed(2)}s`,
        }}
      />
    </svg>
  )
}
