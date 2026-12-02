'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { AMENITIES, DAYS, type AmenityName, type Day } from '@/server/venues/venue-input'
import { FormMessage, FormSection, Field, inputClass, NO_ERRORS, submitJson, type FormErrors } from './form-bits'
import { AMENITY_LABELS, DAY_LABELS, hourLabel } from './labels'

export interface VenueFormValues {
  name: string
  description: string
  address: { line1: string; line2: string; city: string; postcode: string }
  amenities: AmenityName[]
  openingHours: Record<Day, { opensAt: number; closesAt: number } | null>
}

const WEEKDAY = { opensAt: 9, closesAt: 17 }

export const EMPTY_VENUE: VenueFormValues = {
  name: '',
  description: '',
  address: { line1: '', line2: '', city: '', postcode: '' },
  amenities: [],
  openingHours: {
    monday: WEEKDAY,
    tuesday: WEEKDAY,
    wednesday: WEEKDAY,
    thursday: WEEKDAY,
    friday: WEEKDAY,
    saturday: null,
    sunday: null,
  },
}

const HOURS = Array.from({ length: 25 }, (_, h) => h)

/** Creates a draft Venue, or edits one when `venueId` is given. */
export function VenueForm({ venueId, initial = EMPTY_VENUE }: { venueId?: string; initial?: VenueFormValues }) {
  const router = useRouter()
  const [values, setValues] = useState<VenueFormValues>(initial)
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS)
  const [saved, setSaved] = useState('')
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof VenueFormValues>(key: K, value: VenueFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }))
  const setAddress = (key: keyof VenueFormValues['address'], value: string) =>
    setValues((v) => ({ ...v, address: { ...v.address, [key]: value } }))
  const setDay = (day: Day, hours: VenueFormValues['openingHours'][Day]) =>
    setValues((v) => ({ ...v, openingHours: { ...v.openingHours, [day]: hours } }))
  const toggleAmenity = (amenity: AmenityName, on: boolean) =>
    set('amenities', on ? [...values.amenities, amenity] : values.amenities.filter((a) => a !== amenity))

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setSaved('')
    const result = await submitJson(venueId ? `/api/host/venues/${venueId}` : '/api/host/venues', venueId ? 'PUT' : 'POST', {
      ...values,
      address: { ...values.address, line2: values.address.line2 || undefined },
    })
    setBusy(false)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors(NO_ERRORS)
    if (venueId) {
      setSaved('Venue saved.')
      router.refresh()
    } else {
      router.push(`/host/venues/${(result.data.venue as { id: string }).id}`)
    }
  }

  const err = (path: string) => errors.fields[path]

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <FormSection title="About the Venue">
        <Field label="Venue name" error={err('name')}>
          <input
            className={inputClass(!!err('name'))}
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            maxLength={100}
            required
          />
        </Field>
        <Field label="Description" hint="What it’s like to work here." error={err('description')}>
          <textarea
            className={inputClass(!!err('description'))}
            rows={4}
            value={values.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={2000}
          />
        </Field>
      </FormSection>

      <FormSection title="Address">
        <p className="text-sm text-mute">
          SpaceShare is open to Venues in Cheshire East, Manchester and Stockport. We place your Venue on the map from
          its postcode.
        </p>
        <Field label="Address line 1" error={err('address.line1')}>
          <input
            className={inputClass(!!err('address.line1'))}
            value={values.address.line1}
            onChange={(e) => setAddress('line1', e.target.value)}
            autoComplete="address-line1"
            required
          />
        </Field>
        <Field label="Address line 2 (optional)" error={err('address.line2')}>
          <input
            className={inputClass(!!err('address.line2'))}
            value={values.address.line2}
            onChange={(e) => setAddress('line2', e.target.value)}
            autoComplete="address-line2"
          />
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Town or city" error={err('address.city')}>
            <input
              className={inputClass(!!err('address.city'))}
              value={values.address.city}
              onChange={(e) => setAddress('city', e.target.value)}
              autoComplete="address-level2"
              required
            />
          </Field>
          <Field label="Postcode" error={err('address.postcode')}>
            <input
              className={inputClass(!!err('address.postcode'))}
              value={values.address.postcode}
              onChange={(e) => setAddress('postcode', e.target.value)}
              autoComplete="postal-code"
              required
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Amenities">
        <div className="grid grid-cols-2 gap-3">
          {AMENITIES.map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 rounded-control border border-line p-3 text-sm">
              <input
                type="checkbox"
                checked={values.amenities.includes(amenity)}
                onChange={(e) => toggleAmenity(amenity, e.target.checked)}
                className="h-4 w-4"
              />
              {AMENITY_LABELS[amenity]}
            </label>
          ))}
        </div>
      </FormSection>

      <FormSection title="Opening hours">
        <p className="text-sm text-mute">Guests can book only inside these hours. Bookings start on the hour.</p>
        <ul className="divide-y divide-line">
          {DAYS.map((day) => {
            const hours = values.openingHours[day]
            const dayError = err(`openingHours.${day}`)
            return (
              <li key={day} className="py-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex w-36 items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={hours !== null}
                      onChange={(e) => setDay(day, e.target.checked ? WEEKDAY : null)}
                      className="h-4 w-4"
                    />
                    {DAY_LABELS[day]}
                  </label>
                  {hours ? (
                    <div className="flex items-center gap-2 text-sm">
                      <select
                        aria-label={`${DAY_LABELS[day]} opens`}
                        className={inputClass(!!dayError)}
                        value={hours.opensAt}
                        onChange={(e) => setDay(day, { ...hours, opensAt: Number(e.target.value) })}
                      >
                        {HOURS.slice(0, 24).map((h) => (
                          <option key={h} value={h}>
                            {hourLabel(h)}
                          </option>
                        ))}
                      </select>
                      <span aria-hidden="true">to</span>
                      <select
                        aria-label={`${DAY_LABELS[day]} closes`}
                        className={inputClass(!!dayError)}
                        value={hours.closesAt}
                        onChange={(e) => setDay(day, { ...hours, closesAt: Number(e.target.value) })}
                      >
                        {HOURS.slice(1).map((h) => (
                          <option key={h} value={h}>
                            {hourLabel(h)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <span className="text-sm text-mute">Closed</span>
                  )}
                </div>
                {dayError && <p className="mt-1 text-sm text-red-600">{dayError}</p>}
              </li>
            )
          })}
        </ul>
      </FormSection>

      <FormMessage errors={errors} saved={saved} />
      <Button type="submit" disabled={busy} className="w-full md:w-auto">
        {busy ? 'Saving…' : venueId ? 'Save Venue' : 'Create draft Venue'}
      </Button>
    </form>
  )
}
