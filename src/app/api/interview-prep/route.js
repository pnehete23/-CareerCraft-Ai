import { NextResponse } from 'next/server'
import { aiResumeServices } from '@/lib/ai-services'

export async function POST(request) {
  try {
    const { role, company, experience, skills, userId, isPremium = false } = await request.json()

    // Validate required fields
    if (!role || !company || !experience || !skills || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: role, company, experience, skills, userId' },
        { status: 400 }
      )
    }

    // Validate skills array
    if (!Array.isArray(skills) || skills.length === 0) {
      return NextResponse.json(
        { error: 'Skills must be a non-empty array' },
        { status: 400 }
      )
    }

    console.log(`🎯 Generating interview prep for ${role} at ${company}`)

    // Generate AI-powered interview preparation
    const interviewPrep = await aiResumeServices.generateInterviewPrep(
      role,
      company,
      experience,
      skills,
      userId,
      isPremium
    )

    return NextResponse.json({
      success: true,
      data: interviewPrep,
      meta: {
        role,
        company,
        experience,
        skillsCount: skills.length,
        isPremium,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Interview prep API error:', error)
    
    // Handle specific error types
    if (error.message.includes('Rate limit exceeded')) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please upgrade to premium or try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to generate interview preparation',
        details: error.message,
        fallback: true
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Interview Prep API',
    description: 'Generate role-specific interview questions and answers',
    usage: 'POST with role, company, experience, skills, userId',
    premium: 'Enhanced features available for premium users'
  })
}
