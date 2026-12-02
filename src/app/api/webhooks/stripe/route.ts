import { NextResponse } from 'next/server'
import { InvalidWebhookSignatureError } from '@/server/ports'
import { recordHostAccountUpdate } from '@/server/host-onboarding'
import { getServices } from '@/server/services'

/**
 * Stripe webhook endpoint. Every delivery's signature is checked against the
 * raw body before anything is read from it.
 */
export async function POST(req: Request) {
  const signature = req.headers.get('stripe-signature')
  if (!signature) return NextResponse.json({ error: 'Missing Stripe signature' }, { status: 400 })

  const payload = await req.text()
  let event
  try {
    event = await getServices().payments.parseWebhookEvent({ payload, signature })
  } catch (error) {
    if (error instanceof InvalidWebhookSignatureError) {
      return NextResponse.json({ error: 'Invalid Stripe signature' }, { status: 400 })
    }
    throw error
  }

  switch (event.type) {
    case 'host-account-updated':
      await recordHostAccountUpdate(event)
      break
    case 'unhandled':
      // Acknowledged so Stripe doesn't retry; later tickets handle payment events.
      break
  }
  return NextResponse.json({ received: true })
}
