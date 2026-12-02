import { afterAll, beforeEach } from 'vitest'
import { prisma } from '@/lib/prisma'

/** Deletes every row from every application table, keeping the schema. */
export async function resetDatabase() {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = current_schema() AND tablename <> '_prisma_migrations'`
  if (tables.length === 0) return
  const list = tables.map(({ tablename }) => `"${tablename}"`).join(', ')
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`)
}

/**
 * Call at the top of a test file that touches the database: every test starts
 * with empty tables.
 */
export function setupTestDatabase() {
  beforeEach(resetDatabase)
  afterAll(() => prisma.$disconnect())
  return prisma
}
