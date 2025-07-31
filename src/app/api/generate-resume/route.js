import { NextResponse } from 'next/server'
import { claude } from '@/lib/claude'

export async function POST(request) {
  try {
    const { userData, jobDescription } = await request.json()
    
    if (!userData) {
      return NextResponse.json(
        { error: 'User data is required' },
        { status: 400 }
      )
    }

    // Check if Claude is available
    if (!claude) {
      return NextResponse.json(
        { error: 'Claude API is not configured' },
        { status: 503 }
      )
    }

    // Call Claude API
    const completion = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 3000,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: `Generate a professional resume in HTML format for:
          
User Data: ${JSON.stringify(userData)}
Job Description: ${jobDescription || 'General position'}

Create a clean, modern HTML resume with proper styling that showcases the candidate's qualifications effectively for the Indian job market.`
        }
      ]
    })

    const resumeHTML = completion.content[0].text

    return NextResponse.json({
      success: true,
      resumeHTML,
      message: 'Resume generated successfully'
    })

  } catch (error) {
    console.error('Resume generation error:', error)
    
    if (error.code === 'insufficient_quota') {
      return NextResponse.json(
        { error: 'Claude API quota exceeded. Please check your billing.' },
        { status: 429 }
      )
    }

    if (error.code === 'invalid_api_key') {
      return NextResponse.json(
        { error: 'Invalid Claude API key. Please check your configuration.' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to generate resume' },
      { status: 500 }
    )
  }
}