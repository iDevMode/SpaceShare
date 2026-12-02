import { createHmac, timingSafeEqual } from 'node:crypto'
import { InvalidWebhookSignatureError, type Payments } from '@/server/ports'
import { toPaymentsEvent, type StripeEventLike } from '../stripe-event'

type PaymentStatus = 'requires_payment' | 'succeeded' | 'cancelled'

export interface FakePayment {
  paymentIntentId: string
  amountPence: number
  commissionPence: number
  hostAccountId: string
  metadata: Record<string, string>
  status: PaymentStatus
}

/**
 * In-memory stand-in for Stripe Connect. Records payments, refunds and Payouts,
 * and honours idempotency keys the way Stripe does (same key, same result).
 */
export class FakePayments implements Payments {
  readonly hostAccounts = new Map<string, { hostId: string; email: string }>()
  readonly payments = new Map<string, FakePayment>()
  readonly refunds: { refundId: string; paymentIntentId: string; amountPence: number }[] = []
  readonly onboardingLinks: { accountId: string; returnUrl: string; refreshUrl: string }[] = []
  readonly payouts: {
    transferId: string
    hostAccountId: string
    amountPence: number
    paymentIntentId: string
  }[] = []

  private idempotent = new Map<string, unknown>()
  private counter = 0

  private nextId(prefix: string) {
    this.counter += 1
    return `${prefix}_fake_${this.counter}`
  }

  private once<T>(key: string, run: () => T): T {
    if (!this.idempotent.has(key)) this.idempotent.set(key, run())
    return this.idempotent.get(key) as T
  }

  async createHostAccount({ hostId, email }: { hostId: string; email: string }) {
    const accountId = this.nextId('acct')
    this.hostAccounts.set(accountId, { hostId, email })
    return { accountId }
  }

  async createHostOnboardingLink(input: { accountId: string; returnUrl: string; refreshUrl: string }) {
    const { accountId } = input
    this.onboardingLinks.push(input)
    return { url: `https://connect.stripe.test/onboarding/${accountId}` }
  }

  async createPayment(input: {
    amountPence: number
    commissionPence: number
    hostAccountId: string
    idempotencyKey: string
    metadata: Record<string, string>
  }) {
    return this.once(`payment:${input.idempotencyKey}`, () => {
      const paymentIntentId = this.nextId('pi')
      this.payments.set(paymentIntentId, {
        paymentIntentId,
        amountPence: input.amountPence,
        commissionPence: input.commissionPence,
        hostAccountId: input.hostAccountId,
        metadata: input.metadata,
        status: 'requires_payment',
      })
      return { paymentIntentId, clientSecret: `${paymentIntentId}_secret` }
    })
  }

  /** Test helper: the Guest's card payment goes through. */
  succeed(paymentIntentId: string) {
    this.payment(paymentIntentId).status = 'succeeded'
  }

  async cancelPayment({ paymentIntentId }: { paymentIntentId: string }) {
    this.payment(paymentIntentId).status = 'cancelled'
  }

  async refund(input: { paymentIntentId: string; amountPence: number; idempotencyKey: string }) {
    return this.once(`refund:${input.idempotencyKey}`, () => {
      const payment = this.payment(input.paymentIntentId)
      const alreadyRefunded = this.refundedPence(input.paymentIntentId)
      if (alreadyRefunded + input.amountPence > payment.amountPence) {
        throw new Error(`Refund exceeds payment ${input.paymentIntentId}`)
      }
      const refundId = this.nextId('re')
      this.refunds.push({ refundId, paymentIntentId: input.paymentIntentId, amountPence: input.amountPence })
      return { refundId }
    })
  }

  async payOutToHost(input: {
    hostAccountId: string
    amountPence: number
    paymentIntentId: string
    idempotencyKey: string
  }) {
    return this.once(`payout:${input.idempotencyKey}`, () => {
      const transferId = this.nextId('tr')
      this.payouts.push({ transferId, ...input })
      return { transferId }
    })
  }

  private readonly webhookSecret = 'whsec_fake'

  /** Test helper: the signature Stripe would send with this webhook payload. */
  signWebhook(payload: string) {
    return createHmac('sha256', this.webhookSecret).update(payload).digest('hex')
  }

  async parseWebhookEvent({ payload, signature }: { payload: string; signature: string }) {
    const expected = Buffer.from(this.signWebhook(payload))
    const given = Buffer.from(signature)
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      throw new InvalidWebhookSignatureError()
    }
    return toPaymentsEvent(JSON.parse(payload) as StripeEventLike)
  }

  refundedPence(paymentIntentId: string) {
    return this.refunds
      .filter((r) => r.paymentIntentId === paymentIntentId)
      .reduce((sum, r) => sum + r.amountPence, 0)
  }

  private payment(paymentIntentId: string) {
    const payment = this.payments.get(paymentIntentId)
    if (!payment) throw new Error(`Unknown payment ${paymentIntentId}`)
    return payment
  }
}
