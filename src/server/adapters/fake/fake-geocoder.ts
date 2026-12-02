import type { Geocoder, PostcodeLocation } from '@/server/ports'

const compact = (postcode: string) => postcode.replace(/\s+/g, '').toUpperCase()

/** Example postcodes: one per Launch region authority, plus one just outside it (Warrington). */
const KNOWN: PostcodeLocation[] = [
  { postcode: 'SK1 1AA', latitude: 53.4083, longitude: -2.1494, localAuthority: 'Stockport' },
  { postcode: 'M1 1AE', latitude: 53.4794, longitude: -2.2453, localAuthority: 'Manchester' },
  { postcode: 'SK11 6DE', latitude: 53.2587, longitude: -2.1259, localAuthority: 'Cheshire East' },
  { postcode: 'WA1 1UG', latitude: 53.3891, longitude: -2.5916, localAuthority: 'Warrington' },
]

/** Looks postcodes up in an in-memory table. Tests can `add` more. */
export class FakeGeocoder implements Geocoder {
  private readonly postcodes = new Map(KNOWN.map((p) => [compact(p.postcode), p]))

  add(location: PostcodeLocation) {
    this.postcodes.set(compact(location.postcode), location)
  }

  async lookupPostcode(postcode: string) {
    return this.postcodes.get(compact(postcode)) ?? null
  }
}
