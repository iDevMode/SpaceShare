/** The local authorities that make up the Launch region (GLOSSARY.md, ADR 0003). */
export const LAUNCH_REGION_AUTHORITIES = ['Cheshire East', 'Manchester', 'Stockport'] as const

export function isInLaunchRegion(localAuthority: string): boolean {
  return (LAUNCH_REGION_AUTHORITIES as readonly string[]).includes(localAuthority)
}

/** What a Host sees when their address is outside the Launch region. */
export function outsideLaunchRegionMessage(postcode: string, localAuthority: string): string {
  return (
    'SpaceShare only accepts Venues in Cheshire East, Manchester and Stockport for now. ' +
    `${postcode} is in ${localAuthority}.`
  )
}
