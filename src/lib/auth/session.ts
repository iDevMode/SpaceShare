import { getServerSession } from 'next-auth'
import { authOptions } from './options'

/** The signed-in account's id, or null when signed out. Route tests replace this with vi.mock. */
export async function currentAccountId(): Promise<string | null> {
  const session = await getServerSession(authOptions)
  return session?.user?.id ?? null
}
