import { Building2, CheckCircle2, CreditCard } from 'lucide-react'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { getCurrentUser } from '@/lib/auth/current-user'
import { prisma } from '@/lib/prisma'
import { hostOnboardingStatus, type HostOnboardingStatus } from '@/server/host-onboarding'

export const metadata = { title: 'Hosting · SpaceShare' }
export const dynamic = 'force-dynamic'

const COPY: Record<HostOnboardingStatus, { heading: string; body: string; action?: string }> = {
  'not-connected': {
    heading: 'Connect Stripe to get paid',
    body: 'SpaceShare pays you through Stripe. Connect a Stripe Express account before you submit a Venue.',
    action: 'Connect with Stripe',
  },
  'in-progress': {
    heading: 'Finish your Stripe onboarding',
    body: 'Stripe still needs some details before you can take Bookings. Pick up where you left off.',
    action: 'Continue onboarding',
  },
  complete: {
    heading: 'Stripe connected',
    body: 'Your Stripe account is ready to receive Payouts.',
  },
}

/** Host area. Reachable only by Host accounts (see src/middleware.ts). */
export default async function HostPage({
  searchParams,
}: {
  searchParams: Promise<{ stripe?: string }>
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/login?callbackUrl=/host')
  const host = await prisma.user.findUniqueOrThrow({ where: { id: user.id } })
  const status = hostOnboardingStatus(host)
  const copy = COPY[status]
  const justReturned = (await searchParams).stripe === 'return'

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="text-[28px] font-semibold md:text-[32px]">Hosting</h1>

      <section
        aria-labelledby="stripe-heading"
        className="mt-8 flex flex-col gap-4 rounded-card border border-line p-6 md:flex-row md:items-center md:justify-between md:p-8"
      >
        <div className="flex gap-4">
          {status === 'complete' ? (
            <CheckCircle2 className="h-8 w-8 shrink-0 text-brand" strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <CreditCard className="h-8 w-8 shrink-0 text-mute" strokeWidth={1.6} aria-hidden="true" />
          )}
          <div>
            <h2 id="stripe-heading" className="text-lg font-semibold">
              {copy.heading}
            </h2>
            <p className="mt-1 max-w-xl text-mute">{copy.body}</p>
            {justReturned && status === 'in-progress' && (
              <p className="mt-2 text-sm text-mute" role="status">
                Thanks. Stripe may take a moment to confirm your details; refresh this page shortly.
              </p>
            )}
          </div>
        </div>
        {copy.action && (
          <form action="/api/host/stripe-onboarding" method="post">
            <Button type="submit">{copy.action}</Button>
          </form>
        )}
      </section>

      <div className="mt-8 rounded-card border border-line p-8 text-center md:p-12">
        <Building2 className="mx-auto h-10 w-10 text-mute" strokeWidth={1.6} aria-hidden="true" />
        <p className="mx-auto mt-4 max-w-md text-mute">Your Venues, Spaces, Bookings and Payouts will live here.</p>
      </div>
    </div>
  )
}
