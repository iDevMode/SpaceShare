import type { AmenityName, BookingLengthName, Day, SpaceTypeName } from '@/server/venues/venue-input'

export const AMENITY_LABELS: Record<AmenityName, string> = {
  parking: 'Parking',
  fast_wifi: 'Fast Wi-Fi',
  quiet: 'Quiet',
  phone_booth: 'Phone booth',
}

export const DAY_LABELS: Record<Day, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

export const SPACE_TYPE_LABELS: Record<SpaceTypeName, string> = {
  hot_desk: 'Hot desk',
  private_office: 'Private office',
  meeting_room: 'Meeting room',
}

export const BOOKING_LENGTH_LABELS: Record<BookingLengthName, { label: string; hint: string }> = {
  hourly: { label: 'Hourly', hint: 'Price per hour, booked for 1 to 8 hours' },
  half_day: { label: 'Half day', hint: 'Price for any 4 consecutive hours' },
  full_day: { label: 'Full day', hint: 'Price for the whole of that day’s opening hours' },
}

export const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`

/** "£12.50" from 1250 pence. */
export const formatPence = (pence: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100)
