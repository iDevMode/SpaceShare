import type { Email } from '@/server/ports'
import { NotImplementedYetError } from './not-implemented'

/** Resend adapter. Filled in by the email verification / notification tickets. */
export class ResendEmail implements Email {
  async send(): Promise<never> {
    throw new NotImplementedYetError('Email.send', 'the email tickets')
  }
}
