import { NextResponse } from 'next/server'
import { aiResumeServices } from '@/lib/ai-services'

export async function POST(request) {
  try {
    const { role, experience, location, currentSalary, offers, userId, isPremium = false } = await request.json()

    // Validate required fields
    if (!role || !experience || !location || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: role, experience, location, userId' },
        { status: 400 }
      )
    }

    // Validate experience
    if (typeof experience !== 'number' || experience < 0 || experience > 50) {
      return NextResponse.json(
        { error: 'Experience must be a number between 0 and 50 years' },
        { status: 400 }
      )
    }

    console.log(`💰 Generating salary negotiation strategy for ${role} with ${experience} years experience`)

    // Generate AI-powered salary negotiation assistance
    const salaryNegotiation = await aiResumeServices.generateSalaryNegotiation(
      role,
      experience,
      location,
      currentSalary || 0,
      offers || [],
      userId,
      isPremium
    )

    return NextResponse.json({
      success: true,
      data: salaryNegotiation,
      meta: {
        role,
        experience,
        location,
        hasCurrent: !!currentSalary,
        offersCount: offers ? offers.length : 0,
        isPremium,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Salary negotiation API error:', error)
    
    if (error.message.includes('Rate limit exceeded')) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please upgrade to premium or try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to generate salary negotiation strategy',
        details: error.message,
        fallback: true
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Salary Negotiation Assistant API',
    description: 'Generate data-driven compensation negotiation strategies',
    usage: 'POST with role, experience, location, currentSalary, offers[], userId',
    premium: 'Advanced market analysis and negotiation scripts for premium users'
  })
}
