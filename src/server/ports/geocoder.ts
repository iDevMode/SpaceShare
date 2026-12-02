/** A UK postcode placed on the map, with the local authority it belongs to. */
export interface PostcodeLocation {
  /** Normalised form, e.g. "SK1 1AA". */
  postcode: string
  latitude: number
  longitude: number
  /** Local authority district, e.g. "Stockport" or "Cheshire East". */
  localAuthority: string
}

/** Geocoding port: looks up UK postcodes (postcodes.io in production). */
export interface Geocoder {
  /** The postcode's location, or null when no such postcode exists. */
  lookupPostcode(postcode: string): Promise<PostcodeLocation | null>
}
