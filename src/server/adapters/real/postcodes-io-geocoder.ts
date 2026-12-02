import type { Geocoder, PostcodeLocation } from '@/server/ports'

interface PostcodesIoResult {
  postcode: string
  latitude: number | null
  longitude: number | null
  admin_district: string | null
}

/** Thrown when postcodes.io can't be reached or answers with an error. */
export class GeocoderUnavailableError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'GeocoderUnavailableError'
  }
}

/**
 * Looks up UK postcodes with postcodes.io (free, no API key, Open Government
 * Licence data). `admin_district` is the local authority we check against the
 * Launch region.
 */
export class PostcodesIoGeocoder implements Geocoder {
  constructor(
    private readonly options: { baseUrl?: string; fetch?: typeof fetch } = {}
  ) {}

  async lookupPostcode(postcode: string): Promise<PostcodeLocation | null> {
    const baseUrl = this.options.baseUrl ?? 'https://api.postcodes.io'
    const doFetch = this.options.fetch ?? fetch
    const compact = postcode.replace(/\s+/g, '')
    if (!/^[A-Za-z0-9]{5,7}$/.test(compact)) return null

    let response: Response
    try {
      response = await doFetch(`${baseUrl}/postcodes/${encodeURIComponent(compact)}`, {
        signal: AbortSignal.timeout(5000),
      })
    } catch (error) {
      throw new GeocoderUnavailableError(`postcodes.io request failed: ${String(error)}`)
    }
    if (response.status === 404) return null
    if (!response.ok) throw new GeocoderUnavailableError(`postcodes.io answered ${response.status}`)

    const { result } = (await response.json()) as { result: PostcodesIoResult }
    // Some newly issued or non-geographic postcodes have no coordinates.
    if (result.latitude === null || result.longitude === null || !result.admin_district) return null
    return {
      postcode: result.postcode,
      latitude: result.latitude,
      longitude: result.longitude,
      localAuthority: result.admin_district,
    }
  }
}
