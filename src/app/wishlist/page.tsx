'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Star, Heart } from 'lucide-react'
import { Button } from '@/components/ui/Button'

// Saved Venues still come from mock data and localStorage (shared with the
// search page's hearts, which write the 'favorites' key). A later ticket moves
// the Wishlist to the database so it follows the Guest across devices.
const WISHLIST_STORAGE_KEY = 'favorites'

interface Space {
  id: number
  title: string
  location: string
  type: string
  offer: boolean
  rating: number
  reviews: number
  price: number
  offices: number
  people: string
  imageUrl: string
  partTime: boolean
}

const allSpaces: Space[] = [
  {
    id: 1,
    title: "WorkLife - Manchester",
    location: "Central Business District",
    type: "ALL INCLUSIVE",
    offer: true,
    rating: 4.8,
    reviews: 124,
    price: 780,
    offices: 2,
    people: "2-6",
    imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80",
    partTime: true
  },
  {
    id: 2,
    title: "Un.titled Studio",
    location: "Arts District",
    type: "SELF-MANAGED",
    offer: true,
    rating: 4.6,
    reviews: 89,
    price: 650,
    offices: 2,
    people: "5-10",
    imageUrl: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80",
    partTime: true
  },
]

export default function WishlistPage() {
  const [savedIds, setSavedIds] = useState<number[]>([])

  useEffect(() => {
    const stored = localStorage.getItem(WISHLIST_STORAGE_KEY)
    if (stored) setSavedIds(JSON.parse(stored))
  }, [])

  const spaces = allSpaces.filter((space) => savedIds.includes(space.id))

  const removeFromWishlist = (spaceId: number) => {
    setSavedIds((prev) => {
      const next = prev.filter((id) => id !== spaceId)
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="mb-8 text-[28px] font-semibold md:text-[32px]">Wishlist</h1>

      {spaces.length === 0 ? (
        <div className="rounded-card border border-line p-8 text-center md:p-12">
          <Heart className="mx-auto h-10 w-10 text-mute" strokeWidth={1.6} aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold">Nothing saved yet</p>
          <p className="mx-auto mt-2 max-w-md text-mute">
            Tap the heart on any Venue to save it to your Wishlist.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/search">Explore spaces</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {spaces.map((space) => (
            <div key={space.id} className="group cursor-pointer">
              <div className="relative aspect-[4/3] overflow-hidden rounded-card">
                {space.offer && (
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold shadow">
                    Offer
                  </span>
                )}
                <button
                  aria-label={`Remove ${space.title} from Wishlist`}
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFromWishlist(space.id)
                  }}
                  className="absolute right-3 top-3 z-10 p-1"
                >
                  <Heart className="h-6 w-6 fill-brand text-white" strokeWidth={2} />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element -- mock photos until Venue photos are stored */}
                <img
                  src={space.imageUrl}
                  alt={space.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-3 flex justify-between gap-2 font-semibold">
                <h3 className="truncate">{space.title}</h3>
                <span className="flex shrink-0 items-center gap-1 font-normal">
                  <Star className="h-3.5 w-3.5 fill-ink text-ink" aria-hidden="true" />
                  {space.rating}
                </span>
              </div>
              <p className="text-mute">{space.location}</p>
              <p className="mt-1">
                <span className="font-semibold">£{space.price}</span> month
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
