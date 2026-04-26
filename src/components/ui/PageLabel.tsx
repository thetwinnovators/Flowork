'use client'

import { useEffect } from 'react'
import { LABEL_KEY } from '@/lib/navigation'

interface PageLabelProps {
  /** Human-readable name for this page, used as the back-link label when
   *  the user navigates away from it.  Falls back to URL-derived label if
   *  this component is not rendered. */
  label: string
}

/**
 * Render inside any page that has a meaningful title that differs from what
 * can be derived from the URL alone (e.g. a flow's name on its runs page).
 * NavigationTracker reads and consumes this value on the next navigation.
 */
export function PageLabel({ label }: PageLabelProps) {
  useEffect(() => {
    sessionStorage.setItem(LABEL_KEY, label)
  }, [label])

  return null
}
