import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDatabase } from '../../../../../tests/support/database'
import { setupFakeServices } from '../../../../../tests/support/services'
import type { CurrentUser } from '@/lib/auth/current-user'
import { GET, POST } from './route'

let signedIn: CurrentUser | null = null
vi.mock('@/lib/auth/current-user', () => ({ getCurrentUser: async () => signedIn }))

const prisma = setupTestDatabase()
const fakes = setupFakeServices()

async function createAccount(role: 'user' | 'host' | 'admin', email = 'host@example.com') {
  const user = await prisma.user.create({ data: { email, password: 'x', role, name: 'Hana Host' } })
  signedIn = { id: user.id, role }
  return user
}

const startOnboarding = () =>
  POST(new Request('http://localhost:3000/api/host/stripe-onboarding', { method: 'POST' }))

describe('POST /api/host/stripe-onboarding', () => {
  beforeEach(() => {
    signedIn = null
  })

  it('creates a Stripe Express account for a Host and sends them to Stripe-hosted onboarding', async () => {
    const host = await createAccount('host')

    const response = await startOnboarding()

    const stored = await prisma.user.findUniqueOrThrow({ where: { id: host.id } })
    expect(stored.stripeAccountId).toMatch(/^acct_/)
    expect(stored.stripeOnboardingComplete).toBe(false)
    expect(fakes.payments.hostAccounts.get(stored.stripeAccountId!)).toEqual({
      hostId: host.id,
      email: 'host@example.com',
    })
    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe(
      `https://connect.stripe.test/onboarding/${stored.stripeAccountId}`
    )
  })

  it('reuses the Host’s existing Stripe account when they continue onboarding', async () => {
    const host = await createAccount('host')
    await startOnboarding()
    const first = await prisma.user.findUniqueOrThrow({ where: { id: host.id } })

    const response = await startOnboarding()

    const second = await prisma.user.findUniqueOrThrow({ where: { id: host.id } })
    expect(second.stripeAccountId).toBe(first.stripeAccountId)
    expect(fakes.payments.hostAccounts.size).toBe(1)
    expect(response.headers.get('location')).toContain(first.stripeAccountId)
  })

  it('brings the Host back to the Host area when onboarding finishes or the link expires', async () => {
    await createAccount('host')

    await startOnboarding()

    expect(fakes.payments.onboardingLinks.at(-1)).toMatchObject({
      returnUrl: 'http://localhost:3000/host?stripe=return',
      refreshUrl: 'http://localhost:3000/api/host/stripe-onboarding',
    })
  })

  it('refuses an account that is not a Host', async () => {
    await createAccount('user', 'guest@example.com')

    const response = await startOnboarding()

    expect(response.status).toBe(403)
    expect(fakes.payments.hostAccounts.size).toBe(0)
  })

  it('refuses a signed-out visitor', async () => {
    const response = await startOnboarding()

    expect(response.status).toBe(401)
    expect(fakes.payments.hostAccounts.size).toBe(0)
  })
})

describe('GET /api/host/stripe-onboarding (Stripe’s refresh link)', () => {
  it('sends the Host to a fresh onboarding link for the same account', async () => {
    const host = await createAccount('host')
    await startOnboarding()
    const { stripeAccountId } = await prisma.user.findUniqueOrThrow({ where: { id: host.id } })

    const response = await GET(new Request('http://localhost:3000/api/host/stripe-onboarding'))

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe(`https://connect.stripe.test/onboarding/${stripeAccountId}`)
    expect(fakes.payments.hostAccounts.size).toBe(1)
  })
})
