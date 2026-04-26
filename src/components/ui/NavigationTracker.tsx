'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { deriveLabelFromPath, STORAGE_KEY, LABEL_KEY } from '@/lib/navigation'

/**
 * Mounted once in the app layout. On every client-side route change it
 * records { href, label } for the *previous* page into sessionStorage so
 * that BackLink can read it.
 *
 * Pages that want a custom label (e.g. a flow's name instead of "Runs")
 * render <PageLabel label="…" /> which writes to LABEL_KEY. We consume
 * that value here before it gets overwritten by the next page.
 */
export function NavigationTracker() {
  const pathname = usePathname()
  const prevRef  = useRef<string | null>(null)

  useEffect(() => {
    if (prevRef.current !== null && prevRef.current !== pathname) {
      // Consume any custom label the previous page set
      const customLabel = sessionStorage.getItem(LABEL_KEY)
      sessionStorage.removeItem(LABEL_KEY)

      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          href:  prevRef.current,
          label: customLabel ?? deriveLabelFromPath(prevRef.current),
        }),
      )
    }
    prevRef.current = pathname
  }, [pathname])

  return null
}
