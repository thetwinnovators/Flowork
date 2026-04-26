'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { RiAddLine, RiDeleteBinLine } from '@remixicon/react'
import { createInvoice, updateInvoice } from '@/lib/invoices/actions'

interface LineItem {
  description: string
  quantity: number
  unitPrice: number
}

interface InvoiceFormProps {
  invoice?: {
    id: string
    client_name: string
    client_email: string
    line_items: LineItem[]
    tax_rate: number
    due_date: string | null
  }
}

const emptyLine: LineItem = { description: '', quantity: 1, unitPrice: 0 }

export function InvoiceForm({ invoice }: InvoiceFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [clientName, setClientName] = useState(invoice?.client_name ?? '')
  const [clientEmail, setClientEmail] = useState(invoice?.client_email ?? '')
  const [lineItems, setLineItems] = useState<LineItem[]>(
    invoice?.line_items?.length ? invoice.line_items : [{ ...emptyLine }]
  )
  const [taxRate, setTaxRate] = useState(invoice?.tax_rate ?? 0)
  const [dueDate, setDueDate] = useState(invoice?.due_date ?? '')
  const [error, setError] = useState<string | null>(null)

  const subtotal = lineItems.reduce((sum, li) => sum + li.quantity * li.unitPrice, 0)
  const total = subtotal + subtotal * (taxRate / 100)

  function updateLine(index: number, field: keyof LineItem, value: string | number) {
    setLineItems((prev) =>
      prev.map((li, i) => (i === index ? { ...li, [field]: value } : li))
    )
  }

  function addLine() {
    setLineItems((prev) => [...prev, { ...emptyLine }])
  }

  function removeLine(index: number) {
    if (lineItems.length <= 1) return
    setLineItems((prev) => prev.filter((_, i) => i !== index))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    startTransition(async () => {
      const data = {
        clientName,
        clientEmail,
        lineItems,
        taxRate,
        dueDate: dueDate || undefined,
      }

      const result = invoice
        ? await updateInvoice(invoice.id, data)
        : await createInvoice(data)

      if ('error' in result && result.error) {
        setError(result.error)
        return
      }

      if ('id' in result) {
        router.push(`/invoices/${result.id}`)
      } else {
        router.push('/invoices')
      }
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Client info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="clientName" className="block text-sm font-medium text-gray-700 mb-1">
            Client name
          </label>
          <input
            id="clientName"
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="clientEmail" className="block text-sm font-medium text-gray-700 mb-1">
            Client email
          </label>
          <input
            id="clientEmail"
            type="email"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>
      </div>

      {/* Line items */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Line items</label>
        <div className="space-y-2">
          {lineItems.map((li, i) => (
            <div key={i} className="flex items-start gap-2">
              <input
                type="text"
                placeholder="Description"
                value={li.description}
                onChange={(e) => updateLine(i, 'description', e.target.value)}
                required
                className="flex-[3] rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
              <input
                type="number"
                placeholder="Qty"
                value={li.quantity}
                onChange={(e) => updateLine(i, 'quantity', Number(e.target.value))}
                min={1}
                step={1}
                required
                className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
              <input
                type="number"
                placeholder="Price"
                value={li.unitPrice}
                onChange={(e) => updateLine(i, 'unitPrice', Number(e.target.value))}
                min={0}
                step={0.01}
                required
                className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
              <span className="w-24 py-2 text-sm text-right text-gray-600 tabular-nums">
                ${(li.quantity * li.unitPrice).toFixed(2)}
              </span>
              <button
                type="button"
                onClick={() => removeLine(i)}
                disabled={lineItems.length <= 1}
                className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-30 transition-colors"
              >
                <RiDeleteBinLine size={16} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addLine}
          className="mt-2 inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          <RiAddLine size={16} /> Add line item
        </button>
      </div>

      {/* Tax & due date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="taxRate" className="block text-sm font-medium text-gray-700 mb-1">
            Tax rate (%)
          </label>
          <input
            id="taxRate"
            type="number"
            value={taxRate}
            onChange={(e) => setTaxRate(Number(e.target.value))}
            min={0}
            max={100}
            step={0.1}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">
            Due date
          </label>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>
      </div>

      {/* Totals */}
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Subtotal</span>
          <span className="tabular-nums">${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Tax ({taxRate}%)</span>
          <span className="tabular-nums">${(subtotal * taxRate / 100).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-base font-semibold text-gray-900 border-t border-gray-200 pt-2">
          <span>Total</span>
          <span className="tabular-nums">${total.toFixed(2)}</span>
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Saving...' : invoice ? 'Update Invoice' : 'Create Invoice'}
        </button>
      </div>
    </form>
  )
}
