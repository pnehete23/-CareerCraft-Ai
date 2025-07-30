import { NextResponse } from 'next/server'
import { authManager } from '@/lib/auth'
import { AIResumeServices } from '@/lib/ai-services'

const aiResumeServices = new AIResumeServices()

export async function POST(request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const targetRole = formData.get('targetRole')
    const experience = formData.get('experience')
    const industry = formData.get('industry')

    // Check if user is authenticated
    const user = await authManager.getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Check premium feature access
    const hasAccess = await authManager.checkPremiumFeature('resume_upskilling')
    if (!hasAccess.allowed) {
      return NextResponse.json(
        { error: hasAccess.reason },
        { status: 403 }
      )
    }

    // Validate required fields
    if (!file || !targetRole) {
      return NextResponse.json(
        { error: 'Resume file and target role are required' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Process resume
    const result = await upskillingService.upskillResume({
      fileBuffer: buffer,
      fileName: file.name,
      targetRole,
      experience: experience || 'mid',
      industry: industry || 'technology'
    })

    if (result.success) {
      // Track usage
      await authManager.trackFeatureUsage('resume_enhancement', {
        targetRole,
        experience,
        industry,
        originalScore: result.analysis?.overallScore,
        improvedScore: result.enhancedResume?.score
      })

      return NextResponse.json({
        success: true,
        analysis: result.analysis,
        enhancedResume: result.enhancedResume,
        message: 'Resume upskilled successfully'
      })
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Resume upskilling error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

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

    // Get user's upskilling history from analytics
    const analytics = await authManager.getUserAnalytics()
    const upskillingSessions = analytics.filter(item => item.action === 'resume_enhancement')

    return NextResponse.json({
      success: true,
      sessions: upskillingSessions.map(item => ({
        id: item.id,
        targetRole: item.metadata?.targetRole || 'Unknown Role',
        experience: item.metadata?.experience || 'mid',
        industry: item.metadata?.industry || 'technology',
        originalScore: item.metadata?.originalScore || 0,
        improvedScore: item.metadata?.improvedScore || 0,
        improvement: item.metadata?.improvedScore && item.metadata?.originalScore 
          ? Math.round(((item.metadata.improvedScore - item.metadata.originalScore) / item.metadata.originalScore) * 100)
          : 0,
        createdAt: item.timestamp
      }))
    })
  } catch (error) {
    console.error('Get upskilling history error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
