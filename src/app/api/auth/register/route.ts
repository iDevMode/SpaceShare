import { hash } from 'bcrypt'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendVerificationEmail } from '@/server/accounts/email-verification'
import { getServices } from '@/server/services'

export async function POST(req: Request) {
  try {
    const { name, email, password, acceptedGuestTerms } = await req.json()

    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (acceptedGuestTerms !== true) {
      return NextResponse.json(
        { error: 'Please agree to the Guest terms and privacy policy' },
        { status: 400 }
      )
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hash(password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        // Every sign-up is a Guest. Hosts become Hosts later from /become-a-host,
        // agreeing to the Host terms; 'admin' is never granted from sign-up.
        role: 'user',
        guestTermsAcceptedAt: getServices().clock.now()
      }
    })

    await sendVerificationEmail(user)

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    )
  }
}
