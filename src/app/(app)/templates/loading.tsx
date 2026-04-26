import { Sk } from '@/components/ui/Skeleton'

export default function TemplatesLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-6 w-28 rounded-lg" />
          <Sk className="h-3.5 w-64 rounded" />
        </div>
        <Sk className="h-9 w-60 rounded-lg" />
      </div>

      {/* Category filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 flex-wrap">
        {Array.from({ length: 8 }).map((_, i) => (
          <Sk key={i} className={`h-8 rounded-full flex-shrink-0 ${i === 0 ? 'w-10' : 'w-24'}`} />
        ))}
      </div>

      {/* Section heading */}
      <Sk className="h-4 w-32 rounded" />

      {/* Template grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#D9D4CE] p-5 space-y-3">
            <div className="flex items-start gap-3">
              <Sk className="h-9 w-9 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Sk className="h-4 w-36 rounded" />
                <Sk className="h-5 w-20 rounded-full" />
              </div>
            </div>
            <Sk className="h-3.5 w-full rounded" />
            <Sk className="h-3.5 w-3/4 rounded" />
            <div className="flex items-center justify-between pt-1">
              <div className="flex gap-1.5">
                <Sk className="h-5 w-12 rounded-full" />
                <Sk className="h-5 w-14 rounded-full" />
              </div>
              <Sk className="h-8 w-20 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
