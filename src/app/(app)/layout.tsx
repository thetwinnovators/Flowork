import { AuthProvider } from '@/lib/auth/context'
import { TourProvider } from '@/lib/tour/context'
import { TourGuide } from '@/components/ui/TourGuide'
import { ToastProvider } from '@/components/ui/Toast'
import { Sidebar } from '@/components/ui/Sidebar'
import { MainShell } from '@/components/ui/MainShell'
import { PageFooter } from '@/components/ui/PageFooter'
import { NavigationTracker } from '@/components/ui/NavigationTracker'
import { Suspense } from 'react'
import { DemoToggle } from '@/components/dashboard/DemoToggle'
import { IntelligenceChatWidget } from '@/components/intelligence/IntelligenceChatWidget'
import { ScenarioRunner } from '@/components/scenario/ScenarioRunner'
import { ScenarioNotifications } from '@/components/scenario/ScenarioNotifications'

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <ToastProvider>
      <TourProvider>
      <NavigationTracker />
      <div className="flex min-h-screen">
        <Sidebar />
        <MainShell>
          {/* Architectural grid pattern — warm teal */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 0 }} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <pattern id="app-grid" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="160" y2="0" stroke="rgba(23,127,134,0.04)" strokeWidth="0.5" />
                <line x1="0" y1="0" x2="0" y2="160" stroke="rgba(23,127,134,0.04)" strokeWidth="0.5" />
              </pattern>
              <linearGradient id="grid-fade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="white" stopOpacity="0.7" />
                <stop offset="75%" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask id="grid-mask">
                <rect width="100%" height="100%" fill="url(#grid-fade)" />
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="url(#app-grid)" mask="url(#grid-mask)" />
          </svg>

          {/* Page content — grows to fill available space, footer pinned below */}
          <div className="relative flex flex-col flex-1" style={{ zIndex: 1 }}>
            <div className="flex-1 pb-16">
              {children}
            </div>
            <PageFooter />
          </div>

          {/* Demo data toggle */}
          <div className="relative flex justify-center py-4" style={{ zIndex: 2 }}>
            <Suspense fallback={null}>
              <DemoToggle isDemo={false} />
            </Suspense>
          </div>
        </MainShell>
      </div>
      <TourGuide />
      <Suspense fallback={null}>
        <IntelligenceChatWidget />
      </Suspense>
      <ScenarioRunner />
      <ScenarioNotifications />
      </TourProvider>
      </ToastProvider>
    </AuthProvider>
  )
}
