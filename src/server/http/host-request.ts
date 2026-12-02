import { NextResponse } from 'next/server'
import type { z } from 'zod'
import { getCurrentUser } from '@/lib/auth/current-user'
import { prisma } from '@/lib/prisma'
import { GeocoderUnavailableError } from '@/server/adapters/real/postcodes-io-geocoder'
import { AddressRejectedError, NotHostsVenueError } from '@/server/venues/host-venues'
import { fieldErrors } from '@/server/venues/venue-input'

type Result<T> = { ok: true; value: T } | { ok: false; response: NextResponse }

/**
 * The signed-in Host's account id, or the response to send instead.
 * Reads the role from the database, not the session, so a Guest who has just
 * become a Host can use the Host routes before their session refreshes.
 */
export async function requireHost(): Promise<Result<string>> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, response: NextResponse.json({ error: 'Sign in to continue' }, { status: 401 }) }
  const account = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } })
  if (account?.role !== 'host' && account?.role !== 'admin') {
    return { ok: false, response: NextResponse.json({ error: 'Become a Host to list a Venue' }, { status: 403 }) }
  }
  return { ok: true, value: user.id }
}

/** Parses a JSON body with the schema, or the 400 response listing what's wrong with each field. */
export async function parseBody<S extends z.ZodTypeAny>(req: Request, schema: S): Promise<Result<z.infer<S>>> {
  const body = await req.json().catch(() => undefined)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error)
    return { ok: false, response: NextResponse.json({ error: 'Check the highlighted fields', fields }, { status: 400 }) }
  }
  return { ok: true, value: parsed.data }
}

/** Turns the Venue service's expected failures into responses; anything else is rethrown. */
export function venueErrorResponse(error: unknown): NextResponse {
  if (error instanceof NotHostsVenueError) {
    return NextResponse.json({ error: error.message }, { status: 404 })
  }
  if (error instanceof AddressRejectedError) {
    return NextResponse.json({ error: error.message, field: error.field }, { status: 422 })
  }
  if (error instanceof GeocoderUnavailableError) {
    return NextResponse.json(
      { error: "We couldn't check that address just now. Please try again in a minute." },
      { status: 503 }
    )
  }
  throw error
}
