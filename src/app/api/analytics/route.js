import { NextResponse } from 'next/server'
import { authManager } from '@/lib/auth'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    // Check if user is authenticated
    const user = await authManager.getCurrentUser()
    if (!user || (userId && user.id !== userId)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user analytics
    const analytics = await authManager.getUserAnalytics()

    // Calculate stats
    const stats = {
      totalActions: analytics.length,
      resumesCreated: analytics.filter(item => item.action === 'resume_created').length,
      pdfsDownloaded: analytics.filter(item => item.action === 'pdf_downloaded').length,
      coverLettersCreated: analytics.filter(item => item.action === 'cover_letter_created').length,
      resumesUpskilled: analytics.filter(item => item.action === 'resume_enhancement').length,
      signInCount: analytics.filter(item => item.action === 'user_signin').length
    }

    // Get activity timeline (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    const recentActivity = analytics
      .filter(item => new Date(item.timestamp) >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 50)

    // Calculate daily usage for the last 30 days
    const dailyUsage = {}
    recentActivity.forEach(item => {
      const date = new Date(item.timestamp).toDateString()
      dailyUsage[date] = (dailyUsage[date] || 0) + 1
    })

    return NextResponse.json({
      success: true,
      stats,
      recentActivity,
      dailyUsage
    })
  } catch (error) {
    console.error('Get analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const { action, metadata } = await request.json()

    // Check if user is authenticated
    const user = await authManager.getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Validate action
    const allowedActions = [
      'resume_created',
      'pdf_downloaded',
      'cover_letter_created',
      'resume_upload',
      'resume_analysis',
      'resume_enhancement',
      'user_signin',
      'user_signup'
    ]

    if (!action || !allowedActions.includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      )
    }

    // Track feature usage
    const result = await authManager.trackFeatureUsage(action, metadata)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Analytics tracked successfully'
      })
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Track analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
