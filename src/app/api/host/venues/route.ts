import { NextResponse } from 'next/server'
import { parseBody, requireHost, venueErrorResponse } from '@/server/http/host-request'
import { createDraftVenue } from '@/server/venues/host-venues'
import { venueInput } from '@/server/venues/venue-input'

/** Creates a draft Venue for the signed-in Host. */
export async function POST(req: Request) {
  const host = await requireHost()
  if (!host.ok) return host.response
  const input = await parseBody(req, venueInput)
  if (!input.ok) return input.response

  try {
    const venue = await createDraftVenue(host.value, input.value)
    return NextResponse.json({ venue: { id: venue.id } }, { status: 201 })
  } catch (error) {
    return venueErrorResponse(error)
  }
}
