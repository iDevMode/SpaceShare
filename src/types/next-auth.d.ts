import type { DefaultSession } from 'next-auth'
import type { Role } from '@/lib/auth/access'

declare module 'next-auth' {
  interface User {
    role?: Role | string
  }
  interface Session {
    user: DefaultSession['user'] & { id?: string; role?: Role | string }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    role?: Role | string
  }
}
