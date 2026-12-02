import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getServices } from '@/server/services'
import { isInLaunchRegion, outsideLaunchRegionMessage } from './launch-region'
import { BOOKING_LENGTHS, DAYS, dayOfWeek, type SpaceInput, type VenueInput } from './venue-input'

/** The address can't be accepted: unknown postcode, or outside the Launch region. */
export class AddressRejectedError extends Error {
  readonly field = 'address.postcode'
  constructor(message: string) {
    super(message)
    this.name = 'AddressRejectedError'
  }
}

/** The Venue or Space doesn't exist, or belongs to another Host. Callers answer 404 either way. */
export class NotHostsVenueError extends Error {
  constructor() {
    super('Venue not found')
    this.name = 'NotHostsVenueError'
  }
}

/** Places the address on the map and checks it is in the Launch region. */
async function locate(address: VenueInput['address']) {
  const location = await getServices().geocoder.lookupPostcode(address.postcode)
  if (!location) {
    throw new AddressRejectedError(`We couldn't find the postcode ${address.postcode.toUpperCase()}. Check it and try again.`)
  }
  if (!isInLaunchRegion(location.localAuthority)) {
    throw new AddressRejectedError(outsideLaunchRegionMessage(location.postcode, location.localAuthority))
  }
  return location
}

async function venueData(input: VenueInput) {
  const location = await locate(input.address)
  return {
    name: input.name,
    description: input.description,
    addressLine1: input.address.line1,
    addressLine2: input.address.line2 ?? null,
    city: input.address.city,
    postcode: location.postcode,
    localAuthority: location.localAuthority,
    latitude: location.latitude,
    longitude: location.longitude,
    amenities: input.amenities,
  } satisfies Prisma.VenueUncheckedUpdateInput
}

function openingHoursRows(input: VenueInput) {
  return DAYS.flatMap((day) => {
    const hours = input.openingHours[day]
    return hours ? [{ dayOfWeek: dayOfWeek(day), opensAt: hours.opensAt, closesAt: hours.closesAt }] : []
  })
}

export async function createDraftVenue(hostId: string, input: VenueInput) {
  const data = await venueData(input)
  return prisma.venue.create({
    data: { ...data, hostId, status: 'draft', openingHours: { create: openingHoursRows(input) } },
  })
}

/** The Host's own Venue, or NotHostsVenueError. */
async function assertOwnVenue(hostId: string, venueId: string, tx: Prisma.TransactionClient = prisma) {
  const venue = await tx.venue.findFirst({ where: { id: venueId, hostId }, select: { id: true } })
  if (!venue) throw new NotHostsVenueError()
}

export async function updateDraftVenue(hostId: string, venueId: string, input: VenueInput) {
  await assertOwnVenue(hostId, venueId)
  const data = await venueData(input)
  return prisma.$transaction(async (tx) => {
    await tx.openingHours.deleteMany({ where: { venueId } })
    // hostId in the filter keeps the write to the Host's own Venue even if it changed hands meanwhile.
    const { count } = await tx.venue.updateMany({ where: { id: venueId, hostId }, data })
    if (count === 0) throw new NotHostsVenueError()
    await tx.openingHours.createMany({ data: openingHoursRows(input).map((row) => ({ ...row, venueId })) })
    return tx.venue.findUniqueOrThrow({ where: { id: venueId } })
  })
}

function spaceData(input: SpaceInput) {
  return {
    type: input.type,
    name: input.name,
    description: input.description,
    deskCount: input.type === 'hot_desk' ? input.deskCount : null,
    capacity: input.type === 'hot_desk' ? null : input.capacity,
    minimumNoticeHours: input.minimumNoticeHours,
  }
}

function priceRows(input: SpaceInput) {
  return BOOKING_LENGTHS.flatMap((bookingLength) => {
    const pricePence = input.prices[bookingLength]
    return pricePence === undefined ? [] : [{ bookingLength, pricePence }]
  })
}

export async function addSpace(hostId: string, venueId: string, input: SpaceInput) {
  await assertOwnVenue(hostId, venueId)
  return prisma.space.create({
    data: { ...spaceData(input), venueId, prices: { create: priceRows(input) } },
  })
}

export async function updateSpace(hostId: string, venueId: string, spaceId: string, input: SpaceInput) {
  return prisma.$transaction(async (tx) => {
    const space = await tx.space.findFirst({
      where: { id: spaceId, venueId, venue: { hostId } },
      select: { id: true },
    })
    if (!space) throw new NotHostsVenueError()
    await tx.spacePrice.deleteMany({ where: { spaceId } })
    await tx.spacePrice.createMany({ data: priceRows(input).map((row) => ({ ...row, spaceId })) })
    return tx.space.update({ where: { id: spaceId }, data: spaceData(input) })
  })
}

/** The Host's Venues, newest first, for the Host area. */
export function listHostVenues(hostId: string) {
  return prisma.venue.findMany({
    where: { hostId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { spaces: true } } },
  })
}

/** One of the Host's Venues with its opening hours and priced Spaces, or null if it isn't theirs. */
export function findHostVenue(hostId: string, venueId: string) {
  return prisma.venue.findFirst({
    where: { id: venueId, hostId },
    include: {
      openingHours: { orderBy: { dayOfWeek: 'asc' } },
      spaces: { orderBy: { createdAt: 'asc' }, include: { prices: true } },
    },
  })
}

export type HostVenue = NonNullable<Awaited<ReturnType<typeof findHostVenue>>>
