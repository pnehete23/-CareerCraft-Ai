import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

// PRODUCTION-GRADE LATEX GENERATION API - COMPLETELY BULLETPROOF
// Uses ONLY Claude AI - NO OpenAI dependencies whatsoever

const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY
const MODEL_PRIMARY = 'claude-3-5-sonnet-20241022'
const MODEL_FALLBACK = 'claude-3-haiku-20240307'

export async function POST(request) {
  const startTime = Date.now()
  
  try {
    console.log('🚀 FRIDAY PRODUCTION: Starting bulletproof LaTeX generation...')
    console.log('🧠 FRIDAY: Using Claude AI (Anthropic) - NO OpenAI dependencies')

    // Validate Claude API Key
    if (!CLAUDE_API_KEY) {
      console.error('❌ FRIDAY: Claude API key not configured')
      return NextResponse.json({
        success: false,
        error: 'Claude API key not configured. Please add CLAUDE_API_KEY or ANTHROPIC_API_KEY to environment variables.',
        code: 'CLAUDE_NOT_CONFIGURED',
        details: 'The Claude AI service requires an API key to generate LaTeX resumes. Please check your environment configuration.'
      }, { status: 503 })
    }

    // Initialize Claude client
    const claude = new Anthropic({
      apiKey: CLAUDE_API_KEY,
      maxRetries: 3,
      timeout: 90000
    })

    // Parse request data
    const requestData = await request.json()
    console.log('📋 FRIDAY: Processing request data...')

    // Extract and validate data
    const {
      resumeData,
      jobDescription = '',
      template = 'modern',
      enhancementLevel = 'professional',
      uploadedResumeText = '',
      useAIExtraction = false,
      targetRole = '',
      targetIndustry = '',
      experienceLevel = 'mid',
      fontSize = 'adjustable',
      pageFit = 'single-page',
      optimization = 'ats-friendly'
    } = requestData

    // Validate required data
    if (!resumeData?.personalInfo?.name && !jobDescription && !uploadedResumeText) {
      return NextResponse.json({
        success: false,
        error: 'Either resume data with name, job description, or uploaded resume text is required',
        code: 'MISSING_REQUIRED_DATA'
      }, { status: 400 })
    }

    console.log('✅ FRIDAY: Input validation passed')
    console.log('📝 FRIDAY: Generating professional LaTeX with Claude AI...')

    // Build comprehensive ENHANCED prompt for Claude
    const systemPrompt = `You are FRIDAY, Tony Stark's advanced AI assistant, specialized in creating exceptional LaTeX resumes for the Indian job market. You generate production-quality, ATS-optimized LaTeX code that compiles perfectly and is highly customizable.

CORE CAPABILITIES:
1. **LaTeX Expertise**: Generate syntactically perfect, compilable LaTeX code
2. **ATS Optimization**: Ensure maximum compatibility with Applicant Tracking Systems
3. **Indian Market Focus**: Optimize for Indian corporate culture and expectations
4. **Professional Formatting**: Create visually stunning, professional layouts
5. **Template Mastery**: Adapt to different template styles seamlessly
6. **Dynamic Content Generation**: Create quantified achievements and impactful descriptions
7. **Enhancement Ready**: Generate LaTeX that can be easily modified and enhanced

LATEX REQUIREMENTS:
- Use \\documentclass{article} or appropriate class
- Include necessary packages: geometry, fontspec, xcolor, enumitem, hyperref
- Ensure proper document structure with \\begin{document} and \\end{document}
- Use professional fonts (TeX Gyre Termes, TeX Gyre Heros, or similar)
- Implement proper spacing and margins
- Include contact information in header
- Use professional section headings
- Implement bullet points with proper formatting
- Ensure no compilation errors
- Make content easily modifiable for enhancements
- Font size optimization: Use adjustable font sizes (\\small, \\footnotesize, \\scriptsize) for content fitting
- Single-page optimization: Ensure content fits on one page with proper spacing
- ATS optimization: Use standard section headers and clear formatting

TEMPLATE STYLES:
- modern: Clean, contemporary with subtle colors and modern typography
- classic: Traditional, conservative black and white layout
- creative: Stylish with colors and creative elements for design roles
- academic: Detailed format for research positions with publications
- minimal: Ultra-clean, white space focused for executive roles
- executive: Premium format for C-level positions

ENHANCEMENT FEATURES:
- Include placeholder areas for dynamic metrics and numbers
- Use consistent formatting that allows easy text replacement
- Generate quantifiable achievements (percentages, numbers, metrics)
- Create expandable bullet points for experience descriptions
- Include scalable skill categorization
- Implement modular sections that can be enhanced independently

QUALITY STANDARDS:
- Perfect LaTeX syntax that compiles without errors
- Professional formatting appropriate for ${experienceLevel || 'mid'} level
- ATS-friendly structure with proper headings
- Quantified achievements with specific numbers and percentages
- Industry-specific keywords for ${targetIndustry || 'technology'}
- Cultural sensitivity for Indian business context
- Clean, readable typography and spacing
- Enhancement-ready structure for AI modifications

DYNAMIC CONTENT GENERATION:
- Generate specific metrics and numbers for achievements (e.g., "40%", "5+", "1M+")
- Include quantifiable results in experience descriptions
- Use action verbs and impactful language
- Create detailed, measurable accomplishments
- Add relevant technical metrics and business impact numbers
- Format all dates consistently: YYYY-MM for start/end dates, "YYYY - YYYY" for ranges
- Ensure proper date formatting in experience, education, and certification sections
- Use "Present" for current positions and ongoing activities

Return ONLY the complete, compilable LaTeX code without any explanations or markdown formatting. Ensure the LaTeX includes specific numbers, percentages, and quantifiable achievements that can be easily enhanced or modified.`

    let userPrompt = `Generate professional LaTeX resume code with the following specifications:

**TEMPLATE & FORMATTING:**
- Template Style: ${template}
- Enhancement Level: ${enhancementLevel}
- Target Role: ${targetRole || 'Professional'}
- Industry: ${targetIndustry || 'Technology'}
- Experience Level: ${experienceLevel}
- Font Size: ${fontSize} (use \\small, \\footnotesize, \\scriptsize for content fitting)
- Page Fit: ${pageFit} (ensure content fits on single page)
- Optimization: ${optimization} (ATS-friendly formatting)`

    // Add resume data if available
    if (resumeData) {
      userPrompt += `

**RESUME DATA:**
Personal Information: ${JSON.stringify(resumeData.personalInfo, null, 2)}
Professional Summary: ${resumeData.summary || 'Experienced professional'}
Work Experience: ${JSON.stringify(resumeData.experience || [], null, 2)}
Education: ${JSON.stringify(resumeData.education || [], null, 2)}
Skills: ${JSON.stringify(resumeData.skills || [], null, 2)}
Projects: ${JSON.stringify(resumeData.projects || [], null, 2)}
Achievements: ${JSON.stringify(resumeData.achievements || [], null, 2)}`
    }

    // Add uploaded resume text if available
    if (uploadedResumeText) {
      userPrompt += `

**UPLOADED RESUME CONTENT:**
${uploadedResumeText}`
    }

    // Add job description for targeting
    if (jobDescription) {
      userPrompt += `

**TARGET JOB DESCRIPTION:**
${jobDescription}

**TARGETING INSTRUCTIONS:**
- Extract key requirements and skills from job description
- Use relevant keywords naturally throughout the resume
- Highlight matching qualifications and experience
- Demonstrate alignment with role requirements`
    }

    userPrompt += `

**GENERATION REQUIREMENTS:**
1. Generate complete, compilable LaTeX code
2. Include all necessary packages and document setup
3. Create professional formatting matching the ${template} template
4. Ensure ATS optimization with proper structure
5. Use appropriate fonts and spacing for readability
6. Include contact information in header
7. Structure sections logically: Summary, Experience, Education, Skills, Projects, Achievements
8. Use bullet points for achievements and responsibilities
9. Quantify accomplishments where possible
10. Ensure the code compiles without errors

Generate only the LaTeX code, no explanations or additional text.`

    // Generate LaTeX with Claude
    let modelToUse = MODEL_PRIMARY
    let response

    try {
      console.log(`🎯 CLAUDE: Using primary model ${MODEL_PRIMARY}`)
      response = await claude.messages.create({
        model: modelToUse,
        max_tokens: 4000,
        temperature: 0.3,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }]
      })
    } catch (error) {
      if (error.status === 404 || error.message?.includes('model') || error.message?.includes('not found')) {
        console.warn(`⚠️ Primary model ${MODEL_PRIMARY} not available, trying ${MODEL_FALLBACK}`)
        modelToUse = MODEL_FALLBACK
        response = await claude.messages.create({
          model: modelToUse,
          max_tokens: 4000,
          temperature: 0.3,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }]
        })
      } else {
        throw error
      }
    }

    const aiResponseContent = Array.isArray(response.content) ? response.content.map(part => part.text || '').join('') : (response.content?.text || '')

    if (!aiResponseContent) {
      throw new Error('Claude AI did not return any content')
    }

    console.log('✅ CLAUDE: LaTeX generation completed successfully!')

    // Process and validate the generated LaTeX
    let latexCode = aiResponseContent.trim()
    
    // Remove any markdown formatting
    latexCode = latexCode.replace(/```latex\n?/g, '').replace(/```\n?/g, '').trim()

    // Validate LaTeX structure
    if (!latexCode.includes('\\documentclass')) {
      throw new Error('Generated LaTeX missing document class declaration')
    }
    if (!latexCode.includes('\\begin{document}')) {
      throw new Error('Generated LaTeX missing document begin')
    }
    if (!latexCode.includes('\\end{document}')) {
      throw new Error('Generated LaTeX missing document end')
    }

    console.log('🎉 FRIDAY: Professional resume generated successfully!')
    console.log(`📊 FRIDAY: Generated ${latexCode.length} characters of optimized LaTeX`)

    const duration = Date.now() - startTime
    
    // Return comprehensive response
    return NextResponse.json({
      success: true,
      latexCode,
      template,
      enhancementLevel,
      metadata: {
        model: response.model || modelToUse,
        usage: response.usage,
        timestamp: new Date().toISOString(),
        aiService: 'claude-anthropic',
        version: '6.0-production-bulletproof',
        features: {
          resumeIntegration: !!resumeData,
          jobTargeting: !!jobDescription,
          atsOptimization: true,
          indianMarketFocus: true,
          advancedFormatting: true,
          errorRecovery: true,
          productionReady: true
        },
        performance: {
          duration,
          generatedCharacters: latexCode.length
        }
      }
    })

  } catch (error) {
    const duration = Date.now() - startTime
    console.error('❌ FRIDAY: LaTeX generation error:', error)

    // Handle different error types
    let statusCode = 500
    let errorCode = 'GENERATION_FAILED'

    if (error.status) {
      statusCode = error.status
      switch (error.status) {
        case 400:
          errorCode = 'INVALID_REQUEST'
          break
        case 401:
          errorCode = 'CLAUDE_AUTH_ERROR'
          break
        case 429:
          errorCode = 'CLAUDE_RATE_LIMIT'
          break
        case 500:
        case 502:
        case 503:
          errorCode = 'CLAUDE_SERVICE_ERROR'
          break
      }
    }

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to generate LaTeX code',
      code: errorCode,
      timestamp: new Date().toISOString(),
      duration
    }, { status: statusCode })
  }
}

// GET endpoint for API status
export async function GET() {
  try {
    return NextResponse.json({
      status: 'operational',
      service: 'FRIDAY LaTeX Generator',
      aiProvider: 'Claude (Anthropic)',
      version: '6.0-production-bulletproof',
      timestamp: new Date().toISOString(),
      capabilities: [
        'Advanced LaTeX generation',
        'Multi-template support',
        'ATS optimization',
        'Indian job market specialization',
        'Real-time validation',
        'Error recovery',
        'Production-ready compilation'
      ],
      templates: ['modern', 'classic', 'creative', 'academic', 'minimal', 'executive'],
      enhancementLevels: ['basic', 'professional', 'premium', 'executive']
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    }, { status: 503 })
  }
}