import { Building2 } from 'lucide-react'
import { PlaceholderPage } from '@/components/layout/PlaceholderPage'

export const metadata = { title: 'Hosting · SpaceShare' }

/** Host area. Reachable only by Host accounts (see src/middleware.ts). */
export default function HostPage() {
  return (
    <PlaceholderPage
      title="Hosting"
      icon={Building2}
      description="Your Venues, Spaces, Bookings and Payouts will live here."
    />
  )
}
