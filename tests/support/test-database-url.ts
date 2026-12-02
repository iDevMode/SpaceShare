const DEFAULT_TEST_DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5432/spaceshare_test'

/**
 * The test suite wipes its database, so refuse anything that doesn't look
 * like a throwaway test database.
 */
export function resolveTestDatabaseUrl(value: string | undefined): string {
  const url = value || DEFAULT_TEST_DATABASE_URL
  const databaseName = new URL(url).pathname.replace(/^\//, '')
  if (!/test/i.test(databaseName)) {
    throw new Error(
      `TEST_DATABASE_URL must point at a database whose name contains "test" (got "${databaseName}"). ` +
        'The test suite deletes all data in it.'
    )
  }
  return url
}
