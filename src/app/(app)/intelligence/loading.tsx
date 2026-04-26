import { Sk } from '@/components/ui/Skeleton'

export default function IntelligenceLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-5">
      <div className="space-y-2">
        <Sk className="h-6 w-32 rounded-lg" />
        <Sk className="h-3.5 w-64 rounded" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#D9D4CE] p-5 space-y-3">
            <div className="flex items-center gap-3">
              <Sk className="h-8 w-8 rounded-lg flex-shrink-0" />
              <Sk className="h-4 w-36 rounded" />
            </div>
            <Sk className="h-3.5 w-full rounded" />
            <Sk className="h-3.5 w-4/5 rounded" />
            <Sk className="h-8 w-24 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  )
}
