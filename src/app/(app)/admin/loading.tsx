import { Sk } from '@/components/ui/Skeleton'

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Sk className="h-6 w-32 rounded-lg" />
            <Sk className="h-3.5 w-52 rounded" />
          </div>
          <Sk className="h-5 w-20 rounded-full" />
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#D9D4CE] p-4 space-y-2">
              <Sk className="h-3.5 w-20 rounded" />
              <Sk className="h-8 w-16 rounded-md" />
              <Sk className="h-3 w-24 rounded" />
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#F2EDE8] flex items-center justify-between">
            <Sk className="h-4 w-24 rounded" />
            <Sk className="h-8 w-44 rounded-lg" />
          </div>
          {/* Column headers */}
          <div className="px-5 py-2.5 border-b border-[#F2EDE8] grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Sk key={i} className="h-3 rounded" />
            ))}
          </div>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="px-5 py-3.5 border-b border-[#F2EDE8] last:border-0 grid grid-cols-4 gap-4 items-center">
              <div className="flex items-center gap-2">
                <Sk className="h-6 w-6 rounded-full flex-shrink-0" />
                <Sk className="h-3.5 flex-1 rounded" />
              </div>
              <Sk className="h-3.5 w-3/4 rounded" />
              <Sk className="h-5 w-16 rounded-full" />
              <Sk className="h-3.5 w-20 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
