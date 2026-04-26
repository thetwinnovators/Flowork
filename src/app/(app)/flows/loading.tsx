import { Sk } from '@/components/ui/Skeleton'

export default function FlowsLoading() {
  return (
    <div className="fw-page-enter p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-6 w-36 rounded-lg" />
          <Sk className="h-3.5 w-52 rounded" />
        </div>
        <Sk className="h-9 w-28 rounded-lg" />
      </div>

      {/* Search + tabs row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Sk className="h-9 flex-1 rounded-lg" />
        <div className="flex gap-1.5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Sk key={i} className="h-9 w-20 rounded-lg" />
          ))}
        </div>
      </div>

      {/* Flow cards */}
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#D9D4CE] p-4">
            <div className="flex items-start gap-3">
              <Sk className="h-9 w-9 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center gap-2">
                  <Sk className="h-4 w-40 rounded" />
                  <Sk className="h-5 w-14 rounded-full" />
                </div>
                <Sk className="h-3.5 w-4/5 rounded" />
                <div className="flex gap-4 pt-0.5">
                  <Sk className="h-3 w-20 rounded" />
                  <Sk className="h-3 w-24 rounded" />
                  <Sk className="h-3 w-16 rounded" />
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Sk className="h-8 w-16 rounded-lg" />
                <Sk className="h-8 w-8 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
