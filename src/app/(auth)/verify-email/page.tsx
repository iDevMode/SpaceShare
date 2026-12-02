import Link from 'next/link'

const MESSAGES = {
  verified: {
    title: 'Email verified',
    body: 'Thanks. SpaceShare and Hosts can now reach you about your Bookings.',
  },
  expired: {
    title: 'That link has expired',
    body: 'Verification links work for 24 hours. Sign in and send a new one from your profile.',
  },
  invalid: {
    title: "That link doesn't work",
    body: 'It may have been used already, or a newer link was sent. Sign in and send a new one from your profile.',
  },
} as const

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const message = MESSAGES[status as keyof typeof MESSAGES] ?? MESSAGES.invalid

  return (
    <div className="space-y-4 text-center">
      <h1 className="text-2xl font-bold tracking-tight">{message.title}</h1>
      <p className="text-sm text-slate-600">{message.body}</p>
      <Link href="/profile" className="inline-block font-medium text-blue-600 hover:underline">
        Go to your profile
      </Link>
    </div>
  )
}
