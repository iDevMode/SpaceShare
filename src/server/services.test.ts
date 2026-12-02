import { describe, expect, it } from 'vitest'
import { setupFakeServices } from '../../tests/support/services'
import { getServices } from './services'

const fakes = setupFakeServices()

describe('services in tests', () => {
  it('hands out the fake adapters, so tests never call Stripe, Resend or Supabase', async () => {
    const services = getServices()

    await services.email.send({ to: 'ada@example.com', subject: 'Booking confirmed', html: '<p>Hi</p>', text: 'Hi' })
    const { paymentIntentId } = await services.payments.createPayment({
      amountPence: 2500,
      commissionPence: 375,
      hostAccountId: 'acct_host',
      idempotencyKey: 'checkout-1',
      metadata: {},
    })

    expect(fakes.email.sentTo('ada@example.com')).toHaveLength(1)
    expect(fakes.payments.payments.get(paymentIntentId)?.amountPence).toBe(2500)
  })

  it('uses a clock the test controls', () => {
    fakes.clock.set('2026-03-29T00:30:00Z')
    fakes.clock.advance(60 * 60 * 1000)

    expect(getServices().clock.now().toISOString()).toBe('2026-03-29T01:30:00.000Z')
  })

  it('gives each test fresh fakes', () => {
    expect(fakes.email.sent).toHaveLength(0)
    expect(fakes.payments.payments.size).toBe(0)
  })

  it('returns the same payment for a repeated idempotency key, like Stripe', async () => {
    const input = { amountPence: 1000, commissionPence: 0, hostAccountId: 'acct_host', idempotencyKey: 'k', metadata: {} }
    const first = await getServices().payments.createPayment(input)
    const second = await getServices().payments.createPayment(input)

    expect(second).toEqual(first)
    expect(fakes.payments.payments.size).toBe(1)
  })
})
