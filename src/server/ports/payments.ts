/** A Stripe webhook event, narrowed to what SpaceShare acts on. */
export type PaymentsEvent =
  | {
      type: 'host-account-updated'
      accountId: string
      chargesEnabled: boolean
      payoutsEnabled: boolean
    }
  | { type: 'unhandled'; stripeType: string }

/** Thrown by `parseWebhookEvent` when the payload was not signed by Stripe. */
export class InvalidWebhookSignatureError extends Error {
  constructor(message = 'Stripe webhook signature did not verify') {
    super(message)
    this.name = 'InvalidWebhookSignatureError'
  }
}

/**
 * Payments port (Stripe Connect Express in production).
 * All money is integer pence in GBP.
 */
export interface Payments {
  /** Creates a Stripe Connect Express account for a Host. */
  createHostAccount(input: { hostId: string; email: string }): Promise<{ accountId: string }>

  /** A Stripe-hosted onboarding link for a Host's connected account. */
  createHostOnboardingLink(input: {
    accountId: string
    returnUrl: string
    refreshUrl: string
  }): Promise<{ url: string }>

  /**
   * Starts taking payment for a Booking: a PaymentIntent on the platform account,
   * with the Commission as the application fee.
   */
  createPayment(input: {
    amountPence: number
    commissionPence: number
    hostAccountId: string
    idempotencyKey: string
    metadata: Record<string, string>
  }): Promise<{ paymentIntentId: string; clientSecret: string }>

  /** Cancels a payment that has not succeeded (e.g. the slot was taken). */
  cancelPayment(input: { paymentIntentId: string }): Promise<void>

  /** Refunds a succeeded payment. Commission is reversed on a full refund. */
  refund(input: {
    paymentIntentId: string
    amountPence: number
    idempotencyKey: string
  }): Promise<{ refundId: string }>

  /** Sends a Payout (net of Commission) to a Host after their Booking ends. */
  payOutToHost(input: {
    hostAccountId: string
    amountPence: number
    paymentIntentId: string
    idempotencyKey: string
  }): Promise<{ transferId: string }>

  /**
   * Verifies a webhook delivery's signature against the raw request body and
   * returns the event. Throws InvalidWebhookSignatureError if it doesn't verify.
   */
  parseWebhookEvent(input: { payload: string; signature: string }): Promise<PaymentsEvent>
}
