import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth/current-user'
import { prisma } from '@/lib/prisma'
import { getServices } from '@/server/services'

/**
 * Makes the signed-in account a Host, recording that they agree to the Host
 * terms. Any account can become a Host and stays a Guest too. The client
 * refreshes its session afterwards so the Host area opens.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Sign in to continue' }, { status: 401 })

  const { acceptedHostTerms } = await req.json().catch(() => ({}))
  if (acceptedHostTerms !== true) {
    return NextResponse.json({ error: 'Please agree to the Host terms' }, { status: 400 })
  }

  await prisma.$transaction([
    // Keep the first acceptance time if they've already agreed.
    prisma.user.updateMany({
      where: { id: user.id, hostTermsAcceptedAt: null },
      data: { hostTermsAcceptedAt: getServices().clock.now() },
    }),
    // Admins keep Admin access, which already covers the Host area.
    prisma.user.updateMany({ where: { id: user.id, role: 'user' }, data: { role: 'host' } }),
  ])
  return NextResponse.json({ host: true })
}
