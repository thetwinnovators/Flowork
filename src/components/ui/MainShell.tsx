'use client'

import { usePathname } from 'next/navigation'

export function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isOnboarding = pathname === '/onboarding'

  return (
    <main
      className={`flex-1 ${isOnboarding ? '' : 'md:ml-[200px]'} min-h-screen overflow-y-auto relative bg-background flex flex-col`}
    >
      {/* Spacer for mobile fixed topbar */}
      {!isOnboarding && <div className="md:hidden h-14 flex-shrink-0" />}
      {children}
    </main>
  )
}
