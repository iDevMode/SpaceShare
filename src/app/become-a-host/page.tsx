import { Building2 } from 'lucide-react'
import { redirect } from 'next/navigation'
import { BecomeHostForm } from '@/components/host/BecomeHostForm'
import { getCurrentUser } from '@/lib/auth/current-user'
import { prisma } from '@/lib/prisma'

export const metadata = { title: 'Become a Host · SpaceShare' }
export const dynamic = 'force-dynamic'

/** Any account can become a Host from here, agreeing to the Host terms. */
export default async function BecomeAHostPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login?callbackUrl=/become-a-host')
  const account = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } })
  if (account?.role === 'host') redirect('/host')

  return (
    <div className="mx-auto max-w-xl px-4 py-8 md:px-8 md:py-12">
      <Building2 className="h-10 w-10 text-brand" strokeWidth={1.6} aria-hidden="true" />
      <h1 className="mt-4 text-[28px] font-semibold md:text-[32px]">Host your space on SpaceShare</h1>
      <p className="mt-3 text-mute">
        List your desks, private offices and meeting rooms and let people nearby book them by the hour or day, confirmed
        instantly. You keep the same account, so you can still book Spaces as a Guest.
      </p>
      <BecomeHostForm />
    </div>
  )
}
