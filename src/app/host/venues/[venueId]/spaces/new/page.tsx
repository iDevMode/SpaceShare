import { notFound, redirect } from 'next/navigation'
import { HostPageHeader } from '@/components/host/HostPageHeader'
import { SpaceForm } from '@/components/host/SpaceForm'
import { getCurrentUser } from '@/lib/auth/current-user'
import { findHostVenue } from '@/server/venues/host-venues'

export const metadata = { title: 'Add a Space · SpaceShare' }
export const dynamic = 'force-dynamic'

export default async function NewSpacePage({ params }: { params: Promise<{ venueId: string }> }) {
  const { venueId } = await params
  const user = await getCurrentUser()
  if (!user) redirect(`/login?callbackUrl=/host/venues/${venueId}/spaces/new`)
  const venue = await findHostVenue(user.id, venueId)
  if (!venue) notFound()

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <HostPageHeader title="Add a Space" back={{ href: `/host/venues/${venue.id}`, label: venue.name }} />
      <div className="mt-8">
        <SpaceForm venueId={venue.id} />
      </div>
    </div>
  )
}
