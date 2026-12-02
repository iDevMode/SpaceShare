import { describe, expect, it } from 'vitest'
import { setupTestDatabase } from '../../../../../tests/support/database'
import { verificationLinkSentTo } from '../../../../../tests/support/email-links'
import { setupFakeServices } from '../../../../../tests/support/services'
import { POST as register } from '../register/route'
import { GET as openLink } from './route'

const prisma = setupTestDatabase()
const fakes = setupFakeServices()

const ada = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'correct horse', role: 'user', acceptedGuestTerms: true }

async function signUp() {
  await register(
    new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(ada),
    })
  )
  return verificationLinkSentTo(fakes.email, ada.email)
}

async function click(link: string) {
  const response = await openLink(new Request(link))
  const location = new URL(response.headers.get('location')!)
  return { response, page: location.pathname, status: location.searchParams.get('status') }
}

describe('GET /api/auth/verify-email', () => {
  it('marks the email verified when the Guest clicks the link', async () => {
    fakes.clock.set('2026-03-02T10:00:00Z')
    const link = await signUp()
    fakes.clock.set('2026-03-02T10:05:00Z')

    const { response, page, status } = await click(link)

    expect(response.status).toBe(307)
    expect(page).toBe('/verify-email')
    expect(status).toBe('verified')
    const stored = await prisma.user.findUniqueOrThrow({ where: { email: ada.email } })
    expect(stored.emailVerified?.toISOString()).toBe('2026-03-02T10:05:00.000Z')
  })

  it('works only once', async () => {
    const link = await signUp()
    await click(link)

    expect((await click(link)).status).toBe('invalid')
  })

  it('refuses a link older than 24 hours and leaves the email unverified', async () => {
    fakes.clock.set('2026-03-02T10:00:00Z')
    const link = await signUp()
    fakes.clock.set('2026-03-03T10:00:01Z')

    expect((await click(link)).status).toBe('expired')
    const stored = await prisma.user.findUniqueOrThrow({ where: { email: ada.email } })
    expect(stored.emailVerified).toBeNull()
  })

  it('refuses a made-up token', async () => {
    await signUp()

    expect((await click('http://localhost:3000/api/auth/verify-email?token=guess')).status).toBe('invalid')
    expect((await click('http://localhost:3000/api/auth/verify-email')).status).toBe('invalid')
  })

  it('stores only a hash of the token', async () => {
    const link = await signUp()
    const rawToken = new URL(link).searchParams.get('token')

    const [stored] = await prisma.verificationToken.findMany()
    expect(stored.token).not.toBe(rawToken)
  })
})
