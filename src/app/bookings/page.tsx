import Link from 'next/link'
import { CalendarDays } from 'lucide-react'
import { PlaceholderPage } from '@/components/layout/PlaceholderPage'
import { Button } from '@/components/ui/Button'

export const metadata = { title: 'Bookings · SpaceShare' }

export default function BookingsPage() {
  return (
    <PlaceholderPage
      title="Bookings"
      icon={CalendarDays}
      description="No Bookings yet. When you book a Space, it shows here with its time, Access instructions and Host contact."
    >
      <Button asChild size="lg">
        <Link href="/search">Find a space</Link>
      </Button>
    </PlaceholderPage>
  )
}
