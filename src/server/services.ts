import type { Clock, Email, Payments, PhotoStorage } from '@/server/ports'
import { ResendEmail } from '@/server/adapters/real/resend-email'
import { StripePayments } from '@/server/adapters/real/stripe-payments'
import { SupabasePhotoStorage } from '@/server/adapters/real/supabase-photo-storage'
import { systemClock } from '@/server/adapters/real/system-clock'

/** The ports the booking service depends on. Route handlers get them from `getServices()`. */
export interface Services {
  payments: Payments
  email: Email
  photoStorage: PhotoStorage
  clock: Clock
}

let runtime: Services | undefined
let override: Services | undefined

function createRuntimeServices(): Services {
  return {
    payments: new StripePayments(),
    email: new ResendEmail(),
    photoStorage: new SupabasePhotoStorage(),
    clock: systemClock,
  }
}

export function getServices(): Services {
  if (override) return override
  runtime ??= createRuntimeServices()
  return runtime
}

/** Test-only: swap in fake adapters. Use `setupFakeServices()` from tests/support instead of calling this. */
export function setServicesForTesting(services: Services | undefined) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('setServicesForTesting must not be called in production')
  }
  override = services
}
