import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDatabase } from '../../../../tests/support/database'
import { verificationLinkSentTo } from '../../../../tests/support/email-links'
import { setupFakeServices } from '../../../../tests/support/services'
import { GET as openLink } from '../auth/verify-email/route'
import { POST as acceptGuestTerms } from './guest-terms/route'
import { GET as getProfile, PATCH as updateProfile } from './profile/route'
import { POST as resendVerification } from './verification-email/route'

const signedIn = vi.hoisted(() => ({ accountId: null as string | null }))
vi.mock('@/lib/auth/session', () => ({ currentAccountId: async () => signedIn.accountId }))

const prisma = setupTestDatabase()
const fakes = setupFakeServices()

function json(body: unknown) {
  return new Request('http://localhost/api/account', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

async function signInAsNewGoogleGuest() {
  // What NextAuth's Prisma adapter stores on a first Google sign-in: no password, no terms yet.
  const account = await prisma.user.create({
    data: { email: 'grace@example.com', name: 'Grace Hopper', emailVerified: new Date('2026-03-01T00:00:00Z') },
  })
  signedIn.accountId = account.id
  return account
}

async function signInAsUnverifiedGuest() {
  const account = await prisma.user.create({
    data: { email: 'ada@example.com', name: 'Ada Lovelace', password: 'hash', guestTermsAcceptedAt: new Date() },
  })
  signedIn.accountId = account.id
  return account
}

beforeEach(() => {
  signedIn.accountId = null
})

describe('Profile mobile number', () => {
  it('lets a Guest add a UK mobile number, stored in +44 form', async () => {
    await signInAsUnverifiedGuest()

    const response = await updateProfile(json({ mobile: '07700 900123' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ mobile: '+447700900123' })
    expect((await (await getProfile()).json()).mobile).toBe('+447700900123')
  })

  it('lets a Guest change their mobile number', async () => {
    await signInAsUnverifiedGuest()
    await updateProfile(json({ mobile: '07700 900123' }))

    await updateProfile(json({ mobile: '+44 7700 900456' }))

    expect((await (await getProfile()).json()).mobile).toBe('+447700900456')
  })

  it('refuses something that is not a UK mobile number and keeps the old one', async () => {
    const account = await signInAsUnverifiedGuest()
    await updateProfile(json({ mobile: '07700 900123' }))

    const response = await updateProfile(json({ mobile: '0161 496 0000' }))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Enter a UK mobile number, like 07700 900123' })
    expect((await prisma.user.findUniqueOrThrow({ where: { id: account.id } })).mobile).toBe('+447700900123')
  })

  it('needs a signed-in account', async () => {
    expect((await updateProfile(json({ mobile: '07700 900123' }))).status).toBe(401)
    expect((await getProfile()).status).toBe(401)
  })
})

describe('Resending the verification email', () => {
  it('sends a fresh link that verifies the email, and the old link stops working', async () => {
    const account = await signInAsUnverifiedGuest()
    await resendVerification()
    const firstLink = verificationLinkSentTo(fakes.email, account.email)

    const response = await resendVerification()
    const secondLink = verificationLinkSentTo(fakes.email, account.email)

    expect(response.status).toBe(200)
    expect(fakes.email.sentTo(account.email)).toHaveLength(2)
    await openLink(new Request(firstLink))
    expect((await prisma.user.findUniqueOrThrow({ where: { id: account.id } })).emailVerified).toBeNull()
    await openLink(new Request(secondLink))
    expect((await prisma.user.findUniqueOrThrow({ where: { id: account.id } })).emailVerified).not.toBeNull()
  })

  it('does not send one when the email is already verified', async () => {
    await signInAsNewGoogleGuest()

    expect((await resendVerification()).status).toBe(409)
    expect(fakes.email.sent).toHaveLength(0)
  })

  it('needs a signed-in account', async () => {
    expect((await resendVerification()).status).toBe(401)
  })
})

describe('Agreeing to the Guest terms after Google sign-in', () => {
  it('stores when the Guest agreed', async () => {
    const account = await signInAsNewGoogleGuest()
    fakes.clock.set('2026-03-02T11:00:00Z')

    const response = await acceptGuestTerms(json({ accepted: true }))

    expect(response.status).toBe(200)
    const stored = await prisma.user.findUniqueOrThrow({ where: { id: account.id } })
    expect(stored.guestTermsAcceptedAt?.toISOString()).toBe('2026-03-02T11:00:00.000Z')
  })

  it('keeps the first acceptance time', async () => {
    const account = await signInAsNewGoogleGuest()
    fakes.clock.set('2026-03-02T11:00:00Z')
    await acceptGuestTerms(json({ accepted: true }))
    fakes.clock.set('2026-04-01T11:00:00Z')

    await acceptGuestTerms(json({ accepted: true }))

    const stored = await prisma.user.findUniqueOrThrow({ where: { id: account.id } })
    expect(stored.guestTermsAcceptedAt?.toISOString()).toBe('2026-03-02T11:00:00.000Z')
  })

  it('refuses without the box ticked', async () => {
    const account = await signInAsNewGoogleGuest()

    expect((await acceptGuestTerms(json({ accepted: false }))).status).toBe(400)
    expect((await prisma.user.findUniqueOrThrow({ where: { id: account.id } })).guestTermsAcceptedAt).toBeNull()
  })

  it('needs a signed-in account', async () => {
    expect((await acceptGuestTerms(json({ accepted: true }))).status).toBe(401)
  })
})
