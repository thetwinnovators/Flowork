'use client'

import { useState } from 'react'
import { PLANS, type PlanKey } from '@/lib/billing/plans'

interface UpgradeButtonsProps {
  currentPlan: PlanKey
}

export function UpgradeButtons({ currentPlan }: UpgradeButtonsProps) {
  const [toast, setToast] = useState<string | null>(null)

  function showToast(message: string) {
    setToast(message)
    setTimeout(() => setToast(null), 3500)
  }

  const upgradeTargets: PlanKey[] = (['free', 'starter', 'pro'] as PlanKey[]).filter(
    (key) => key !== currentPlan
  )

  const isDowngrade = (key: PlanKey) =>
    (currentPlan === 'pro' && key !== 'pro') ||
    (currentPlan === 'starter' && key === 'free')

  return (
    <>
      <div className="flex items-center gap-3 flex-wrap">
        {upgradeTargets.map((key) => {
          const plan = PLANS[key]
          const down = isDowngrade(key)
          return (
            <button
              key={key}
              type="button"
              onClick={() => showToast('Stripe checkout coming soon')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-all ${
                down
                  ? 'border border-[#D9D4CE] bg-white text-[#677174] hover:bg-[#FDFCFA]'
                  : 'text-white shadow-md hover:shadow-lg hover:brightness-110'
              }`}
              style={!down ? { background: 'linear-gradient(135deg, #F97316 0%, #EC4899 50%, #3B82F6 100%)' } : undefined}
            >
              {down ? 'Downgrade to' : 'Upgrade to'} {plan.name}
            </button>
          )
        })}

        <button
          type="button"
          onClick={() => showToast('Stripe customer portal coming soon')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9D4CE] bg-white px-4 py-2 text-[13px] font-medium text-[#677174] hover:bg-[#FDFCFA] transition-colors"
        >
          Manage Billing
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-2 rounded-xl bg-[#0D1112] px-4 py-3 text-[13px] text-white shadow-xl">
          {toast}
        </div>
      )}
    </>
  )
}
