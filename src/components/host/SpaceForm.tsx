'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { BOOKING_LENGTHS, SPACE_TYPES, type BookingLengthName, type SpaceTypeName } from '@/server/venues/venue-input'
import { Field, FormMessage, FormSection, inputClass, NO_ERRORS, submitJson, type FormErrors } from './form-bits'
import { BOOKING_LENGTH_LABELS, SPACE_TYPE_LABELS } from './labels'

export interface SpaceFormValues {
  type: SpaceTypeName
  name: string
  description: string
  /** Desk count for a Hot desk, capacity otherwise, as typed. */
  size: string
  /** Pounds as typed ("12.50"), or null when the Booking length isn't offered. */
  prices: Record<BookingLengthName, string | null>
  minimumNoticeHours: number
}

export const EMPTY_SPACE: SpaceFormValues = {
  type: 'hot_desk',
  name: '',
  description: '',
  size: '',
  prices: { hourly: '', half_day: null, full_day: '' },
  minimumNoticeHours: 0,
}

const NOTICE_OPTIONS = [0, 1, 2, 4, 8, 12, 24, 48, 72, 168]
const noticeLabel = (h: number) =>
  h === 0 ? 'None: Guests can book to start now' : h === 168 ? '1 week' : h % 24 === 0 ? `${h / 24} day${h > 24 ? 's' : ''}` : `${h} hour${h > 1 ? 's' : ''}`

/** "12.50" to 1250; NaN when it isn't an amount in pounds and pence. */
function toPence(pounds: string): number {
  const cleaned = pounds.trim().replace(/^£/, '')
  return /^\d+(\.\d{1,2})?$/.test(cleaned) ? Math.round(Number(cleaned) * 100) : NaN
}

/** Adds a Space to a Venue, or edits one when `spaceId` is given. */
export function SpaceForm({
  venueId,
  spaceId,
  initial = EMPTY_SPACE,
}: {
  venueId: string
  spaceId?: string
  initial?: SpaceFormValues
}) {
  const router = useRouter()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS)
  const [busy, setBusy] = useState(false)
  const isHotDesk = values.type === 'hot_desk'

  const set = <K extends keyof SpaceFormValues>(key: K, value: SpaceFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }))
  const setPrice = (length: BookingLengthName, value: string | null) =>
    setValues((v) => ({ ...v, prices: { ...v.prices, [length]: value } }))

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    const prices: Partial<Record<BookingLengthName, number>> = {}
    const priceErrors: Record<string, string> = {}
    for (const length of BOOKING_LENGTHS) {
      const typed = values.prices[length]
      if (typed === null) continue
      const pence = toPence(typed)
      if (Number.isNaN(pence)) priceErrors[`prices.${length}`] = 'Enter a Price in pounds, like 12.50'
      else prices[length] = pence
    }
    if (Object.keys(priceErrors).length > 0) {
      setErrors({ message: 'Check the highlighted fields', fields: priceErrors })
      return
    }

    const size = values.size.trim() === '' ? undefined : Number(values.size)
    setBusy(true)
    const result = await submitJson(
      spaceId ? `/api/host/venues/${venueId}/spaces/${spaceId}` : `/api/host/venues/${venueId}/spaces`,
      spaceId ? 'PUT' : 'POST',
      {
        type: values.type,
        name: values.name,
        description: values.description,
        ...(isHotDesk ? { deskCount: size } : { capacity: size }),
        prices,
        minimumNoticeHours: values.minimumNoticeHours,
      }
    )
    setBusy(false)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    router.push(`/host/venues/${venueId}`)
    router.refresh()
  }

  const err = (path: string) => errors.fields[path]
  const sizeError = err(isHotDesk ? 'deskCount' : 'capacity')

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <FormSection title="Space type">
        <div className="grid gap-3 md:grid-cols-3">
          {SPACE_TYPES.map((type) => (
            <label
              key={type}
              className="flex items-center gap-2 rounded-control border border-line p-3 text-sm font-semibold has-[:checked]:border-ink"
            >
              <input
                type="radio"
                name="type"
                value={type}
                checked={values.type === type}
                onChange={() => set('type', type)}
                className="h-4 w-4"
              />
              {SPACE_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
        <Field
          label={isHotDesk ? 'Number of desks' : 'Capacity'}
          hint={
            isHotDesk
              ? 'Guests book one desk from this pool, never a numbered desk.'
              : 'The most people the room holds. It is booked and priced as a whole room.'
          }
          error={sizeError}
        >
          <input
            className={inputClass(!!sizeError)}
            type="number"
            inputMode="numeric"
            min={1}
            value={values.size}
            onChange={(e) => set('size', e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Details">
        <Field label="Space name" hint="For example “Co-working floor” or “Boardroom”." error={err('name')}>
          <input
            className={inputClass(!!err('name'))}
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            maxLength={100}
          />
        </Field>
        <Field label="Description (optional)" error={err('description')}>
          <textarea
            className={inputClass(!!err('description'))}
            rows={3}
            value={values.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={2000}
          />
        </Field>
      </FormSection>

      <FormSection title="Booking lengths and Prices">
        <p className="text-sm text-mute">
          Choose the Booking lengths this Space offers. Prices are in pounds and are what the Guest pays, including any
          VAT.
        </p>
        {err('prices') && <p className="text-sm text-red-600">{err('prices')}</p>}
        <ul className="space-y-3">
          {BOOKING_LENGTHS.map((length) => {
            const offered = values.prices[length] !== null
            const priceError = err(`prices.${length}`)
            return (
              <li key={length} className="rounded-control border border-line p-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={offered}
                      onChange={(e) => setPrice(length, e.target.checked ? '' : null)}
                      className="mt-0.5 h-4 w-4"
                    />
                    <span>
                      <span className="font-semibold">{BOOKING_LENGTH_LABELS[length].label}</span>
                      <span className="block text-mute">{BOOKING_LENGTH_LABELS[length].hint}</span>
                    </span>
                  </label>
                  {offered && (
                    <div className="flex items-center gap-1">
                      <span aria-hidden="true">£</span>
                      <input
                        aria-label={`${BOOKING_LENGTH_LABELS[length].label} Price in pounds`}
                        className={`${inputClass(!!priceError)} w-28`}
                        inputMode="decimal"
                        placeholder="0.00"
                        value={values.prices[length] ?? ''}
                        onChange={(e) => setPrice(length, e.target.value)}
                      />
                    </div>
                  )}
                </div>
                {priceError && <p className="mt-1 text-sm text-red-600">{priceError}</p>}
              </li>
            )
          })}
        </ul>
      </FormSection>

      <FormSection title="Minimum notice">
        <Field label="How soon before it starts can a Guest book?" error={err('minimumNoticeHours')}>
          <select
            className={inputClass(!!err('minimumNoticeHours'))}
            value={values.minimumNoticeHours}
            onChange={(e) => set('minimumNoticeHours', Number(e.target.value))}
          >
            {[...new Set([...NOTICE_OPTIONS, values.minimumNoticeHours])].sort((a, b) => a - b).map((h) => (
              <option key={h} value={h}>
                {noticeLabel(h)}
              </option>
            ))}
          </select>
        </Field>
      </FormSection>

      <FormMessage errors={errors} />
      <Button type="submit" disabled={busy} className="w-full md:w-auto">
        {busy ? 'Saving…' : spaceId ? 'Save Space' : 'Add Space'}
      </Button>
    </form>
  )
}
