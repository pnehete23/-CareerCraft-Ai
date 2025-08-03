import { NextResponse } from 'next/server'
import { claude } from '@/lib/claude'

export async function POST(request) {
  try {
    const requestBody = await request.json()
    console.log('🔥 GENERATE-RESUME API: Request received:', requestBody)
    
    // Extract user data from different possible structures
    let userData = requestBody.userData || requestBody
    
    // Check if userData is valid
    if (!userData) {
      return NextResponse.json(
        { error: 'User data is required' },
        { status: 400 }
      )
    }

    // Normalize userData structure
    const normalizedData = {
      personalInfo: userData.personalInfo || userData.personal || {
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        location: userData.location || ''
      },
      experience: userData.experience || [],
      education: userData.education || [],
      skills: userData.skills || {},
      projects: userData.projects || [],
      achievements: userData.achievements || [],
      jobType: userData.jobType || 'General'
    }

    // Check if we have minimum required data
    if (!normalizedData.personalInfo.name || normalizedData.personalInfo.name.trim() === '') {
      return NextResponse.json(
        { error: 'Name is required to generate resume' },
        { status: 400 }
      )
    }

    console.log('📝 Normalized data:', normalizedData)

    // Check if Claude is available
    if (!claude) {
      return NextResponse.json(
        { error: 'Claude API is not configured' },
        { status: 503 }
      )
    }

    const jobDescription = requestBody.jobDescription || userData.jobDescription || 'General position'

    // Call Claude API
    const completion = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 3000,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: `Generate a professional resume in HTML format for:
          
User Data: ${JSON.stringify(normalizedData)}
Job Description: ${jobDescription}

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
    console.error('❌ Resume generation error:', error)
    
    if (error.status === 401) {
      return NextResponse.json(
        { error: 'Invalid Claude API key. Please check your configuration.' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Resume generation failed',
        details: error.message
      },
      { status: 500 }
    )
  }
}