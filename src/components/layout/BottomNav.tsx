'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { GUEST_NAV, isActive } from './nav-items'

/** Mobile tab bar: Explore, Wishlist, Bookings, Profile. Hidden from md up. */
export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex justify-around pb-2 pt-2">
        {GUEST_NAV.map(({ label, href, icon: Icon }) => {
          const active = isActive(pathname, href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'grid min-w-16 justify-items-center gap-0.5 px-2 py-1 text-[11px] font-semibold',
                  active ? 'text-brand' : 'text-mute'
                )}
              >
                <Icon className="h-6 w-6" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
