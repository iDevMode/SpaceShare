import { NextResponse, type NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { accessFor } from './lib/auth/access'

/**
 * Protects the Guest, Host and Admin areas by role.
 * Signed-out visitors go to sign-in; signed-in accounts without the right role
 * go back to Explore.
 */
export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  const decision = accessFor(req.nextUrl.pathname, token ? (token.role ?? 'user') : null)

  if (decision.kind === 'sign-in') {
    const url = new URL('/login', req.url)
    url.searchParams.set('callbackUrl', req.nextUrl.pathname)
    return NextResponse.redirect(url)
  }
  if (decision.kind === 'refuse') {
    return NextResponse.redirect(new URL('/', req.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/host/:path*',
    '/wishlist/:path*',
    '/bookings/:path*',
    '/profile/:path*',
  ],
}
