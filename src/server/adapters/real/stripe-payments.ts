import type { Payments } from '@/server/ports'
import { NotImplementedYetError } from './not-implemented'

/** Stripe Connect adapter. Filled in by the Host onboarding (#6) and checkout tickets. */
export class StripePayments implements Payments {
  async createHostAccount(): Promise<never> {
    throw new NotImplementedYetError('Payments.createHostAccount', '#6')
  }
  async createHostOnboardingLink(): Promise<never> {
    throw new NotImplementedYetError('Payments.createHostOnboardingLink', '#6')
  }
  async createPayment(): Promise<never> {
    throw new NotImplementedYetError('Payments.createPayment', 'the checkout ticket')
  }
  async cancelPayment(): Promise<never> {
    throw new NotImplementedYetError('Payments.cancelPayment', 'the checkout ticket')
  }
  async refund(): Promise<never> {
    throw new NotImplementedYetError('Payments.refund', 'the Cancellation ticket')
  }
  async payOutToHost(): Promise<never> {
    throw new NotImplementedYetError('Payments.payOutToHost', 'the Payout ticket')
  }
}
