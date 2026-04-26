'use client'

import { useRouter } from 'next/navigation'
import { RiArrowLeftLine } from '@remixicon/react'

export function BackButton({ label = 'Back' }: { label?: string }) {
  const router = useRouter()
  return (
    <button
      onClick={() => router.back()}
      className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-6 transition-colors"
    >
      <RiArrowLeftLine size={16} />
      {label}
    </button>
  )
}
