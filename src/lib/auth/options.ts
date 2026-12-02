import { PrismaAdapter } from '@auth/prisma-adapter'
import { compare } from 'bcrypt'
import { type NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { prisma } from '@/lib/prisma'

/** Facts about an account that the session token carries. */
async function tokenFieldsFor(accountId: string) {
  const account = await prisma.user.findUnique({
    where: { id: accountId },
    select: { role: true, guestTermsAcceptedAt: true },
  })
  return {
    role: account?.role ?? 'user',
    guestTermsAccepted: account?.guestTermsAcceptedAt != null,
  }
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt'
  },
  pages: {
    signIn: '/login',
    // First Google sign-in lands here to agree to the Guest terms.
    newUser: '/welcome'
  },
  providers: [
    // Google accounts are not linked to an existing email/password account with
    // the same address (NextAuth's default). Linking automatically would let
    // whoever registered an unverified address with a password into the account.
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ''
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          }
        })

        // Google-only accounts have no password.
        if (!user?.password) {
          return null
        }

        const isPasswordValid = await compare(credentials.password, user.password)

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      }
    })
  ],
  events: {
    // Google has already confirmed the address, so there's no link to click.
    async linkAccount({ user, account, profile }) {
      const emailVerifiedByGoogle =
        account.provider === 'google' && (profile as { email_verified?: boolean }).email_verified === true
      if (emailVerifiedByGoogle) {
        await prisma.user.updateMany({
          where: { id: user.id, emailVerified: null },
          data: { emailVerified: new Date() }
        })
      }
    }
  },
  callbacks: {
    session: ({ session, token }) => {
      return {
        ...session,
        user: {
          ...session.user,
          id: token.id,
          role: token.role,
          guestTermsAccepted: token.guestTermsAccepted
        }
      }
    },
    jwt: async ({ token, user, trigger }) => {
      if (user) {
        return { ...token, id: user.id, ...(await tokenFieldsFor(user.id)) }
      }
      // The client calls `update()` after the account agrees to the Guest terms.
      if (trigger === 'update' && token.id) {
        return { ...token, ...(await tokenFieldsFor(token.id)) }
      }
      return token
    }
  }
}
