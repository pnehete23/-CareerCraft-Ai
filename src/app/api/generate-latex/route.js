import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { claude as sharedClaude } from '@/lib/claude'

export async function POST(request) {
  try {
    const { 
      resumeData, 
      jobDescription, 
      template = 'modern',
      enhancementLevel = 'professional',
      uploadedResumeText = '',
      useAIExtraction = false
    } = await request.json()

    // Prefer .env key; otherwise fall back to shared instance created in lib/claude.js
    const apiKey = process.env.CLAUDE_API_KEY

    if (!apiKey && !sharedClaude) {
      console.error('❌ Claude API key not found and no shared instance available')
      return NextResponse.json(
        { error: 'Claude API is not configured. Please set CLAUDE_API_KEY in .env.local' },
        { status: 503 }
      )
    }

    // Validate required fields - either resume data or job description for AI extraction
    if (!resumeData?.personalInfo?.name && !jobDescription && !uploadedResumeText) {
      return NextResponse.json(
        { error: 'Either resume data, job description, or uploaded resume text is required' },
        { status: 400 }
      )
    }

    console.log('🚀 FRIDAY generating AI-optimized LaTeX resume...')

    // Initialize / reuse Claude
    const claude = sharedClaude || new Anthropic({ apiKey })

    // Create comprehensive prompt for LaTeX generation
    const systemPrompt = `You are FRIDAY, Tony Stark's AI assistant, now specialized in creating professional LaTeX resumes for the Indian job market. Generate highly optimized, ATS-friendly LaTeX code.

EXPERTISE:
- LaTeX resume formatting with modern, professional layouts
- ATS optimization for Indian recruiters and global companies
- Cultural appropriateness for Indian business environment
- Technical precision in LaTeX syntax
- Industry-specific customization

TEMPLATE STYLES:
- modern: Clean, contemporary with subtle colors and modern fonts
- classic: Traditional, conservative layout for formal industries
- creative: Stylish with design elements for creative roles
- academic: Publication-focused with detailed research sections
- minimal: Ultra-clean, minimal design for executive roles

REQUIREMENTS:
1. Generate complete, compilable LaTeX code
2. Use proper document structure with packages
3. Optimize for ATS scanning (proper headings, keywords)
4. Include quantified achievements and metrics
5. Use professional formatting appropriate for Indian market
6. Ensure proper encoding and special character handling
7. Make it Overleaf-ready and production-quality

Return ONLY the LaTeX code, no explanations or markdown formatting.`

    // Build user prompt based on available data
    let userPrompt = ``

    if (useAIExtraction && (jobDescription || uploadedResumeText)) {
      userPrompt = `Extract and structure resume information from the following:

${jobDescription ? `JOB DESCRIPTION:
${jobDescription}

` : ''}${uploadedResumeText ? `UPLOADED RESUME TEXT:
${uploadedResumeText}

` : ''}Create a professional LaTeX resume using template style: ${template}
Enhancement level: ${enhancementLevel}

Extract key information like:
- Personal details and contact information
- Professional summary optimized for the target role
- Work experience with quantified achievements
- Skills relevant to the job requirements
- Education and certifications
- Projects that demonstrate capabilities

Generate complete LaTeX code optimized for ATS and the Indian job market.`
    } else if (resumeData) {
      userPrompt = `Generate a professional LaTeX resume with the following information:

Template Style: ${template}
Enhancement Level: ${enhancementLevel}

PERSONAL INFORMATION:
${JSON.stringify(resumeData.personalInfo, null, 2)}

PROFESSIONAL SUMMARY:
${resumeData.summary || 'Experienced professional seeking new opportunities'}

WORK EXPERIENCE:
${JSON.stringify(resumeData.experience || [], null, 2)}

EDUCATION:
${JSON.stringify(resumeData.education || [], null, 2)}

SKILLS:
${JSON.stringify(resumeData.skills || [], null, 2)}

PROJECTS:
${JSON.stringify(resumeData.projects || [], null, 2)}

ACHIEVEMENTS:
${JSON.stringify(resumeData.achievements || [], null, 2)}

${jobDescription ? `TARGET JOB DESCRIPTION:
${jobDescription}

Optimize the resume content and keywords for this specific role.` : ''}

Generate complete, professional LaTeX code that is ATS-optimized and ready for compilation.`
    } else {
      return NextResponse.json(
        { error: 'No valid resume data or extraction source provided' },
        { status: 400 }
      )
    }

    console.log('📝 Generating LaTeX code with Claude...')

    // Configure model and options
    const MODEL_PRIMARY = process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022'
    const MODEL_FALLBACK = 'claude-3-haiku-20240307'

    let chatOptions = {
      model: MODEL_PRIMARY,
      max_tokens: 4000,
      temperature: 0.3,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userPrompt
        }
      ]
    }

    let response
    try {
      console.log(`🎯 Using Claude model: ${MODEL_PRIMARY}`)
      response = await claude.messages.create(chatOptions)
    } catch (error) {
      if (error.status === 404 || error.message?.includes('model') || error.message?.includes('not found')) {
        console.log(`⚠️ Primary model ${MODEL_PRIMARY} not available, retrying with ${MODEL_FALLBACK}`)
        
        chatOptions.model = MODEL_FALLBACK
        response = await claude.messages.create(chatOptions)
      } else {
        throw error
      }
    }

    const latexCode = response.content[0]?.text

    if (!latexCode) {
      throw new Error('No LaTeX code generated from Claude')
    }

    // Clean and validate LaTeX code
    const cleanedLatexCode = latexCode
      .replace(/```latex\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()

    console.log('✅ LaTeX generation completed successfully')

    // Return structured response
    return NextResponse.json({
      success: true,
      latexCode: cleanedLatexCode,
      template,
      enhancementLevel,
      metadata: {
        model: response.model,
        usage: response.usage,
        timestamp: new Date().toISOString(),
        aiService: 'claude',
        template: template,
        optimizedFor: 'Indian job market'
      }
    })

  } catch (error) {
    console.error('❌ LaTeX generation error:', error)
    
    // Handle specific Claude API errors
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

    if (error.status === 404) {
      return NextResponse.json(
        { error: 'Claude model not found or not accessible.' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { 
        error: 'LaTeX generation failed',
        details: error.message
      },
      { status: 500 }
    )
  }
}