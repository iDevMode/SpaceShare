'use client'

import { signOut, useSession } from 'next-auth/react'
import { CircleUserRound } from 'lucide-react'
import { PlaceholderPage } from '@/components/layout/PlaceholderPage'
import { Button } from '@/components/ui/Button'

export default function ProfilePage() {
  const { data: session } = useSession()

  return (
    <PlaceholderPage
      title="Profile"
      icon={CircleUserRound}
      description={`Signed in as ${session?.user?.email ?? '…'}. Account details, mobile number and hosting settings arrive here soon.`}
    >
      <Button variant="outline" onClick={() => signOut({ callbackUrl: '/' })}>
        Sign out
      </Button>
    </PlaceholderPage>
  )
}
