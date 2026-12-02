import { execSync } from 'node:child_process'

/**
 * Runs once before the whole suite: drops everything in the test database and
 * applies all Prisma migrations, so each run starts from a clean schema.
 */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL
  if (!url) throw new Error('TEST_DATABASE_URL is not set (vitest.config.ts sets it)')

  execSync('npx prisma migrate reset --force --skip-seed --skip-generate', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: url, DIRECT_URL: url },
  })
}
