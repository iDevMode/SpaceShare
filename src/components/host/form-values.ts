import type { HostVenue } from '@/server/venues/host-venues'
import { BOOKING_LENGTHS, DAYS, dayOfWeek } from '@/server/venues/venue-input'
import type { SpaceFormValues } from './SpaceForm'
import type { VenueFormValues } from './VenueForm'

/** A stored Venue as the Venue form's starting values. */
export function venueFormValues(venue: HostVenue): VenueFormValues {
  return {
    name: venue.name,
    description: venue.description,
    address: {
      line1: venue.addressLine1,
      line2: venue.addressLine2 ?? '',
      city: venue.city,
      postcode: venue.postcode,
    },
    amenities: venue.amenities,
    openingHours: Object.fromEntries(
      DAYS.map((day) => {
        const row = venue.openingHours.find((h) => h.dayOfWeek === dayOfWeek(day))
        return [day, row ? { opensAt: row.opensAt, closesAt: row.closesAt } : null]
      })
    ) as VenueFormValues['openingHours'],
  }
}

/** A stored Space as the Space form's starting values. */
export function spaceFormValues(space: HostVenue['spaces'][number]): SpaceFormValues {
  return {
    type: space.type,
    name: space.name,
    description: space.description,
    size: String(space.type === 'hot_desk' ? space.deskCount : space.capacity),
    prices: Object.fromEntries(
      BOOKING_LENGTHS.map((length) => {
        const price = space.prices.find((p) => p.bookingLength === length)
        return [length, price ? (price.pricePence / 100).toFixed(2) : null]
      })
    ) as SpaceFormValues['prices'],
    minimumNoticeHours: space.minimumNoticeHours,
  }
}
