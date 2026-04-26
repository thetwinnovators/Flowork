'use client'

import { useState } from 'react'
import { RiVisaLine, RiBankCardLine, RiAddLine, RiExternalLinkLine } from '@remixicon/react'

export function PaymentMethodSection({ currentPlan }: { currentPlan: string }) {
  const [toast, setToast] = useState<string | null>(null)

  function openPortal() {
    setToast('Stripe billing portal coming soon')
    setTimeout(() => setToast(null), 3500)
  }

  return (
    <>
      {currentPlan === 'free' ? (
        <div className="px-5 py-5 flex items-center gap-4 flex-wrap">
          <div className="w-10 h-10 rounded-lg bg-[#F5F0EB] flex items-center justify-center flex-shrink-0">
            <RiBankCardLine size={18} className="text-[#8B9193]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-[#677174]">No payment method on file</p>
            <p className="text-[11px] text-[#8B9193] mt-0.5">Required only when upgrading to a paid plan.</p>
          </div>
          <button
            type="button"
            onClick={openPortal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9D4CE] bg-white px-3 py-1.5 text-[12px] font-medium text-[#677174] hover:bg-[#FDFCFA] transition-colors flex-shrink-0"
          >
            <RiAddLine size={13} />
            Add card
          </button>
        </div>
      ) : (
        <div className="px-5 py-5 flex items-center gap-4 flex-wrap">
          <div className="w-10 h-7 rounded bg-[#1A1F71] flex items-center justify-center flex-shrink-0">
            <RiVisaLine size={22} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-[#0D1112]">Visa ending in 4242</p>
            <p className="text-[11px] text-[#8B9193] mt-0.5">Expires 12 / 2027 &nbsp;·&nbsp; Next charge on May 1, 2026</p>
          </div>
          <button
            type="button"
            onClick={openPortal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9D4CE] bg-white px-3 py-1.5 text-[12px] font-medium text-[#677174] hover:bg-[#FDFCFA] transition-colors flex-shrink-0"
          >
            <RiExternalLinkLine size={12} />
            Update
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-2 rounded-xl bg-[#0D1112] px-4 py-3 text-[13px] text-white shadow-xl">
          {toast}
        </div>
      )}
    </>
  )
}
