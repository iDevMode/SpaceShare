import { Search, Heart, CalendarDays, CircleUserRound, type LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

/**
 * The Guest's main navigation, shared by the desktop header and the mobile
 * bottom nav. There is deliberately no Messages tab (no in-app messaging in v1).
 */
export const GUEST_NAV: ReadonlyArray<NavItem> = [
  { label: 'Explore', href: '/search', icon: Search },
  { label: 'Wishlist', href: '/wishlist', icon: Heart },
  { label: 'Bookings', href: '/bookings', icon: CalendarDays },
  { label: 'Profile', href: '/profile', icon: CircleUserRound },
]

export function isActive(pathname: string, href: string): boolean {
  if (href === '/search') return pathname === '/' || pathname.startsWith('/search')
  return pathname === href || pathname.startsWith(`${href}/`)
}
