import { Sk } from '@/components/ui/Skeleton'

/** Shown inside the settings layout while the active settings page loads */
export default function SettingsLoading() {
  return (
    <div className="fw-page-enter space-y-6">
      {/* Page title */}
      <div className="space-y-1.5">
        <Sk className="h-5 w-36 rounded-lg" />
        <Sk className="h-3.5 w-56 rounded" />
      </div>

      {/* Form sections */}
      {Array.from({ length: 3 }).map((_, s) => (
        <div key={s} className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#F2EDE8]">
            <Sk className="h-4 w-28 rounded" />
          </div>
          <div className="px-5 py-5 space-y-5">
            {Array.from({ length: s === 1 ? 2 : 3 }).map((_, f) => (
              <div key={f} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                <Sk className="h-3.5 w-24 rounded flex-shrink-0 sm:w-32" />
                <Sk className="h-9 flex-1 max-w-sm rounded-lg" />
              </div>
            ))}
          </div>
          <div className="px-5 py-4 border-t border-[#F2EDE8] flex justify-end">
            <Sk className="h-9 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  )
}
