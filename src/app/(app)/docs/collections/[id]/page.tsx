import { createServerSupabaseClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { CollectionDetailClient } from './CollectionDetailClient'

// Demo collections for dev mode
const DEMO_COLLECTIONS: Record<string, {
  name: string; required_docs: string[]; deadline: string | null
  status: string; created_at: string
  contact_name: string; contact_email: string
  submissions: { doc_type: string; file_name: string; email: string; date: string }[]
}> = {
  'dc-1': { name: 'Vendor W-9 Forms',           required_docs: ['W-9', 'Insurance Certificate', 'Business License'],              deadline: '2026-04-30', status: 'open',     created_at: '2026-04-01T10:00:00Z', contact_name: 'Miller & Sons Plumbing',   contact_email: 'vendor@millersons.com',   submissions: [{ doc_type: 'W-9', file_name: 'w9_millers.pdf', email: 'vendor@millersons.com', date: '2026-04-08' }] },
  'dc-2': { name: 'New Client Onboarding',       required_docs: ['ID Verification', 'Signed Agreement', 'Tax ID'],                 deadline: '2026-04-20', status: 'open',     created_at: '2026-03-28T09:00:00Z', contact_name: 'Robert Kim',               contact_email: 'robert.kim@example.com',  submissions: [{ doc_type: 'ID Verification', file_name: 'id_scan.jpg', email: 'robert.kim@example.com', date: '2026-04-02' }, { doc_type: 'Signed Agreement', file_name: 'agreement_signed.pdf', email: 'robert.kim@example.com', date: '2026-04-05' }] },
  'dc-3': { name: 'Q1 Compliance Audit',         required_docs: ['Annual Report', 'Insurance Policy', 'Safety Cert', 'Employee List'], deadline: '2026-03-31', status: 'complete', created_at: '2026-03-01T08:00:00Z', contact_name: 'Acme Contractor',          contact_email: 'ops@acme.test',           submissions: [{ doc_type: 'Annual Report', file_name: 'annual_2025.pdf', email: 'ops@acme.test', date: '2026-03-10' }, { doc_type: 'Insurance Policy', file_name: 'policy_2026.pdf', email: 'ops@acme.test', date: '2026-03-12' }, { doc_type: 'Safety Cert', file_name: 'osha_cert.pdf', email: 'safety@acme.test', date: '2026-03-15' }, { doc_type: 'Employee List', file_name: 'employees_q1.xlsx', email: 'hr@acme.test', date: '2026-03-20' }] },
  'dc-4': { name: 'Subcontractor Certification', required_docs: ['Trade License', 'Insurance COI'],                                 deadline: '2026-05-15', status: 'open',     created_at: '2026-04-05T14:00:00Z', contact_name: 'BlueSky Logistics',        contact_email: 'invoices@bluesky.co',     submissions: [] },
  'dc-5': { name: 'Lease Documentation, 12A',   required_docs: ['Signed Lease', 'Move-in Checklist', 'Deposit Receipt'],           deadline: '2026-03-20', status: 'expired',  created_at: '2026-02-15T11:00:00Z', contact_name: 'Bright Realty LLC',        contact_email: 'finance@brightrealty.com',submissions: [{ doc_type: 'Signed Lease', file_name: 'lease_12a.pdf', email: 'finance@brightrealty.com', date: '2026-03-05' }] },
  'dc-6': { name: 'Employee Benefits Enrollment', required_docs: ['Benefits Form', 'Direct Deposit Auth'],                          deadline: '2026-04-25', status: 'open',     created_at: '2026-04-08T10:00:00Z', contact_name: 'All Employees',            contact_email: 'hr@company.internal',     submissions: [] },
}

export default async function CollectionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ demo?: string }>
}) {
  const { id } = await params
  const { demo } = await searchParams
  const isDemo = demo === '1' || id.startsWith('dc-')

  // ── Demo mode ──────────────────────────────────────────────────────────────
  if (isDemo && DEMO_COLLECTIONS[id]) {
    const col = DEMO_COLLECTIONS[id]
    return (
      <CollectionDetailClient
        id={id}
        name={col.name}
        status={col.status}
        deadline={col.deadline}
        requiredDocs={col.required_docs}
        contactName={col.contact_name}
        contactEmail={col.contact_email}
        submissions={col.submissions}
        isDemo
      />
    )
  }

  // ── Live mode ──────────────────────────────────────────────────────────────
  const supabase = await createServerSupabaseClient()

  type CollectionRow = {
    id: string; name: string; required_docs: string[]
    deadline: string | null; status: string; created_at: string
  }
  type SubmissionRow = {
    id: string; doc_type: string; file_name: string
    storage_url: string; submitted_by_email: string | null; submitted_at: string
  }

  const { data: col } = await supabase
    .from('doc_collection_requests')
    .select('id, name, required_docs, deadline, status, created_at')
    .eq('id', id)
    .single() as { data: CollectionRow | null }

  if (!col) notFound()

  const { data: rawSubs } = await supabase
    .from('doc_collection_submissions')
    .select('id, doc_type, file_name, storage_url, submitted_by_email, submitted_at')
    .eq('request_id', id)
    .order('submitted_at', { ascending: false }) as { data: SubmissionRow[] | null }

  const submissions = (rawSubs ?? []).map((s) => ({
    doc_type: s.doc_type,
    file_name: s.file_name,
    email: s.submitted_by_email ?? '',
    date: s.submitted_at,
    storage_url: s.storage_url,
  }))

  return (
    <CollectionDetailClient
      id={col.id}
      name={col.name}
      status={col.status}
      deadline={col.deadline}
      requiredDocs={col.required_docs}
      submissions={submissions}
    />
  )
}
