import { describe, expect, it } from 'vitest'
import { GeocoderUnavailableError, PostcodesIoGeocoder } from './postcodes-io-geocoder'

// Offline: postcodes.io's response shape is stubbed, so this runs without network.
function geocoderAnswering(status: number, body: unknown) {
  const calls: string[] = []
  const geocoder = new PostcodesIoGeocoder({
    fetch: (async (url: string) => {
      calls.push(url)
      return new Response(JSON.stringify(body), { status })
    }) as unknown as typeof fetch,
  })
  return { geocoder, calls }
}

describe('PostcodesIoGeocoder', () => {
  it('returns the location and local authority of a postcode', async () => {
    const { geocoder, calls } = geocoderAnswering(200, {
      status: 200,
      result: { postcode: 'SK1 1AA', latitude: 53.4083, longitude: -2.1494, admin_district: 'Stockport' },
    })

    expect(await geocoder.lookupPostcode('sk1 1aa')).toEqual({
      postcode: 'SK1 1AA',
      latitude: 53.4083,
      longitude: -2.1494,
      localAuthority: 'Stockport',
    })
    expect(calls).toEqual(['https://api.postcodes.io/postcodes/sk11aa'])
  })

  it('returns null for a postcode that does not exist', async () => {
    const { geocoder } = geocoderAnswering(404, { status: 404, error: 'Postcode not found' })
    expect(await geocoder.lookupPostcode('ZZ9 9ZZ')).toBeNull()
  })

  it('returns null without calling out for something that is not shaped like a postcode', async () => {
    const { geocoder, calls } = geocoderAnswering(200, {})
    expect(await geocoder.lookupPostcode('../admin')).toBeNull()
    expect(calls).toHaveLength(0)
  })

  it('reports postcodes.io being down as unavailable, not as an unknown postcode', async () => {
    const { geocoder } = geocoderAnswering(500, { status: 500 })
    await expect(geocoder.lookupPostcode('SK1 1AA')).rejects.toBeInstanceOf(GeocoderUnavailableError)
  })
})
