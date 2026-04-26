import { Sk } from '@/components/ui/Skeleton'

export default function InvoicesLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-6 w-24 rounded-lg" />
          <Sk className="h-3.5 w-52 rounded" />
        </div>
        <Sk className="h-9 w-32 rounded-lg" />
      </div>

      {/* Summary stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#D9D4CE] p-4 space-y-2">
            <Sk className="h-3.5 w-16 rounded" />
            <Sk className="h-7 w-24 rounded-md" />
            <Sk className="h-3 w-20 rounded" />
          </div>
        ))}
      </div>

      {/* Tab bar + period selector */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Sk key={i} className="h-8 w-16 rounded-full" />
          ))}
        </div>
        <Sk className="h-8 w-32 rounded-lg" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
        {/* Table header */}
        <div className="px-5 py-3 border-b border-[#F2EDE8] flex gap-4">
          <Sk className="h-3 w-32 rounded" />
          <Sk className="h-3 w-16 rounded ml-auto" />
          <Sk className="h-3 w-20 rounded" />
          <Sk className="h-3 w-16 rounded" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="px-5 py-4 border-b border-[#F2EDE8] last:border-0 flex items-center gap-4">
            <div className="flex-1 min-w-0 space-y-1.5">
              <Sk className="h-4 w-44 rounded" />
              <Sk className="h-3 w-36 rounded" />
            </div>
            <Sk className="h-5 w-14 rounded-full flex-shrink-0" />
            <Sk className="h-4 w-20 rounded flex-shrink-0" />
            <Sk className="h-4 w-16 rounded flex-shrink-0" />
          </div>
        ))}
      </div>

    </div>
  )
}
