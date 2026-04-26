'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { markInvoicePaid, sendInvoice } from '@/lib/invoices/actions'

export function InvoiceActions({ invoiceId, status }: { invoiceId: string; status: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSend() {
    startTransition(async () => {
      await sendInvoice(invoiceId)
      router.refresh()
    })
  }

  function handleMarkPaid() {
    startTransition(async () => {
      await markInvoicePaid(invoiceId)
      router.refresh()
    })
  }

  return (
    <div className="flex gap-2">
      {status === 'draft' && (
        <button
          onClick={handleSend}
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          Send
        </button>
      )}
      {(status === 'sent' || status === 'viewed' || status === 'overdue') && (
        <button
          onClick={handleMarkPaid}
          disabled={isPending}
          className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          Mark Paid
        </button>
      )}
    </div>
  )
}
