/**
 * Which areas of the app each kind of account may reach.
 *
 * Kept free of Next.js and NextAuth so the rule is easy to read and test.
 * `src/middleware.ts` applies it to every request.
 */

/**
 * The role stored on an account. Every account can be a Guest; `host` accounts
 * can also reach the Host area; `admin` is SpaceShare staff and can reach
 * everything. (A later ticket replaces `host` with a Host flag on the account,
 * per the v1 spec; this function is the only place that needs to change.)
 */
export type Role = 'user' | 'host' | 'admin'

export type Area = 'guest' | 'host' | 'admin'

export type AccessDecision =
  | { kind: 'allow' }
  | { kind: 'sign-in' }
  | { kind: 'refuse' }

const AREA_PREFIXES: ReadonlyArray<[Area, ReadonlyArray<string>]> = [
  ['admin', ['/admin']],
  ['host', ['/host']],
  ['guest', ['/wishlist', '/bookings', '/profile']],
]

/** The protected area a path belongs to, or null for public pages. */
export function areaFor(pathname: string): Area | null {
  for (const [area, prefixes] of AREA_PREFIXES) {
    if (prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      return area
    }
  }
  return null
}

function canReach(role: Role, area: Area): boolean {
  switch (area) {
    case 'guest':
      return true
    case 'host':
      return role === 'host' || role === 'admin'
    case 'admin':
      return role === 'admin'
  }
}

function asRole(value: unknown): Role {
  return value === 'host' || value === 'admin' ? value : 'user'
}

/**
 * Decide whether a visitor may open a path.
 *
 * @param role the signed-in account's role, or null when signed out
 */
export function accessFor(pathname: string, role: unknown | null): AccessDecision {
  const area = areaFor(pathname)
  if (area === null) return { kind: 'allow' }
  if (role === null || role === undefined) return { kind: 'sign-in' }
  return canReach(asRole(role), area) ? { kind: 'allow' } : { kind: 'refuse' }
}
