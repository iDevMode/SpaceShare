import type { PaymentsEvent } from '@/server/ports'

/** The parts of a Stripe event object SpaceShare reads. */
export interface StripeEventLike {
  type: string
  data: { object: unknown }
}

/**
 * Narrows a verified Stripe event to a PaymentsEvent. Shared by the Stripe
 * adapter and the fake, so tests exercise the same mapping production uses.
 */
export function toPaymentsEvent(event: StripeEventLike): PaymentsEvent {
  if (event.type === 'account.updated') {
    const account = event.data.object as {
      id: string
      charges_enabled?: boolean | null
      payouts_enabled?: boolean | null
    }
    return {
      type: 'host-account-updated',
      accountId: account.id,
      chargesEnabled: account.charges_enabled === true,
      payoutsEnabled: account.payouts_enabled === true,
    }
  }
  return { type: 'unhandled', stripeType: event.type }
}
