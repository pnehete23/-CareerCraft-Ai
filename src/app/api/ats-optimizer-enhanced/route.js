// Enhanced ATS Optimizer API with All Performance Optimizations
import { NextResponse } from 'next/server'
import { executeWithPool } from '@/lib/ai-connection-pool'
import { hybridCaches } from '@/lib/cache/redis-cache'
import { ResponseHelpers, withCacheHeaders } from '@/lib/api-response-headers'
import { withCompression } from '@/lib/middleware/compression'
import { AIDeduplicator } from '@/lib/request-deduplication'
import { BatchOperations } from '@/lib/batch-processor'
import { getProgressiveAI } from '@/lib/progressive-ai'

async function enhancedATSOptimizerHandler(request) {
  const startTime = Date.now()
  
  try {
    const { resumeContent, jobDescription, targetCompany, userId, isPremium = false } = await request.json()
    
    // Validate inputs
    if (!resumeContent || !jobDescription || !userId) {
      return ResponseHelpers.error('Missing required fields: resumeContent, jobDescription, userId', 400)
    }
    
    if (resumeContent.length < 100) {
      return ResponseHelpers.error('Resume content too short (minimum 100 characters)', 400)
    }
    
    if (jobDescription.length < 50) {
      return ResponseHelpers.error('Job description too short (minimum 50 characters)', 400)
    }
    
    // Generate cache key
    const cacheKey = `ats-${targetCompany || 'general'}-${resumeContent.substring(0, 100)}-${jobDescription.substring(0, 50)}`
    
    // Check hybrid cache first
    const cachedResult = await hybridCaches.analysis.get(cacheKey)
    if (cachedResult) {
      console.log('📋 Returning cached ATS optimization from hybrid cache')
      return ResponseHelpers.cached(cachedResult, 'shortCache')
    }
    
    // Use deduplication for simultaneous identical requests
    const result = await AIDeduplicator.analyzeResume(resumeContent, jobDescription, async () => {
      const progressiveAI = getProgressiveAI()
      
      // Step 1: Extract keywords using cheaper model
      const keywordExtraction = await progressiveAI.execute(
        'keyword-detection',
        `Extract ATS keywords from this job description:\n${jobDescription}\n\nReturn as JSON array of keywords.`,
        { complexity: 'simple' }
      )
      
      const keywords = JSON.parse(keywordExtraction)
      
      // Step 2: Optimize keywords in resume (batch if possible)
      let optimizedResume
      try {
        optimizedResume = await BatchOperations.optimizeKeywords(resumeContent, keywords)
      } catch {
        // Fallback to direct optimization
        optimizedResume = await progressiveAI.execute(
          'content-enhancement',
          buildATSOptimizationPrompt(resumeContent, jobDescription, keywords, targetCompany),
          { complexity: isPremium ? 'complex' : 'medium' }
        )
      }
      
      // Step 3: Calculate ATS score
      const scoreAnalysis = await progressiveAI.execute(
        'basic-classification',
        `Calculate ATS score for this resume against job description.
Resume: ${optimizedResume}
Job: ${jobDescription}

Return JSON with:
- score (0-100)
- matchedKeywords (array)
- missingKeywords (array)
- formatting (pass/fail)`,
        { complexity: 'simple' }
      )
      
      const atsScore = JSON.parse(scoreAnalysis)
      
      return {
        success: true,
        originalScore: calculateBasicATSScore(resumeContent, keywords),
        optimizedScore: atsScore.score || 85,
        optimizedResume: optimizedResume,
        analysis: {
          keywordMatch: {
            matched: atsScore.matchedKeywords || [],
            missing: atsScore.missingKeywords || [],
            percentage: ((atsScore.matchedKeywords?.length || 0) / keywords.length * 100).toFixed(1)
          },
          formatting: {
            score: atsScore.formatting === 'pass' ? 100 : 50,
            issues: atsScore.formatting === 'fail' ? ['Consider using standard formatting'] : [],
            recommendations: generateFormattingRecommendations(resumeContent)
          },
          improvements: generateImprovements(resumeContent, optimizedResume, keywords)
        },
        recommendations: generateATSRecommendations(atsScore, isPremium),
        metadata: {
          targetCompany: targetCompany || 'General Application',
          optimizationLevel: isPremium ? 'Premium' : 'Standard',
          keywordsAnalyzed: keywords.length,
          improvementCount: 0
        }
      }
    })
    
    // Add performance metrics
    result.processingTime = Date.now() - startTime
    
    // Cache the result
    await hybridCaches.analysis.set(cacheKey, result, {
      ttl: 10 * 60 * 1000 // 10 minutes
    })
    
    return ResponseHelpers.cached(result, 'shortCache')
    
  } catch (error) {
    console.error('Enhanced ATS optimizer error:', error)
    
    if (error.message.includes('rate limit')) {
      return ResponseHelpers.error('Rate limit exceeded. Please upgrade to premium or try again later.', 429)
    }
    
    return ResponseHelpers.error('Failed to optimize ATS score', 500)
  }
}

function buildATSOptimizationPrompt(resume, jobDescription, keywords, company) {
  return `Optimize this resume for ATS (Applicant Tracking System) scoring:

RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

TARGET KEYWORDS:
${keywords.join(', ')}

COMPANY: ${company || 'General Application'}

REQUIREMENTS:
1. Naturally incorporate missing keywords without keyword stuffing
2. Maintain professional tone and readability
3. Ensure proper formatting for ATS parsing
4. Highlight relevant experience and skills
5. Use standard section headers (Experience, Education, Skills, etc.)
6. Include metrics and achievements where possible
7. Optimize for both ATS and human readers

Return the complete optimized resume.`
}

function calculateBasicATSScore(resume, keywords) {
  const resumeLower = resume.toLowerCase()
  const matchedKeywords = keywords.filter(keyword => 
    resumeLower.includes(keyword.toLowerCase())
  )
  
  return Math.min(Math.round((matchedKeywords.length / keywords.length) * 100), 100)
}

function generateFormattingRecommendations(resume) {
  const recommendations = []
  
  // Check for common formatting issues
  if (!resume.includes('Experience') && !resume.includes('EXPERIENCE')) {
    recommendations.push('Add clear "Experience" section header')
  }
  
  if (!resume.includes('Education') && !resume.includes('EDUCATION')) {
    recommendations.push('Add clear "Education" section header')
  }
  
  if (!resume.includes('Skills') && !resume.includes('SKILLS')) {
    recommendations.push('Add clear "Skills" section header')
  }
  
  if (resume.includes('|') || resume.includes('│')) {
    recommendations.push('Avoid tables or complex formatting')
  }
  
  if (!/\d{3,4}/.test(resume)) {
    recommendations.push('Include dates in standard format (MM/YYYY)')
  }
  
  return recommendations
}

function generateImprovements(original, optimized, keywords) {
  const improvements = []
  
  // Find newly added keywords
  keywords.forEach(keyword => {
    const originalCount = (original.match(new RegExp(keyword, 'gi')) || []).length
    const optimizedCount = (optimized.match(new RegExp(keyword, 'gi')) || []).length
    
    if (optimizedCount > originalCount) {
      improvements.push(`Added keyword "${keyword}" (${optimizedCount} occurrences)`)
    }
  })
  
  // Check for structural improvements
  if (!original.includes('Summary') && optimized.includes('Summary')) {
    improvements.push('Added professional summary section')
  }
  
  return improvements
}

function generateATSRecommendations(atsScore, isPremium) {
  const recommendations = []
  
  if (atsScore.score < 80) {
    recommendations.push('Consider adding more relevant keywords from the job description')
  }
  
  if (atsScore.missingKeywords?.length > 5) {
    recommendations.push(`Focus on incorporating these key skills: ${atsScore.missingKeywords.slice(0, 3).join(', ')}`)
  }
  
  recommendations.push('Use standard job titles and avoid creative titles')
  recommendations.push('Include both acronyms and full forms (e.g., "AI (Artificial Intelligence)")')
  
  if (isPremium) {
    recommendations.push('Premium: Consider industry-specific ATS optimization')
    recommendations.push('Premium: Add executive-level keywords for senior positions')
  }
  
  return recommendations
}

// Export with all middleware
export const POST = withCompression(
  withCacheHeaders(enhancedATSOptimizerHandler, 'shortCache')
)

// GET endpoint for API info
export async function GET() {
  return ResponseHelpers.cached({
    message: 'Enhanced ATS Optimizer API',
    version: '2.0',
    features: [
      'Progressive AI for cost optimization',
      'Keyword batch processing',
      'Hybrid caching system',
      'Request deduplication',
      'Smart ATS scoring',
      'Premium optimization options'
    ],
    endpoints: {
      POST: {
        description: 'Optimize resume for ATS scoring',
        requiredParams: ['resumeContent', 'jobDescription', 'userId'],
        optionalParams: ['targetCompany', 'isPremium']
      }
    }
  }, 'longCache')
}