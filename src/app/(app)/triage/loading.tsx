import { Sk } from '@/components/ui/Skeleton'

export default function TriageLoading() {
  return (
    <div className="fw-page-enter p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-5">

      {/* Header */}
      <div className="space-y-2">
        <Sk className="h-6 w-20 rounded-lg" />
        <Sk className="h-3.5 w-60 rounded" />
      </div>

      {/* Tab bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {Array.from({ length: 6 }).map((_, i) => (
          <Sk key={i} className={`h-8 rounded-full flex-shrink-0 ${i === 0 ? 'w-12' : 'w-20'}`} />
        ))}
      </div>

      {/* Triage item list */}
      <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="px-5 py-4 border-b border-[#F2EDE8] last:border-0 flex items-start gap-4">
            <Sk className="h-8 w-8 rounded-full flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0 space-y-2">
              <Sk className="h-4 w-56 rounded" />
              <Sk className="h-3.5 w-4/5 rounded" />
            </div>
            <div className="flex-shrink-0 space-y-1.5 text-right">
              <Sk className="h-3 w-16 rounded" />
              <Sk className="h-6 w-14 rounded-full ml-auto" />
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
