import path from 'node:path'
import { config as loadDotenv } from 'dotenv'
import { defineConfig } from 'vitest/config'
import { resolveTestDatabaseUrl } from './tests/support/test-database-url'

// Pick up TEST_DATABASE_URL from .env when it isn't already set in the shell.
loadDotenv({ quiet: true })

export default defineConfig(() => {
  const testDatabaseUrl = resolveTestDatabaseUrl(process.env.TEST_DATABASE_URL)

  return {
    resolve: {
      alias: { '@': path.resolve(__dirname, 'src') },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
      globalSetup: ['tests/support/global-setup.ts'],
      // Every test process talks to the throwaway test database, never the dev one.
      env: {
        TEST_DATABASE_URL: testDatabaseUrl,
        DATABASE_URL: testDatabaseUrl,
        DIRECT_URL: testDatabaseUrl,
      },
      // Database tests share one Postgres database, so test files run one at a time.
      fileParallelism: false,
    },
  }
})
