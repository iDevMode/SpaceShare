/**
 * Turns a UK mobile number as a person types it ("07700 900123",
 * "+44 7700 900123", "447700900123") into +44 form, or null if it isn't one.
 * SpaceShare launches in the UK only, so other countries are refused for now.
 */
export function normaliseUkMobile(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, '')
  const match = /^(?:\+44|0044|44|0)(7\d{9})$/.exec(digits)
  return match ? `+44${match[1]}` : null
}
