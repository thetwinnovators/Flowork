// Mock auth system for local development without Supabase
// Uses localStorage to persist session state

export interface MockUser {
  id: string
  email: string
  fullName: string
  role: 'founder' | 'admin' | 'staff'
  tenantId: string | null
  phone?: string
  jobTitle?: string
  avatarUrl?: string
}

export interface MockTenant {
  id: string
  name: string
  plan: 'free' | 'starter' | 'pro'
  sector: 'construction' | 'property' | 'insurance' | 'legal' | 'finance' | 'other' | null
  metadata: Record<string, unknown>
  teamSize?: string
  timezone?: string
  onboardingCompleted?: boolean
  invitedEmails?: string[]
}

// ── Tenants ──────────────────────────────────────────────────────────────────

const MOCK_TENANTS: Record<string, MockTenant> = {
  'tenant-001': {
    id: 'tenant-001',
    name: 'Acme Contractor',
    plan: 'pro',
    sector: 'construction',
    metadata: { minutesPerFiling: 30 },
  },
  'tenant-002': {
    id: 'tenant-002',
    name: 'Bright Realty LLC',
    plan: 'starter',
    sector: 'property',
    metadata: { minutesPerFiling: 20 },
  },
  'tenant-003': {
    id: 'tenant-003',
    name: 'Summit Legal',
    plan: 'pro',
    sector: 'legal',
    metadata: { minutesPerFiling: 45 },
  },
  'tenant-004': {
    id: 'tenant-004',
    name: 'Maple Financial',
    plan: 'starter',
    sector: 'finance',
    metadata: { minutesPerFiling: 25 },
  },
}

// Kept for backwards-compat with existing callers that import MOCK_TENANT
export const MOCK_TENANT = MOCK_TENANTS['tenant-001']

// ── Users ─────────────────────────────────────────────────────────────────────

const MOCK_USERS: Record<string, { password: string; user: MockUser }> = {
  // ── Founder (platform-wide admin) ──
  'jenouchetv@gmail.com': {
    password: 'founder123',
    user: {
      id: 'user-founder-001',
      email: 'jenouchetv@gmail.com',
      fullName: 'Jeno Uche',
      role: 'founder',
      tenantId: null,
    },
  },

  // ── Acme Contractor ──
  'admin@flowstate.test': {
    password: 'admin123',
    user: {
      id: 'user-admin-001',
      email: 'admin@flowstate.test',
      fullName: 'Maria Garcia',
      role: 'admin',
      tenantId: 'tenant-001',
    },
  },
  'staff@flowstate.test': {
    password: 'staff123',
    user: {
      id: 'user-staff-001',
      email: 'staff@flowstate.test',
      fullName: 'Dave Wilson',
      role: 'staff',
      tenantId: 'tenant-001',
    },
  },

  // ── Bright Realty LLC ──
  'admin@bright.test': {
    password: 'bright123',
    user: {
      id: 'user-bright-001',
      email: 'admin@bright.test',
      fullName: 'Priya Patel',
      role: 'admin',
      tenantId: 'tenant-002',
    },
  },

  // ── Summit Legal ──
  'admin@summit.test': {
    password: 'summit123',
    user: {
      id: 'user-summit-001',
      email: 'admin@summit.test',
      fullName: 'James Chen',
      role: 'admin',
      tenantId: 'tenant-003',
    },
  },

  // ── Maple Financial ──
  'admin@maple.test': {
    password: 'maple123',
    user: {
      id: 'user-maple-001',
      email: 'admin@maple.test',
      fullName: 'Sofia Morales',
      role: 'admin',
      tenantId: 'tenant-004',
    },
  },
}

const SESSION_KEY = 'flowstate_session'
const TENANT_KEY = 'flowstate_tenant'

export function mockSignIn(
  email: string,
  password: string
): { user: MockUser; error?: string } | { user: null; error: string } {
  const entry = MOCK_USERS[email.toLowerCase()]
  if (!entry) {
    return { user: null, error: 'Invalid email or password' }
  }
  if (entry.password !== password) {
    return { user: null, error: 'Invalid email or password' }
  }

  const tenant = entry.user.tenantId ? MOCK_TENANTS[entry.user.tenantId] : null

  if (typeof window !== 'undefined') {
    localStorage.setItem(SESSION_KEY, JSON.stringify(entry.user))
    if (tenant) {
      localStorage.setItem(TENANT_KEY, JSON.stringify(tenant))
    } else {
      localStorage.removeItem(TENANT_KEY)
    }
  }

  return { user: entry.user }
}

export function mockSignUp(
  email: string,
  password: string,
  fullName: string,
  companyName: string
): { user: MockUser; error?: string } | { user: null; error: string } {
  if (password.length < 6) {
    return { user: null, error: 'Password must be at least 6 characters' }
  }

  const newTenant: MockTenant = {
    id: `tenant-${Date.now()}`,
    name: companyName,
    plan: 'free',
    sector: null,
    metadata: { minutesPerFiling: 30 },
  }

  const newUser: MockUser = {
    id: `user-${Date.now()}`,
    email: email.toLowerCase(),
    fullName,
    role: 'admin',
    tenantId: newTenant.id,
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser))
    localStorage.setItem(TENANT_KEY, JSON.stringify(newTenant))
  }

  return { user: newUser }
}

export function mockSignOut(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(TENANT_KEY)
  }
}

export function getMockSession(): { user: MockUser; tenant: MockTenant | null } | null {
  if (typeof window === 'undefined') return null

  const userJson = localStorage.getItem(SESSION_KEY)
  if (!userJson) return null

  const tenantJson = localStorage.getItem(TENANT_KEY)

  return {
    user: JSON.parse(userJson),
    tenant: tenantJson ? JSON.parse(tenantJson) : null,
  }
}

export function updateMockTenant(updates: Partial<MockTenant>): void {
  if (typeof window === 'undefined') return
  const tenantJson = localStorage.getItem(TENANT_KEY)
  if (!tenantJson) return
  const tenant = JSON.parse(tenantJson) as MockTenant
  const updated = { ...tenant, ...updates }
  localStorage.setItem(TENANT_KEY, JSON.stringify(updated))
}

export function isMockMode(): boolean {
  return true // Always use mock mode for local dev
}
