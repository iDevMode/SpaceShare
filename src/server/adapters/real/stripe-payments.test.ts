import Stripe from 'stripe'
import { describe, expect, it } from 'vitest'
import { InvalidWebhookSignatureError } from '@/server/ports'
import { StripePayments } from './stripe-payments'

// Offline: signature checking needs no network, so this runs without a Stripe account.
const platformSecret = 'whsec_platform_test'
const connectSecret = 'whsec_connect_test'
const payments = new StripePayments({ secretKey: 'sk_test_offline', webhookSecrets: [connectSecret, platformSecret] })

const payload = JSON.stringify({
  id: 'evt_1',
  object: 'event',
  type: 'account.updated',
  data: { object: { id: 'acct_1', object: 'account', charges_enabled: true, payouts_enabled: false } },
})

const signedWith = (secret: string) => Stripe.webhooks.generateTestHeaderString({ payload, secret })

describe('StripePayments.parseWebhookEvent', () => {
  it('accepts an account.updated event signed by the Connect endpoint', async () => {
    expect(await payments.parseWebhookEvent({ payload, signature: signedWith(connectSecret) })).toEqual({
      type: 'host-account-updated',
      accountId: 'acct_1',
      chargesEnabled: true,
      payoutsEnabled: false,
    })
  })

  it('accepts an event signed by the platform endpoint', async () => {
    const event = await payments.parseWebhookEvent({ payload, signature: signedWith(platformSecret) })
    expect(event.type).toBe('host-account-updated')
  })

  it('rejects an event signed with any other secret', async () => {
    await expect(
      payments.parseWebhookEvent({ payload, signature: signedWith('whsec_someone_else') })
    ).rejects.toBeInstanceOf(InvalidWebhookSignatureError)
  })
})
