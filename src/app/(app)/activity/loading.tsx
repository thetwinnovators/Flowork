import { Sk } from '@/components/ui/Skeleton'

export default function ActivityLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-6 w-24 rounded-lg" />
          <Sk className="h-3.5 w-56 rounded" />
        </div>
        <div className="flex gap-2">
          <Sk className="h-9 w-44 rounded-lg" />
          <Sk className="h-9 w-28 rounded-lg" />
        </div>
      </div>

      {/* Date group */}
      {[5, 4, 3].map((count, g) => (
        <div key={g} className="space-y-1">
          {/* Date separator */}
          <div className="flex items-center gap-3 py-2">
            <Sk className="hidden sm:block h-3 w-[140px] rounded flex-shrink-0" />
            <div className="h-px flex-1 bg-[#EBE6DF]" />
          </div>
          {/* Items */}
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="flex gap-3 sm:gap-4 items-start py-3 px-0 sm:px-1">
              <Sk className="hidden sm:block h-3 w-[140px] rounded flex-shrink-0 mt-1" />
              <div className="flex-1 flex gap-3 bg-white rounded-xl border border-[#D9D4CE] px-4 py-3.5">
                <Sk className="h-7 w-7 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2 min-w-0">
                  <Sk className="h-5 w-16 rounded-full" />
                  <Sk className="h-4 w-48 rounded" />
                  <Sk className="h-3.5 w-full max-w-sm rounded" />
                </div>
                <Sk className="h-6 w-14 rounded-lg flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      ))}

    </div>
  )
}
