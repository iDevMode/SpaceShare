import { compare } from 'bcrypt'
import { describe, expect, it } from 'vitest'
import { setupTestDatabase } from '../../../../../tests/support/database'
import { setupFakeServices } from '../../../../../tests/support/services'
import { POST } from './route'

const prisma = setupTestDatabase()
const fakes = setupFakeServices()

function register(body: Record<string, unknown>) {
  return POST(
    new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  )
}

const ada = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'correct horse',
  acceptedGuestTerms: true,
}

describe('POST /api/auth/register', () => {
  it('creates an account with a hashed password and returns it without the password', async () => {
    const response = await register(ada)

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body).toEqual({ id: expect.any(String), name: ada.name, email: ada.email, role: 'user' })
    expect(body).not.toHaveProperty('password')

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: ada.email } })
    expect(stored.password).not.toBe(ada.password)
    expect(await compare(ada.password, stored.password!)).toBe(true)
  })

  it('signs everyone up as a Guest, so Hosts must agree to the Host terms by becoming a Host later', async () => {
    const response = await register({ ...ada, role: 'host' })

    expect((await response.json()).role).toBe('user')
    const stored = await prisma.user.findUniqueOrThrow({ where: { email: ada.email } })
    expect(stored.role).toBe('user')
  })

  it('stores when the Guest agreed to the Guest terms and privacy policy', async () => {
    fakes.clock.set('2026-03-02T10:15:00Z')

    await register(ada)

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: ada.email } })
    expect(stored.guestTermsAcceptedAt?.toISOString()).toBe('2026-03-02T10:15:00.000Z')
  })

  it('refuses a sign-up that has not agreed to the Guest terms', async () => {
    const response = await register({ ...ada, acceptedGuestTerms: false })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Please agree to the Guest terms and privacy policy' })
    expect(await prisma.user.count()).toBe(0)
    expect(fakes.email.sent).toHaveLength(0)
  })

  it('emails a verification link and leaves the email unverified until it is clicked', async () => {
    await register(ada)

    const [message] = fakes.email.sentTo(ada.email)
    expect(message.subject).toBe('Verify your email for SpaceShare')
    expect(message.text).toMatch(/http:\/\/localhost:3000\/api\/auth\/verify-email\?token=\S+/)

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: ada.email } })
    expect(stored.emailVerified).toBeNull()
  })

  it('rejects a second account with the same email', async () => {
    await register(ada)

    const response = await register({ ...ada, name: 'Someone Else' })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'User already exists' })
    expect(await prisma.user.count()).toBe(1)
  })

  it('rejects a request with missing fields', async () => {
    const response = await register({ email: ada.email })

    expect(response.status).toBe(400)
    expect(await prisma.user.count()).toBe(0)
  })

  it('starts every test with an empty database', async () => {
    expect(await prisma.user.count()).toBe(0)
  })
})
