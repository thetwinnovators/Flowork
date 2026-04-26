import { createServerSupabaseClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { InvoiceStatusBadge } from '@/components/invoices/InvoiceStatusBadge'
import { InvoiceActions } from './InvoiceActions'
import { BackButton } from '@/components/ui/BackButton'

interface LineItem {
  description: string
  quantity: number
  unitPrice: number
}

// Your company info (issuer)
const COMPANY_INFO = {
  name: 'Flowerk.io Inc.',
  address: '2140 Market Street, Suite 300',
  city: 'San Francisco, CA 94114',
  phone: '(415) 555-0142',
  email: 'billing@flowstate.io',
  website: 'flowstate.io',
}

interface DemoInvoice {
  client_name: string
  client_email: string
  client_phone: string
  client_address: string
  client_city: string
  invoice_number: string
  total: number
  subtotal: number
  tax_rate: number
  status: string
  due_date: string | null
  created_at: string
  paid_at: string | null
  payment_method?: string
  notes?: string
  line_items: LineItem[]
}

// ── Agent avatars ─────────────────────────────────────────────────────────────
const AGENT_AVATARS = [
  '/agents/female1.PNG', '/agents/female2.PNG', '/agents/female3.PNG',
  '/agents/female4.PNG', '/agents/female5.PNG',
  '/agents/male1.PNG',   '/agents/male2.PNG',   '/agents/male3.PNG',
  '/agents/male4.PNG',   '/agents/male5.PNG',   '/agents/male6.PNG',
]
function pickAvatar(seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) & 0x7fffffff
  return AGENT_AVATARS[h % AGENT_AVATARS.length]
}

// Demo invoices with full company details
const DEMO_INVOICES: Record<string, DemoInvoice> = {
  d1: { client_name: 'Miller & Sons Plumbing', client_email: 'accounts@millersons.com', client_phone: '(512) 555-0178', client_address: '4821 Cedar Lane', client_city: 'Austin, TX 78745', invoice_number: 'INV-2026-001', total: 4250.00, subtotal: 4009.43, tax_rate: 6, status: 'paid', due_date: '2026-04-05', created_at: '2026-03-28T10:00:00Z', paid_at: '2026-04-03T14:00:00Z', payment_method: 'ACH Transfer', line_items: [{ description: 'Pipe installation — Main St project', quantity: 1, unitPrice: 3200 }, { description: 'Materials & fittings', quantity: 1, unitPrice: 809.43 }] },
  d2: { client_name: 'Greenfield Dental', client_email: 'billing@greenfielddental.com', client_phone: '(303) 555-0234', client_address: '1900 Pearl Street, Ste 210', client_city: 'Denver, CO 80203', invoice_number: 'INV-2026-002', total: 1875.50, subtotal: 1769.34, tax_rate: 6, status: 'paid', due_date: '2026-04-01', created_at: '2026-03-25T14:30:00Z', paid_at: '2026-03-30T09:00:00Z', payment_method: 'Credit Card', line_items: [{ description: 'IT support — March', quantity: 8, unitPrice: 175 }, { description: 'Software license renewal', quantity: 1, unitPrice: 369.34 }] },
  d3: { client_name: 'Summit Legal Group', client_email: 'ap@summitlegal.com', client_phone: '(212) 555-0391', client_address: '350 Fifth Avenue, 40th Floor', client_city: 'New York, NY 10118', invoice_number: 'INV-2026-003', total: 12500.00, subtotal: 11792.45, tax_rate: 6, status: 'sent', due_date: '2026-04-18', created_at: '2026-04-02T09:15:00Z', paid_at: null, notes: 'Net 30 terms. Please reference invoice number on payment.', line_items: [{ description: 'Consulting — Q1 strategy review', quantity: 40, unitPrice: 250 }, { description: 'Research & analysis', quantity: 1, unitPrice: 1792.45 }] },
  d4: { client_name: 'BlueSky Logistics', client_email: 'invoices@bluesky.co', client_phone: '(404) 555-0167', client_address: '780 Peachtree Industrial Blvd', client_city: 'Atlanta, GA 30309', invoice_number: 'INV-2026-004', total: 3200.00, subtotal: 3018.87, tax_rate: 6, status: 'sent', due_date: '2026-04-20', created_at: '2026-04-05T11:00:00Z', paid_at: null, line_items: [{ description: 'Fleet management setup', quantity: 1, unitPrice: 2500 }, { description: 'Training sessions (2×)', quantity: 2, unitPrice: 259.44 }] },
  d5: { client_name: 'Bright Realty LLC', client_email: 'finance@brightrealty.com', client_phone: '(305) 555-0289', client_address: '1200 Brickell Avenue, Ste 1800', client_city: 'Miami, FL 33131', invoice_number: 'INV-2026-005', total: 6750.00, subtotal: 6367.92, tax_rate: 6, status: 'overdue', due_date: '2026-03-30', created_at: '2026-03-15T16:45:00Z', paid_at: null, notes: 'OVERDUE — Payment was due 15 days ago. Please remit immediately.', line_items: [{ description: 'Property inspection — Units 4A-4F', quantity: 6, unitPrice: 450 }, { description: 'Compliance report', quantity: 1, unitPrice: 3667.92 }] },
  d6: { client_name: 'Acme Contractor', client_email: 'admin@acmecontractor.test', client_phone: '(602) 555-0145', client_address: '3400 N Central Ave, Ste 200', client_city: 'Phoenix, AZ 85012', invoice_number: 'INV-2026-006', total: 980.00, subtotal: 924.53, tax_rate: 6, status: 'draft', due_date: null, created_at: '2026-04-10T08:00:00Z', paid_at: null, line_items: [{ description: 'Site safety audit', quantity: 1, unitPrice: 750 }, { description: 'Report documentation', quantity: 1, unitPrice: 174.53 }] },
  d7: { client_name: 'Maple Financial', client_email: 'ap@maplefinancial.com', client_phone: '(312) 555-0456', client_address: '233 S Wacker Drive, Ste 4200', client_city: 'Chicago, IL 60606', invoice_number: 'INV-2026-007', total: 2340.00, subtotal: 2207.55, tax_rate: 6, status: 'paid', due_date: '2026-03-22', created_at: '2026-03-12T13:20:00Z', paid_at: '2026-03-21T10:30:00Z', payment_method: 'Wire Transfer', line_items: [{ description: 'Tax filing preparation', quantity: 1, unitPrice: 1800 }, { description: 'Document review', quantity: 3, unitPrice: 135.85 }] },
  d8: { client_name: 'Riverside Construction', client_email: 'billing@riverside.build', client_phone: '(206) 555-0312', client_address: '1201 3rd Avenue, Ste 5400', client_city: 'Seattle, WA 98101', invoice_number: 'INV-2026-008', total: 18900.00, subtotal: 17830.19, tax_rate: 6, status: 'sent', due_date: '2026-04-25', created_at: '2026-04-08T10:30:00Z', paid_at: null, notes: 'Milestone payment for Phase 2. Final invoice to follow on project completion.', line_items: [{ description: 'Project management — Phase 2', quantity: 1, unitPrice: 12000 }, { description: 'Subcontractor coordination', quantity: 20, unitPrice: 291.51 }] },
}

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ demo?: string }>
}) {
  const { id } = await params
  const { demo } = await searchParams
  const isDemo = demo === '1' || id.startsWith('d')

  // Demo mode — use hardcoded data
  if (isDemo && DEMO_INVOICES[id]) {
    const inv = DEMO_INVOICES[id]
    const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
        <BackButton label="Back to Invoices" />

        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-[#E2E8F0]">
          {/* Header */}
          <div className="p-8 md:p-12 border-b border-[#F1F5F9]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold text-text-primary tracking-tight uppercase">Invoice</h1>
                <p className="text-accent font-semibold mt-1">{inv.invoice_number}</p>
              </div>
              <InvoiceStatusBadge status={inv.status} />
            </div>
          </div>

          {/* Overdue reminder banner */}
          {inv.status === 'overdue' && inv.due_date && (
            <div className="mx-8 md:mx-12 mt-8 rounded-xl border border-red-200 bg-red-50 p-5">
              <div className="flex items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pickAvatar(id)} alt="" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-red-800">Payment Overdue — {Math.floor((Date.now() - new Date(inv.due_date).getTime()) / (1000 * 60 * 60 * 24))} days past due</h3>
                  <p className="text-[13px] text-red-700 mt-1 leading-relaxed">
                    This invoice was due on {fmtDate(inv.due_date)}. An automated reminder was sent to <strong>{inv.client_email}</strong> on {fmtDate(new Date(new Date(inv.due_date).getTime() + 3 * 24 * 60 * 60 * 1000).toISOString())} (3 days after due date) and again on {fmtDate(new Date(new Date(inv.due_date).getTime() + 10 * 24 * 60 * 60 * 1000).toISOString())} (10 days overdue).
                  </p>
                  <div className="flex items-center gap-3 mt-3">
                    <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors shadow-sm">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      Send Final Reminder
                    </button>
                    <span className="text-[11px] text-red-600">Next auto-reminder scheduled in 5 days</span>
                  </div>
                </div>
              </div>

              {/* Reminder timeline */}
              <div className="mt-4 pt-4 border-t border-red-200">
                <p className="text-[10px] font-bold text-red-600 uppercase tracking-wider mb-2">Automated Reminder History</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[12px]">
                    <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                    <span className="text-red-700">Reminder #2 sent — {fmtDate(new Date(new Date(inv.due_date).getTime() + 10 * 24 * 60 * 60 * 1000).toISOString())}</span>
                    <span className="text-red-500 text-[11px] ml-auto">10 days overdue</span>
                  </div>
                  <div className="flex items-center gap-3 text-[12px]">
                    <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                    <span className="text-red-700">Reminder #1 sent — {fmtDate(new Date(new Date(inv.due_date).getTime() + 3 * 24 * 60 * 60 * 1000).toISOString())}</span>
                    <span className="text-red-500 text-[11px] ml-auto">3 days overdue</span>
                  </div>
                  <div className="flex items-center gap-3 text-[12px]">
                    <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                    <span className="text-red-700">Invoice sent — {fmtDate(inv.created_at)}</span>
                    <span className="text-red-500 text-[11px] ml-auto">Original</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 md:p-12 bg-[#F8FAFC]/50">
            {/* From */}
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary mb-3">From</h3>
              <p className="font-bold text-text-primary">{COMPANY_INFO.name}</p>
              <div className="text-sm text-text-secondary mt-1 space-y-0.5">
                <p>{COMPANY_INFO.address}</p>
                <p>{COMPANY_INFO.city}</p>
                <p className="pt-2">{COMPANY_INFO.phone}</p>
                <p className="text-accent">{COMPANY_INFO.email}</p>
              </div>
            </div>

            {/* Bill To */}
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary mb-3">Bill To</h3>
              <p className="font-bold text-text-primary">{inv.client_name}</p>
              <div className="text-sm text-text-secondary mt-1 space-y-0.5">
                <p>{inv.client_address}</p>
                <p>{inv.client_city}</p>
                <p className="pt-2">{inv.client_phone}</p>
                <p className="text-accent">{inv.client_email}</p>
              </div>
            </div>

            {/* Details */}
            <div className="md:text-right">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary mb-3">Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between md:justify-end gap-8">
                  <span className="text-sm text-text-tertiary">Issue Date</span>
                  <span className="text-sm font-medium text-text-primary">{fmtDate(inv.created_at)}</span>
                </div>
                <div className="flex justify-between md:justify-end gap-8">
                  <span className="text-sm text-text-tertiary">Due Date</span>
                  <span className={`text-sm font-bold ${inv.status === 'overdue' ? 'text-[var(--status-error)]' : 'text-text-primary'}`}>
                    {inv.due_date ? fmtDate(inv.due_date) : 'On receipt'}
                  </span>
                </div>
                {inv.paid_at && (
                  <div className="flex justify-between md:justify-end gap-8">
                    <span className="text-sm text-text-tertiary">Paid On</span>
                    <span className="text-sm font-bold text-[var(--status-success)]">{fmtDate(inv.paid_at)}</span>
                  </div>
                )}
                {inv.payment_method && (
                  <div className="flex justify-between md:justify-end gap-8">
                    <span className="text-sm text-text-tertiary">Payment</span>
                    <span className="text-sm text-text-primary">{inv.payment_method}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="px-8 md:px-12 py-8 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-[#F1F5F9]">
                  <th className="py-4 text-[10px] font-bold uppercase tracking-widest text-text-tertiary">Description</th>
                  <th className="py-4 text-[10px] font-bold uppercase tracking-widest text-text-tertiary text-center">Qty</th>
                  <th className="py-4 text-[10px] font-bold uppercase tracking-widest text-text-tertiary text-right">Unit Price</th>
                  <th className="py-4 text-[10px] font-bold uppercase tracking-widest text-text-tertiary text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {inv.line_items.map((li, i) => (
                  <tr key={i}>
                    <td className="py-6">
                      <p className="font-semibold text-text-primary">{li.description}</p>
                    </td>
                    <td className="py-6 text-center text-text-secondary">{li.quantity}</td>
                    <td className="py-6 text-right text-text-secondary tabular-nums">${li.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="py-6 text-right font-semibold text-text-primary tabular-nums">${(li.quantity * li.unitPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary & Notes */}
          <div className="p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-[#F1F5F9]">
            {/* Notes */}
            <div>
              {inv.notes && (
                <>
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary mb-3">Notes</h3>
                  <p className="text-sm text-text-secondary leading-relaxed italic bg-[#F8FAFC] p-4 rounded-lg border border-[#F1F5F9]">
                    {inv.notes}
                  </p>
                </>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-tertiary">Subtotal</span>
                <span className="font-medium text-text-primary tabular-nums">${inv.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-tertiary">Tax ({inv.tax_rate}%)</span>
                <span className="font-medium text-text-primary tabular-nums">${(inv.subtotal * inv.tax_rate / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="pt-4 mt-4 border-t border-[#E2E8F0] flex justify-between items-center">
                <span className="text-lg font-bold text-text-primary">Total Due</span>
                <span className="text-3xl font-bold text-accent tabular-nums">${inv.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Footer / Action Bar */}
          <div className="bg-[#F8FAFC] p-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #F97316, #EC4899)' }}>
                <svg width="18" height="18" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 8C16 8 16 20 28 20C40 20 40 32 40 32C40 32 40 44 28 44C16 44 16 56 16 56" stroke="white" strokeWidth="9" strokeLinecap="round" fill="none"/>
                  <path d="M48 8C48 8 48 20 36 20C24 20 24 32 24 32C24 32 24 44 36 44C48 44 48 56 48 56" stroke="white" strokeWidth="9" strokeLinecap="round" fill="none"/>
                </svg>
              </div>
              <span className="text-sm text-text-tertiary font-medium">{COMPANY_INFO.name} · <span className="text-accent">{COMPANY_INFO.website}</span></span>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <button className="flex-1 md:flex-none px-6 py-2.5 bg-white border border-[#E2E8F0] text-text-primary font-semibold rounded-lg hover:bg-[#F8FAFC] transition-all shadow-sm">
                Download PDF
              </button>
              {inv.status === 'draft' && (
                <button className="flex-1 md:flex-none px-6 py-2.5 bg-accent text-white font-semibold rounded-lg hover:bg-accent-hover transition-all shadow-lg shadow-accent/20">
                  Send Invoice
                </button>
              )}
              {inv.status === 'sent' && (
                <button className="flex-1 md:flex-none px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
                  Mark as Paid
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const supabase = await createServerSupabaseClient()

  type InvoiceRow = import('@/lib/supabase/types').Database['public']['Tables']['invoices']['Row']
  const { data: invoiceData } = await supabase
    .from('invoices')
    .select('*')
    .eq('id', id)
    .single() as { data: InvoiceRow | null }

  if (!invoiceData) notFound()

  type ReminderRow = { id: string; reminder_number: number; sent_at: string }
  const { data: rawReminders } = await supabase
    .from('payment_reminders')
    .select('id, reminder_number, sent_at')
    .eq('invoice_id', id)
    .order('sent_at', { ascending: false })

  const invoice = invoiceData
  const reminders = (rawReminders ?? []) as ReminderRow[]
  const lineItems = (invoice.line_items ?? []) as unknown as LineItem[]

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
      <BackButton label="Back to Invoices" />

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{invoice.client_name}</h1>
            <p className="text-sm text-gray-500">{invoice.client_email}</p>
          </div>
          <div className="flex items-center gap-3">
            <InvoiceStatusBadge status={invoice.status} />
            <InvoiceActions invoiceId={invoice.id} status={invoice.status} />
          </div>
        </div>

        {/* Line items table */}
        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 font-medium text-gray-500">Description</th>
              <th className="text-right py-2 font-medium text-gray-500">Qty</th>
              <th className="text-right py-2 font-medium text-gray-500">Unit Price</th>
              <th className="text-right py-2 font-medium text-gray-500">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {lineItems.map((li, i) => (
              <tr key={i}>
                <td className="py-2 text-gray-800">{li.description}</td>
                <td className="py-2 text-right text-gray-600 tabular-nums">{li.quantity}</td>
                <td className="py-2 text-right text-gray-600 tabular-nums">${li.unitPrice.toFixed(2)}</td>
                <td className="py-2 text-right text-gray-900 font-medium tabular-nums">
                  ${(li.quantity * li.unitPrice).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="border-t border-gray-200 pt-4 space-y-1">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span className="tabular-nums">${Number(invoice.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Tax ({Number(invoice.tax_rate)}%)</span>
            <span className="tabular-nums">
              ${(Number(invoice.subtotal) * Number(invoice.tax_rate) / 100).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-base font-bold text-gray-900 border-t border-gray-200 pt-2 mt-2">
            <span>Total</span>
            <span className="tabular-nums">${Number(invoice.total).toFixed(2)}</span>
          </div>
        </div>

        {/* Metadata */}
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm border-t border-gray-100 pt-4">
          <div>
            <p className="text-gray-500">Due date</p>
            <p className="font-medium text-gray-800">
              {invoice.due_date
                ? new Date(invoice.due_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                : 'Not set'}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Created</p>
            <p className="font-medium text-gray-800">
              {new Date(invoice.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          {invoice.paid_at && (
            <div>
              <p className="text-gray-500">Paid</p>
              <p className="font-medium text-green-700">
                {new Date(invoice.paid_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Payment reminders */}
      {reminders.length > 0 && (
        <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-3">Payment Reminders</h2>
          <div className="divide-y divide-gray-100 text-sm">
            {reminders.map((r) => (
              <div key={r.id} className="flex justify-between py-2">
                <span className="text-gray-700">Reminder #{r.reminder_number}</span>
                <span className="text-gray-500">
                  {new Date(r.sent_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
