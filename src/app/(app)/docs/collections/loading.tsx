import { Sk } from '@/components/ui/Skeleton'

export default function DocsLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Sk className="h-6 w-40 rounded-lg" />
          <Sk className="h-3.5 w-56 rounded" />
        </div>
        <Sk className="h-9 w-36 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-[#D9D4CE] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <Sk className="h-8 w-8 rounded-lg flex-shrink-0" />
              <Sk className="h-5 w-14 rounded-full" />
            </div>
            <Sk className="h-4 w-40 rounded" />
            <Sk className="h-3.5 w-full rounded" />
            <Sk className="h-3.5 w-2/3 rounded" />
            <div className="pt-1 flex items-center justify-between">
              <Sk className="h-3 w-24 rounded" />
              <Sk className="h-3 w-16 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
