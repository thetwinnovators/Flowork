import { RiCheckLine, RiEditLine, RiPriceTag3Line } from '@remixicon/react'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/mo',
    description: 'For individuals and small teams getting started.',
    color: '#8B9193',
    accentBg: 'bg-gray-50',
    accentBorder: 'border-gray-200',
    tagBg: 'bg-gray-100',
    tagText: 'text-gray-600',
    subscriptions: 2,
    features: [
      '3 active flows',
      '10 job runs / month',
      '1 team member',
      'Community support',
      'Basic templates',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '$49',
    period: '/mo',
    description: 'For growing businesses ready to automate.',
    color: '#177F86',
    accentBg: 'bg-indigo-50',
    accentBorder: 'border-indigo-200',
    tagBg: 'bg-indigo-50',
    tagText: 'text-indigo-700',
    subscriptions: 11,
    features: [
      '20 active flows',
      '500 job runs / month',
      'Up to 5 team members',
      'Email support',
      'All templates',
      'Webhook triggers',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$149',
    period: '/mo',
    description: 'For teams with heavy automation needs.',
    color: '#7C3AED',
    accentBg: 'bg-purple-50',
    accentBorder: 'border-purple-200',
    tagBg: 'bg-purple-50',
    tagText: 'text-purple-700',
    subscriptions: 9,
    popular: true,
    features: [
      'Unlimited active flows',
      '5,000 job runs / month',
      'Up to 20 team members',
      'Priority support',
      'Advanced analytics',
      'Browser automation',
      'PDF generation',
      'AI classification',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large organizations with custom needs.',
    color: '#059669',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    tagBg: 'bg-emerald-50',
    tagText: 'text-emerald-700',
    subscriptions: 2,
    features: [
      'Unlimited everything',
      'Dedicated infrastructure',
      'SLA guarantees',
      'SSO / SAML',
      'Custom integrations',
      'Dedicated success manager',
      'On-premise option',
      'Audit logging',
    ],
  },
]

export default function AdminPlansPage() {
  const totalSubscriptions = PLANS.reduce((sum, p) => sum + p.subscriptions, 0)

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0D1112] tracking-tight">Plans</h1>
          <p className="mt-1 text-sm text-[#677174]">Manage subscription plan definitions and pricing.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-[#177F86] px-4 py-2 text-sm font-medium text-white hover:bg-[#125D63] transition-colors">
          <RiPriceTag3Line size={14} />
          Add Plan
        </button>
      </div>

      {/* Summary bar */}
      <div className="flex items-center gap-6 mb-6 bg-white rounded-lg border border-[#D9D4CE] px-5 py-4">
        <div>
          <p className="text-xs text-[#8B9193] uppercase tracking-wider font-medium">Total Subscriptions</p>
          <p className="text-2xl font-bold text-[#0D1112] mt-0.5">{totalSubscriptions}</p>
        </div>
        <div className="h-8 w-px bg-[#EBE6DF]" />
        {PLANS.map((p) => (
          <div key={p.id}>
            <p className="text-xs text-[#8B9193] uppercase tracking-wider font-medium">{p.name}</p>
            <p className="text-lg font-bold text-[#0D1112] mt-0.5">{p.subscriptions}</p>
          </div>
        ))}
      </div>

      {/* Plans table */}
      <div className="bg-white rounded-lg border border-[#D9D4CE] overflow-hidden mb-6">
        {/* Header */}
        <div className="grid grid-cols-[160px_1fr_120px_100px_80px] gap-4 px-5 py-3 border-b border-[#EBE6DF] bg-[#F6F3EF]">
          {['Plan', 'Features', 'Price', 'Subscribers', 'Actions'].map((h) => (
            <span key={h} className="text-[11px] font-semibold text-[#8B9193] uppercase tracking-wider">{h}</span>
          ))}
        </div>

        <div className="divide-y divide-[#EBE6DF]">
          {PLANS.map((plan) => (
            <div key={plan.id} className="grid grid-cols-[160px_1fr_120px_100px_80px] gap-4 px-5 py-4 items-start hover:bg-[#F6F3EF] transition-colors">
              {/* Plan name */}
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${plan.accentBg}`} style={{ borderColor: plan.color }}>
                  <RiPriceTag3Line size={14} style={{ color: plan.color }} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#0D1112]">{plan.name}</p>
                  {plan.popular && (
                    <span className="text-[10px] font-medium text-[#7C3AED] bg-purple-50 rounded-full px-1.5 py-0.5">Popular</span>
                  )}
                </div>
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-1.5">
                {plan.features.slice(0, 4).map((f) => (
                  <span key={f} className="inline-flex items-center gap-1 text-[11px] text-[#677174] bg-[#F6F3EF] rounded-full px-2 py-0.5">
                    <RiCheckLine size={9} className="text-emerald-500 flex-shrink-0" />
                    {f}
                  </span>
                ))}
                {plan.features.length > 4 && (
                  <span className="text-[11px] text-[#8B9193] bg-[#F6F3EF] rounded-full px-2 py-0.5">
                    +{plan.features.length - 4} more
                  </span>
                )}
              </div>

              {/* Price */}
              <div>
                <span className="text-[15px] font-bold text-[#0D1112]">{plan.price}</span>
                <span className="text-[11px] text-[#8B9193]">{plan.period}</span>
              </div>

              {/* Subscribers */}
              <div className="flex items-center gap-1.5">
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${plan.tagBg} ${plan.tagText}`}>
                  {plan.subscriptions}
                </span>
              </div>

              {/* Actions */}
              <button className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#677174] bg-white border border-[#D9D4CE] rounded-lg px-3 py-1.5 hover:bg-[#FDFCFA] transition-colors">
                <RiEditLine size={12} />
                Edit
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Plan cards (visual reference) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {PLANS.map((plan) => (
          <div key={plan.id} className={`rounded-lg border p-5 ${plan.accentBg} ${plan.accentBorder}`}>
            <div className="flex items-center justify-between mb-3">
              <span className={`text-[11px] font-semibold uppercase tracking-wider ${plan.tagText}`}>{plan.name}</span>
              <span className={`text-[11px] font-bold rounded-full px-2 py-0.5 ${plan.tagBg} ${plan.tagText}`}>
                {plan.subscriptions} subs
              </span>
            </div>
            <p className="text-2xl font-bold text-[#0D1112] mb-0.5">
              {plan.price}<span className="text-sm font-normal text-[#8B9193]">{plan.period}</span>
            </p>
            <p className="text-xs text-[#677174] mb-4">{plan.description}</p>
            <ul className="space-y-1.5">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-[12px] text-[#677174]">
                  <RiCheckLine size={12} className="text-emerald-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
