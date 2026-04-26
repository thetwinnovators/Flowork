'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { RiAddLine, RiDeleteBinLine } from '@remixicon/react'
import { useAuth } from '@/lib/auth/context'
import { createCollectionRequest } from '@/lib/docs/actions'

export function CollectionForm() {
  const { tenant } = useAuth()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [name, setName] = useState('')
  const [requiredDocs, setRequiredDocs] = useState<string[]>([''])
  const [deadline, setDeadline] = useState('')
  const [error, setError] = useState<string | null>(null)

  function updateDoc(index: number, value: string) {
    setRequiredDocs((prev) => prev.map((d, i) => (i === index ? value : d)))
  }

  function addDoc() {
    setRequiredDocs((prev) => [...prev, ''])
  }

  function removeDoc(index: number) {
    if (requiredDocs.length <= 1) return
    setRequiredDocs((prev) => prev.filter((_, i) => i !== index))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    startTransition(async () => {
      const result = await createCollectionRequest({
        tenantId: tenant?.id,
        name,
        requiredDocs: requiredDocs.filter((d) => d.trim()),
        deadline: deadline || undefined,
      })

      if ('error' in result && result.error) {
        setError(result.error)
        return
      }

      if ('id' in result) {
        router.push(`/docs/collections/${result.id}`)
      } else {
        router.push('/docs/collections')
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

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Collection name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. New Hire Onboarding Documents"
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Required documents
        </label>
        <div className="space-y-2">
          {requiredDocs.map((doc, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="text"
                value={doc}
                onChange={(e) => updateDoc(i, e.target.value)}
                placeholder="e.g. W-9 Form, Certificate of Insurance"
                required
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeDoc(i)}
                disabled={requiredDocs.length <= 1}
                className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-30 transition-colors"
              >
                <RiDeleteBinLine size={16} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addDoc}
          className="mt-2 inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          <RiAddLine size={16} /> Add document type
        </button>
      </div>

      <div>
        <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-1">
          Deadline (optional)
        </label>
        <input
          id="deadline"
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
        />
      </div>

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
          {isPending ? 'Creating...' : 'Create Collection'}
        </button>
      </div>
    </form>
  )
}
