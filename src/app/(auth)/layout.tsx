import type { Metadata } from 'next'
import { RiFlashlightFill } from '@remixicon/react'

export const metadata: Metadata = {
  title: {
    template: '%s — Flowerk.io',
    default: 'Flowerk.io',
  },
  description: 'Automate your business workflows with Flowerk.io.',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div id="auth-page" className="relative min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden" style={{ background: 'linear-gradient(150deg, #C5EBEA 0%, #F6F3EF 100%)' }}>

      {/* Branding */}
      <div className="relative sm:mx-auto sm:w-full sm:max-w-md mb-8">
        <div className="flex items-center justify-center gap-3">
          <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Flowerk.io logo">
            <defs>
              <linearGradient id="logo-grad-1" x1="16" y1="8" x2="40" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F97316"/>
                <stop offset="100%" stopColor="#EC4899"/>
              </linearGradient>
              <linearGradient id="logo-grad-2" x1="24" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0D9488"/>
                <stop offset="100%" stopColor="#3B82F6"/>
              </linearGradient>
            </defs>
            <path d="M16 8C16 8 16 20 28 20C40 20 40 32 40 32C40 32 40 44 28 44C16 44 16 56 16 56" stroke="url(#logo-grad-1)" strokeWidth="7" strokeLinecap="round" fill="none"/>
            <path d="M48 8C48 8 48 20 36 20C24 20 24 32 24 32C24 32 24 44 36 44C48 44 48 56 48 56" stroke="url(#logo-grad-2)" strokeWidth="7" strokeLinecap="round" fill="none"/>
          </svg>
          <span className="text-xl font-bold tracking-tight text-text-primary" style={{ letterSpacing: '-0.04em' }}>
            Flowerk.io
          </span>
        </div>
      </div>

      {/* Card */}
      <div className="relative sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-border-default rounded-lg sm:px-10">
          {children}
        </div>
      </div>

      {/* Footer */}
      <p className="relative mt-8 text-center text-xs text-text-tertiary">
        &copy; {new Date().getFullYear()} Flowerk.io. All rights reserved.
      </p>
    </div>
  )
}
