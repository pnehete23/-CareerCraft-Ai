// Enhanced Analyze Job API with All Performance Optimizations
import { NextResponse } from 'next/server'
import { executeWithPool } from '@/lib/ai-connection-pool'
import { hybridCaches } from '@/lib/cache/redis-cache'
import { ResponseHelpers, withCacheHeaders } from '@/lib/api-response-headers'
import { withCompression } from '@/lib/middleware/compression'
import { AIDeduplicator } from '@/lib/request-deduplication'
import { BatchOperations } from '@/lib/batch-processor'
import { ProgressiveOperations } from '@/lib/progressive-ai'

async function enhancedAnalyzeJobHandler(request) {
  const startTime = Date.now()
  
  try {
    const { jobDescription, resumeData } = await request.json()
    
    // Validate inputs
    if (!jobDescription || jobDescription.trim().length < 10) {
      return ResponseHelpers.error('Job description must be at least 10 characters long', 400)
    }
    
    // Generate cache key
    const cacheKey = `job-${jobDescription.substring(0, 100)}-${resumeData ? 'with-resume' : 'no-resume'}`
    
    // Check hybrid cache first
    const cachedResult = await hybridCaches.analysis.get(cacheKey)
    if (cachedResult) {
      console.log('📋 Returning cached job analysis from hybrid cache')
      return ResponseHelpers.cached(cachedResult, 'shortCache')
    }
    
    // Use deduplication for simultaneous identical requests
    const result = await AIDeduplicator.analyzeJob(jobDescription, resumeData, async () => {
      // Try batch processing first
      if (resumeData) {
        try {
          const batchResult = await BatchOperations.matchJob(
            resumeData.summary || JSON.stringify(resumeData),
            'Target Position',
            jobDescription
          )
          
          return formatJobAnalysis(batchResult, resumeData, jobDescription)
        } catch (batchError) {
          console.log('Batch processing not available, using direct analysis')
        }
      }
      
      // Use progressive AI for cost-effective analysis
      const analysis = await ProgressiveOperations.matchJob(
        resumeData ? JSON.stringify(resumeData) : '',
        jobDescription,
        true // detailed analysis
      )
      
      // Parse and structure the analysis
      return formatJobAnalysis(analysis, resumeData, jobDescription)
    })
    
    // Add performance metrics
    result.processingTime = Date.now() - startTime
    result.metadata = {
      cached: false,
      model: 'progressive',
      hasResume: !!resumeData
    }
    
    // Cache the result in hybrid cache
    await hybridCaches.analysis.set(cacheKey, result, {
      ttl: 8 * 60 * 1000 // 8 minutes
    })
    
    return ResponseHelpers.cached(result, 'shortCache')
    
  } catch (error) {
    console.error('Enhanced job analysis error:', error)
    
    if (error.message.includes('rate limit')) {
      return ResponseHelpers.error('Rate limit exceeded. Please try again later.', 429)
    }
    
    return ResponseHelpers.error('Failed to analyze job description', 500)
  }
}

function formatJobAnalysis(aiResponse, resumeData, jobDescription) {
  // Parse AI response if it's a string
  let analysis
  try {
    analysis = typeof aiResponse === 'string' ? JSON.parse(aiResponse) : aiResponse
  } catch {
    // Fallback structure if parsing fails
    analysis = {
      matchScore: 75,
      matchingSkills: [],
      missingSkills: [],
      recommendations: []
    }
  }
  
  return {
    success: true,
    matchScore: analysis.matchScore || 75,
    jobDetails: {
      title: extractJobTitle(jobDescription),
      company: extractCompanyName(jobDescription),
      requiredSkills: analysis.requiredSkills || extractSkills(jobDescription),
      experienceLevel: analysis.experienceLevel || 'Mid-level',
      keyResponsibilities: analysis.responsibilities || extractResponsibilities(jobDescription)
    },
    analysis: {
      strengths: analysis.matchingSkills || [],
      gaps: analysis.missingSkills || [],
      overallFit: analysis.overallFit || 'Good match with some areas for improvement',
      improvementAreas: analysis.improvements || []
    },
    recommendations: analysis.recommendations || generateRecommendations(analysis),
    enhancedInsights: {
      salaryRange: analysis.salaryRange || estimateSalaryRange(jobDescription),
      growthPotential: analysis.growthPotential || 'High',
      workLifeBalance: analysis.workLifeBalance || 'Moderate',
      companyInsights: analysis.companyInsights || {}
    }
  }
}

// Helper functions
function extractJobTitle(jobDescription) {
  const titleMatch = jobDescription.match(/(?:position|role|title):\s*([^\n]+)/i)
  return titleMatch ? titleMatch[1].trim() : 'Software Developer'
}

function extractCompanyName(jobDescription) {
  const companyMatch = jobDescription.match(/(?:company|organization|employer):\s*([^\n]+)/i)
  return companyMatch ? companyMatch[1].trim() : 'Technology Company'
}

function extractSkills(jobDescription) {
  const skillsMatch = jobDescription.match(/(?:skills|requirements|qualifications):\s*([^\n]+)/gi)
  if (skillsMatch) {
    return skillsMatch.flatMap(match => 
      match.split(/[,;]/).map(skill => skill.trim()).filter(Boolean)
    )
  }
  return []
}

function extractResponsibilities(jobDescription) {
  const respMatch = jobDescription.match(/(?:responsibilities|duties):\s*([^\n]+)/gi)
  if (respMatch) {
    return respMatch.flatMap(match => 
      match.split(/[•·\-*]/).map(resp => resp.trim()).filter(Boolean)
    )
  }
  return []
}

function generateRecommendations(analysis) {
  const recommendations = []
  
  if (analysis.missingSkills?.length > 0) {
    recommendations.push(`Focus on learning: ${analysis.missingSkills.slice(0, 3).join(', ')}`)
  }
  
  if (analysis.matchScore < 80) {
    recommendations.push('Consider gaining more experience in the required technologies')
  }
  
  recommendations.push('Tailor your resume to highlight matching skills')
  recommendations.push('Prepare examples demonstrating relevant experience')
  
  return recommendations
}

function estimateSalaryRange(jobDescription) {
  // Simple salary estimation based on keywords
  const seniorKeywords = /senior|lead|principal|architect|manager/i
  const isSenior = seniorKeywords.test(jobDescription)
  
  return {
    min: isSenior ? '₹15,00,000' : '₹8,00,000',
    max: isSenior ? '₹30,00,000' : '₹15,00,000',
    currency: 'INR',
    period: 'per annum'
  }
}

// Export with all middleware
export const POST = withCompression(
  withCacheHeaders(enhancedAnalyzeJobHandler, 'shortCache')
)

// GET endpoint for API info
export async function GET() {
  return ResponseHelpers.cached({
    message: 'Enhanced Job Analysis API',
    version: '2.0',
    features: [
      'AI connection pooling',
      'Hybrid caching (Redis + Memory)',
      'Request deduplication',
      'Batch processing support',
      'Progressive AI model selection',
      'Response compression',
      'Smart cache headers'
    ],
    endpoints: {
      POST: {
        description: 'Analyze job description with optional resume matching',
        requiredParams: ['jobDescription'],
        optionalParams: ['resumeData']
      }
    }
  }, 'longCache')
}