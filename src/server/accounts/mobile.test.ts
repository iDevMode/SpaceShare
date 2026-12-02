import { describe, expect, it } from 'vitest'
import { normaliseUkMobile } from './mobile'

describe('normaliseUkMobile', () => {
  it.each([
    ['07700 900123', '+447700900123'],
    ['+44 7700 900123', '+447700900123'],
    ['447700900123', '+447700900123'],
    ['0044 (7700) 900-123', '+447700900123'],
  ])('accepts %s', (input, expected) => {
    expect(normaliseUkMobile(input)).toBe(expected)
  })

  it.each(['0161 496 0000', '07700 90012', '+1 415 555 0100', 'not a number', ''])('refuses %s', (input) => {
    expect(normaliseUkMobile(input)).toBeNull()
  })
})
