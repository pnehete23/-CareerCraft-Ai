import { NextResponse } from 'next/server'
import { aiResumeServices } from '@/lib/ai-services'

export async function POST(request) {
  try {
    const { currentRole, targetRole, timeline, preferences, userId, isPremium = false } = await request.json()

    // Validate required fields
    if (!currentRole || !targetRole || !timeline || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: currentRole, targetRole, timeline, userId' },
        { status: 400 }
      )
    }

    // Validate timeline
    if (typeof timeline !== 'number' || timeline < 1 || timeline > 10) {
      return NextResponse.json(
        { error: 'Timeline must be a number between 1 and 10 years' },
        { status: 400 }
      )
    }

    console.log(`🚀 Optimizing career path from ${currentRole} to ${targetRole} over ${timeline} years`)

    // Generate AI-powered career path optimization
    const careerPath = await aiResumeServices.optimizeCareerPath(
      currentRole,
      targetRole,
      timeline,
      preferences || {},
      userId,
      isPremium
    )

    return NextResponse.json({
      success: true,
      data: careerPath,
      meta: {
        currentRole,
        targetRole,
        timeline,
        hasPreferences: !!preferences,
        isPremium,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Career path optimization API error:', error)
    
    if (error.message.includes('Rate limit exceeded')) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please upgrade to premium or try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to optimize career path',
        details: error.message,
        fallback: true
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Career Path Optimizer API',
    description: 'Generate multi-year career progression strategies',
    usage: 'POST with currentRole, targetRole, timeline, preferences, userId',
    premium: 'Detailed roadmaps and salary projections for premium users'
  })
}
