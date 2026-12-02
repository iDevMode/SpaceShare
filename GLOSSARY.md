# SpaceShare

SpaceShare is an on-demand marketplace where people book local workspace by the hour or day, confirmed instantly, the way they'd order a ride. It launches as a mobile-responsive web app in one region of North West England.

## People

**Guest**:
An account holder making or holding a Booking. At launch, Guests are individuals booking for themselves (self-employed or hybrid workers), not employers buying for staff.
_Avoid_: Customer, member, renter, user (when the booking role is meant)

**Host**:
An account holder who lists one or more Venues and is paid for Bookings. Any account can become a Host; the same account can also be a Guest.
_Avoid_: Owner, operator, landlord, partner

**Admin**:
A SpaceShare staff member who approves Venues before they go live and can see all Bookings.

## Places

**Venue**:
The physical place a Host lists: address, photos, opening hours, amenities and Access instructions. A Venue holds one or more Spaces. It goes live only after an Admin approves it.
_Avoid_: Listing, property, location, workspace (for the whole place)

**Space**:
The thing a Guest books inside a Venue, with its own type, price and capacity. Every Booking is for exactly one Space.
_Avoid_: Unit, resource, room (unless it is a Meeting room), listing

**Space type**:
One of **Hot desk**, **Private office** or **Meeting room**. No other types at launch.

**Access instructions**:
The Host's written directions for getting in (door code, reception, key safe), shown to a Guest only once their Booking is confirmed.
_Avoid_: Check-in details, entry info

## Booking

**Booking**:
A Guest's paid, confirmed reservation of one Space for one time slot. There is no pending or request state: a Booking exists only once payment succeeds (Instant book).
_Avoid_: Reservation, request, order, trip

**Instant book**:
The only booking mode: confirmation is immediate on payment, with no Host approval step.
_Avoid_: Request to book

**Booking length**:
One of **Hourly**, **Half day** or **Full day**. Weekly and monthly lengths are not offered.

**Availability**:
When a Space can be booked: the Venue's weekly opening hours, the number of that Space the Host has, minus existing Bookings and any dates the Host has blocked.

**Cancellation**:
A Guest ending a Booking before it starts. Free with a full refund until 24 hours before the start; no refund after that. One rule applies to every Booking.

**Review**:
A Guest's rating and comment on a Space, left after their Booking ends. Hosts do not review Guests.

## Money

**Commission**:
The share of each Booking's price that SpaceShare keeps: 15%, charged to the Host. Guests pay no service fee.
_Avoid_: Fee, cut, service charge

**Launch offer**:
0% Commission on each Host's first 10 Bookings.

**Payout**:
Money transferred to a Host for their Bookings, net of Commission, via Stripe Connect.
