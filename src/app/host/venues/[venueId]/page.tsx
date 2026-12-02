import { Plus } from 'lucide-react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { HostPageHeader } from '@/components/host/HostPageHeader'
import { venueFormValues } from '@/components/host/form-values'
import { BOOKING_LENGTH_LABELS, formatPence, SPACE_TYPE_LABELS } from '@/components/host/labels'
import { VenueForm } from '@/components/host/VenueForm'
import { VenueLocationMap } from '@/components/host/VenueLocationMap'
import { Button } from '@/components/ui/Button'
import { getCurrentUser } from '@/lib/auth/current-user'
import { findHostVenue } from '@/server/venues/host-venues'
import { BOOKING_LENGTHS } from '@/server/venues/venue-input'

export const metadata = { title: 'Edit Venue · SpaceShare' }
export const dynamic = 'force-dynamic'

export default async function EditVenuePage({ params }: { params: Promise<{ venueId: string }> }) {
  const { venueId } = await params
  const user = await getCurrentUser()
  if (!user) redirect(`/login?callbackUrl=/host/venues/${venueId}`)
  const venue = await findHostVenue(user.id, venueId)
  if (!venue) notFound()

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <HostPageHeader title={venue.name} back={{ href: '/host', label: 'Hosting' }} />
      <p className="mt-2">
        <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide">Draft</span>
      </p>

      <section aria-labelledby="spaces-heading" className="mt-8 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="spaces-heading" className="text-xl font-semibold">
            Spaces
          </h2>
          <Button asChild size="sm" variant="outline">
            <Link href={`/host/venues/${venue.id}/spaces/new`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add a Space
            </Link>
          </Button>
        </div>
        {venue.spaces.length === 0 ? (
          <p className="rounded-card border border-dashed border-line p-6 text-center text-mute">
            Add at least one Space with a Price so Guests have something to book.
          </p>
        ) : (
          <ul className="divide-y divide-line rounded-card border border-line">
            {venue.spaces.map((space) => (
              <li key={space.id}>
                <Link
                  href={`/host/venues/${venue.id}/spaces/${space.id}`}
                  className="flex flex-col gap-1 p-4 hover:bg-soft md:flex-row md:items-center md:justify-between"
                >
                  <span>
                    <span className="font-semibold">{space.name}</span>
                    <span className="block text-sm text-mute">
                      {SPACE_TYPE_LABELS[space.type]} ·{' '}
                      {space.type === 'hot_desk' ? `${space.deskCount} desks` : `up to ${space.capacity} people`}
                    </span>
                  </span>
                  <span className="text-sm">
                    {BOOKING_LENGTHS.flatMap((length) => {
                      const price = space.prices.find((p) => p.bookingLength === length)
                      return price
                        ? [`${BOOKING_LENGTH_LABELS[length].label} ${formatPence(price.pricePence)}${length === 'hourly' ? '/hr' : ''}`]
                        : []
                    }).join(' · ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="location-heading" className="mt-10 space-y-3">
        <h2 id="location-heading" className="text-xl font-semibold">
          Location
        </h2>
        <VenueLocationMap latitude={venue.latitude} longitude={venue.longitude} label={venue.name} />
        <p className="text-sm text-mute">
          {[venue.addressLine1, venue.addressLine2, venue.city, venue.postcode].filter(Boolean).join(', ')} ·{' '}
          {venue.localAuthority}
        </p>
      </section>

      <section aria-labelledby="details-heading" className="mt-10">
        <h2 id="details-heading" className="mb-6 text-xl font-semibold">
          Venue details
        </h2>
        <VenueForm venueId={venue.id} initial={venueFormValues(venue)} />
      </section>
    </div>
  )
}
