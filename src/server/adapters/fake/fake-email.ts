import type { Email, EmailMessage } from '@/server/ports'

/** Keeps sent emails in memory so tests can check what a person was told. */
export class FakeEmail implements Email {
  readonly sent: (EmailMessage & { id: string })[] = []

  async send(message: EmailMessage) {
    const id = `email_${this.sent.length + 1}`
    this.sent.push({ ...message, id })
    return { id }
  }

  sentTo(address: string) {
    return this.sent.filter((m) => m.to === address)
  }
}
