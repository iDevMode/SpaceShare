import { NextResponse } from 'next/server'
import { parseBody, requireHost, venueErrorResponse } from '@/server/http/host-request'
import { updateDraftVenue } from '@/server/venues/host-venues'
import { venueInput } from '@/server/venues/venue-input'

/** Replaces a draft Venue's details, amenities and opening hours. Only its Host may. */
export async function PUT(req: Request, { params }: { params: Promise<{ venueId: string }> }) {
  const host = await requireHost()
  if (!host.ok) return host.response
  const input = await parseBody(req, venueInput)
  if (!input.ok) return input.response

  try {
    const venue = await updateDraftVenue(host.value, (await params).venueId, input.value)
    return NextResponse.json({ venue: { id: venue.id } })
  } catch (error) {
    return venueErrorResponse(error)
  }
}
