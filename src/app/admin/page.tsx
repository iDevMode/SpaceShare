import { ShieldCheck } from 'lucide-react'
import { PlaceholderPage } from '@/components/layout/PlaceholderPage'

export const metadata = { title: 'Admin · SpaceShare' }

/** Admin area. Reachable only by the Admin (see src/middleware.ts). */
export default function AdminPage() {
  return (
    <PlaceholderPage
      title="Admin"
      icon={ShieldCheck}
      description="Venues pending approval, all Bookings and Host cancellations will live here."
    />
  )
}
