import { NextResponse } from 'next/server'
import { aiResumeServices } from '@/lib/ai-services'

export async function POST(request) {
  try {
    const { resumeContent, jobDescription, targetCompany, userId, isPremium = false } = await request.json()

    // Validate required fields
    if (!resumeContent || !jobDescription || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: resumeContent, jobDescription, userId' },
        { status: 400 }
      )
    }

    // Validate content length
    if (resumeContent.length < 100) {
      return NextResponse.json(
        { error: 'Resume content too short (minimum 100 characters)' },
        { status: 400 }
      )
    }

    if (jobDescription.length < 50) {
      return NextResponse.json(
        { error: 'Job description too short (minimum 50 characters)' },
        { status: 400 }
      )
    }

    console.log(`🎯 Maximizing ATS score for ${targetCompany || 'target company'}`)

    // Generate AI-powered ATS optimization
    const atsOptimization = await aiResumeServices.maximizeATSScore(
      resumeContent,
      jobDescription,
      targetCompany || 'General Application',
      userId,
      isPremium
    )

    return NextResponse.json({
      success: true,
      data: atsOptimization,
      meta: {
        resumeLength: resumeContent.length,
        jobDescriptionLength: jobDescription.length,
        targetCompany: targetCompany || 'General',
        isPremium,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('ATS optimization API error:', error)
    
    if (error.message.includes('Rate limit exceeded')) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please upgrade to premium or try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to optimize ATS score',
        details: error.message,
        fallback: true
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI ATS Score Maximizer API',
    description: 'Real-time resume optimization for Applicant Tracking Systems',
    usage: 'POST with resumeContent, jobDescription, targetCompany, userId',
    premium: 'Detailed ATS analysis and keyword optimization for premium users'
  })
}
