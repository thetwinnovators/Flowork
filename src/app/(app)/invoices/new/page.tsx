import Link from 'next/link'
import { RiArrowLeftLine } from '@remixicon/react'
import { InvoiceForm } from '@/components/invoices/InvoiceForm'

export default function NewInvoicePage() {
  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-6 transition-colors"
        >
          <RiArrowLeftLine size={16} /> Back to Invoices
        </Link>

        <h1 className="text-2xl font-bold text-text-primary mb-6">Create Invoice</h1>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <InvoiceForm />
        </div>
      </div>
    </div>
  )
}
