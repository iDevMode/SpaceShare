import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDatabase } from '../../../../../tests/support/database'
import { setupFakeServices } from '../../../../../tests/support/services'
import type { CurrentUser } from '@/lib/auth/current-user'
import { POST } from './route'

let signedIn: CurrentUser | null = null
vi.mock('@/lib/auth/current-user', () => ({ getCurrentUser: async () => signedIn }))

const prisma = setupTestDatabase()
const fakes = setupFakeServices()

async function signInAs(role: 'user' | 'host' | 'admin') {
  const account = await prisma.user.create({ data: { email: `${role}@example.com`, password: 'x', role } })
  signedIn = { id: account.id, role }
  return account
}

const becomeHost = (body: unknown) =>
  POST(
    new Request('http://localhost:3000/api/host/become-host', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  )

describe('POST /api/host/become-host', () => {
  beforeEach(() => {
    signedIn = null
  })

  it('makes a Guest account a Host and records when they agreed to the Host terms', async () => {
    const account = await signInAs('user')
    fakes.clock.set('2026-12-02T10:00:00Z')

    const response = await becomeHost({ acceptedHostTerms: true })

    expect(response.status).toBe(200)
    const stored = await prisma.user.findUniqueOrThrow({ where: { id: account.id } })
    expect(stored.role).toBe('host')
    expect(stored.hostTermsAcceptedAt?.toISOString()).toBe('2026-12-02T10:00:00.000Z')
  })

  it('refuses without agreement to the Host terms', async () => {
    const account = await signInAs('user')

    const response = await becomeHost({ acceptedHostTerms: false })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Please agree to the Host terms' })
    const stored = await prisma.user.findUniqueOrThrow({ where: { id: account.id } })
    expect(stored.role).toBe('user')
    expect(stored.hostTermsAcceptedAt).toBeNull()
  })

  it('keeps the first acceptance time when a Host agrees again', async () => {
    const account = await signInAs('user')
    fakes.clock.set('2026-12-02T10:00:00Z')
    await becomeHost({ acceptedHostTerms: true })
    fakes.clock.set('2026-12-09T10:00:00Z')

    await becomeHost({ acceptedHostTerms: true })

    const stored = await prisma.user.findUniqueOrThrow({ where: { id: account.id } })
    expect(stored.hostTermsAcceptedAt?.toISOString()).toBe('2026-12-02T10:00:00.000Z')
  })

  it('records the Admin’s agreement without taking away Admin access', async () => {
    const account = await signInAs('admin')

    await becomeHost({ acceptedHostTerms: true })

    const stored = await prisma.user.findUniqueOrThrow({ where: { id: account.id } })
    expect(stored.role).toBe('admin')
    expect(stored.hostTermsAcceptedAt).not.toBeNull()
  })

  it('refuses a signed-out visitor', async () => {
    const response = await becomeHost({ acceptedHostTerms: true })

    expect(response.status).toBe(401)
  })
})
