'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'

export function BecomeHostForm() {
  const router = useRouter()
  const { update } = useSession()
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const response = await fetch('/api/host/become-host', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ acceptedHostTerms: accepted }),
    })
    if (!response.ok) {
      setBusy(false)
      setError((await response.json().catch(() => ({}))).error ?? 'Something went wrong. Please try again.')
      return
    }
    // Refresh the session so it carries the Host role before opening the Host area.
    await update()
    router.push('/host')
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-6 rounded-card border border-line p-6">
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          name="acceptedHostTerms"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          disabled={busy}
          className="mt-0.5 h-4 w-4"
        />
        <span>
          I agree to the{' '}
          <Link href="/terms/host" target="_blank" className="font-semibold text-brand hover:underline">
            Host terms
          </Link>
          , including the 15% Commission SpaceShare keeps on each Booking.
        </span>
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <Button type="submit" disabled={!accepted || busy} className="w-full">
        {busy ? 'Setting up…' : 'Become a Host'}
      </Button>
    </form>
  )
}
