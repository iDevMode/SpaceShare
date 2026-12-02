import { notFound, redirect } from 'next/navigation'
import { HostPageHeader } from '@/components/host/HostPageHeader'
import { spaceFormValues } from '@/components/host/form-values'
import { SpaceForm } from '@/components/host/SpaceForm'
import { getCurrentUser } from '@/lib/auth/current-user'
import { findHostVenue } from '@/server/venues/host-venues'

export const metadata = { title: 'Edit Space · SpaceShare' }
export const dynamic = 'force-dynamic'

export default async function EditSpacePage({ params }: { params: Promise<{ venueId: string; spaceId: string }> }) {
  const { venueId, spaceId } = await params
  const user = await getCurrentUser()
  if (!user) redirect(`/login?callbackUrl=/host/venues/${venueId}/spaces/${spaceId}`)
  const venue = await findHostVenue(user.id, venueId)
  const space = venue?.spaces.find((s) => s.id === spaceId)
  if (!venue || !space) notFound()

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <HostPageHeader title={space.name} back={{ href: `/host/venues/${venue.id}`, label: venue.name }} />
      <div className="mt-8">
        <SpaceForm venueId={venue.id} spaceId={space.id} initial={spaceFormValues(space)} />
      </div>
    </div>
  )
}
