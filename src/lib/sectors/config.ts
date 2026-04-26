export const SECTORS = {
  construction: {
    label: 'Construction & Trades',
    icon: 'building-2-line',
    description: 'Manage compliance, subcontractors, and project workflows for construction and trade businesses.',
    terms: {
      job: 'Project',
      client: 'Project Owner',
      flow: 'Compliance Flow',
      module: 'Compliance Pack',
    },
    pinnedTemplates: [
      'construction-site-safety',
      'subcontractor-onboarding',
      'project-handover',
    ],
  },
  property: {
    label: 'Property Management',
    icon: 'home-4-line',
    description: 'Streamline tenant management, inspections, and maintenance flows for property portfolios.',
    terms: {
      job: 'Property',
      client: 'Tenant/Owner',
      flow: 'Management Flow',
      module: 'Management Pack',
    },
    pinnedTemplates: [
      'tenant-onboarding',
      'property-inspection',
      'lease-renewal',
    ],
  },
  insurance: {
    label: 'Insurance & Broking',
    icon: 'shield-line',
    description: 'Automate policy renewals, client communications, and compliance tracking for insurance brokers.',
    terms: {
      job: 'Policy',
      client: 'Policyholder',
      flow: 'Renewal Flow',
      module: 'Renewal Pack',
    },
    pinnedTemplates: [
      'policy-renewal',
      'new-client-intake',
      'claims-triage',
    ],
  },
  other: {
    label: 'Other / General',
    icon: 'flashlight-line',
    description: 'A flexible workspace for any business type, build your own flows from scratch.',
    terms: {} as Record<string, string>,
    pinnedTemplates: [] as string[],
  },
} as const

export type SectorKey = keyof typeof SECTORS

// Derive TermKey from a concrete sector (construction has the full set)
export type TermKey = keyof typeof SECTORS['construction']['terms']
