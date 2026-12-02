import Stripe from 'stripe'
import { InvalidWebhookSignatureError, type Payments } from '@/server/ports'
import { toPaymentsEvent } from '../stripe-event'
import { NotImplementedYetError } from './not-implemented'

export interface StripePaymentsConfig {
  /** Stripe secret key. Use a test-mode key (sk_test_…) outside production. */
  secretKey: string
  /**
   * Signing secrets of the webhook endpoints that post to /api/webhooks/stripe.
   * Connect events (account.updated) come from a Connect endpoint with its own secret.
   */
  webhookSecrets: string[]
}

function configFromEnv(): StripePaymentsConfig {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) throw new Error('STRIPE_SECRET_KEY is not set')
  const webhookSecrets = [process.env.STRIPE_CONNECT_WEBHOOK_SECRET, process.env.STRIPE_WEBHOOK_SECRET].filter(
    (s): s is string => Boolean(s)
  )
  return { secretKey, webhookSecrets }
}

/** Stripe Connect adapter. Checkout, refunds and Payouts are filled in by later tickets. */
export class StripePayments implements Payments {
  private client?: Stripe
  private config?: StripePaymentsConfig

  /** Config is read from the environment on first use unless given here. */
  constructor(config?: StripePaymentsConfig) {
    this.config = config
  }

  private settings() {
    this.config ??= configFromEnv()
    return this.config
  }

  private stripe() {
    this.client ??= new Stripe(this.settings().secretKey)
    return this.client
  }

  async createHostAccount({ hostId, email }: { hostId: string; email: string }) {
    const account = await this.stripe().accounts.create(
      {
        type: 'express',
        country: 'GB',
        email,
        business_profile: { product_description: 'Coworking space rented through SpaceShare' },
        capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
        metadata: { hostId },
      },
      // One account per Host, even if they press Connect twice.
      { idempotencyKey: `host-account:${hostId}` }
    )
    return { accountId: account.id }
  }

  async createHostOnboardingLink(input: { accountId: string; returnUrl: string; refreshUrl: string }) {
    const link = await this.stripe().accountLinks.create({
      account: input.accountId,
      return_url: input.returnUrl,
      refresh_url: input.refreshUrl,
      type: 'account_onboarding',
    })
    return { url: link.url }
  }

  async parseWebhookEvent({ payload, signature }: { payload: string; signature: string }) {
    for (const secret of this.settings().webhookSecrets) {
      try {
        return toPaymentsEvent(this.stripe().webhooks.constructEvent(payload, signature, secret))
      } catch (error) {
        if (!(error instanceof Stripe.errors.StripeSignatureVerificationError)) throw error
      }
    }
    throw new InvalidWebhookSignatureError()
  }

  async createPayment(): Promise<never> {
    throw new NotImplementedYetError('Payments.createPayment', 'the checkout ticket')
  }
  async cancelPayment(): Promise<never> {
    throw new NotImplementedYetError('Payments.cancelPayment', 'the checkout ticket')
  }
  async refund(): Promise<never> {
    throw new NotImplementedYetError('Payments.refund', 'the Cancellation ticket')
  }
  async payOutToHost(): Promise<never> {
    throw new NotImplementedYetError('Payments.payOutToHost', 'the Payout ticket')
  }
}
