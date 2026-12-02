import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth/options'

// authOptions lives in src/lib/auth/options.ts: Next.js route files may only
// export route handlers, so it can't be exported from here.
const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
