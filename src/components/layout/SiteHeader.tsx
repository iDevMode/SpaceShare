'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'
import { GUEST_NAV, isActive } from './nav-items'

/** Desktop header. On small screens only the logo shows; BottomNav takes over. */
export function SiteHeader() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = session?.user?.role
  const canHost = role === 'host' || role === 'admin'
  const initial = (session?.user?.name ?? session?.user?.email ?? '?').charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 md:h-20 md:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {GUEST_NAV.filter((item) => item.label !== 'Profile').map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? 'page' : undefined}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-soft',
                isActive(pathname, item.href) ? 'text-ink' : 'text-mute'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {role === 'admin' && (
            <Link href="/admin" className="rounded-full px-4 py-2 text-sm font-semibold text-ink hover:bg-soft">
              Admin
            </Link>
          )}
          {canHost ? (
            <Link href="/host" className="rounded-full px-4 py-2 text-sm font-semibold text-ink hover:bg-soft">
              Switch to hosting
            </Link>
          ) : (
            <Link href="/become-a-host" className="rounded-full px-4 py-2 text-sm font-semibold text-ink hover:bg-soft">
              Become a Host
            </Link>
          )}
          <Link
            href={session ? '/profile' : '/login'}
            aria-label={session ? 'Profile' : 'Sign in'}
            className="flex items-center gap-2 rounded-full border border-line py-1 pl-3 pr-1 shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="text-sm font-semibold">{session ? 'Profile' : 'Sign in'}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-extrabold text-white">
              {session ? initial : ''}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
