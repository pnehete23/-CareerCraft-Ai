import { NextResponse } from 'next/server'
import { authManager } from '@/lib/auth'

export async function POST(request) {
  try {
    const { email, password, fullName, userType } = await request.json()

    // Validate required fields
    if (!email || !password || !fullName) {
      return NextResponse.json(
        { error: 'Email, password, and full name are required' },
        { status: 400 }
      )
    }

    // Sign up user
    const result = await authManager.signUp(email, password, {
      full_name: fullName,
      user_type: userType || 'individual'
    })

    if (result.success) {
      return NextResponse.json({
        success: true,
        user: result.user,
        message: 'Account created successfully'
      })
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
