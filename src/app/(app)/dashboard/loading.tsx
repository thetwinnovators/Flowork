import { Sk } from '@/components/ui/Skeleton'

export default function DashboardLoading() {
  return (
    <div className="fw-page-enter p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-9 w-56 rounded-lg" />
          <Sk className="h-4 w-36 rounded" />
        </div>
        <div className="flex gap-2">
          <Sk className="h-9 w-28 rounded-lg" />
          <Sk className="h-9 w-28 rounded-lg" />
        </div>
      </div>

      {/* KPI stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#D9D4CE] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Sk className="h-3.5 w-20 rounded" />
              <Sk className="h-6 w-6 rounded-md" />
            </div>
            <Sk className="h-8 w-24 rounded-md" />
            <Sk className="h-3 w-28 rounded" />
          </div>
        ))}
      </div>

      {/* Two-column: chart + schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart area */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#D9D4CE] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <Sk className="h-4 w-32 rounded" />
            <Sk className="h-7 w-20 rounded-lg" />
          </div>
          <Sk className="h-[180px] rounded-lg" />
        </div>

        {/* Schedule / upcoming */}
        <div className="bg-white rounded-xl border border-[#D9D4CE] p-5 space-y-3">
          <Sk className="h-4 w-24 rounded" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-3 py-2 border-b border-[#F2EDE8] last:border-0">
              <Sk className="h-8 w-8 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Sk className="h-3.5 w-full rounded" />
                <Sk className="h-3 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#F2EDE8] flex items-center justify-between">
          <Sk className="h-4 w-28 rounded" />
          <Sk className="h-6 w-16 rounded-lg" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="px-5 py-3.5 border-b border-[#F2EDE8] last:border-0 flex items-center gap-3">
            <Sk className="h-7 w-7 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-1.5">
              <Sk className="h-3.5 w-48 rounded" />
              <Sk className="h-3 w-64 rounded" />
            </div>
            <Sk className="h-3 w-12 rounded flex-shrink-0" />
          </div>
        ))}
      </div>

    </div>
  )
}
