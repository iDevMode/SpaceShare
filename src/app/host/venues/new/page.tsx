import { HostPageHeader } from '@/components/host/HostPageHeader'
import { VenueForm } from '@/components/host/VenueForm'

export const metadata = { title: 'New Venue · SpaceShare' }

export default function NewVenuePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <HostPageHeader title="New Venue" back={{ href: '/host', label: 'Hosting' }} />
      <p className="mt-2 text-mute">Start with the basics. You’ll add Spaces and their Prices next.</p>
      <div className="mt-8">
        <VenueForm />
      </div>
    </div>
  )
}
