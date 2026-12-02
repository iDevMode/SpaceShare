# SpaceShare

SpaceShare is an on-demand marketplace where people book local workspace by the hour or day, confirmed instantly, the way they'd order a ride. It launches as a mobile-responsive web app in the Launch region.

## Market

**Launch region**:
Cheshire East, Manchester and Stockport. Venues outside it are not accepted in v1.
_Avoid_: North West (too broad)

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
The physical place a Host lists: address, photos, opening hours, amenities and Access instructions. A Venue holds one or more Spaces. It can be submitted for approval only with at least 3 photos, Access instructions, opening hours, one priced Space and the Host's Stripe onboarding complete, and goes live only after an Admin approves it. An Admin can suspend a live Venue.
_Avoid_: Listing, property, location, workspace (for the whole place)

**Space**:
The thing a Guest books inside a Venue, with its own type, price and capacity. Every Booking is for exactly one Space.
_Avoid_: Unit, resource, room (unless it is a Meeting room), listing

**Space type**:
One of **Hot desk**, **Private office** or **Meeting room**. No other types at launch.

**Hot desk**:
A pool of interchangeable desks at a Venue; the Host sets how many, and a Booking takes one desk from the pool, never a numbered desk.

**Private office** / **Meeting room**:
Booked and priced as a whole room, not per person; the Guest states a headcount up to the room's capacity.

**Access instructions**:
The Host's written directions for getting in (door code, reception, key safe), shown to a Guest only once their Booking is confirmed.
_Avoid_: Check-in details, entry info

## Booking

**Booking**:
A Guest's paid, confirmed reservation of one Space for one time slot that starts on the hour and fits inside the Venue's opening hours. There is no pending or request state: a Booking exists only once payment succeeds (Instant book).
_Avoid_: Reservation, request, order, trip

**Instant book**:
The only booking mode: confirmation is immediate on payment, with no Host approval step.
_Avoid_: Request to book

**Booking length**:
One of **Hourly** (1 to 8 consecutive hours), **Half day** (any 4 consecutive hours) or **Full day** (the Venue's whole opening hours that day). The Host chooses which lengths each Space offers and sets a price for each. Weekly and monthly lengths are not offered.

**Minimum notice**:
An optional Host setting for how soon before its start a Space can be booked. Default is none, so Guests can book starting now; the furthest ahead is 60 days.

**Availability**:
When a Space can be booked: the Venue's weekly opening hours, the number of that Space the Host has, minus existing Bookings and any dates the Host has blocked.

**Cancellation**:
A Guest ending a Booking before it starts. Free with a full refund until 24 hours before the start; no refund after that. One rule applies to every Booking.

**Host cancellation**:
A Host ending a confirmed Booking. The Guest is refunded in full automatically and the Admin can see it; no Host penalty in v1.

**Wishlist**:
A Guest's saved Venues to come back to.
_Avoid_: Favourites, saved list

**Review**:
A Guest's 1 to 5 star rating and comment on a Space: one per Booking, open for 14 days after it ends, shown on the Space with its average rating. Hosts do not review Guests.

## Money

**Price**:
The amount in pounds a Host sets for a Booking length on a Space. It is the final amount the Guest pays, including any VAT, which is the Host's responsibility.

**Commission**:
The share of each Booking's price that SpaceShare keeps: 15%, charged to the Host. Guests pay no service fee.
_Avoid_: Fee, cut, service charge

**Launch offer**:
0% Commission on each Host's first 10 Bookings, counted across all of that Host's Venues.

**Payout**:
Money sent to a Host for a Booking, net of Commission, via Stripe Connect Express, after that Booking ends. A Host can't publish a Venue until their Stripe onboarding is complete.
