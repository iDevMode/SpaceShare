import { describe, expect, it } from 'vitest'
import { resolveTestDatabaseUrl } from './test-database-url'

describe('resolveTestDatabaseUrl', () => {
  it('defaults to a local spaceshare_test database', () => {
    expect(resolveTestDatabaseUrl(undefined)).toBe(
      'postgresql://postgres:postgres@localhost:5432/spaceshare_test'
    )
  })

  it('accepts a database whose name contains "test"', () => {
    const url = 'postgresql://u:p@db.example.com:5432/my_test_db'
    expect(resolveTestDatabaseUrl(url)).toBe(url)
  })

  it('refuses a database that is not a test database, because the suite wipes it', () => {
    expect(() => resolveTestDatabaseUrl('postgresql://u:p@localhost:5432/spaceshare')).toThrow(
      /must point at a database whose name contains "test"/
    )
  })
})
