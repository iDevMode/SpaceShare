import { compare } from 'bcrypt'
import { describe, expect, it } from 'vitest'
import { setupTestDatabase } from '../../../../../tests/support/database'
import { POST } from './route'

const prisma = setupTestDatabase()

function register(body: Record<string, unknown>) {
  return POST(
    new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  )
}

const ada = { name: 'Ada Lovelace', email: 'ada@example.com', password: 'correct horse', role: 'user' }

describe('POST /api/auth/register', () => {
  it('creates an account with a hashed password and returns it without the password', async () => {
    const response = await register(ada)

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body).toEqual({ id: expect.any(String), name: ada.name, email: ada.email, role: 'user' })
    expect(body).not.toHaveProperty('password')

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: ada.email } })
    expect(stored.password).not.toBe(ada.password)
    expect(await compare(ada.password, stored.password)).toBe(true)
  })

  it('rejects a second account with the same email', async () => {
    await register(ada)

    const response = await register({ ...ada, name: 'Someone Else' })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'User already exists' })
    expect(await prisma.user.count()).toBe(1)
  })

  it('rejects a request with missing fields', async () => {
    const response = await register({ email: ada.email })

    expect(response.status).toBe(400)
    expect(await prisma.user.count()).toBe(0)
  })

  it('starts every test with an empty database', async () => {
    expect(await prisma.user.count()).toBe(0)
  })
})
