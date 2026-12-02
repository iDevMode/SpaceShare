'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'
import { Button } from '@/components/ui/Button'

interface Profile {
  name: string | null
  email: string
  emailVerified: string | null
  mobile: string | null
}

export default function ProfilePage() {
  const { data: session } = useSession()
  const canHost = session?.user?.role === 'host' || session?.user?.role === 'admin'
  const [profile, setProfile] = useState<Profile | null>(null)
  const [mobile, setMobile] = useState('')
  const [mobileMessage, setMobileMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [savingMobile, setSavingMobile] = useState(false)
  const [verificationMessage, setVerificationMessage] = useState('')

  useEffect(() => {
    fetch('/api/account/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Profile | null) => {
        setProfile(data)
        setMobile(data?.mobile ?? '')
      })
  }, [])

  async function saveMobile(event: React.FormEvent) {
    event.preventDefault()
    setSavingMobile(true)
    setMobileMessage(null)
    const res = await fetch('/api/account/profile', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ mobile }),
    })
    const data = await res.json()
    setSavingMobile(false)
    if (res.ok) {
      setProfile(data)
      setMobile(data.mobile)
      setMobileMessage({ ok: true, text: 'Mobile number saved.' })
    } else {
      setMobileMessage({ ok: false, text: data.error ?? 'Something went wrong' })
    }
  }

  async function resendVerification() {
    const res = await fetch('/api/account/verification-email', { method: 'POST' })
    setVerificationMessage(
      res.ok ? `We've sent a new link to ${profile?.email}.` : ((await res.json()).error ?? 'Something went wrong')
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="text-[28px] font-semibold md:text-[32px]">Profile</h1>

      {!profile ? (
        <p className="mt-8 text-mute">Loading…</p>
      ) : (
        <div className="mt-8 space-y-6">
          <section className="rounded-card border border-line p-6">
            <h2 className="text-lg font-semibold">Email</h2>
            <p className="mt-2 text-ink">{profile.email}</p>
            {profile.emailVerified ? (
              <p className="mt-1 text-sm text-green-700">Verified</p>
            ) : (
              <div className="mt-2 space-y-2">
                <p className="text-sm text-mute">
                  Not verified yet. Click the link we emailed you so Hosts can reach you about your Bookings.
                </p>
                <Button variant="outline" size="sm" onClick={resendVerification}>
                  Send a new link
                </Button>
                {verificationMessage && <p className="text-sm text-mute">{verificationMessage}</p>}
              </div>
            )}
          </section>

          <section className="rounded-card border border-line p-6">
            <h2 className="text-lg font-semibold">Mobile number</h2>
            <p className="mt-1 text-sm text-mute">Hosts use this to contact you on the day of a Booking.</p>
            <form onSubmit={saveMobile} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="tel"
                name="mobile"
                inputMode="tel"
                autoComplete="tel"
                placeholder="07700 900123"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="h-11 flex-1 rounded-control border border-line px-3 text-sm"
                aria-label="Mobile number"
                required
              />
              <Button type="submit" disabled={savingMobile}>
                {savingMobile ? 'Saving…' : profile.mobile ? 'Change' : 'Add'}
              </Button>
            </form>
            {mobileMessage && (
              <p className={`mt-2 text-sm ${mobileMessage.ok ? 'text-green-700' : 'text-red-600'}`}>
                {mobileMessage.text}
              </p>
            )}
          </section>

          <section className="rounded-card border border-line p-6">
            <h2 className="text-lg font-semibold">Hosting</h2>
            <p className="mt-1 text-sm text-mute">
              {canHost
                ? 'Manage your Venues, Spaces and Stripe account.'
                : 'Have spare desks or rooms? List them on SpaceShare from this same account.'}
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href={canHost ? '/host' : '/become-a-host'}>{canHost ? 'Switch to hosting' : 'Become a Host'}</Link>
            </Button>
          </section>
        </div>
      )}

      <div className="mt-8">
        <Button variant="outline" onClick={() => signOut({ callbackUrl: '/' })}>
          Sign out
        </Button>
      </div>
    </div>
  )
}
