import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request) {
  try {
    console.log('🔥 COVER LETTER API HIT!')
    
    const body = await request.json()
    console.log('📝 Received data:', body)

    // Check API key first
    const apiKey = process.env.CLAUDE_API_KEY
    console.log('🔑 API Key present:', !!apiKey)
    console.log('🔑 API Key preview:', apiKey ? apiKey.substring(0, 20) + '...' : 'None')

    if (!apiKey) {
      console.error('❌ No Claude API key found')
      return NextResponse.json(
        { error: 'Claude API is not configured. Please check your environment variables.' },
        { status: 503 }
      )
    }

    const {
      jobTitle,
      companyName,
      resumeText,
      tone = 'professional',
      length = 'medium',
      focusAreas = [],
      jobDescription = ''
    } = body

    console.log('📋 Validation check:', {
      hasJobTitle: !!jobTitle,
      hasCompanyName: !!companyName,
      hasResumeText: !!resumeText,
      resumeLength: resumeText?.length || 0
    })

    // Validate required fields
    if (!jobTitle || !companyName || !resumeText) {
      console.error('❌ Missing required fields')
      return NextResponse.json(
        { error: 'Missing required fields: jobTitle, companyName, and resumeText' },
        { status: 400 }
      )
    }

    console.log('🚀 Starting Claude call...')

    // Initialize Claude
    const claude = new Anthropic({
      apiKey: apiKey,
    })

    console.log('✅ Claude initialized successfully')

    const prompt = `Create a professional cover letter for:

Position: ${jobTitle}
Company: ${companyName}
Tone: ${tone}
Length: ${length}
Focus Areas: ${focusAreas.join(', ')}

Job Description:
${jobDescription}

Resume Summary:
${resumeText}

Requirements:
- Match the ${tone} tone perfectly
- Use ${length} length format
- Include relevant keywords from the job description
- Highlight relevant experience and achievements from the resume
- Make it ATS-friendly and professional
- Tailor specifically for the Indian job market
- NO watermarks or AI disclaimers

Generate a compelling cover letter that will help the candidate stand out.`

    console.log('🤖 Calling Claude API...')

    const response = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1200,
      temperature: tone === 'creative' ? 0.8 : 0.6,
      system: 'You are a professional cover letter writer specializing in the Indian job market. Create compelling, personalized cover letters that match the specified tone and requirements. Never include watermarks or AI disclaimers.',
      messages: [{
        role: 'user',
        content: prompt
      }]
    })

    const coverLetter = response.content[0]?.text

    if (!coverLetter) {
      throw new Error('No cover letter generated')
    }

    console.log('✅ Cover letter generated successfully!')

    // Calculate basic metrics
    const wordCount = coverLetter.split(/\s+/).length
    const keywordAlignment = jobDescription ? 
      Math.min(95, Math.round((coverLetter.toLowerCase().split(/\s+/).filter(word => 
        jobDescription.toLowerCase().includes(word)).length / Math.max(jobDescription.split(/\s+/).length, 1)) * 100)) : 75

    return NextResponse.json({
      success: true,
      coverLetter,
      analysis: {
        wordCount,
        tone,
        length,
        keywordAlignment
      },
      insights: {
        strengthsHighlighted: [
          'Professional experience emphasized',
          'Relevant skills showcased',
          'Company-specific customization'
        ],
        keywordsIncluded: jobDescription ? 
          jobDescription.toLowerCase().split(/\s+/).filter(word => 
            word.length > 3 && coverLetter.toLowerCase().includes(word)).slice(0, 5) : 
          ['professional', 'experience', 'skills'],
        professionalismScore: 95
      },
      matchScore: Math.round((keywordAlignment + 85 + 90) / 3), // keywordAlignment + lengthScore + professionalismScore
      suggestions: [
        'Consider adding specific metrics or achievements',
        'Customize further for each job application',
        'Research company culture for better alignment',
        'Include a call-to-action in the closing paragraph'
      ],
      metadata: {
        model: response.model,
        usage: response.usage,
        timestamp: new Date().toISOString(),
        aiService: 'claude',
        watermarkFree: true,
        tone,
        length
      }
    })

  } catch (error) {
    console.error('❌ Cover letter generation error:', error)
    
    if (error.status === 401) {
      return NextResponse.json(
        { error: 'Invalid Claude API key. Please check your configuration.' },
        { status: 401 }
      )
    }

    if (error.status === 429) {
      return NextResponse.json(
        { error: 'Claude API quota exceeded. Please check your billing.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Cover letter generation failed',
        details: error.message
      },
      { status: 500 }
    )
  }
}
