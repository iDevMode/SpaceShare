import { prisma } from '@/lib/prisma'
import type { PaymentsEvent } from '@/server/ports'
import { getServices } from '@/server/services'

/** Where a Host stands with Stripe Connect Express onboarding. */
export type HostOnboardingStatus = 'not-connected' | 'in-progress' | 'complete'

export function hostOnboardingStatus(host: {
  stripeAccountId: string | null
  stripeOnboardingComplete: boolean
}): HostOnboardingStatus {
  if (!host.stripeAccountId) return 'not-connected'
  return host.stripeOnboardingComplete ? 'complete' : 'in-progress'
}

/**
 * Returns a Stripe-hosted onboarding link for the Host, creating their
 * Express account first if they don't have one yet.
 *
 * @param appUrl the app's origin, used for Stripe's return and refresh links
 */
export async function startHostOnboarding(hostId: string, appUrl: string): Promise<{ url: string }> {
  const { payments } = getServices()
  const host = await prisma.user.findUniqueOrThrow({ where: { id: hostId } })

  let accountId = host.stripeAccountId
  if (!accountId) {
    const created = await payments.createHostAccount({ hostId, email: host.email })
    // Only the first concurrent request stores its account; the rest read it back.
    await prisma.user.updateMany({
      where: { id: hostId, stripeAccountId: null },
      data: { stripeAccountId: created.accountId },
    })
    accountId = (await prisma.user.findUniqueOrThrow({ where: { id: hostId } })).stripeAccountId!
  }

  return payments.createHostOnboardingLink({
    accountId,
    returnUrl: `${appUrl}/host?stripe=return`,
    refreshUrl: `${appUrl}/api/host/stripe-onboarding`,
  })
}

/**
 * Applies a Stripe account.updated event: onboarding is complete while Stripe
 * reports both charges and payouts enabled on the Host's account.
 */
export async function recordHostAccountUpdate(
  event: Extract<PaymentsEvent, { type: 'host-account-updated' }>
): Promise<void> {
  await prisma.user.updateMany({
    where: { stripeAccountId: event.accountId },
    data: { stripeOnboardingComplete: event.chargesEnabled && event.payoutsEnabled },
  })
}
