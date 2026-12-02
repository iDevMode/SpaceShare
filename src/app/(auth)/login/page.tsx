'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Input } from '@/components/common/Input'
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton'

const SIGN_IN_ERRORS: Record<string, string> = {
  OAuthAccountNotLinked:
    'That email already has a SpaceShare password. Sign in with your email and password instead.',
  OAuthSignin: 'Google sign-in failed. Please try again.',
  OAuthCallback: 'Google sign-in failed. Please try again.',
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/'
  const urlError = searchParams.get('error')
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError('')

    const formData = new FormData(event.currentTarget)
    const response = await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirect: false
    })

    setIsLoading(false)

    if (!response?.error) {
      router.push(callbackUrl)
      router.refresh()
    } else {
      setError('Invalid email or password')
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-slate-600">
          Sign in to your account
        </p>
      </div>
      {searchParams.get('registered') && (
        <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">
          Account created. We&apos;ve emailed you a link to verify your email address. Sign in below.
        </p>
      )}
      {urlError && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {SIGN_IN_ERRORS[urlError] ?? 'Sign-in failed. Please try again.'}
        </p>
      )}
      <GoogleSignInButton callbackUrl={callbackUrl} disabled={isLoading} />
      <div className="flex items-center gap-3 text-xs uppercase text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        or with email
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="name@example.com"
          required
          disabled={isLoading}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          required
          disabled={isLoading}
          error={error}
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          disabled={isLoading}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <div className="text-center text-sm">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-medium text-blue-600 hover:underline">
          Sign up
        </Link>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
