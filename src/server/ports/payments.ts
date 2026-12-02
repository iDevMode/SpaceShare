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
}
