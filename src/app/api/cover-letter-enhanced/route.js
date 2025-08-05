// Enhanced Cover Letter API with All Performance Optimizations
import { NextResponse } from 'next/server'
import { executeWithPool } from '@/lib/ai-connection-pool'
import { hybridCaches } from '@/lib/cache/redis-cache'
import { ResponseHelpers, withCacheHeaders } from '@/lib/api-response-headers'
import { withCompression } from '@/lib/middleware/compression'
import { AIDeduplicator } from '@/lib/request-deduplication'
import { ProgressiveOperations } from '@/lib/progressive-ai'
import { 
  validateRequired, 
  validateString,
  validateEnum
} from '@/lib/error-handler'

async function enhancedCoverLetterHandler(request) {
  const startTime = Date.now()
  
  try {
    const requestData = await request.json()
    
    // Validate inputs
    const validated = validateCoverLetterInputs(requestData)
    
    // Generate cache key
    const cacheKey = `cover-${validated.companyName}-${validated.jobTitle}-${validated.tone}-${validated.length}`
    
    // Check hybrid cache first
    const cachedResult = await hybridCaches.ai.get(cacheKey)
    if (cachedResult) {
      console.log('📋 Returning cached cover letter from hybrid cache')
      return ResponseHelpers.cached(cachedResult, 'shortCache')
    }
    
    // Use deduplication for simultaneous identical requests
    const result = await AIDeduplicator.generateCoverLetter(validated, async () => {
      // Use progressive AI for cost-effective generation
      const coverLetter = await ProgressiveOperations.generateCoverLetter(
        {
          role: validated.jobTitle,
          company: validated.companyName,
          ...validated
        },
        validated.isPremium ? 'premium' : 'good'
      )
      
      // Analyze the generated cover letter
      const analysis = await executeWithPool(async (claude) => {
        const analysisPrompt = `Analyze this cover letter for effectiveness:
${coverLetter}

Provide scores (0-100) for:
1. ATS optimization
2. Personalization
3. Professional tone
4. Keyword match
5. Overall impact

Return as JSON.`

        const response = await claude.messages.create({
          model: 'claude-3-haiku-20240307', // Use cheaper model for analysis
          max_tokens: 500,
          temperature: 0.2,
          messages: [{ role: 'user', content: analysisPrompt }]
        })
        
        return JSON.parse(response.content[0].text)
      })
      
      return {
        success: true,
        coverLetter,
        analysis,
        metadata: {
          tone: validated.tone,
          length: validated.length,
          wordCount: coverLetter.split(' ').length,
          generatedAt: new Date().toISOString()
        }
      }
    })
    
    // Cache the result in hybrid cache
    await hybridCaches.ai.set(cacheKey, result, {
      ttl: 5 * 60 * 1000 // 5 minutes
    })
    
    // Add performance metrics
    result.processingTime = Date.now() - startTime
    
    return ResponseHelpers.cached(result, 'shortCache')
    
  } catch (error) {
    console.error('Enhanced cover letter error:', error)
    
    if (error.message.includes('rate limit')) {
      return ResponseHelpers.error('Rate limit exceeded. Please try again later.', 429)
    }
    
    if (error.message.includes('validation')) {
      return ResponseHelpers.error(error.message, 400)
    }
    
    return ResponseHelpers.error('Failed to generate cover letter', 500)
  }
}

function validateCoverLetterInputs(data) {
  validateRequired(data, ['jobTitle', 'companyName'])
  validateString(data.jobTitle, 'jobTitle', 2, 100)
  validateString(data.companyName, 'companyName', 2, 100)
  
  if (data.tone) {
    validateEnum(data.tone, 'tone', ['professional', 'enthusiastic', 'formal', 'conversational'])
  }
  
  if (data.length) {
    validateEnum(data.length, 'length', ['short', 'medium', 'long'])
  }
  
  return {
    jobTitle: data.jobTitle.trim(),
    companyName: data.companyName.trim(),
    jobDescription: data.jobDescription?.trim() || '',
    resumeData: data.resumeData || {},
    userProfile: data.userProfile || {},
    tone: data.tone || 'professional',
    length: data.length || 'medium',
    focusAreas: data.focusAreas || [],
    isPremium: data.isPremium || false
  }
}

// Export with all middleware
export const POST = withCompression(
  withCacheHeaders(enhancedCoverLetterHandler, 'shortCache')
)

// GET endpoint for API info
export async function GET() {
  return ResponseHelpers.cached({
    message: 'Enhanced Cover Letter Generation API',
    version: '2.0',
    features: [
      'AI connection pooling',
      'Hybrid caching (Redis + Memory)',
      'Request deduplication',
      'Progressive AI model selection',
      'Response compression',
      'Smart cache headers'
    ],
    endpoints: {
      POST: {
        description: 'Generate AI-powered cover letter',
        requiredParams: ['jobTitle', 'companyName'],
        optionalParams: [
          'jobDescription',
          'resumeData',
          'userProfile',
          'tone',
          'length',
          'focusAreas',
          'isPremium'
        ]
      }
    }
  }, 'longCache')
}