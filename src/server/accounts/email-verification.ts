import { createHash, randomBytes } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { getServices } from '@/server/services'

/** How long a verification link works for. */
export const VERIFICATION_LINK_LIFETIME_MS = 24 * 60 * 60 * 1000

/** Tokens are stored hashed, so a leaked database row can't be used as a link. */
function hashToken(rawToken: string) {
  return createHash('sha256').update(rawToken).digest('hex')
}

function appUrl() {
  return (process.env.NEXTAUTH_URL ?? 'http://localhost:3000').replace(/\/$/, '')
}

/**
 * Emails the account a one-time link that marks its email address verified.
 * Any earlier links for the same address stop working.
 */
export async function sendVerificationEmail(account: { email: string; name?: string | null }) {
  const { email, clock } = getServices()
  const rawToken = randomBytes(32).toString('base64url')

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier: account.email } }),
    prisma.verificationToken.create({
      data: {
        identifier: account.email,
        token: hashToken(rawToken),
        expires: new Date(clock.now().getTime() + VERIFICATION_LINK_LIFETIME_MS),
      },
    }),
  ])

  const link = `${appUrl()}/api/auth/verify-email?token=${encodeURIComponent(rawToken)}`
  const greeting = account.name ? `Hi ${account.name},` : 'Hi,'

  await email.send({
    to: account.email,
    subject: 'Verify your email for SpaceShare',
    text: `${greeting}\n\nConfirm this is your email address so SpaceShare and Hosts can reach you about your Bookings:\n\n${link}\n\nThe link works for 24 hours. If you didn't create a SpaceShare account, you can ignore this email.`,
    html: `<p>${escapeHtml(greeting)}</p><p>Confirm this is your email address so SpaceShare and Hosts can reach you about your Bookings.</p><p><a href="${link}">Verify my email</a></p><p>The link works for 24 hours. If you didn't create a SpaceShare account, you can ignore this email.</p>`,
  })
}

export type VerifyEmailResult = 'verified' | 'expired' | 'invalid'

/** Uses a verification link. Each link works once. */
export async function verifyEmail(rawToken: string): Promise<VerifyEmailResult> {
  const { clock } = getServices()
  const stored = await prisma.verificationToken.findUnique({ where: { token: hashToken(rawToken) } })
  if (!stored) return 'invalid'

  await prisma.verificationToken.delete({ where: { token: stored.token } })
  if (stored.expires <= clock.now()) return 'expired'

  const { count } = await prisma.user.updateMany({
    where: { email: stored.identifier },
    data: { emailVerified: clock.now() },
  })
  return count === 1 ? 'verified' : 'invalid'
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}
