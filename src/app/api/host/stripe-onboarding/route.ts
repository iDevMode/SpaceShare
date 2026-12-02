import { NextResponse } from 'next/server'
import { accessFor } from '@/lib/auth/access'
import { getCurrentUser } from '@/lib/auth/current-user'
import { startHostOnboarding } from '@/server/host-onboarding'

/**
 * Sends a Host to Stripe-hosted Express onboarding.
 * POST: the Host area's Connect / Continue onboarding button.
 * GET: Stripe's refresh link, used when an onboarding link has expired.
 */
async function handle(req: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Sign in to continue' }, { status: 401 })
  if (accessFor('/host', user.role).kind !== 'allow') {
    return NextResponse.json({ error: 'Only Hosts can connect a Stripe account' }, { status: 403 })
  }

  const { url } = await startHostOnboarding(user.id, new URL(req.url).origin)
  return NextResponse.redirect(url, 303)
}

export { handle as GET, handle as POST }
