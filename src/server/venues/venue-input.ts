import { z } from 'zod'

export const AMENITIES = ['parking', 'fast_wifi', 'quiet', 'phone_booth'] as const
export type AmenityName = (typeof AMENITIES)[number]

export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const
export type Day = (typeof DAYS)[number]

/** ISO day of the week, as stored on OpeningHours: Monday = 1 ... Sunday = 7. */
export const dayOfWeek = (day: Day) => DAYS.indexOf(day) + 1

export const SPACE_TYPES = ['hot_desk', 'private_office', 'meeting_room'] as const
export type SpaceTypeName = (typeof SPACE_TYPES)[number]

export const BOOKING_LENGTHS = ['hourly', 'half_day', 'full_day'] as const
export type BookingLengthName = (typeof BOOKING_LENGTHS)[number]

/** Prices are whole pence: at least £1, at most £10,000. */
export const MIN_PRICE_PENCE = 100
export const MAX_PRICE_PENCE = 1_000_000
/** Minimum notice can be up to a week. */
export const MAX_MINIMUM_NOTICE_HOURS = 168

const text = (label: string, max: number) =>
  z.string({ required_error: `${label} is required` }).trim().min(1, `${label} is required`).max(max, `${label} is too long`)

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, 'Too long')
    .optional()
    .transform((v) => v || undefined)

const ON_THE_HOUR = 'Opening hours must be on the hour'
const WITHIN_THE_DAY = 'Opening hours must be between 00:00 and 24:00'

/** One day's opening hours: whole hours, opening before closing, within the day. */
const dayHours = z
  .object({
    opensAt: z.number().int(ON_THE_HOUR).min(0, WITHIN_THE_DAY).max(23, WITHIN_THE_DAY),
    closesAt: z.number().int(ON_THE_HOUR).min(1, WITHIN_THE_DAY).max(24, WITHIN_THE_DAY),
  })
  .refine((h) => h.closesAt > h.opensAt, 'Closing time must be after opening time')

export const venueInput = z.object({
  name: text('Venue name', 100),
  description: z.string().trim().max(2000, 'Description is too long').default(''),
  address: z.object({
    line1: text('Address', 200),
    line2: optionalText(200),
    city: text('Town or city', 100),
    postcode: text('Postcode', 10),
  }),
  amenities: z
    .array(z.enum(AMENITIES))
    .default([])
    .transform((list) => AMENITIES.filter((a) => list.includes(a))),
  /** Days left out, or set to null, are closed. */
  openingHours: z
    .object(Object.fromEntries(DAYS.map((d) => [d, dayHours.nullish()])) as Record<Day, z.ZodOptional<z.ZodNullable<typeof dayHours>>>)
    .strict()
    .default({}),
})
export type VenueInput = z.infer<typeof venueInput>

const price = z
  .number()
  .int('Enter a Price in whole pence')
  .min(MIN_PRICE_PENCE, 'A Price must be at least £1')
  .max(MAX_PRICE_PENCE, 'A Price must be at most £10,000')

const spaceCommon = {
  name: text('Space name', 100),
  description: z.string().trim().max(2000, 'Description is too long').default(''),
  /** The Price for each Booking length the Space offers; lengths left out are not offered. */
  prices: z
    .object(Object.fromEntries(BOOKING_LENGTHS.map((l) => [l, price.optional()])) as Record<BookingLengthName, z.ZodOptional<typeof price>>)
    .strict()
    .refine((p) => Object.values(p).some((v) => v !== undefined), 'Offer at least one Booking length'),
  minimumNoticeHours: z
    .number()
    .int('Minimum notice must be whole hours')
    .min(0)
    .max(MAX_MINIMUM_NOTICE_HOURS, 'Minimum notice can be at most a week')
    .default(0),
}

const count = (label: string, max: number) =>
  z
    .number({ required_error: `${label} is required`, invalid_type_error: `${label} is required` })
    .int(`${label} must be a whole number`)
    .min(1, `${label} must be at least 1`)
    .max(max, `${label} must be at most ${max}`)

export const spaceInput = z.discriminatedUnion('type', [
  z.object({ type: z.literal('hot_desk'), deskCount: count('Desk count', 500), ...spaceCommon }),
  z.object({ type: z.literal('private_office'), capacity: count('Capacity', 200), ...spaceCommon }),
  z.object({ type: z.literal('meeting_room'), capacity: count('Capacity', 200), ...spaceCommon }),
])
export type SpaceInput = z.infer<typeof spaceInput>

/** Field path ("address.postcode") to the first problem with it, for showing next to form fields. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    // A day's opening hours are one field in the form, so report them per day.
    const path = (issue.path[0] === 'openingHours' ? issue.path.slice(0, 2) : issue.path).join('.') || 'form'
    fields[path] ??= issue.message
  }
  return fields
}
