export interface EmailMessage {
  to: string
  subject: string
  html: string
  text: string
}

/** Email port (Resend in production). */
export interface Email {
  send(message: EmailMessage): Promise<{ id: string }>
}
