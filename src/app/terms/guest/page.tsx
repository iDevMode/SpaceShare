export const metadata = { title: 'Guest terms · SpaceShare' }

/** Placeholder until Phil supplies the wording. */
export default function GuestTermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="text-[28px] font-semibold md:text-[32px]">Guest terms</h1>
      <p className="mt-4 rounded-card border border-line p-4 text-mute">
        Placeholder text. The final Guest terms will be published here before launch.
      </p>
      <div className="mt-6 space-y-4 text-ink">
        <p>These terms cover booking a Space through SpaceShare as a Guest.</p>
        <p>Every Booking is Instant book: it is confirmed as soon as payment succeeds.</p>
        <p>Cancellation and refund rules, your responsibilities at the Venue, and how SpaceShare handles disputes will be set out here.</p>
      </div>
    </div>
  )
}
