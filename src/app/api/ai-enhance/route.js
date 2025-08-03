import { NextResponse } from 'next/server'
import { enhancementEngine, enhancementLogger, ENHANCEMENT_REGISTRY } from '../../../lib/enhancement-engine'

// PRODUCTION-GRADE AI ENHANCEMENT ENGINE - SUPPORTS ALL 50 ENHANCEMENT TYPES
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY

// Rate limiting configuration
const RATE_LIMIT = {
  requestsPerMinute: 30,
  requestsPerHour: 300
}

// In-memory rate limiting (use Redis in production)
const rateLimitStore = new Map()

export async function POST(request) {
  const startTime = Date.now()
  const clientIP = request.headers.get('x-forwarded-for') || 'unknown'
  
  try {
    console.log('🚀 FRIDAY PRODUCTION: Starting AI enhancement engine...')
    
    // Rate limiting check
    const rateLimitResult = checkRateLimit(clientIP)
    if (!rateLimitResult.allowed) {
      return NextResponse.json({
        success: false,
        error: 'Rate limit exceeded. Please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: rateLimitResult.retryAfter
      }, { status: 429 })
    }

    // Validate Claude API Key
    if (!CLAUDE_API_KEY) {
      console.error('❌ FRIDAY: Claude API key not configured')
      return NextResponse.json({
        success: false,
        error: 'AI service not configured',
        code: 'AI_NOT_CONFIGURED'
      }, { status: 503 })
    }

    // Parse request data with enhanced error handling
    let requestData
    try {
      requestData = await request.json()
      console.log('📋 FRIDAY: Request data parsed successfully')
    } catch (parseError) {
      console.error('❌ FRIDAY: Failed to parse request JSON:', parseError)
      return NextResponse.json({
        success: false,
        error: 'Invalid JSON in request body',
        code: 'INVALID_JSON'
      }, { status: 400 })
    }

    const {
      resumeData,
      enhancementType = 'ats-optimizer',
      jobDescription = '',
      targetRole = '',
      experienceLevel = 'mid',
      targetIndustry = 'technology'
    } = requestData

    // Enhanced validation
    if (!resumeData && !jobDescription) {
      console.error('❌ FRIDAY: Missing required data')
      return NextResponse.json({
        success: false,
        error: 'Either resume data or job description is required for enhancement',
        code: 'MISSING_DATA',
        details: {
          resumeData: resumeData ? 'present' : 'missing',
          jobDescription: jobDescription ? 'present' : 'missing'
        }
      }, { status: 400 })
    }

    // Validate enhancement type
    const enhancementConfig = ENHANCEMENT_REGISTRY[enhancementType]
    if (!enhancementConfig) {
      console.error(`❌ FRIDAY: Invalid enhancement type: ${enhancementType}`)
      return NextResponse.json({
        success: false,
        error: `Invalid enhancement type: ${enhancementType}`,
        code: 'INVALID_ENHANCEMENT_TYPE',
        availableTypes: Object.keys(ENHANCEMENT_REGISTRY)
      }, { status: 400 })
    }

    console.log(`✅ FRIDAY: Processing ${enhancementConfig.name} enhancement...`)

    // Execute enhancement using the enhanced engine
    const result = await enhancementEngine.executeEnhancement(enhancementType, {
      resumeData,
      jobDescription,
      targetRole,
      experienceLevel,
      targetIndustry
    })

    const duration = Date.now() - startTime
    
    // Log successful enhancement
    console.log(`✅ FRIDAY: ${enhancementConfig.name} completed in ${duration}ms`)

    return NextResponse.json({
      success: true,
      enhancementType,
      enhancementName: enhancementConfig.name,
      category: enhancementConfig.category,
      enhancedData: result.enhancedData,
      metrics: result.metadata,
      uniqueIdentifiers: result.metadata.uniqueIdentifiers,
      metadata: {
        model: result.metadata.model,
        timestamp: result.metadata.timestamp,
        duration: result.metadata.duration,
        aiService: result.metadata.aiService,
        version: result.metadata.version,
        rateLimitRemaining: rateLimitResult.remaining,
        inputSize: result.metadata.inputSize,
        outputSize: result.metadata.outputSize
      }
    })

  } catch (error) {
    const duration = Date.now() - startTime
    console.error('❌ FRIDAY: Enhancement error:', error)

    // Handle different error types
    let statusCode = 500
    let errorCode = 'ENHANCEMENT_FAILED'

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
      error: error.message || 'Failed to enhance resume data',
      code: errorCode,
      timestamp: new Date().toISOString(),
      duration
    }, { status: statusCode })
  }
}

// Rate limiting function
function checkRateLimit(clientIP) {
  const now = Date.now()
  const minuteKey = `${clientIP}:minute:${Math.floor(now / 60000)}`
  const hourKey = `${clientIP}:hour:${Math.floor(now / 3600000)}`

  const minuteCount = rateLimitStore.get(minuteKey) || 0
  const hourCount = rateLimitStore.get(hourKey) || 0

  if (minuteCount >= RATE_LIMIT.requestsPerMinute || hourCount >= RATE_LIMIT.requestsPerHour) {
    return {
      allowed: false,
      retryAfter: 60,
      remaining: 0
    }
  }

  // Update counters
  rateLimitStore.set(minuteKey, minuteCount + 1)
  rateLimitStore.set(hourKey, hourCount + 1)

  // Clean up old entries (simple cleanup)
  setTimeout(() => {
    rateLimitStore.delete(minuteKey)
  }, 60000)

  return {
    allowed: true,
    remaining: Math.min(
      RATE_LIMIT.requestsPerMinute - minuteCount - 1,
      RATE_LIMIT.requestsPerHour - hourCount - 1
    )
  }
}

// GET endpoint for API status and available enhancements
export async function GET() {
  try {
    const logs = enhancementLogger.getLogs()
    const stats = Object.keys(ENHANCEMENT_REGISTRY).reduce((acc, type) => {
      acc[type] = enhancementLogger.getEnhancementStats(type)
      return acc
    }, {})

    return NextResponse.json({
      status: 'operational',
      service: 'FRIDAY AI Enhancement Engine',
      aiProvider: 'Claude (Anthropic)',
      version: '4.0-production',
      timestamp: new Date().toISOString(),
      enhancements: Object.keys(ENHANCEMENT_REGISTRY).length,
      categories: [...new Set(Object.values(ENHANCEMENT_REGISTRY).map(e => e.category))],
      rateLimits: RATE_LIMIT,
      availableEnhancements: ENHANCEMENT_REGISTRY,
      statistics: {
        totalRequests: logs.length,
        successRate: logs.filter(log => log.result.success).length / logs.length * 100,
        averageProcessingTime: logs.reduce((sum, log) => sum + log.result.processingTime, 0) / logs.length,
        enhancementStats: stats
      }
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    }, { status: 503 })
  }
} 