import { NextResponse } from 'next/server'
import { aiResumeServices } from '@/lib/ai-services'

export async function POST(request) {
  try {
    const { currentSkills, targetRole, targetCompanies, userId, isPremium = false } = await request.json()

    // Validate required fields
    if (!currentSkills || !targetRole || !targetCompanies || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: currentSkills, targetRole, targetCompanies, userId' },
        { status: 400 }
      )
    }

    // Validate arrays
    if (!Array.isArray(currentSkills) || !Array.isArray(targetCompanies)) {
      return NextResponse.json(
        { error: 'currentSkills and targetCompanies must be arrays' },
        { status: 400 }
      )
    }

    console.log(`🔍 Analyzing skill gaps for ${targetRole} at ${targetCompanies.join(', ')}`)

    // Generate AI-powered skill gap analysis
    const skillAnalysis = await aiResumeServices.analyzeSkillGaps(
      currentSkills,
      targetRole,
      targetCompanies,
      userId,
      isPremium
    )

    return NextResponse.json({
      success: true,
      data: skillAnalysis,
      meta: {
        currentSkillsCount: currentSkills.length,
        targetRole,
        targetCompaniesCount: targetCompanies.length,
        isPremium,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Skill gap analysis API error:', error)
    
    if (error.message.includes('Rate limit exceeded')) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please upgrade to premium or try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to analyze skill gaps',
        details: error.message,
        fallback: true
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Skill Gap Analysis API',
    description: 'Identify missing skills for target roles and companies',
    usage: 'POST with currentSkills[], targetRole, targetCompanies[], userId',
    premium: 'Enhanced analysis and personalized learning paths for premium users'
  })
}
