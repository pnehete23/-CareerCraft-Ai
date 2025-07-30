import { NextResponse } from 'next/server'
import { authManager } from '@/lib/auth'
import { subscriptionManager } from '@/lib/subscription'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Check if user is authenticated
    const user = await authManager.getCurrentUser()
    if (!user || user.id !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user subscription
    const subscription = await subscriptionManager.getUserSubscription(userId)

    return NextResponse.json({
      success: true,
      subscription
    })
  } catch (error) {
    console.error('Get subscription error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const { planType, paymentId, orderId, signature } = await request.json()

    // Check if user is authenticated
    const user = await authManager.getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Validate required fields
    if (!planType || !paymentId || !orderId || !signature) {
      return NextResponse.json(
        { error: 'Payment details are required' },
        { status: 400 }
      )
    }

    // Create subscription
    const result = await subscriptionManager.createSubscription({
      userId: user.id,
      planType,
      paymentId,
      orderId,
      signature
    })

    if (result.success) {
      // Update user premium status
      await authManager.updateUserPremiumStatus(user.id, true)

      return NextResponse.json({
        success: true,
        subscription: result.subscription,
        message: 'Subscription created successfully'
      })
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Create subscription error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url)
    const subscriptionId = searchParams.get('subscriptionId')

    if (!subscriptionId) {
      return NextResponse.json(
        { error: 'Subscription ID is required' },
        { status: 400 }
      )
    }

    // Check if user is authenticated
    const user = await authManager.getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Cancel subscription
    const result = await subscriptionManager.cancelSubscription(subscriptionId)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Subscription cancelled successfully'
      })
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Cancel subscription error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
