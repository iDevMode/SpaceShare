'use client'

import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const SPACE_TYPES = ['Hot desks', 'Private offices', 'Meeting rooms'] as const

export default function Home() {
  const router = useRouter()

  return (
    <div className="flex min-h-[calc(100vh-9rem)] flex-col items-center justify-center px-4 text-center md:min-h-[calc(100vh-5rem)]">
      <h1 className="mb-4 text-4xl font-semibold md:text-6xl">
        Find a desk <span className="text-brand">near you, now</span>
      </h1>
      <p className="mb-8 max-w-2xl text-lg text-mute">
        Book hot desks, private offices and meeting rooms by the hour or day. Confirmed the moment you pay.
      </p>
      <form
        className="flex w-full max-w-2xl items-center gap-2 rounded-full border border-line bg-surface p-2 pl-6 shadow-[0_3px_12px_rgba(0,0,0,.1)]"
        onSubmit={(e) => {
          e.preventDefault()
          router.push('/search')
        }}
      >
        <label htmlFor="where" className="sr-only">Where</label>
        <input
          id="where"
          type="text"
          placeholder="Where do you want to work?"
          className="min-w-0 flex-1 bg-transparent py-2 text-base placeholder:text-mute focus:outline-none"
        />
        <Button type="submit" className="rounded-full">
          <Search className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          Search
        </Button>
      </form>
      <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
        {SPACE_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => router.push('/search')}
            className="rounded-full border border-line px-4 py-2 font-medium hover:border-ink"
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  )
}
