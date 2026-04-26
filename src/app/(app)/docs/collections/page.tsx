import { createServerSupabaseClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { RiAddLine, RiFolderLine, RiArrowLeftLine } from '@remixicon/react'
import { CollectionsClient, type ColRow } from './CollectionsClient'

// ── Demo collections ──────────────────────────────────────────────────────────
const DEMO_COLLECTIONS: (ColRow & { _received: number })[] = [
  { id: 'dc-1', name: 'Vendor W-9 Forms',           required_docs: ['W-9', 'Insurance Certificate', 'Business License'],              deadline: '2026-04-30', status: 'open',     created_at: '2026-04-01T10:00:00Z', _received: 1, gdrive_folder_url: 'https://drive.google.com/drive/folders/demo-1', contact_name: 'Miller & Sons Plumbing',   contact_email: 'vendor@millersons.com' },
  { id: 'dc-2', name: 'New Client Onboarding',       required_docs: ['ID Verification', 'Signed Agreement', 'Tax ID'],                deadline: '2026-04-20', status: 'open',     created_at: '2026-03-28T09:00:00Z', _received: 2, gdrive_folder_url: 'https://drive.google.com/drive/folders/demo-2', contact_name: 'Robert Kim',               contact_email: 'robert.kim@example.com' },
  { id: 'dc-3', name: 'Q1 Compliance Audit',         required_docs: ['Annual Report', 'Insurance Policy', 'Safety Cert', 'Employee List'], deadline: '2026-03-31', status: 'complete', created_at: '2026-03-01T08:00:00Z', _received: 4, gdrive_folder_url: null,                                                     contact_name: 'Acme Contractor',          contact_email: 'ops@acme.test' },
  { id: 'dc-4', name: 'Subcontractor Certification', required_docs: ['Trade License', 'Insurance COI'],                               deadline: '2026-05-15', status: 'open',     created_at: '2026-04-05T14:00:00Z', _received: 0, gdrive_folder_url: null,                                                     contact_name: 'BlueSky Logistics',        contact_email: 'invoices@bluesky.co' },
  { id: 'dc-5', name: 'Lease Documentation, 12A',   required_docs: ['Signed Lease', 'Move-in Checklist', 'Deposit Receipt'],         deadline: '2026-03-20', status: 'expired',  created_at: '2026-02-15T11:00:00Z', _received: 1, gdrive_folder_url: null,                                                     contact_name: 'Bright Realty LLC',        contact_email: 'finance@brightrealty.com' },
  { id: 'dc-6', name: 'Employee Benefits Enrollment', required_docs: ['Benefits Form', 'Direct Deposit Auth'],                        deadline: '2026-04-25', status: 'open',     created_at: '2026-04-08T10:00:00Z', _received: 0, gdrive_folder_url: null,                                                     contact_name: 'All Employees',            contact_email: 'hr@company.internal' },
]

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>
}) {
  const params = await searchParams
  const isDemo = params.demo === '1'

  let collections: ColRow[]
  let submissionCounts: Record<string, number> = {}
  let gdriveConnected = false
  let docusignConnected = false

  // newDocCounts: submissions received in the last 14 days
  let newDocCounts: Record<string, number> = {}

  // Demo: recent submissions known from demo data
  const DEMO_NEW: Record<string, number> = { 'dc-1': 1, 'dc-2': 1 }

  if (isDemo) {
    collections = DEMO_COLLECTIONS
    submissionCounts = Object.fromEntries(DEMO_COLLECTIONS.map((c) => [c.id, c._received]))
    newDocCounts = DEMO_NEW
    // In demo mode show Drive and DocuSign banners
    gdriveConnected = DEMO_COLLECTIONS.some((c) => c.gdrive_folder_url)
    docusignConnected = true
  } else {
    const supabase = await createServerSupabaseClient()
    const { data: rawCollections } = await supabase
      .from('doc_collection_requests')
      .select('id, name, required_docs, deadline, status, created_at, gdrive_folder_url')
      .order('created_at', { ascending: false })
    collections = (rawCollections ?? []) as ColRow[]

    // Check which integrations are connected for this tenant
    const [{ data: gdriveCred }, { data: docusignCred }] = await Promise.all([
      supabase.from('credentials').select('id').eq('provider', 'gdrive').limit(1).maybeSingle(),
      supabase.from('credentials').select('id').eq('provider', 'docusign').limit(1).maybeSingle(),
    ])
    gdriveConnected = !!gdriveCred
    docusignConnected = !!docusignCred

    const collectionIds = collections.map((c) => c.id)
    if (collectionIds.length > 0) {
      const { data: subs } = await supabase
        .from('doc_collection_submissions')
        .select('request_id')
        .in('request_id', collectionIds)
      const typedSubs = (subs ?? []) as { request_id: string }[]
      submissionCounts = typedSubs.reduce<Record<string, number>>((acc, s) => {
        acc[s.request_id] = (acc[s.request_id] ?? 0) + 1
        return acc
      }, {})

      // New submissions in the last 14 days
      const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
      const { data: recentSubs } = await supabase
        .from('doc_collection_submissions')
        .select('request_id')
        .in('request_id', collectionIds)
        .gte('submitted_at', cutoff)
      const typedRecent = (recentSubs ?? []) as { request_id: string }[]
      newDocCounts = typedRecent.reduce<Record<string, number>>((acc, s) => {
        acc[s.request_id] = (acc[s.request_id] ?? 0) + 1
        return acc
      }, {})
    }
  }

  const hasCollections = collections.length > 0

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">

        {/* Back to Records */}
        <Link href="/records" className="inline-flex items-center gap-1.5 text-[12px] text-text-tertiary hover:text-accent transition-colors mb-4">
          <RiArrowLeftLine size={12} />
          Records
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Document Collections</h1>
            <p className="text-[13px] text-text-secondary mt-1">Request and track documents from clients and vendors.</p>
          </div>
          <Link href="/docs/collections/new" className="btn-primary shrink-0">
            <RiAddLine size={15} />
            New Collection
          </Link>
        </div>

        {hasCollections ? (
          <CollectionsClient
            collections={collections}
            submissionCounts={submissionCounts}
            newDocCounts={newDocCounts}
            gdriveConnected={gdriveConnected}
            docusignConnected={docusignConnected}
          />
        ) : (
          <div className="card flex flex-col items-center justify-center py-20 px-8 text-center border-dashed">
            <div className="w-14 h-14 rounded-xl bg-[var(--accent-light)] flex items-center justify-center mb-4">
              <RiFolderLine size={26} className="text-accent" />
            </div>
            <h2 className="text-[15px] font-semibold text-text-primary mb-1.5">No collections yet</h2>
            <p className="text-[13px] text-text-secondary max-w-xs mb-6">
              Create a document collection to start requesting files from clients and vendors.
            </p>
            <Link href="/docs/collections/new" className="btn-primary">
              <RiAddLine size={15} />
              New Collection
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
