import type { LucideIcon } from 'lucide-react'

/** Holding page for an area whose feature arrives in a later ticket. */
export function PlaceholderPage({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string
  description: string
  icon: LucideIcon
  children?: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="text-[28px] font-semibold md:text-[32px]">{title}</h1>
      <div className="mt-8 rounded-card border border-line p-8 text-center md:p-12">
        <Icon className="mx-auto h-10 w-10 text-mute" strokeWidth={1.6} aria-hidden="true" />
        <p className="mx-auto mt-4 max-w-md text-mute">{description}</p>
        {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
      </div>
    </div>
  )
}
