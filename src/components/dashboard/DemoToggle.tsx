'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'

const STORAGE_KEY = 'flowstate_demo'

export function DemoToggle({ isDemo: _unused }: { isDemo?: boolean } = {}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [isDemo, setIsDemo] = useState(false)
  const [mounted, setMounted] = useState(false)

  // On mount: read localStorage preference and sync to URL
  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem(STORAGE_KEY) === '1'
    setIsDemo(stored)

    if (stored && searchParams.get('demo') !== '1') {
      // Silently add ?demo=1 to current URL without a navigation flash
      const params = new URLSearchParams(searchParams.toString())
      params.set('demo', '1')
      router.replace(`${pathname}?${params.toString()}`)
    } else if (!stored && searchParams.get('demo') === '1') {
      // URL has demo but localStorage doesn't — honour URL, save to localStorage
      localStorage.setItem(STORAGE_KEY, '1')
      setIsDemo(true)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Whenever the user navigates to a new page, re-inject ?demo=1 if demo is on
  useEffect(() => {
    if (!mounted) return
    const stored = localStorage.getItem(STORAGE_KEY) === '1'
    if (stored && searchParams.get('demo') !== '1') {
      const params = new URLSearchParams(searchParams.toString())
      params.set('demo', '1')
      router.replace(`${pathname}?${params.toString()}`)
    }
  }, [pathname, mounted])

  // Don't render on admin pages or before hydration
  if (!mounted) return null
  if (pathname.startsWith('/admin')) return null

  function toggle() {
    const next = !isDemo
    setIsDemo(next)

    if (next) {
      localStorage.setItem(STORAGE_KEY, '1')
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }

    const params = new URLSearchParams(searchParams.toString())
    if (next) {
      params.set('demo', '1')
    } else {
      params.delete('demo')
    }
    const qs = params.toString()
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname)
    })
  }

  return (
    <button
      onClick={toggle}
      className={[
        'inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[12px] font-medium transition-all',
        isDemo
          ? 'border-[var(--accent)]/30 bg-[var(--accent-light)] text-[var(--accent)]'
          : 'border-border-default bg-surface text-text-tertiary hover:text-text-primary hover:bg-surface-sunken',
      ].join(' ')}
      title={isDemo ? 'Turn off demo data' : 'Preview with demo data'}
    >
      <span
        className={[
          'relative inline-flex h-3.5 w-6 flex-shrink-0 rounded-full transition-colors duration-200',
          isDemo ? 'bg-[var(--accent)]' : 'bg-border-strong',
        ].join(' ')}
      >
        <span
          className={[
            'absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white shadow-sm transition-transform duration-200',
            isDemo ? 'translate-x-2.5' : 'translate-x-0.5',
          ].join(' ')}
        />
      </span>
      {isPending ? 'Loading…' : 'Demo data'}
    </button>
  )
}
