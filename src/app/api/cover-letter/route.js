import { NextResponse } from 'next/server'
import { authManager } from '@/lib/auth'
import { AIResumeServices } from '@/lib/ai-services'

const aiResumeServices = new AIResumeServices()

export async function POST(request) {
  const startTime = Date.now()
  
  try {
    console.log('🚀 Starting AI Cover Letter Generation API...')
    
    const {
      // Job details
      jobTitle,
      companyName,
      jobDescription,
      jobLocation,
      hiringManagerName,
      companyInfo,
      
      // Resume data
      resumeData,
      userProfile,
      
      // AI preferences
      tone,
      length,
      focusAreas,
      culturalContext,
      
      // Legacy support
      template,
      customizations
    } = await request.json()

    console.log('📊 Request parameters:', {
      jobTitle,
      companyName,
      jobLocation,
      hiringManagerName,
      tone,
      length,
      focusAreas: focusAreas?.length || 0,
      culturalContext,
      hasResumeData: !!resumeData,
      hasJobDescription: !!jobDescription
    })

    // Skip authentication in development mode for testing
    const isDevelopment = process.env.NODE_ENV === 'development'
    
    if (!isDevelopment) {
      // Check if user is authenticated
      const user = await authManager.getCurrentUser()
      if (!user) {
        return NextResponse.json(
          { 
            success: false,
            error: 'Authentication required',
            code: 'AUTH_REQUIRED'
          },
          { status: 401 }
        )
      }

      // Check premium feature access
      const hasAccess = await authManager.checkPremiumFeature('cover_letter_generation')
      if (!hasAccess.allowed) {
        return NextResponse.json(
          { 
            success: false,
            error: hasAccess.reason || 'Premium feature access required',
            code: 'PREMIUM_REQUIRED'
          },
          { status: 403 }
        )
      }
    }

    // Enhanced validation
    if (!jobTitle || jobTitle.trim().length < 2) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Job title must be at least 2 characters long',
          code: 'INVALID_JOB_TITLE'
        },
        { status: 400 }
      )
    }

    if (!companyName || companyName.trim().length < 2) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Company name must be at least 2 characters long',
          code: 'INVALID_COMPANY_NAME'
        },
        { status: 400 }
      )
    }

    console.log('✅ Validation passed, calling AI services...')

    // Use our enhanced AI services for cover letter generation
    const generationResult = await aiResumeServices.generateCoverLetter({
      // Job details
      jobTitle: jobTitle.trim(),
      companyName: companyName.trim(),
      jobDescription: jobDescription?.trim() || '',
      jobLocation: jobLocation?.trim() || '',
      hiringManagerName: hiringManagerName?.trim() || '',
      companyInfo: companyInfo?.trim() || '',
      
      // Candidate information
      resumeData: resumeData || {},
      userProfile: userProfile || {},
      
      // AI preferences
      tone: tone || 'professional',
      length: length || 'standard',
      focusAreas: Array.isArray(focusAreas) ? focusAreas : [],
      culturalContext: culturalContext || 'indian-corporate',
      
      // Additional options
      includeAnalysis: true,
      includeInsights: true,
      optimizeForATS: true
    })

    console.log('🤖 AI processing completed:', {
      success: generationResult.success,
      hasCoverLetter: !!generationResult.coverLetter,
      hasAnalysis: !!generationResult.analysis,
      hasInsights: !!generationResult.insights
    })

    if (!generationResult.success) {
      throw new Error(generationResult.error || 'AI cover letter generation failed')
    }

    // Calculate processing metrics
    const processingTime = Date.now() - startTime
    const wordCount = generationResult.coverLetter?.split(/\s+/).length || 0
    
    // Structure the comprehensive response
    const response = {
      success: true,
      
      // Generated content
      coverLetter: generationResult.coverLetter,
      
      // Analysis and insights
      analysis: generationResult.analysis,
      insights: generationResult.insights,
      
      // Match scoring
      matchScore: generationResult.matchScore || 0,
      
      // AI suggestions
      suggestions: generationResult.suggestions || [],
      
      // Performance metrics
      metrics: {
        processingTime,
        wordCount,
        aiModel: generationResult.metadata?.model || 'gpt-4',
        confidence: generationResult.metadata?.confidence || 0.85,
        atsOptimization: generationResult.metadata?.atsScore || 88
      },
      
      // Generation metadata
      metadata: {
        version: '2.0.0',
        timestamp: new Date().toISOString(),
        requestId: `coverletter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        source: 'ai',
        configuration: {
          tone,
          length,
          focusAreas,
          culturalContext
        }
      }
    }

    console.log('✅ API response prepared successfully:', {
      wordCount: response.metrics.wordCount,
      matchScore: response.matchScore,
      hasInsights: !!response.insights
    })
    
    return NextResponse.json(response, { 
      status: 200,
      headers: {
        'X-Processing-Time': processingTime.toString(),
        'X-AI-Model': generationResult.metadata?.model || 'gpt-4',
        'X-Word-Count': wordCount.toString()
      }
    })

  } catch (error) {
    const processingTime = Date.now() - startTime
    
    console.error('❌ Cover letter generation API error:', {
      message: error.message,
      stack: error.stack,
      processingTime
    })

    // Determine error type and response
    let statusCode = 500
    let errorCode = 'INTERNAL_ERROR'
    let errorMessage = 'An unexpected error occurred while generating your cover letter'

    if (error.message.includes('OpenAI')) {
      statusCode = 503
      errorCode = 'AI_SERVICE_ERROR'
      errorMessage = 'AI service is temporarily unavailable. Please try again in a few moments.'
    } else if (error.message.includes('timeout')) {
      statusCode = 408
      errorCode = 'TIMEOUT_ERROR'  
      errorMessage = 'Request timed out. Please try again.'
    } else if (error.message.includes('rate limit')) {
      statusCode = 429
      errorCode = 'RATE_LIMIT_ERROR'
      errorMessage = 'Too many requests. Please wait a moment before trying again.'
    } else if (error.message.includes('quota')) {
      statusCode = 503
      errorCode = 'QUOTA_EXCEEDED'
      errorMessage = 'AI service quota exceeded. Please try again later.'
    }

    // Fallback: Generate basic cover letter template
    if (statusCode >= 500) {
      console.log('🔄 Falling back to template generation...')
      
      try {
        const fallbackCoverLetter = generateFallbackCoverLetter({
          jobTitle,
          companyName,
          hiringManagerName,
          resumeData,
          userProfile
        })
        
        return NextResponse.json({
          success: true,
          coverLetter: fallbackCoverLetter,
          analysis: null,
          insights: null,
          matchScore: 0,
          suggestions: [],
          metadata: {
            version: '2.0.0',
            timestamp: new Date().toISOString(),
            source: 'fallback',
            processingTime
          }
        }, { status: 200 })
        
      } catch (fallbackError) {
        console.error('❌ Fallback generation also failed:', fallbackError)
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        code: errorCode,
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
        metadata: {
          processingTime,
          timestamp: new Date().toISOString()
        }
      },
      { 
        status: statusCode,
        headers: {
          'X-Processing-Time': processingTime.toString(),
          'X-Error-Code': errorCode
        }
      }
    )
  }
}

// Fallback cover letter generation
function generateFallbackCoverLetter({ jobTitle, companyName, hiringManagerName, resumeData, userProfile }) {
  const personalName = resumeData?.personal?.name || userProfile?.name || 'Candidate'
  const managerName = hiringManagerName || 'Hiring Manager'
  
  return `Dear ${managerName},

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With my professional background and enthusiasm for this role, I am excited about the opportunity to contribute to your team.

${resumeData?.experience?.length > 0 ? 
`In my previous roles, I have developed valuable skills and experience that align well with this position. My background includes working with various technologies and contributing to successful project outcomes.` :
'I am eager to bring my skills and dedication to this role and contribute to your company\'s continued success.'
}

I am particularly drawn to ${companyName} because of its reputation and commitment to excellence. I believe my skills and enthusiasm make me a strong candidate for this position.

Thank you for considering my application. I look forward to discussing how I can contribute to your team.

Sincerely,
${personalName}`
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    // Check if user is authenticated
    const user = await authManager.getCurrentUser()
    if (!user || (userId && user.id !== userId)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user's cover letter history from analytics
    const analytics = await authManager.getUserAnalytics()
    const coverLetters = analytics.filter(item => item.action === 'cover_letter_created')

    return NextResponse.json({
      success: true,
      coverLetters: coverLetters.map(item => ({
        id: item.id,
        jobTitle: item.metadata?.jobTitle || 'Unknown Position',
        companyName: item.metadata?.companyName || 'Unknown Company',
        templateStyle: item.metadata?.templateStyle || 'professional',
        createdAt: item.timestamp
      }))
    })
  } catch (error) {
    console.error('Get cover letters error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
