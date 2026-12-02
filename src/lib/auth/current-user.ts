import { getServerSession } from 'next-auth'
import { authOptions } from './options'

export interface CurrentUser {
  id: string
  role: string
}

/** The signed-in account for this request, or null when signed out. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getServerSession(authOptions)
  const id = session?.user?.id
  if (!id) return null
  return { id, role: session.user.role ?? 'user' }
}
