import { describe, expect, it } from 'vitest'
import { setupTestDatabase } from '../../../../../tests/support/database'
import { setupFakeServices } from '../../../../../tests/support/services'
import { POST } from './route'

const prisma = setupTestDatabase()
const fakes = setupFakeServices()

function accountUpdated(accountId: string, flags: { charges_enabled: boolean; payouts_enabled: boolean }) {
  return JSON.stringify({
    id: 'evt_test_1',
    type: 'account.updated',
    data: { object: { id: accountId, object: 'account', ...flags } },
  })
}

function deliver(payload: string, signature = fakes.payments.signWebhook(payload)) {
  return POST(
    new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      headers: { 'stripe-signature': signature, 'content-type': 'application/json' },
      body: payload,
    })
  )
}

async function hostWithStripeAccount(stripeAccountId = 'acct_host_1') {
  return prisma.user.create({
    data: { email: 'host@example.com', password: 'x', role: 'host', stripeAccountId },
  })
}

const onboarded = (id: string) =>
  prisma.user.findUniqueOrThrow({ where: { id } }).then((u) => u.stripeOnboardingComplete)

describe('POST /api/webhooks/stripe — account.updated', () => {
  it('marks the Host’s onboarding complete once charges and payouts are enabled', async () => {
    const host = await hostWithStripeAccount()

    const response = await deliver(accountUpdated('acct_host_1', { charges_enabled: true, payouts_enabled: true }))

    expect(response.status).toBe(200)
    expect(await onboarded(host.id)).toBe(true)
  })

  it('leaves onboarding incomplete while payouts are not yet enabled', async () => {
    const host = await hostWithStripeAccount()

    await deliver(accountUpdated('acct_host_1', { charges_enabled: true, payouts_enabled: false }))

    expect(await onboarded(host.id)).toBe(false)
  })

  it('marks onboarding incomplete again if Stripe later disables charges', async () => {
    const host = await hostWithStripeAccount()
    await deliver(accountUpdated('acct_host_1', { charges_enabled: true, payouts_enabled: true }))

    await deliver(accountUpdated('acct_host_1', { charges_enabled: false, payouts_enabled: true }))

    expect(await onboarded(host.id)).toBe(false)
  })

  it('rejects an event whose signature does not verify, and changes nothing', async () => {
    const host = await hostWithStripeAccount()
    const payload = accountUpdated('acct_host_1', { charges_enabled: true, payouts_enabled: true })

    const response = await deliver(payload, 'not-a-real-signature')

    expect(response.status).toBe(400)
    expect(await onboarded(host.id)).toBe(false)
  })

  it('rejects an event with no signature', async () => {
    const response = await POST(
      new Request('http://localhost:3000/api/webhooks/stripe', { method: 'POST', body: '{}' })
    )

    expect(response.status).toBe(400)
  })

  it('acknowledges an update for an account that belongs to no Host, so Stripe stops retrying', async () => {
    const response = await deliver(accountUpdated('acct_unknown', { charges_enabled: true, payouts_enabled: true }))

    expect(response.status).toBe(200)
  })

  it('acknowledges event types it does not handle yet', async () => {
    const response = await deliver(JSON.stringify({ id: 'evt_2', type: 'customer.created', data: { object: {} } }))

    expect(response.status).toBe(200)
  })
})
