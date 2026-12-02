import type { Email, EmailMessage } from '@/server/ports'

/**
 * Resend adapter (https://resend.com/docs/api-reference/emails/send-email).
 * Needs RESEND_API_KEY and EMAIL_FROM (e.g. "SpaceShare <hello@spaceshare.co.uk>").
 */
export class ResendEmail implements Email {
  async send(message: EmailMessage): Promise<{ id: string }> {
    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.EMAIL_FROM
    if (!apiKey || !from) {
      throw new Error('RESEND_API_KEY and EMAIL_FROM must be set to send email')
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text }),
    })
    if (!response.ok) {
      throw new Error(`Resend refused the email (${response.status}): ${await response.text()}`)
    }
    const { id } = (await response.json()) as { id: string }
    return { id }
  }
}
