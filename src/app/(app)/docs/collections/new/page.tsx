import Link from 'next/link'
import { RiArrowLeftLine } from '@remixicon/react'
import { CollectionForm } from '@/components/docs/CollectionForm'

export default function NewCollectionPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl">
      <Link
        href="/docs/collections"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <RiArrowLeftLine size={16} /> Back to Collections
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">New Document Collection</h1>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <CollectionForm />
      </div>
    </div>
  )
}
