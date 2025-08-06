import { NextResponse } from 'next/server'
import { AIResumeServices } from '@/lib/ai-services'
import { ResponseHelpers } from '@/lib/api-response-headers'
import { cacheWithFallback, cacheKeys } from '@/lib/cache/enhanced-cache'

const aiResumeServices = new AIResumeServices()

// Enhanced rate limiting with better granularity
const rateLimitStore = new Map()
const RATE_LIMITS = {
  requests: 150, // per hour
  burst: 25,     // per minute
  premium: 3     // multiplier for premium users
}

function checkRateLimit(identifier, isPremium = false) {
  const now = Date.now()
  const hourKey = `${identifier}:${Math.floor(now / 3600000)}`
  const minuteKey = `${identifier}:${Math.floor(now / 60000)}`
  
  const hourRequests = rateLimitStore.get(hourKey) || 0
  const minuteRequests = rateLimitStore.get(minuteKey) || 0
  
  const hourLimit = RATE_LIMITS.requests * (isPremium ? RATE_LIMITS.premium : 1)
  const minuteLimit = RATE_LIMITS.burst * (isPremium ? RATE_LIMITS.premium : 1)
  
  if (hourRequests >= hourLimit || minuteRequests >= minuteLimit) {
    return { allowed: false, remaining: Math.max(0, hourLimit - hourRequests) }
  }
  
  rateLimitStore.set(hourKey, hourRequests + 1)
  rateLimitStore.set(minuteKey, minuteRequests + 1)
  
  // Cleanup old entries
  setTimeout(() => {
    rateLimitStore.delete(hourKey)
    rateLimitStore.delete(minuteKey)
  }, 3600000)
  
  return { allowed: true, remaining: hourLimit - hourRequests - 1 }
}

export async function POST(request) {
  const startTime = Date.now()
  
  try {
    // Enhanced rate limiting check
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    '127.0.0.1'
    const isPremium = request.headers.get('x-user-tier') === 'premium'
    const rateLimitCheck = checkRateLimit(clientIP, isPremium)
    
    if (!rateLimitCheck.allowed) {
      return ResponseHelpers.error('Rate limit exceeded. Please try again later.', 429)
    }
    
    console.log('🚀 Starting Enhanced AI Job Analysis API...')
    
    const { jobDescription, resumeData } = await request.json()
    
    console.log('📊 Enhanced request parameters:', {
      hasJobDescription: !!jobDescription,
      jobDescriptionLength: jobDescription?.length || 0,
      hasResumeData: !!resumeData,
      rateLimitRemaining: rateLimitCheck.remaining
    })

    // Enhanced validation with better error responses
    if (!jobDescription || jobDescription.trim().length < 10) {
      return ResponseHelpers.error('Job description must be at least 10 characters long', 400)
    }
    
    // Enhanced caching with optimized keys
    const cacheKey = `job-analysis:${jobDescription.substring(0, 200).replace(/\s+/g, '-')}:${resumeData ? 'with-resume' : 'no-resume'}`
    
    // Check enhanced cache first
    console.log('🔍 Checking enhanced cache for job analysis...')
    const cachedResult = await cacheWithFallback.analysis.get(cacheKey)
    if (cachedResult) {
      console.log('⚡ Cache hit! Returning cached job analysis')
      return ResponseHelpers.cached({
        ...cachedResult,
        fromCache: true,
        processingTime: Date.now() - startTime,
        rateLimitRemaining: rateLimitCheck.remaining
      }, 'mediumCache')
    }

    console.log('✅ Validation passed, calling AI services...')

    // Use our enhanced AI services for comprehensive job analysis
    const analysisResult = await aiResumeServices.analyzeJobDescription(jobDescription.trim(), {
      resumeData: resumeData || null,
      includeMatchAnalysis: !!resumeData,
      includeMarketInsights: true,
      includeSkillGaps: !!resumeData,
      includeRecommendations: true,
      includeCompanyInsights: true
    })

    console.log('🤖 AI processing completed:', {
      success: analysisResult.success,
      hasAnalysis: !!analysisResult.analysis,
      hasMatchScore: typeof analysisResult.matchScore === 'number',
      hasRecommendations: !!analysisResult.recommendations
    })

    if (!analysisResult.success) {
      throw new Error(analysisResult.error || 'AI job analysis failed')
    }

    // Calculate processing metrics
    const processingTime = Date.now() - startTime
    
    // Structure the comprehensive response
    const response = {
      success: true,
      
      // Core analysis
      analysis: analysisResult.analysis,
      
      // Match scoring (if resume provided)
      ...(resumeData && {
        matchScore: analysisResult.matchScore || 0,
        matchDetails: analysisResult.matchDetails || {},
        skillGaps: analysisResult.skillGaps || [],
        strengths: analysisResult.strengths || []
      }),
      
      // Market and company insights
      marketInsights: analysisResult.marketInsights || {},
      companyInsights: analysisResult.companyInsights || {},
      
      // AI recommendations
      recommendations: analysisResult.recommendations || [],
      
      // Extracted job details for easy access
      jobDetails: {
        requiredSkills: analysisResult.analysis?.requiredSkills || [],
        keywords: analysisResult.analysis?.keywords || [],
        experienceLevel: analysisResult.analysis?.experienceLevel || 'mid',
        yearsRequired: analysisResult.analysis?.yearsRequired || '2-5',
        industry: analysisResult.analysis?.industry || 'technology',
        softSkills: analysisResult.analysis?.softSkills || [],
        priorities: analysisResult.analysis?.priorities || [],
        responsibilities: analysisResult.analysis?.responsibilities || [],
        qualifications: analysisResult.analysis?.qualifications || []
      },
      
      // Performance metrics
      metrics: {
        processingTime,
        aiModel: analysisResult.metadata?.model || 'gpt-3.5-turbo',
        confidence: analysisResult.metadata?.confidence || 0.85,
        analysisDepth: analysisResult.metadata?.analysisDepth || 'comprehensive'
      },
      
      // Analysis metadata
      metadata: {
        version: '2.0.0-Enhanced',
        timestamp: new Date().toISOString(),
        requestId: `jobanalysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        hasResumeMatch: !!resumeData,
        rateLimitRemaining: rateLimitCheck.remaining,
        enhanced: true,
        cached: false
      }
    }

    // Cache the successful result with optimized TTL (1 hour for job analysis)
    await cacheWithFallback.analysis.set(cacheKey, response, {
      ttl: 60 * 60 * 1000, // 1 hour - job market data is fairly stable
      tags: ['job-analysis', analysisResult.analysis?.industry || 'technology', 'ai-powered']
    })

    console.log('✅ Enhanced API response prepared successfully:', {
      matchScore: response.matchScore,
      skillsCount: response.jobDetails.requiredSkills.length,
      recommendationsCount: response.recommendations.length,
      cached: true
    })
    
    return ResponseHelpers.cached(response, 'mediumCache')

  } catch (error) {
    const processingTime = Date.now() - startTime
    
    console.error('❌ Job analysis API error:', {
      message: error.message,
      stack: error.stack,
      processingTime
    })

    // Determine error type and response
    let statusCode = 500
    let errorCode = 'INTERNAL_ERROR'
    let errorMessage = 'An unexpected error occurred while analyzing the job description'

    if (error.message.includes('Claude')) {
      statusCode = 503
      errorCode = 'AI_SERVICE_ERROR'
      errorMessage = 'AI service is temporarily unavailable. Please try again in a few moments.'
    } else if (error.message.includes('timeout')) {
      statusCode = 408
      errorCode = 'TIMEOUT_ERROR'  
      errorMessage = 'Request timed out. Please try again with a shorter job description.'
    } else if (error.message.includes('rate limit')) {
      statusCode = 429
      errorCode = 'RATE_LIMIT_ERROR'
      errorMessage = 'Too many requests. Please wait a moment before trying again.'
    } else if (error.message.includes('quota')) {
      statusCode = 503
      errorCode = 'QUOTA_EXCEEDED'
      errorMessage = 'AI service quota exceeded. Please try again later.'
    }

    // Fallback: Generate basic analysis
    if (statusCode >= 500) {
      console.log('🔄 Falling back to basic analysis...')
      
      try {
        const fallbackAnalysis = generateFallbackAnalysis(jobDescription, resumeData)
        
        return NextResponse.json({
          success: true,
          analysis: fallbackAnalysis,
          matchScore: resumeData ? 65 : undefined,
          recommendations: [
            {
              type: 'general',
              title: 'Review Job Requirements',
              description: 'Carefully review the job description and align your application accordingly.',
              priority: 'medium'
            }
          ],
          metadata: {
            version: '2.0.0',
            timestamp: new Date().toISOString(),
            source: 'fallback',
            processingTime
          }
        }, { status: 200 })
        
      } catch (fallbackError) {
        console.error('❌ Fallback analysis also failed:', fallbackError)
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

// Fallback analysis generation
function generateFallbackAnalysis(jobDescription, resumeData) {
  // Simple keyword extraction for fallback
  const commonSkills = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'AWS', 'MongoDB', 'SQL', 'Git', 'Docker']
  const commonSoftSkills = ['communication', 'teamwork', 'problem-solving', 'leadership', 'analytical thinking']
  
  const foundSkills = commonSkills.filter(skill => 
    jobDescription.toLowerCase().includes(skill.toLowerCase())
  )
  
  const foundSoftSkills = commonSoftSkills.filter(skill => 
    jobDescription.toLowerCase().includes(skill.toLowerCase())
  )

  return {
    requiredSkills: foundSkills.length > 0 ? foundSkills : ['Technical Skills', 'Communication', 'Problem Solving'],
    keywords: ['experience', 'skills', 'development', 'team', 'project'],
    experienceLevel: jobDescription.toLowerCase().includes('senior') ? 'senior' : 
                     jobDescription.toLowerCase().includes('junior') ? 'junior' : 'mid',
    yearsRequired: '2-5',
    industry: 'technology',
    softSkills: foundSoftSkills.length > 0 ? foundSoftSkills : ['communication', 'teamwork'],
    priorities: [
      'Review the complete job description carefully',
      'Match your skills with the requirements',
      'Prepare specific examples of relevant experience'
    ],
    responsibilities: ['As described in the job posting'],
    qualifications: ['As listed in the requirements section']
  }
}
