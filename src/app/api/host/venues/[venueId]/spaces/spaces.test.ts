import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDatabase } from '../../../../../../../tests/support/database'
import { setupFakeServices } from '../../../../../../../tests/support/services'
import type { CurrentUser } from '@/lib/auth/current-user'
import { POST } from './route'
import { PUT } from './[spaceId]/route'

let signedIn: CurrentUser | null = null
vi.mock('@/lib/auth/current-user', () => ({ getCurrentUser: async () => signedIn }))

const prisma = setupTestDatabase()
setupFakeServices()

async function signInAs(role: 'user' | 'host', email = `${role}@example.com`) {
  const account = await prisma.user.findUnique({ where: { email } }) ??
    (await prisma.user.create({ data: { email, password: 'x', role } }))
  signedIn = { id: account.id, role }
  return account
}

async function draftVenueFor(email = 'host@example.com') {
  const host = await signInAs('host', email)
  const venue = await prisma.venue.create({
    data: {
      hostId: host.id,
      name: 'The Old Mill',
      addressLine1: '1 Mill Lane',
      city: 'Stockport',
      postcode: 'SK1 1AA',
      localAuthority: 'Stockport',
      latitude: 53.4083,
      longitude: -2.1494,
    },
  })
  return venue.id
}

const hotDesk = (overrides: Record<string, unknown> = {}) => ({
  type: 'hot_desk',
  name: 'Co-working floor',
  description: 'Open-plan desks by the windows.',
  deskCount: 12,
  prices: { hourly: 600, full_day: 2500 },
  minimumNoticeHours: 2,
  ...overrides,
})

const json = (method: string, url: string, body: unknown) =>
  new Request(url, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

const addSpace = (venueId: string, body: unknown) =>
  POST(json('POST', `http://localhost:3000/api/host/venues/${venueId}/spaces`, body), {
    params: Promise.resolve({ venueId }),
  })

const editSpace = (venueId: string, spaceId: string, body: unknown) =>
  PUT(json('PUT', `http://localhost:3000/api/host/venues/${venueId}/spaces/${spaceId}`, body), {
    params: Promise.resolve({ venueId, spaceId }),
  })

async function storedSpace(spaceId: string) {
  return prisma.space.findUniqueOrThrow({
    where: { id: spaceId },
    include: { prices: { orderBy: { bookingLength: 'asc' } } },
  })
}

const pricesOf = (space: Awaited<ReturnType<typeof storedSpace>>) =>
  Object.fromEntries(space.prices.map((p) => [p.bookingLength, p.pricePence]))

describe('POST /api/host/venues/:venueId/spaces', () => {
  beforeEach(() => {
    signedIn = null
  })

  it('adds a Hot desk Space with a desk count, a Price in pence per Booking length offered, and Minimum notice', async () => {
    const venueId = await draftVenueFor()

    const response = await addSpace(venueId, hotDesk())

    expect(response.status).toBe(201)
    const { space } = await response.json()
    const stored = await storedSpace(space.id)
    expect(stored).toMatchObject({
      venueId,
      type: 'hot_desk',
      name: 'Co-working floor',
      description: 'Open-plan desks by the windows.',
      deskCount: 12,
      capacity: null,
      minimumNoticeHours: 2,
    })
    expect(pricesOf(stored)).toEqual({ hourly: 600, full_day: 2500 })
  })

  it.each(['private_office', 'meeting_room'])('adds a %s with a capacity', async (type) => {
    const venueId = await draftVenueFor()

    const response = await addSpace(venueId, {
      type,
      name: 'Room 1',
      capacity: 6,
      prices: { half_day: 9000 },
    })

    expect(response.status).toBe(201)
    const stored = await storedSpace((await response.json()).space.id)
    expect(stored).toMatchObject({ type, capacity: 6, deskCount: null, minimumNoticeHours: 0 })
    expect(pricesOf(stored)).toEqual({ half_day: 9000 })
  })

  it('refuses a Hot desk without a desk count', async () => {
    const venueId = await draftVenueFor()

    const response = await addSpace(venueId, hotDesk({ deskCount: undefined }))

    expect(response.status).toBe(400)
    expect((await response.json()).fields).toHaveProperty(['deskCount'])
    expect(await prisma.space.count()).toBe(0)
  })

  it('refuses a Meeting room without a capacity', async () => {
    const venueId = await draftVenueFor()

    const response = await addSpace(venueId, { type: 'meeting_room', name: 'Boardroom', prices: { hourly: 3000 } })

    expect(response.status).toBe(400)
    expect((await response.json()).fields).toHaveProperty(['capacity'])
  })

  it('refuses a Space that offers no Booking length', async () => {
    const venueId = await draftVenueFor()

    const response = await addSpace(venueId, hotDesk({ prices: {} }))

    expect(response.status).toBe(400)
    expect((await response.json()).fields).toHaveProperty(['prices'])
  })

  it.each([
    ['in fractions of a penny', 599.5],
    ['below £1', 50],
    ['negative', -600],
  ])('refuses a Price %s', async (_, hourly) => {
    const venueId = await draftVenueFor()

    const response = await addSpace(venueId, hotDesk({ prices: { hourly } }))

    expect(response.status).toBe(400)
    expect((await response.json()).fields).toHaveProperty(['prices.hourly'])
  })

  it('refuses a Space type SpaceShare does not offer', async () => {
    const venueId = await draftVenueFor()

    const response = await addSpace(venueId, hotDesk({ type: 'podcast_studio' }))

    expect(response.status).toBe(400)
  })

  it('does not let a Host add a Space to another Host’s Venue', async () => {
    const venueId = await draftVenueFor('owner@example.com')
    await signInAs('host', 'intruder@example.com')

    const response = await addSpace(venueId, hotDesk())

    expect(response.status).toBe(404)
    expect(await prisma.space.count()).toBe(0)
  })

  it('refuses an account that is not a Host', async () => {
    const venueId = await draftVenueFor()
    await signInAs('user')

    const response = await addSpace(venueId, hotDesk())

    expect(response.status).toBe(403)
  })
})

describe('PUT /api/host/venues/:venueId/spaces/:spaceId', () => {
  beforeEach(() => {
    signedIn = null
  })

  async function spaceAt(venueId: string) {
    return (await (await addSpace(venueId, hotDesk())).json()).space.id as string
  }

  it('lets the Host edit a Space, replacing which Booking lengths it offers and their Prices', async () => {
    const venueId = await draftVenueFor()
    const spaceId = await spaceAt(venueId)

    const response = await editSpace(
      venueId,
      spaceId,
      hotDesk({ name: 'Quiet floor', deskCount: 8, prices: { half_day: 1500, full_day: 2800 }, minimumNoticeHours: 0 })
    )

    expect(response.status).toBe(200)
    const stored = await storedSpace(spaceId)
    expect(stored).toMatchObject({ name: 'Quiet floor', deskCount: 8, minimumNoticeHours: 0 })
    expect(pricesOf(stored)).toEqual({ half_day: 1500, full_day: 2800 })
  })

  it('clears the desk count when a Hot desk becomes a Meeting room', async () => {
    const venueId = await draftVenueFor()
    const spaceId = await spaceAt(venueId)

    await editSpace(venueId, spaceId, { type: 'meeting_room', name: 'Boardroom', capacity: 10, prices: { hourly: 4000 } })

    expect(await storedSpace(spaceId)).toMatchObject({ type: 'meeting_room', capacity: 10, deskCount: null })
  })

  it('does not let a Host edit a Space at another Host’s Venue', async () => {
    const venueId = await draftVenueFor('owner@example.com')
    const spaceId = await spaceAt(venueId)
    await signInAs('host', 'intruder@example.com')

    const response = await editSpace(venueId, spaceId, hotDesk({ prices: { hourly: 100 } }))

    expect(response.status).toBe(404)
    expect(pricesOf(await storedSpace(spaceId))).toEqual({ hourly: 600, full_day: 2500 })
  })

  it('does not let a Host reach another Host’s Space through their own Venue', async () => {
    const othersVenueId = await draftVenueFor('owner@example.com')
    const othersSpaceId = await spaceAt(othersVenueId)
    const ownVenueId = await draftVenueFor('intruder@example.com')

    const response = await editSpace(ownVenueId, othersSpaceId, hotDesk({ name: 'Mine now' }))

    expect(response.status).toBe(404)
    expect((await storedSpace(othersSpaceId)).name).toBe('Co-working floor')
  })
})
