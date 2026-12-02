import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { currentAccountId } from '@/lib/auth/session'
import { normaliseUkMobile } from '@/server/accounts/mobile'

const profileFields = { name: true, email: true, emailVerified: true, mobile: true } as const

/** The signed-in Guest's profile. */
export async function GET() {
  const accountId = await currentAccountId()
  if (!accountId) return NextResponse.json({ error: 'Sign in first' }, { status: 401 })

  const profile = await prisma.user.findUnique({ where: { id: accountId }, select: profileFields })
  if (!profile) return NextResponse.json({ error: 'Sign in first' }, { status: 401 })
  return NextResponse.json(profile)
}

/** Adds or changes the Guest's mobile number. */
export async function PATCH(req: Request) {
  const accountId = await currentAccountId()
  if (!accountId) return NextResponse.json({ error: 'Sign in first' }, { status: 401 })

  const { mobile } = await req.json().catch(() => ({}))
  const normalised = typeof mobile === 'string' ? normaliseUkMobile(mobile) : null
  if (!normalised) {
    return NextResponse.json(
      { error: 'Enter a UK mobile number, like 07700 900123' },
      { status: 400 }
    )
  }

  const profile = await prisma.user.update({
    where: { id: accountId },
    data: { mobile: normalised },
    select: profileFields,
  })
  return NextResponse.json(profile)
}
