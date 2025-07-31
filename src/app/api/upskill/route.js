import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request) {
  console.log('🔥 UPSKILL API: Request received')
  
  try {
    console.log('📥 UPSKILL API: Parsing request body...')
    const { resumeText, targetRole, jobDescription } = await request.json()

    console.log('📝 UPSKILL API: Data received:', {
      hasResumeText: !!resumeText,
      resumeTextLength: resumeText?.length || 0,
      targetRole,
      hasJobDescription: !!jobDescription
    })

    // Check API key
    const apiKey = process.env.CLAUDE_API_KEY
    console.log('🔑 UPSKILL API: API key check:', {
      hasKey: !!apiKey,
      keyPrefix: apiKey ? apiKey.substring(0, 10) + '...' : 'None'
    })
    
    if (!apiKey) {
      console.error('❌ UPSKILL API: Claude API key not found')
      return NextResponse.json(
        { error: 'Claude API is not configured. Please check your environment variables.' },
        { status: 503 }
      )
    }

    if (!resumeText || !targetRole) {
      console.error('❌ UPSKILL API: Missing required fields')
      return NextResponse.json(
        { error: 'Resume text and target role are required' },
        { status: 400 }
      )
    }

    console.log('🚀 UPSKILL API: Starting AI upskill analysis...')

    // Initialize Claude
    console.log('🤖 UPSKILL API: Initializing Claude...')
    const claude = new Anthropic({
      apiKey: apiKey,
    })
    console.log('✅ UPSKILL API: Claude initialized successfully')

    const prompt = `Analyze this resume for upskilling opportunities:

RESUME TEXT:
${resumeText}

TARGET ROLE:
${targetRole}

${jobDescription ? `JOB DESCRIPTION:
${jobDescription}` : ''}

Please provide a comprehensive upskilling analysis with:

1. ENHANCED RESUME: Improved version with better content, keywords, and formatting
2. SKILL GAPS: Missing skills needed for the target role
3. LEARNING PATH: Specific courses, certifications, and resources to acquire missing skills
4. IMPROVEMENTS: Key changes made to the resume
5. STRENGTHS: Current strengths to leverage
6. MARKET INSIGHTS: Industry trends and salary expectations

Focus on practical, actionable recommendations for the Indian job market.`

    console.log('🧠 UPSKILL API: Calling Claude AI...')

    const response = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 3000,
      temperature: 0.7,
      system: 'You are a professional career coach and resume enhancement specialist focusing on the Indian job market. Provide detailed, actionable upskilling guidance.',
      messages: [{
        role: 'user',
        content: prompt
      }]
    })

    const analysis = response.content[0]?.text

    if (!analysis) {
      throw new Error('No analysis received from Claude')
    }

    console.log('✅ UPSKILL API: Analysis completed successfully')

    // Parse the analysis into structured sections
    const parseSection = (text, sectionName) => {
      const regex = new RegExp(`${sectionName}:?\\s*([\\s\\S]*?)(?=\\n\\n[A-Z\\d]|$)`, 'i')
      const match = text.match(regex)
      return match ? match[1].trim() : ''
    }

    const enhancedResume = parseSection(analysis, 'ENHANCED RESUME') || analysis.substring(0, 500)
    const skillGaps = parseSection(analysis, 'SKILL GAPS').split('\n').filter(line => line.trim()).slice(0, 5)
    const learningPath = parseSection(analysis, 'LEARNING PATH').split('\n').filter(line => line.trim()).slice(0, 5)
    const improvements = parseSection(analysis, 'IMPROVEMENTS').split('\n').filter(line => line.trim()).slice(0, 5)
    const strengths = parseSection(analysis, 'STRENGTHS').split('\n').filter(line => line.trim()).slice(0, 5)

    return NextResponse.json({
      success: true,
      enhancedResume,
      skillGaps,
      learningPath,
      improvements,
      strengths,
      recommendations: [
        'Focus on quantified achievements',
        'Add relevant technical skills',
        'Include industry certifications',
        'Optimize for ATS systems',
        'Tailor content for target role'
      ],
      marketInsights: {
        industryTrends: 'Growing demand for AI/ML and cloud skills',
        salaryRange: '₹8-15 LPA for mid-level positions',
        keySkills: 'Technical expertise combined with soft skills'
      },
      metadata: {
        model: response.model,
        usage: response.usage,
        timestamp: new Date().toISOString(),
        aiService: 'claude'
      }
    })

  } catch (error) {
    console.error('❌ UPSKILL API: Error occurred:', error)
    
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
        error: 'Upskill analysis failed',
        details: error.message
      },
      { status: 500 }
    )
  }
}