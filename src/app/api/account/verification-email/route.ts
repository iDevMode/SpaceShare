import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { currentAccountId } from '@/lib/auth/session'
import { sendVerificationEmail } from '@/server/accounts/email-verification'

/** Sends the signed-in account a fresh verification link. */
export async function POST() {
  const accountId = await currentAccountId()
  if (!accountId) return NextResponse.json({ error: 'Sign in first' }, { status: 401 })

  const account = await prisma.user.findUnique({ where: { id: accountId } })
  if (!account) return NextResponse.json({ error: 'Sign in first' }, { status: 401 })
  if (account.emailVerified) {
    return NextResponse.json({ error: 'Your email is already verified' }, { status: 409 })
  }

  await sendVerificationEmail(account)
  return NextResponse.json({ sent: true })
}
