import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { currentAccountId } from '@/lib/auth/session'
import { getServices } from '@/server/services'

/**
 * Records that the signed-in account agrees to the Guest terms and privacy
 * policy. Email/password sign-ups agree on the sign-up form; Google sign-ups
 * agree here, on the welcome page, after their first sign-in.
 */
export async function POST(req: Request) {
  const accountId = await currentAccountId()
  if (!accountId) return NextResponse.json({ error: 'Sign in first' }, { status: 401 })

  const { accepted } = await req.json().catch(() => ({}))
  if (accepted !== true) {
    return NextResponse.json(
      { error: 'Please agree to the Guest terms and privacy policy' },
      { status: 400 }
    )
  }

  // Keep the first acceptance time if they've already agreed.
  await prisma.user.updateMany({
    where: { id: accountId, guestTermsAcceptedAt: null },
    data: { guestTermsAcceptedAt: getServices().clock.now() },
  })
  return NextResponse.json({ accepted: true })
}
