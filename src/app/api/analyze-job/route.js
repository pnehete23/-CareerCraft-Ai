import { NextResponse } from 'next/server'
import { AIResumeServices } from '@/lib/ai-services'

const aiResumeServices = new AIResumeServices()

export async function POST(request) {
  const startTime = Date.now()
  
  try {
    console.log('🚀 Starting AI Job Analysis API...')
    
    const { jobDescription, resumeData } = await request.json()
    
    console.log('📊 Request parameters:', {
      hasJobDescription: !!jobDescription,
      jobDescriptionLength: jobDescription?.length || 0,
      hasResumeData: !!resumeData
      
    })

    // Enhanced validation
    if (!jobDescription || jobDescription.trim().length < 10) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Job description must be at least 10 characters long',
          code: 'INVALID_JOB_DESCRIPTION'
        },
        { status: 400 }
      )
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
        version: '2.0.0',
        timestamp: new Date().toISOString(),
        requestId: `jobanalysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        hasResumeMatch: !!resumeData
      }
    }

    console.log('✅ API response prepared successfully:', {
      matchScore: response.matchScore,
      skillsCount: response.jobDetails.requiredSkills.length,
      recommendationsCount: response.recommendations.length
    })
    
    return NextResponse.json(response, { 
      status: 200,
      headers: {
        'X-Processing-Time': processingTime.toString(),
        'X-AI-Model': analysisResult.metadata?.model || 'gpt-3.5-turbo',
        'X-Analysis-Type': resumeData ? 'with-resume' : 'job-only'
      }
    })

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
