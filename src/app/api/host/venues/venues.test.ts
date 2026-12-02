import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDatabase } from '../../../../../tests/support/database'
import { setupFakeServices } from '../../../../../tests/support/services'
import type { CurrentUser } from '@/lib/auth/current-user'
import { POST } from './route'
import { PUT } from './[venueId]/route'

let signedIn: CurrentUser | null = null
vi.mock('@/lib/auth/current-user', () => ({ getCurrentUser: async () => signedIn }))

const prisma = setupTestDatabase()
setupFakeServices()

async function signInAs(role: 'user' | 'host' | 'admin', email = `${role}@example.com`) {
  const account = await prisma.user.create({ data: { email, password: 'x', role } })
  signedIn = { id: account.id, role }
  return account
}

const venueDetails = (overrides: Record<string, unknown> = {}) => ({
  name: 'The Old Mill',
  description: 'Bright converted mill by the river.',
  address: { line1: '1 Mill Lane', line2: 'Floor 2', city: 'Stockport', postcode: 'sk1 1aa' },
  amenities: ['fast_wifi', 'quiet'],
  openingHours: {
    monday: { opensAt: 8, closesAt: 18 },
    tuesday: { opensAt: 8, closesAt: 18 },
    wednesday: { opensAt: 8, closesAt: 18 },
    thursday: { opensAt: 8, closesAt: 18 },
    friday: { opensAt: 9, closesAt: 17 },
    saturday: { opensAt: 10, closesAt: 14 },
    sunday: null,
  },
  ...overrides,
})

const json = (method: string, url: string, body: unknown) =>
  new Request(url, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

const createVenue = (body: unknown) => POST(json('POST', 'http://localhost:3000/api/host/venues', body))

const editVenue = (venueId: string, body: unknown) =>
  PUT(json('PUT', `http://localhost:3000/api/host/venues/${venueId}`, body), {
    params: Promise.resolve({ venueId }),
  })

describe('POST /api/host/venues', () => {
  beforeEach(() => {
    signedIn = null
  })

  it('creates a draft Venue placed on the map from its postcode, with amenities and opening hours', async () => {
    const host = await signInAs('host')

    const response = await createVenue(venueDetails())

    expect(response.status).toBe(201)
    const { venue } = await response.json()
    const stored = await prisma.venue.findUniqueOrThrow({
      where: { id: venue.id },
      include: { openingHours: { orderBy: { dayOfWeek: 'asc' } } },
    })
    expect(stored).toMatchObject({
      hostId: host.id,
      status: 'draft',
      name: 'The Old Mill',
      description: 'Bright converted mill by the river.',
      addressLine1: '1 Mill Lane',
      addressLine2: 'Floor 2',
      city: 'Stockport',
      postcode: 'SK1 1AA',
      localAuthority: 'Stockport',
      latitude: 53.4083,
      longitude: -2.1494,
      amenities: ['fast_wifi', 'quiet'],
    })
    expect(stored.openingHours.map(({ dayOfWeek, opensAt, closesAt }) => [dayOfWeek, opensAt, closesAt])).toEqual([
      [1, 8, 18],
      [2, 8, 18],
      [3, 8, 18],
      [4, 8, 18],
      [5, 9, 17],
      [6, 10, 14],
    ])
  })

  it.each([
    ['M1 1AE', 'Manchester'],
    ['SK11 6DE', 'Cheshire East'],
  ])('accepts a Venue at %s in %s', async (postcode, localAuthority) => {
    await signInAs('host')

    const response = await createVenue(venueDetails({ address: { line1: '1 High St', city: 'Town', postcode } }))

    expect(response.status).toBe(201)
    expect((await prisma.venue.findFirstOrThrow()).localAuthority).toBe(localAuthority)
  })

  it('refuses a Venue outside the Launch region and explains why', async () => {
    await signInAs('host')

    const response = await createVenue(
      venueDetails({ address: { line1: '1 Bridge St', city: 'Warrington', postcode: 'WA1 1UG' } })
    )

    expect(response.status).toBe(422)
    expect(await response.json()).toEqual({
      error:
        'SpaceShare only accepts Venues in Cheshire East, Manchester and Stockport for now. ' +
        'WA1 1UG is in Warrington.',
      field: 'address.postcode',
    })
    expect(await prisma.venue.count()).toBe(0)
  })

  it('refuses a postcode that does not exist', async () => {
    await signInAs('host')

    const response = await createVenue(venueDetails({ address: { line1: '1 Nowhere', city: 'X', postcode: 'ZZ9 9ZZ' } }))

    expect(response.status).toBe(422)
    expect(await response.json()).toMatchObject({ field: 'address.postcode' })
    expect(await prisma.venue.count()).toBe(0)
  })

  it.each([
    ['not on the hour', { opensAt: 8.5, closesAt: 18 }],
    ['closing before opening', { opensAt: 18, closesAt: 9 }],
    ['opening and closing at the same hour', { opensAt: 9, closesAt: 9 }],
    ['past midnight', { opensAt: 9, closesAt: 25 }],
  ])('refuses opening hours %s', async (_, monday) => {
    await signInAs('host')

    const response = await createVenue(venueDetails({ openingHours: { monday } }))

    expect(response.status).toBe(400)
    expect((await response.json()).fields).toHaveProperty(['openingHours.monday'])
    expect(await prisma.venue.count()).toBe(0)
  })

  it('treats days left out of the opening hours as closed', async () => {
    await signInAs('host')

    await createVenue(venueDetails({ openingHours: { saturday: { opensAt: 0, closesAt: 24 } } }))

    const hours = await prisma.openingHours.findMany()
    expect(hours.map(({ dayOfWeek, opensAt, closesAt }) => ({ dayOfWeek, opensAt, closesAt }))).toEqual([
      { dayOfWeek: 6, opensAt: 0, closesAt: 24 },
    ])
  })

  it('refuses a Venue without a name or address', async () => {
    await signInAs('host')

    const response = await createVenue(venueDetails({ name: '  ', address: { line1: '', city: '', postcode: '' } }))

    expect(response.status).toBe(400)
    expect(Object.keys((await response.json()).fields)).toEqual(
      expect.arrayContaining(['name', 'address.line1', 'address.city', 'address.postcode'])
    )
  })

  it('refuses an amenity SpaceShare does not list', async () => {
    await signInAs('host')

    const response = await createVenue(venueDetails({ amenities: ['hot_tub'] }))

    expect(response.status).toBe(400)
  })

  it('refuses an account that is not a Host', async () => {
    await signInAs('user')

    const response = await createVenue(venueDetails())

    expect(response.status).toBe(403)
    expect(await prisma.venue.count()).toBe(0)
  })

  it('refuses a signed-out visitor', async () => {
    const response = await createVenue(venueDetails())

    expect(response.status).toBe(401)
  })
})

describe('PUT /api/host/venues/:venueId', () => {
  beforeEach(() => {
    signedIn = null
  })

  async function draftVenueOf(role: 'host' | 'admin' = 'host', email?: string) {
    const host = await signInAs(role, email)
    const { venue } = await (await createVenue(venueDetails())).json()
    return { host, venueId: venue.id as string }
  }

  it('lets the Host edit their draft Venue, replacing its details, amenities and opening hours', async () => {
    const { venueId } = await draftVenueOf()

    const response = await editVenue(
      venueId,
      venueDetails({
        name: 'The New Mill',
        address: { line1: '2 Market St', city: 'Manchester', postcode: 'M1 1AE' },
        amenities: ['parking', 'phone_booth'],
        openingHours: { sunday: { opensAt: 10, closesAt: 16 } },
      })
    )

    expect(response.status).toBe(200)
    const stored = await prisma.venue.findUniqueOrThrow({ where: { id: venueId }, include: { openingHours: true } })
    expect(stored).toMatchObject({
      name: 'The New Mill',
      addressLine1: '2 Market St',
      addressLine2: null,
      postcode: 'M1 1AE',
      localAuthority: 'Manchester',
      latitude: 53.4794,
      amenities: ['parking', 'phone_booth'],
      status: 'draft',
    })
    expect(stored.openingHours).toMatchObject([{ dayOfWeek: 7, opensAt: 10, closesAt: 16 }])
  })

  it('refuses a move outside the Launch region and leaves the Venue as it was', async () => {
    const { venueId } = await draftVenueOf()

    const response = await editVenue(
      venueId,
      venueDetails({ address: { line1: '1 Bridge St', city: 'Warrington', postcode: 'WA1 1UG' } })
    )

    expect(response.status).toBe(422)
    expect((await prisma.venue.findUniqueOrThrow({ where: { id: venueId } })).postcode).toBe('SK1 1AA')
  })

  it('does not let a Host edit another Host’s Venue', async () => {
    const { venueId } = await draftVenueOf('host', 'owner@example.com')
    await signInAs('host', 'intruder@example.com')

    const response = await editVenue(venueId, venueDetails({ name: 'Hijacked' }))

    expect(response.status).toBe(404)
    expect((await prisma.venue.findUniqueOrThrow({ where: { id: venueId } })).name).toBe('The Old Mill')
  })

  it('answers not found for a Venue that does not exist', async () => {
    await signInAs('host')

    const response = await editVenue('venue_missing', venueDetails())

    expect(response.status).toBe(404)
  })

  it('refuses an account that is not a Host', async () => {
    const { venueId } = await draftVenueOf()
    await signInAs('user')

    const response = await editVenue(venueId, venueDetails({ name: 'Hijacked' }))

    expect(response.status).toBe(403)
  })
})
