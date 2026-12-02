import type { FakeEmail } from '@/server/adapters/fake'

/** The verification link in the latest email sent to an address. */
export function verificationLinkSentTo(email: FakeEmail, address: string): string {
  const messages = email.sentTo(address)
  const latest = messages[messages.length - 1]
  const link = latest?.text.match(/https?:\/\/\S+\/api\/auth\/verify-email\?token=\S+/)?.[0]
  if (!link) throw new Error(`No verification link was emailed to ${address}`)
  return link
}
