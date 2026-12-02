import { NextResponse } from 'next/server'
import { parseBody, requireHost, venueErrorResponse } from '@/server/http/host-request'
import { updateSpace } from '@/server/venues/host-venues'
import { spaceInput } from '@/server/venues/venue-input'

/** Replaces a Space's details and the Booking lengths and Prices it offers. Only its Host may. */
export async function PUT(req: Request, { params }: { params: Promise<{ venueId: string; spaceId: string }> }) {
  const host = await requireHost()
  if (!host.ok) return host.response
  const input = await parseBody(req, spaceInput)
  if (!input.ok) return input.response

  try {
    const { venueId, spaceId } = await params
    const space = await updateSpace(host.value, venueId, spaceId, input.value)
    return NextResponse.json({ space: { id: space.id } })
  } catch (error) {
    return venueErrorResponse(error)
  }
}
