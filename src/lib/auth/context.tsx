'use client'

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { getMockSession, mockSignOut, type MockUser, type MockTenant } from './mock'

interface AuthState {
  user: { id: string; email: string } | null
  tenant: { id: string; name: string; plan: string; sector: string | null } | null
  role: 'founder' | 'admin' | 'staff' | null
  fullName: string | null
  isLoading: boolean
  signOut: () => void
  refresh: () => void
}

const AuthContext = createContext<AuthState>({
  user: null,
  tenant: null,
  role: null,
  fullName: null,
  isLoading: true,
  signOut: () => {},
  refresh: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<AuthState, 'signOut' | 'refresh'>>({
    user: null,
    tenant: null,
    role: null,
    fullName: null,
    isLoading: true,
  })

  const loadSession = useCallback(() => {
    const session = getMockSession()

    if (!session) {
      setState({ user: null, tenant: null, role: null, fullName: null, isLoading: false })
      return
    }

    setState({
      user: { id: session.user.id, email: session.user.email },
      tenant: session.tenant
        ? {
            id: session.tenant.id,
            name: session.tenant.name,
            plan: session.tenant.plan,
            sector: session.tenant.sector,
          }
        : null,
      role: session.user.role as 'founder' | 'admin' | 'staff',
      fullName: session.user.fullName,
      isLoading: false,
    })
  }, [])

  useEffect(() => {
    loadSession()

    // Listen for storage changes (e.g., login from another tab)
    function handleStorage(e: StorageEvent) {
      if (e.key === 'flowstate_session') {
        loadSession()
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [loadSession])

  const signOut = useCallback(() => {
    mockSignOut()
    setState({ user: null, tenant: null, role: null, fullName: null, isLoading: false })
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, signOut, refresh: loadSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
