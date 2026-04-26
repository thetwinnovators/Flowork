'use client'

import { useAuth } from '@/lib/auth/context'
import { SECTORS, type SectorKey, type TermKey } from './config'

/**
 * Returns the sector-specific label for a generic term key.
 * Falls back to the raw key string if no mapping is found.
 *
 * Example:
 *   useTerm('job')  // → "Project" (construction), "Policy" (insurance), "job" (other)
 */
export function useTerm(key: TermKey): string {
  const { tenant } = useAuth()

  const sectorKey = tenant?.sector as SectorKey | null | undefined

  if (sectorKey && sectorKey in SECTORS) {
    const sector = SECTORS[sectorKey]
    // 'other' has empty terms — fall through to default
    if ('terms' in sector) {
      const terms = sector.terms as Partial<Record<TermKey, string>>
      const mapped = terms[key]
      if (mapped) return mapped
    }
  }

  // Capitalise the raw key as a reasonable default
  return key.charAt(0).toUpperCase() + key.slice(1)
}
