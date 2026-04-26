import { Sk } from '@/components/ui/Skeleton'

export default function CalendarLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <Sk className="h-6 w-28 rounded-lg" />
        <div className="flex gap-2">
          <Sk className="h-9 w-9 rounded-lg" />
          <Sk className="h-9 w-32 rounded-lg" />
          <Sk className="h-9 w-9 rounded-lg" />
        </div>
        <Sk className="h-9 w-24 rounded-lg" />
      </div>
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <Sk key={i} className="h-7 rounded-md" />
        ))}
      </div>
      {/* Calendar grid — 5 weeks */}
      {Array.from({ length: 5 }).map((_, w) => (
        <div key={w} className="grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }).map((_, d) => (
            <div key={d} className="bg-white rounded-lg border border-[#EBE6DF] p-2 min-h-[80px] space-y-1.5">
              <Sk className="h-5 w-5 rounded-full" />
              {Math.random() > 0.6 && <Sk className="h-5 w-full rounded-md" />}
              {Math.random() > 0.75 && <Sk className="h-5 w-3/4 rounded-md" />}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
