import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createServiceClient } from '@/lib/supabase/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-03-25.dahlia',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error('[Stripe Webhook] Signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createServiceClient()

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const customerId = session.customer as string
      const planId = session.metadata?.planId

      if (planId) {
        await (supabase
          .from('tenants') as any)
          .update({ plan: planId })
          .eq('stripe_customer_id', customerId)
        console.log(`[Stripe] Tenant ${customerId} upgraded to ${planId}`)
      }
      break
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription
      const customerId = subscription.customer as string
      const priceId = subscription.items.data[0]?.price?.id

      // Map price IDs to plan names
      const planMap: Record<string, string> = {
        price_starter_placeholder: 'starter',
        price_pro_placeholder: 'pro',
      }
      const plan = planMap[priceId ?? ''] ?? 'free'

      await (supabase
        .from('tenants') as any)
        .update({ plan })
        .eq('stripe_customer_id', customerId)
      console.log(`[Stripe] Subscription updated for ${customerId}: ${plan}`)
      break
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      const customerId = subscription.customer as string

      await (supabase
        .from('tenants') as any)
        .update({ plan: 'free' })
        .eq('stripe_customer_id', customerId)
      console.log(`[Stripe] Subscription cancelled for ${customerId}, downgraded to free`)
      break
    }
  }

  return NextResponse.json({ received: true })
}
