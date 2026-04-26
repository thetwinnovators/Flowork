'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth/context'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return
    if (!user) {
      router.replace('/login')
    } else if (role !== 'founder' && role !== 'admin') {
      router.replace('/dashboard')
    }
  }, [user, role, isLoading, router])

  // Show loading state while auth resolves
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-border-default border-t-accent animate-spin" />
      </div>
    )
  }

  // Block render until access is confirmed
  if (!user || (role !== 'founder' && role !== 'admin')) {
    return null
  }

  return <>{children}</>
}
