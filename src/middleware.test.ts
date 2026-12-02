import { describe, expect, it, beforeAll } from 'vitest'
import { NextRequest } from 'next/server'
import { encode } from 'next-auth/jwt'
import { middleware } from './middleware'

const SECRET = 'test-secret-for-route-guard'

beforeAll(() => {
  process.env.NEXTAUTH_SECRET = SECRET
})

async function requestAs(
  path: string,
  role?: 'user' | 'host' | 'admin',
  { guestTermsAccepted = true }: { guestTermsAccepted?: boolean } = {}
) {
  const headers = new Headers()
  if (role) {
    const jwt = await encode({
      secret: SECRET,
      token: { sub: `${role}-1`, email: `${role}@example.com`, id: `${role}-1`, role, guestTermsAccepted },
    })
    headers.set('cookie', `next-auth.session-token=${jwt}`)
  }
  return middleware(new NextRequest(`http://localhost:3000${path}`, { headers }))
}

function redirectPath(res: Response) {
  const location = res.headers.get('location')
  return location ? new URL(location).pathname : null
}

describe('Admin area', () => {
  it('refuses a signed-in Guest and sends them back to Explore', async () => {
    const res = await requestAs('/admin', 'user')
    expect(res.status).toBe(307)
    expect(redirectPath(res)).toBe('/')
  })

  it('refuses a Host', async () => {
    const res = await requestAs('/admin/venues', 'host')
    expect(redirectPath(res)).toBe('/')
  })

  it('sends a signed-out visitor to sign in', async () => {
    const res = await requestAs('/admin')
    expect(redirectPath(res)).toBe('/login')
    expect(new URL(res.headers.get('location')!).searchParams.get('callbackUrl')).toBe('/admin')
  })

  it('lets the Admin in', async () => {
    const res = await requestAs('/admin', 'admin')
    expect(res.headers.get('location')).toBeNull()
    expect(res.headers.get('x-middleware-next')).toBe('1')
  })
})

describe('Host area', () => {
  it('refuses an account that is not a Host', async () => {
    expect(redirectPath(await requestAs('/host', 'user'))).toBe('/')
  })

  it('lets a Host and the Admin in', async () => {
    expect((await requestAs('/host', 'host')).headers.get('location')).toBeNull()
    expect((await requestAs('/host', 'admin')).headers.get('location')).toBeNull()
  })
})

describe('Guest area', () => {
  it('sends a signed-out visitor to sign in before seeing their Wishlist', async () => {
    expect(redirectPath(await requestAs('/wishlist'))).toBe('/login')
  })

  it('lets any signed-in account see Wishlist, Bookings and Profile', async () => {
    for (const path of ['/wishlist', '/bookings', '/profile']) {
      expect((await requestAs(path, 'user')).headers.get('location')).toBeNull()
    }
  })

  it('does not treat look-alike paths as protected', async () => {
    expect((await requestAs('/hosting-tips')).headers.get('location')).toBeNull()
  })
})

describe('Guest terms', () => {
  it('asks a signed-in account that has not agreed to the Guest terms to agree first', async () => {
    const res = await requestAs('/bookings', 'user', { guestTermsAccepted: false })
    expect(redirectPath(res)).toBe('/welcome')
    expect(new URL(res.headers.get('location')!).searchParams.get('callbackUrl')).toBe('/bookings')
  })

  it('lets an account that has agreed through', async () => {
    expect((await requestAs('/profile', 'user', { guestTermsAccepted: true })).headers.get('location')).toBeNull()
  })
})
