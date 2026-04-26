import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { PLANS, type PlanKey } from '@/lib/billing/plans'
import { UpgradeButtons } from './UpgradeButtons'
import { PaymentMethodSection } from './PaymentMethodSection'

function formatPrice(cents: number): string {
  if (cents === 0) return 'Free'
  return `$${(cents / 100).toFixed(0)}/mo`
}

export default async function BillingPage() {
  const supabase = await createServerSupabaseClient()

  const { data: { user } } = await supabase.auth.getUser()

  let currentPlanKey: PlanKey = 'starter'
  let tenantId: string | null = null
  let activeFlowCount = 0

  if (user) {
    const { data: profile } = await supabase
      .from('users')
      .select('tenant_id, role, tenants(plan)')
      .eq('id', user.id)
      .single() as { data: { tenant_id: string; role: string | null; tenants: { plan: string } | null } | null }

    if (profile?.role === 'staff') redirect('/dashboard')

    if (profile) {
      tenantId = profile.tenant_id
      const tenant = profile.tenants as { plan: string } | null
      if (tenant?.plan) {
        currentPlanKey = tenant.plan as PlanKey
      }
    }
  }

  if (tenantId) {
    const { count } = await supabase
      .from('flows')
      .select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .neq('status', 'archived')

    activeFlowCount = count ?? 0
  }

  const currentPlan = PLANS[currentPlanKey]
  const planOrder: PlanKey[] = ['free', 'starter', 'pro']

  const featureRows: { label: string; free: string; starter: string; pro: string }[] = [
    {
      label: 'Active Flows',
      free: `Up to ${PLANS.free.maxFlows}`,
      starter: `Up to ${PLANS.starter.maxFlows}`,
      pro: `Up to ${PLANS.pro.maxFlows}`,
    },
    { label: 'Browser Automation', free: '✗', starter: '✓', pro: '✓' },
    { label: 'Priority Support',   free: '✗', starter: '✗', pro: '✓' },
    { label: 'Custom Integrations', free: '✗', starter: '✗', pro: '✓' },
  ]

  const usagePct = Math.min(100, (activeFlowCount / currentPlan.maxFlows) * 100)

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="mb-2">
        <h2 className="text-[20px] font-bold text-text-primary tracking-tight">Subscriptions &amp; Billing</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">Manage your subscription plan and usage.</p>
      </div>

      {/* Current Plan Card */}
      <div className="bg-white rounded-xl border border-[#D9D4CE] p-5 mb-5">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          {/* Left — plan name */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8B9193] mb-2">
              Current Plan
            </p>
            <div className="flex items-center gap-2.5">
              <h2 className="text-[24px] font-bold text-[#0D1112] leading-none">{currentPlan.name}</h2>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                Active
              </span>
            </div>
            <p className="mt-2 text-[15px] font-semibold text-[#677174]">
              {formatPrice(currentPlan.price)}
            </p>
          </div>

          {/* Right — flow usage */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8B9193] mb-2">
              Flow Usage
            </p>
            <p className="text-[24px] font-bold text-[#0D1112] leading-none">
              {activeFlowCount}
              <span className="text-[14px] font-normal text-[#8B9193]"> / {currentPlan.maxFlows}</span>
            </p>
            <div className="mt-2.5 w-36 bg-[#F2EDE8] rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full transition-all"
                style={{ width: `${usagePct}%`, background: '#177F86' }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[#8B9193]">active flows used</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#F2EDE8] flex items-center gap-3 flex-wrap">
          <UpgradeButtons currentPlan={currentPlanKey} />
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F2EDE8]">
          <h3 className="text-[13px] font-semibold text-[#0D1112]">Payment Method</h3>
        </div>
        <PaymentMethodSection currentPlan={currentPlanKey} />
      </div>

      {/* Plan Comparison Table */}
      <div className="bg-white rounded-xl border border-[#D9D4CE] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F2EDE8]">
          <h3 className="text-[13px] font-semibold text-[#0D1112]">Plan Comparison</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[#F2EDE8]">
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B9193] w-1/4">
                  Feature
                </th>
                {planOrder.map((key) => {
                  const plan = PLANS[key]
                  const isCurrent = key === currentPlanKey
                  return (
                    <th
                      key={key}
                      className={`px-5 py-3 text-center ${isCurrent ? 'bg-[#EDF8FB]' : ''}`}
                    >
                      <div className={`text-[13px] font-semibold ${isCurrent ? 'text-[#177F86]' : 'text-[#0D1112]'}`}>
                        {plan.name}
                      </div>
                      <div className="text-[11px] font-normal text-[#8B9193] mt-0.5">
                        {formatPrice(plan.price)}
                      </div>
                      {isCurrent && (
                        <div className="mt-1 text-[10px] font-semibold text-[#177F86]">Current</div>
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {featureRows.map((row, i) => (
                <tr
                  key={row.label}
                  className={`border-b border-[#F2EDE8] last:border-0 ${i % 2 !== 0 ? 'bg-[#FDFCFA]' : ''}`}
                >
                  <td className="px-5 py-3 font-medium text-[#677174]">{row.label}</td>
                  {planOrder.map((key) => {
                    const isCurrent = key === currentPlanKey
                    const value = row[key]
                    const isCheck = value === '✓'
                    const isCross = value === '✗'
                    return (
                      <td
                        key={key}
                        className={`px-5 py-3 text-center ${isCurrent ? 'bg-[#EDF8FB]' : ''}`}
                      >
                        {isCheck ? (
                          <span className="text-[#177F86] font-bold text-[15px]">✓</span>
                        ) : isCross ? (
                          <span className="text-[#C8C2BB] text-[15px]">✗</span>
                        ) : (
                          <span className={`font-medium ${isCurrent ? 'text-[#177F86]' : 'text-[#0D1112]'}`}>
                            {value}
                          </span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
