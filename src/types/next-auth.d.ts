import type { DefaultSession } from 'next-auth'
import type { Role } from '@/lib/auth/access'

declare module 'next-auth' {
  interface User {
    role?: Role | string
  }
  interface Session {
    user: DefaultSession['user'] & { id?: string; role?: Role | string; guestTermsAccepted?: boolean }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    role?: Role | string
    /** False until the account agrees to the Guest terms (Google sign-ups do this after signing in). */
    guestTermsAccepted?: boolean
  }
}
