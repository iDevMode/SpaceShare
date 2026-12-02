'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { GUEST_TERMS_TICKED_KEY, GuestTermsCheckbox } from '@/components/auth/GuestTermsCheckbox'

/** Only follow same-site paths, never another site. */
function safeCallback(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

function Welcome() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = safeCallback(searchParams.get('callbackUrl'))
  const { data: session, status, update } = useSession()
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem(GUEST_TERMS_TICKED_KEY)) setAgreed(true)
  }, [])

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login')
    if (session?.user?.guestTermsAccepted) router.replace(callbackUrl)
  }, [status, session, callbackUrl, router])

  async function onContinue() {
    setIsLoading(true)
    setError('')
    const response = await fetch('/api/account/guest-terms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ accepted: agreed }),
    })
    if (!response.ok) {
      setIsLoading(false)
      setError((await response.json()).error ?? 'Something went wrong')
      return
    }
    sessionStorage.removeItem(GUEST_TERMS_TICKED_KEY)
    await update()
    router.replace(callbackUrl)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome to SpaceShare</h1>
        <p className="text-sm text-slate-600">One last step before you start booking.</p>
      </div>
      <GuestTermsCheckbox checked={agreed} onChange={setAgreed} disabled={isLoading} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button
        type="button"
        onClick={onContinue}
        disabled={!agreed || isLoading || status !== 'authenticated'}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? 'Saving...' : 'Continue'}
      </button>
    </div>
  )
}

export default function WelcomePage() {
  return (
    <Suspense>
      <Welcome />
    </Suspense>
  )
}
