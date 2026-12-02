export const metadata = { title: 'Host terms · SpaceShare' }

/** Placeholder until Phil supplies the wording. */
export default function HostTermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="text-[28px] font-semibold md:text-[32px]">Host terms</h1>
      <p className="mt-4 rounded-card border border-line p-4 text-mute">
        Placeholder text. The final Host terms will be published here before launch.
      </p>
      <div className="mt-6 space-y-4 text-ink">
        <p>These terms cover listing a Venue and its Spaces on SpaceShare as a Host.</p>
        <p>
          Every Booking is Instant book: Guests are confirmed as soon as they pay, with no approval step. SpaceShare
          keeps a 15% Commission on each Booking (0% on your first 10 Bookings) and sends your Payout through Stripe
          after the Booking ends.
        </p>
        <p>
          Your responsibilities for your Venue, VAT on your Prices, Host cancellations and how SpaceShare handles
          disputes will be set out here.
        </p>
      </div>
    </div>
  )
}
