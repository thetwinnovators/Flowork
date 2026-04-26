import { createServerSupabaseClient } from '@/lib/supabase/server'

// ── Demo data ─────────────────────────────────────────────────────────────────

const FLOWS_PER_DAY = [
  { day: 'Apr 14', value: 3 }, { day: 'Apr 15', value: 5 }, { day: 'Apr 16', value: 2 },
  { day: 'Apr 17', value: 7 }, { day: 'Apr 18', value: 4 }, { day: 'Apr 19', value: 1 },
  { day: 'Apr 20', value: 6 }, { day: 'Apr 21', value: 8 }, { day: 'Apr 22', value: 5 },
  { day: 'Apr 23', value: 9 }, { day: 'Apr 24', value: 11 }, { day: 'Apr 25', value: 7 },
  { day: 'Apr 26', value: 4 }, { day: 'Apr 27', value: 6 }, { day: 'Apr 28', value: 8 },
  { day: 'Mar 30', value: 5 }, { day: 'Mar 31', value: 3 }, { day: 'Apr 1', value: 6 },
  { day: 'Apr 2', value: 10 }, { day: 'Apr 3', value: 8 }, { day: 'Apr 4', value: 5 },
  { day: 'Apr 5', value: 7 }, { day: 'Apr 6', value: 3 }, { day: 'Apr 7', value: 9 },
  { day: 'Apr 8', value: 12 }, { day: 'Apr 9', value: 6 }, { day: 'Apr 10', value: 4 },
  { day: 'Apr 11', value: 8 }, { day: 'Apr 12', value: 5 }, { day: 'Apr 13', value: 7 },
]

const JOB_RUNS_PER_DAY = [
  { day: 'Apr 14', value: 34 }, { day: 'Apr 15', value: 52 }, { day: 'Apr 16', value: 28 },
  { day: 'Apr 17', value: 61 }, { day: 'Apr 18', value: 45 }, { day: 'Apr 19', value: 19 },
  { day: 'Apr 20', value: 55 }, { day: 'Apr 21', value: 72 }, { day: 'Apr 22', value: 48 },
  { day: 'Apr 23', value: 83 }, { day: 'Apr 24', value: 91 }, { day: 'Apr 25', value: 67 },
  { day: 'Apr 26', value: 43 }, { day: 'Apr 27', value: 58 }, { day: 'Apr 28', value: 76 },
  { day: 'Mar 30', value: 41 }, { day: 'Mar 31', value: 35 }, { day: 'Apr 1', value: 63 },
  { day: 'Apr 2', value: 88 }, { day: 'Apr 3', value: 74 }, { day: 'Apr 4', value: 52 },
  { day: 'Apr 5', value: 69 }, { day: 'Apr 6', value: 31 }, { day: 'Apr 7', value: 87 },
  { day: 'Apr 8', value: 105 }, { day: 'Apr 9', value: 62 }, { day: 'Apr 10', value: 44 },
  { day: 'Apr 11', value: 79 }, { day: 'Apr 12', value: 53 }, { day: 'Apr 13', value: 68 },
]

const TOP_TENANTS = [
  { name: 'Acme Corp', flows: 18, runs: 312, sector: 'Professional Services' },
  { name: 'Bright Realty LLC', flows: 14, runs: 276, sector: 'Real Estate' },
  { name: 'Summit Legal', flows: 11, runs: 198, sector: 'Legal' },
  { name: 'BlueSky Logistics', flows: 9, runs: 154, sector: 'Logistics' },
  { name: 'Greenfield Dental', flows: 7, runs: 132, sector: 'Healthcare' },
  { name: 'Maple Financial', flows: 6, runs: 118, sector: 'Finance' },
]

const FEATURE_ADOPTION = [
  { type: 'invoice_approval', label: 'Invoice Approval', count: 342, pct: 89 },
  { type: 'client_onboarding', label: 'Client Onboarding', count: 287, pct: 74 },
  { type: 'doc_review', label: 'Document Review', count: 241, pct: 62 },
  { type: 'browser_automation', label: 'Browser Automation', count: 198, pct: 51 },
  { type: 'email_trigger', label: 'Email Triggers', count: 156, pct: 40 },
  { type: 'timesheet', label: 'Timesheet Approval', count: 134, pct: 35 },
  { type: 'webhook', label: 'Webhook Triggers', count: 89, pct: 23 },
  { type: 'pdf_generation', label: 'PDF Generation', count: 67, pct: 17 },
]

const SECTOR_DATA = [
  { sector: 'Finance', count: 312 },
  { sector: 'Real Estate', count: 276 },
  { sector: 'Legal', count: 198 },
  { sector: 'Logistics', count: 154 },
  { sector: 'Healthcare', count: 132 },
  { sector: 'Finance*', count: 118 },
  { sector: 'Prof. Services', count: 89 },
  { sector: 'Construction', count: 67 },
]

// ── Chart helpers ─────────────────────────────────────────────────────────────

function MiniSparkline({ data, color = '#2DD4BF' }: { data: number[]; color?: string }) {
  const W = 64
  const H = 24
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * W
      const y = 2 + (H - 4) * (1 - (v - min) / range)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
    </svg>
  )
}

function AreaChart({
  data,
  color,
  gradientId,
  peakLabel,
}: {
  data: { day: string; value: number }[]
  color: string
  gradientId: string
  peakLabel: string
}) {
  const W = 520
  const H = 130
  const padL = 40
  const padR = 8
  const padT = 10
  const padB = 24
  const innerW = W - padL - padR
  const innerH = H - padT - padB

  const values = data.map((d) => d.value)
  const rawMax = Math.max(...values)
  const niceMax = Math.ceil(rawMax / 5) * 5
  const niceMin = 0

  // 4 y-axis ticks
  const yTicks = [niceMin, Math.round(niceMax * 0.33), Math.round(niceMax * 0.66), niceMax]

  const toX = (i: number) => padL + (i / (data.length - 1)) * innerW
  const toY = (v: number) => padT + innerH - ((v - niceMin) / (niceMax - niceMin)) * innerH

  const points = data.map((d, i) => ({ x: toX(i), y: toY(d.value), ...d }))

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ')
  const areaPath =
    linePath +
    ` L${points[points.length - 1].x.toFixed(2)},${(padT + innerH).toFixed(2)}` +
    ` L${points[0].x.toFixed(2)},${(padT + innerH).toFixed(2)} Z`

  const peakIdx = values.indexOf(rawMax)
  const peakPt = points[peakIdx]

  const last = points[points.length - 1]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Y-axis grid lines + labels */}
      {yTicks.map((tick) => {
        const y = toY(tick)
        return (
          <g key={tick}>
            <line
              x1={padL}
              y1={y}
              x2={W - padR}
              y2={y}
              stroke="#EBE6DF"
              strokeWidth="1"
              strokeDasharray="4,3"
            />
            <text
              x={padL - 6}
              y={y + 4}
              textAnchor="end"
              fontSize="9"
              fill="#8B9193"
              fontFamily="system-ui, sans-serif"
            >
              {tick}
            </text>
          </g>
        )
      })}

      {/* Area fill */}
      <path d={areaPath} fill={`url(#${gradientId})`} />

      {/* Line */}
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* X-axis labels every 7th */}
      {points.map((p, i) => {
        const show = i === 0 || i % 7 === 0 || i === points.length - 1
        if (!show) return null
        return (
          <text
            key={p.day}
            x={p.x}
            y={H - 6}
            textAnchor="middle"
            fontSize="8.5"
            fill="#8B9193"
            fontFamily="system-ui, sans-serif"
          >
            {p.day}
          </text>
        )
      })}

      {/* Bottom axis line */}
      <line
        x1={padL}
        y1={padT + innerH}
        x2={W - padR}
        y2={padT + innerH}
        stroke="#D9D4CE"
        strokeWidth="1"
      />

      {/* Peak annotation */}
      <line
        x1={peakPt.x}
        y1={peakPt.y - 2}
        x2={peakPt.x}
        y2={padT + innerH}
        stroke={color}
        strokeWidth="1"
        strokeDasharray="3,2"
        opacity="0.5"
      />
      <circle cx={peakPt.x} cy={peakPt.y} r="3" fill={color} opacity="0.9" />
      <rect
        x={peakPt.x - 50}
        y={peakPt.y - 20}
        width="100"
        height="16"
        rx="4"
        fill={color}
        opacity="0.12"
      />
      <text
        x={peakPt.x}
        y={peakPt.y - 9}
        textAnchor="middle"
        fontSize="8.5"
        fill={color}
        fontFamily="system-ui, sans-serif"
        fontWeight="600"
      >
        {peakLabel}
      </text>

      {/* Last point dot */}
      <circle cx={last.x} cy={last.y} r="3" fill={color} />
    </svg>
  )
}

// ── Row 1: KPI Card ───────────────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  sub,
  sparkline,
  trendPct,
  trendColor = 'emerald',
}: {
  label: string
  value: string
  sub: string
  sparkline: number[]
  trendPct: string
  trendColor?: 'emerald' | 'blue' | 'slate'
}) {
  const up = !trendPct.startsWith('-')
  const badgeBg =
    trendColor === 'emerald'
      ? 'rgba(16,185,129,0.15)'
      : trendColor === 'blue'
        ? 'rgba(14,165,233,0.15)'
        : 'rgba(100,116,139,0.15)'
  const badgeText =
    trendColor === 'emerald' ? '#34D399' : trendColor === 'blue' ? '#38BDF8' : '#94A3B8'

  return (
    <div
      style={{
        background: '#1E293B',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <span
        style={{
          color: 'rgba(255,255,255,0.45)',
          fontSize: '10px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}
      >
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <p
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#fff',
              lineHeight: 1,
              marginBottom: '6px',
            }}
          >
            {value}
          </p>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{sub}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 }}>
          <MiniSparkline data={sparkline} color="#2DD4BF" />
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '2px',
              fontSize: '10px',
              fontWeight: 600,
              padding: '2px 6px',
              borderRadius: '6px',
              background: badgeBg,
              color: badgeText,
            }}
          >
            {up ? '↑' : '↓'} {trendPct}
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function AdminAnalyticsPage() {
  const supabase = await createServerSupabaseClient()

  const [flowsRes, runsRes] = await Promise.all([
    supabase.from('flows').select('id', { count: 'exact', head: true }),
    supabase.from('job_runs').select('id', { count: 'exact', head: true }),
  ])

  const _totalFlows = flowsRes.count ?? 0
  const _totalRuns = runsRes.count ?? 0

  // Success rate constants
  const successRate = 97.2
  const totalRuns = 14231
  const successCount = 13832
  const failedCount = 399
  const circumference = 2 * Math.PI * 44 // ≈ 276.46
  const successDash = (successRate / 100) * circumference
  const failDash = circumference - successDash

  const sectorMax = Math.max(...SECTOR_DATA.map((s) => s.count))
  const tenantRunMax = Math.max(...TOP_TENANTS.map((t) => t.runs))

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-[22px] font-bold text-[#0D1112] tracking-tight">Analytics</h1>
          <p className="mt-1 text-[13px] text-[#677174]">Platform usage trends and adoption metrics.</p>
        </div>

        {/* ── Row 1: KPI cards ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <KpiCard
            label="Total Flows"
            value="387"
            sub="Across all tenants"
            sparkline={[285, 298, 312, 325, 337, 350, 364, 375, 387]}
            trendPct="5.2%"
            trendColor="emerald"
          />
          <KpiCard
            label="Total Job Runs"
            value="14,231"
            sub="All time executions"
            sparkline={[8920, 9540, 10250, 11200, 11900, 12680, 13300, 13800, 14231]}
            trendPct="8.4%"
            trendColor="blue"
          />
          <KpiCard
            label="Success Rate"
            value="97.2%"
            sub="Last 30 days"
            sparkline={[95.1, 96.2, 95.8, 96.9, 97.1, 96.8, 97.4, 97.0, 97.2]}
            trendPct="0.3%"
            trendColor="emerald"
          />
          <KpiCard
            label="Avg Flows / Tenant"
            value="16.1"
            sub="Across 24 tenants"
            sparkline={[12.4, 13.1, 13.8, 14.2, 14.9, 15.3, 15.7, 15.9, 16.1]}
            trendPct="2.3%"
            trendColor="emerald"
          />
        </div>

        {/* ── Row 2: Area charts ───────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          {/* Flows per day */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-5">
            <div className="mb-1">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">Flows Created per Day</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Last 30 days</p>
            </div>
            <div className="mt-4">
              <AreaChart
                data={FLOWS_PER_DAY}
                color="#177F86"
                gradientId="area-fill-flows"
                peakLabel="Peak: Apr 8, 12 flows"
              />
            </div>
          </div>

          {/* Job runs per day */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-5">
            <div className="mb-1">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">Job Runs per Day</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Last 30 days</p>
            </div>
            <div className="mt-4">
              <AreaChart
                data={JOB_RUNS_PER_DAY}
                color="#0EA5E9"
                gradientId="area-fill-runs"
                peakLabel="Peak: Apr 8, 105 runs"
              />
            </div>
          </div>
        </div>

        {/* ── Row 3: Donut + Sector bars ───────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">

          {/* Run Quality donut */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] p-5 flex flex-col items-center">
            <div className="w-full mb-4">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">Run Quality</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Success vs failure rate</p>
            </div>

            {/* Donut SVG */}
            <svg
              width={120}
              height={120}
              viewBox="0 0 120 120"
              style={{ display: 'block', overflow: 'visible' }}
            >
              {/* Background ring */}
              <circle
                cx={60}
                cy={60}
                r={44}
                fill="none"
                stroke="#EBE6DF"
                strokeWidth={10}
              />
              {/* Success arc */}
              <circle
                cx={60}
                cy={60}
                r={44}
                fill="none"
                stroke="#177F86"
                strokeWidth={10}
                strokeDasharray={`${successDash.toFixed(2)} ${failDash.toFixed(2)}`}
                strokeLinecap="round"
                style={{ transform: 'rotate(-90deg)', transformOrigin: '60px 60px' }}
              />
              {/* Center text */}
              <text
                x={60}
                y={57}
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill="#0D1112"
                fontFamily="system-ui, sans-serif"
              >
                {successRate}%
              </text>
              <text
                x={60}
                y={71}
                textAnchor="middle"
                fontSize="9"
                fill="#8B9193"
                fontFamily="system-ui, sans-serif"
              >
                success rate
              </text>
            </svg>

            {/* Legend */}
            <div className="mt-4 space-y-2 w-full">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#177F86',
                    }}
                  />
                  <span className="text-[12px] text-[#0D1112]">Successful</span>
                </div>
                <span className="text-[12px] font-semibold text-[#0D1112]">
                  {successCount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#EBE6DF',
                      border: '1.5px solid #D9D4CE',
                    }}
                  />
                  <span className="text-[12px] text-[#8B9193]">Failed</span>
                </div>
                <span className="text-[12px] font-semibold text-[#677174]">
                  {failedCount.toLocaleString()}
                </span>
              </div>
              <div className="pt-2 border-t border-[#EBE6DF]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[#8B9193]">Total runs</span>
                  <span className="text-[12px] font-semibold text-[#0D1112]">
                    {totalRuns.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity by Sector */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-[#D9D4CE] p-5">
            <div className="mb-5">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">Activity by Sector</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Job runs per industry vertical</p>
            </div>
            <div className="space-y-3">
              {SECTOR_DATA.map((s) => {
                const widthPct = (s.count / sectorMax) * 100
                return (
                  <div key={s.sector} className="flex items-center gap-3">
                    <span
                      className="text-[12px] text-[#677174] flex-shrink-0"
                      style={{ width: '110px', textAlign: 'right' }}
                    >
                      {s.sector}
                    </span>
                    <div className="flex-1 h-2 bg-[#EBE6DF] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#177F86] rounded-full"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-semibold text-[#0D1112] flex-shrink-0 w-8 text-right">
                      {s.count}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Row 4: Feature Adoption + Top Tenants ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Feature Adoption */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EBE6DF]">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">Feature Adoption</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Most used flow card types</p>
            </div>
            <div className="divide-y divide-[#EBE6DF]">
              {FEATURE_ADOPTION.map((f) => {
                const barColor =
                  f.pct > 70 ? '#177F86' : f.pct >= 40 ? '#0EA5E9' : '#64748B'
                return (
                  <div key={f.type} className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-[13px] font-medium text-[#0D1112]">{f.label}</p>
                      <span className="text-[12px] font-semibold text-[#677174]">{f.count}</span>
                    </div>
                    <div className="h-2 bg-[#EBE6DF] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${f.pct}%`, background: barColor }}
                      />
                    </div>
                    <p className="text-[10px] mt-1" style={{ color: barColor, opacity: 0.8 }}>
                      {f.pct}% of tenants
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Top Tenants */}
          <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EBE6DF]">
              <h2 className="text-[13px] font-semibold text-[#0D1112]">Top Tenants</h2>
              <p className="text-[11px] text-[#8B9193] mt-0.5">Ranked by automation volume</p>
            </div>
            <div className="divide-y divide-[#EBE6DF]">
              {TOP_TENANTS.map((t, i) => {
                const barPct = (t.runs / tenantRunMax) * 100
                return (
                  <div key={t.name} className="flex items-center gap-3 px-5 py-3">
                    <span
                      className="text-[11px] font-bold text-[#8B9193] flex-shrink-0"
                      style={{ width: '16px', textAlign: 'center' }}
                    >
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-[#0D1112] truncate">{t.name}</p>
                      <p className="text-[11px] text-[#8B9193]">{t.sector}</p>
                      <div className="mt-1.5 h-1.5 bg-[#EBE6DF] rounded-full overflow-hidden" style={{ maxWidth: '140px' }}>
                        <div
                          className="h-full bg-[#177F86] rounded-full"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-[12px] font-semibold text-[#177F86]">{t.runs} runs</p>
                      <p className="text-[11px] text-[#8B9193]">{t.flows} flows</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

    </div>
  )
}
