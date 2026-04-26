'use client'

import { createContext, useContext, useState, useCallback, useEffect } from 'react'

// ── Tour step definitions ─────────────────────────────────────────────────────

export interface TourStepDef {
  target:      string   // CSS selector, e.g. [data-tour="nav-dashboard"]
  title:       string
  description: string
  image?:      string   // optional preview image path
}

export const TOUR_STEPS: TourStepDef[] = [
  {
    target:      '[data-tour="nav-dashboard"]',
    title:       'Dashboard',
    description: 'Your command center. See active flows, recent run history, errors to review, and total time saved — all at a glance.',
    image:       '/t1.gif',
  },
  {
    target:      '[data-tour="nav-triage"]',
    title:       'Triage',
    description: 'Inbox for items that need your attention — failed jobs, overdue invoices, expired documents, and flagged automation results. Urgent and lower-priority items are separated so you know what to act on first.',
    image:       '/t4.gif',
  },
  {
    target:      '[data-tour="nav-workflows"]',
    title:       'Workspaces',
    description: 'Organize and run automation flows by department. Browse active flows by team, review recent activity, and drill into any flow from a single workspace.',
    image:       '/t2.gif',
  },
  {
    target:      '[data-tour="nav-records"]',
    title:       'Records',
    description: 'Invoices, contracts, W-9s, and document collection requests in one place. Track payments, follow up on overdue balances, and store signed files securely.',
    image:       '/t7.gif',
  },
  {
    target:      '[data-tour="nav-calendar"]',
    title:       'Schedule',
    description: 'See every automation deadline, invoice due date, and scheduled workflow in one calendar view. Spot what needs attention today and plan the week ahead without switching tabs.',
    image:       '/t9.gif',
  },
  {
    target:      '[data-tour="nav-integrations"]',
    title:       'Integrations',
    description: 'Connect QuickBooks, Stripe, DocuSign, Slack, Gmail, and more. Store credentials securely and authorize automations to act on your behalf across every tool your business relies on.',
    image:       '/t3.gif',
  },
  {
    target:      '[data-tour="nav-flowmap"]',
    title:       'Flow Map',
    description: 'Visualize how all your automation flows connect and interact across your workspace. Identify bottlenecks, trace errors across linked flows, and understand your full automation architecture at a glance.',
    image:       '/t8.gif',
  },
  {
    target:      '[data-tour="nav-settings"]',
    title:       'Settings',
    description: 'Configure your team, manage billing, set up notifications, and customize your workspace.',
    image:       '/t5.gif',
  },
  {
    target:      '[data-tour="user-menu"]',
    title:       'Your Account',
    description: 'Access your profile, switch plans, change your theme, restart this tour, and sign out — all from the account menu here.',
    image:       '/t6.gif',
  },
]

// ── Context ───────────────────────────────────────────────────────────────────

interface TourContextValue {
  isActive:    boolean
  step:        number
  totalSteps:  number
  start:       () => void
  end:         () => void
  next:        () => void
  prev:        () => void
}

const TourContext = createContext<TourContextValue | null>(null)

const LS_KEY = 'flowstate-tour-pending'

export function TourProvider({ children }: { children: React.ReactNode }) {
  const [isActive, setIsActive] = useState(false)
  const [step,     setStep]     = useState(0)

  // Auto-start if onboarding set the localStorage flag
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (localStorage.getItem(LS_KEY) === '1') {
      localStorage.removeItem(LS_KEY)
      const t = setTimeout(() => { setStep(0); setIsActive(true) }, 500)
      return () => clearTimeout(t)
    }
  }, [])

  const start = useCallback(() => { setStep(0); setIsActive(true)  }, [])
  const end   = useCallback(() => { setIsActive(false)             }, [])
  const next  = useCallback(() => {
    setStep((s) => {
      const next = s + 1
      if (next >= TOUR_STEPS.length) { setIsActive(false); return s }
      return next
    })
  }, [])
  const prev  = useCallback(() => setStep((s) => Math.max(s - 1, 0)), [])

  return (
    <TourContext.Provider value={{ isActive, step, totalSteps: TOUR_STEPS.length, start, end, next, prev }}>
      {children}
    </TourContext.Provider>
  )
}

export function useTour() {
  const ctx = useContext(TourContext)
  if (!ctx) throw new Error('useTour must be used within TourProvider')
  return ctx
}
