import { afterEach, beforeEach } from 'vitest'
import { FakeClock, FakeEmail, FakeGeocoder, FakePayments, FakePhotoStorage } from '@/server/adapters/fake'
import { setServicesForTesting } from '@/server/services'

export interface FakeServices {
  payments: FakePayments
  email: FakeEmail
  photoStorage: FakePhotoStorage
  geocoder: FakeGeocoder
  clock: FakeClock
}

/**
 * Call at the top of a test file: every test gets fresh fakes for Payments,
 * Email, Photo storage, Geocoder and Clock. Read them through the returned object,
 * which always points at the current test's fakes.
 */
export function setupFakeServices(): FakeServices {
  const current = {} as FakeServices
  beforeEach(() => {
    Object.assign(current, {
      payments: new FakePayments(),
      email: new FakeEmail(),
      photoStorage: new FakePhotoStorage(),
      geocoder: new FakeGeocoder(),
      clock: new FakeClock(),
    })
    setServicesForTesting(current)
  })
  afterEach(() => setServicesForTesting(undefined))
  return current
}
