import { NextResponse } from 'next/server'
import { parseBody, requireHost, venueErrorResponse } from '@/server/http/host-request'
import { addSpace } from '@/server/venues/host-venues'
import { spaceInput } from '@/server/venues/venue-input'

/** Adds a priced Space to one of the signed-in Host's Venues. */
export async function POST(req: Request, { params }: { params: Promise<{ venueId: string }> }) {
  const host = await requireHost()
  if (!host.ok) return host.response
  const input = await parseBody(req, spaceInput)
  if (!input.ok) return input.response

  try {
    const space = await addSpace(host.value, (await params).venueId, input.value)
    return NextResponse.json({ space: { id: space.id } }, { status: 201 })
  } catch (error) {
    return venueErrorResponse(error)
  }
}
