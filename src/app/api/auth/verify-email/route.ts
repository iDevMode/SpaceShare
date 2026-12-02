import { NextResponse } from 'next/server'
import { verifyEmail } from '@/server/accounts/email-verification'

/** The link in the verification email. Sends the person to a page saying how it went. */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const token = url.searchParams.get('token')
  const status = token ? await verifyEmail(token) : 'invalid'

  const destination = new URL('/verify-email', url)
  destination.searchParams.set('status', status)
  return NextResponse.redirect(destination)
}
