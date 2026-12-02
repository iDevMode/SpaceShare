'use client'

import { Loader } from '@googlemaps/js-api-loader'
import { useEffect, useRef, useState } from 'react'

/** A small map with a pin where the Venue is, placed from its postcode. */
export function VenueLocationMap({ latitude, longitude, label }: { latitude: number; longitude: number; label: string }) {
  const mapRef = useRef<HTMLDivElement>(null)
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!apiKey) return
    let cancelled = false
    new Loader({ apiKey, version: 'weekly' })
      .load()
      .then(() => {
        if (cancelled || !mapRef.current) return
        const position = { lat: latitude, lng: longitude }
        const map = new google.maps.Map(mapRef.current, {
          center: position,
          zoom: 15,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        })
        new google.maps.Marker({ position, map, title: label })
      })
      .catch(() => setFailed(true))
    return () => {
      cancelled = true
    }
  }, [apiKey, latitude, longitude, label])

  if (!apiKey || failed) {
    return (
      <div className="grid h-48 place-items-center rounded-card bg-soft p-4 text-center text-sm text-mute">
        Map unavailable. Pinned at {latitude.toFixed(4)}, {longitude.toFixed(4)}.
      </div>
    )
  }
  return <div ref={mapRef} role="img" aria-label={`Map showing ${label}`} className="h-48 rounded-card md:h-64" />
}
