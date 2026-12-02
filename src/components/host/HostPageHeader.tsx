import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'

export function HostPageHeader({ title, back }: { title: string; back: { href: string; label: string } }) {
  return (
    <div>
      <Link href={back.href} className="inline-flex items-center gap-1 text-sm font-semibold text-mute hover:text-ink">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        {back.label}
      </Link>
      <h1 className="mt-3 text-[28px] font-semibold md:text-[32px]">{title}</h1>
    </div>
  )
}
