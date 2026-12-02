import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="SpaceShare home"
      className={cn('flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-brand', className)}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
        <path d="M13 7h6M5 13v6" />
      </svg>
      <span>spaceshare</span>
    </Link>
  )
}
