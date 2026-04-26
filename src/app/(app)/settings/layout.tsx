import { SettingsSidebar } from './SettingsSidebar'

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full page-gradient flex justify-center px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-col md:flex-row md:items-start w-full max-w-4xl gap-6 md:gap-10 fw-stagger-children">
        <SettingsSidebar />
        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </div>
  )
}
