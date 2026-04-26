export type PlanKey = 'free' | 'starter' | 'pro'

export interface Plan {
  name: string
  maxFlows: number
  browserAutomation: boolean
  price: number // in cents
  stripePriceId: string | null
}

export const PLANS: Record<PlanKey, Plan> = {
  free: {
    name: 'Free',
    maxFlows: 2,
    browserAutomation: false,
    price: 0,
    stripePriceId: null,
  },
  starter: {
    name: 'Starter',
    maxFlows: 6,
    browserAutomation: true,
    price: 14900,
    stripePriceId: 'price_starter_placeholder',
  },
  pro: {
    name: 'Pro',
    maxFlows: 20,
    browserAutomation: true,
    price: 29900,
    stripePriceId: 'price_pro_placeholder',
  },
}
