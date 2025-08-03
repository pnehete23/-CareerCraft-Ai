import { NextResponse } from 'next/server'
import { enhanceLatexCode } from '../../../lib/latex-enhancement-engine'

// PRODUCTION-GRADE LATEX ENHANCEMENT API
// Specifically designed to enhance LaTeX code content with AI

const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY

// Rate limiting configuration
const RATE_LIMIT = {
  requestsPerMinute: 20,
  requestsPerHour: 200
}

// In-memory rate limiting (use Redis in production)
const rateLimitStore = new Map()

export async function POST(request) {
  const startTime = Date.now()
  const clientIP = request.headers.get('x-forwarded-for') || 'unknown'
  
  try {
    console.log('🚀 FRIDAY LATEX ENHANCEMENT: Starting LaTeX code enhancement...')
    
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

    // Parse request data
    let requestData
    try {
      requestData = await request.json()
      console.log('📋 FRIDAY: LaTeX enhancement request data parsed successfully')
    } catch (parseError) {
      console.error('❌ FRIDAY: Failed to parse request JSON:', parseError)
      return NextResponse.json({
        success: false,
        error: 'Invalid JSON in request body',
        code: 'INVALID_JSON'
      }, { status: 400 })
    }

    const {
      latexCode,
      enhancementType = 'quantify-achievements',
      userData = {},
      jobDescription = '',
      targetRole = '',
      targetIndustry = 'technology'
    } = requestData

    // Validate required data
    if (!latexCode) {
      console.error('❌ FRIDAY: Missing LaTeX code')
      return NextResponse.json({
        success: false,
        error: 'LaTeX code is required for enhancement',
        code: 'MISSING_LATEX_CODE'
      }, { status: 400 })
    }

    // Validate LaTeX code structure
    if (!latexCode.includes('\\documentclass') || !latexCode.includes('\\begin{document}')) {
      console.error('❌ FRIDAY: Invalid LaTeX structure')
      return NextResponse.json({
        success: false,
        error: 'Invalid LaTeX code structure. Must include documentclass and begin{document}',
        code: 'INVALID_LATEX_STRUCTURE'
      }, { status: 400 })
    }

    // Validate enhancement type
    const validEnhancementTypes = [
      'quantify-achievements',
      'add-metrics',
      'enhance-experience',
      'optimize-skills',
      'improve-summary',
      'add-keywords',
      'strengthen-verbs',
      'format-optimization',
      'ats-optimization',
      'indian-market-focus'
    ]

    if (!validEnhancementTypes.includes(enhancementType)) {
      console.error(`❌ FRIDAY: Invalid enhancement type: ${enhancementType}`)
      return NextResponse.json({
        success: false,
        error: `Invalid enhancement type: ${enhancementType}`,
        code: 'INVALID_ENHANCEMENT_TYPE',
        availableTypes: validEnhancementTypes
      }, { status: 400 })
    }

    console.log(`✅ FRIDAY: Processing ${enhancementType} enhancement for LaTeX code...`)

    // Execute LaTeX enhancement
    const enhancementResult = await enhanceLatexCode(
      latexCode,
      enhancementType,
      userData,
      jobDescription
    )

    if (!enhancementResult.success) {
      throw new Error(enhancementResult.error || 'Enhancement failed')
    }

    console.log(`✅ FRIDAY: LaTeX enhancement completed successfully using ${enhancementType}`)

    const duration = Date.now() - startTime
    
    // Update rate limiting
    updateRateLimit(clientIP)

    // Return comprehensive response
    return NextResponse.json({
      success: true,
      originalLatexCode: latexCode,
      enhancedLatexCode: enhancementResult.enhancedLatexCode,
      enhancementType,
      changes: enhancementResult.changes,
      metrics: {
        ...enhancementResult.metrics,
        changesCount: enhancementResult.changes?.length || 0,
        enhancementQuality: calculateEnhancementQuality(enhancementResult),
        processingTime: duration
      },
      metadata: {
        enhancementEngine: 'LaTeX-Specific-AI',
        timestamp: new Date().toISOString(),
        version: '1.0-production',
        targetRole,
        targetIndustry,
        features: {
          latexSpecific: true,
          contentModification: true,
          realTimeEnhancement: true,
          atsOptimized: true,
          indianMarketFocused: true
        },
        performance: {
          duration,
          latexLengthBefore: latexCode.length,
          latexLengthAfter: enhancementResult.enhancedLatexCode.length,
          improvementRatio: Math.round((enhancementResult.enhancedLatexCode.length / latexCode.length) * 100)
        }
      }
    })

  } catch (error) {
    const duration = Date.now() - startTime
    console.error('❌ FRIDAY LATEX ENHANCEMENT: Enhancement error:', error)

    // Handle different error types
    let statusCode = 500
    let errorCode = 'ENHANCEMENT_FAILED'

    if (error.message?.includes('API key')) {
      statusCode = 401
      errorCode = 'CLAUDE_AUTH_ERROR'
    } else if (error.message?.includes('rate limit')) {
      statusCode = 429
      errorCode = 'CLAUDE_RATE_LIMIT'
    } else if (error.message?.includes('LaTeX')) {
      statusCode = 400
      errorCode = 'LATEX_PROCESSING_ERROR'
    }

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to enhance LaTeX code',
      code: errorCode,
      timestamp: new Date().toISOString(),
      duration,
      debugInfo: {
        enhancementType: requestData?.enhancementType,
        latexLength: requestData?.latexCode?.length || 0,
        hasUserData: !!requestData?.userData,
        hasJobDescription: !!requestData?.jobDescription
      }
    }, { status: statusCode })
  }
}

// Rate limiting functions
function checkRateLimit(clientIP) {
  const now = Date.now()
  const windowMinute = Math.floor(now / (60 * 1000))
  const windowHour = Math.floor(now / (60 * 60 * 1000))
  
  const keyMinute = `${clientIP}-${windowMinute}`
  const keyHour = `${clientIP}-${windowHour}`
  
  const requestsThisMinute = rateLimitStore.get(keyMinute) || 0
  const requestsThisHour = rateLimitStore.get(keyHour) || 0
  
  if (requestsThisMinute >= RATE_LIMIT.requestsPerMinute) {
    return { allowed: false, retryAfter: 60 - (Math.floor(now / 1000) % 60) }
  }
  
  if (requestsThisHour >= RATE_LIMIT.requestsPerHour) {
    return { allowed: false, retryAfter: 3600 - (Math.floor(now / 1000) % 3600) }
  }
  
  return { allowed: true }
}

function updateRateLimit(clientIP) {
  const now = Date.now()
  const windowMinute = Math.floor(now / (60 * 1000))
  const windowHour = Math.floor(now / (60 * 60 * 1000))
  
  const keyMinute = `${clientIP}-${windowMinute}`
  const keyHour = `${clientIP}-${windowHour}`
  
  rateLimitStore.set(keyMinute, (rateLimitStore.get(keyMinute) || 0) + 1)
  rateLimitStore.set(keyHour, (rateLimitStore.get(keyHour) || 0) + 1)
  
  // Clean up old entries
  setTimeout(() => {
    rateLimitStore.delete(keyMinute)
  }, 70000) // Clean after 70 seconds
  
  setTimeout(() => {
    rateLimitStore.delete(keyHour)
  }, 3700000) // Clean after ~1 hour
}

// Calculate enhancement quality score
function calculateEnhancementQuality(enhancementResult) {
  const changes = enhancementResult.changes || []
  const metrics = enhancementResult.metrics || {}
  
  let qualityScore = 50 // Base score
  
  // Add points for changes
  qualityScore += Math.min(changes.length * 5, 30) // Max 30 points for changes
  
  // Add points for metrics
  if (metrics.metricsAdded > 0) qualityScore += 10
  if (metrics.quantificationRate > 0) qualityScore += Math.min(metrics.quantificationRate / 5, 20)
  
  // Add points for specific enhancement types
  const changeTypes = changes.map(c => c.type)
  if (changeTypes.includes('percentage_added')) qualityScore += 5
  if (changeTypes.includes('number_added')) qualityScore += 5
  if (changeTypes.includes('financial_metric_added')) qualityScore += 5
  
  return Math.min(Math.round(qualityScore), 100)
}

// GET endpoint for API status and available enhancements
export async function GET() {
  try {
    return NextResponse.json({
      status: 'operational',
      service: 'FRIDAY LaTeX Enhancement Engine',
      version: '1.0-production',
      timestamp: new Date().toISOString(),
      capabilities: [
        'LaTeX code enhancement',
        'Achievement quantification',
        'Metrics addition',
        'Experience enhancement',
        'Skills optimization',
        'Summary improvement',
        'Keyword optimization',
        'ATS optimization',
        'Indian market focus'
      ],
      availableEnhancements: [
        {
          type: 'quantify-achievements',
          name: 'Achievement Quantifier',
          description: 'Add specific numbers and metrics to achievements'
        },
        {
          type: 'add-metrics',
          name: 'Metrics Enhancer',
          description: 'Add business metrics and KPIs'
        },
        {
          type: 'enhance-experience',
          name: 'Experience Enhancer',
          description: 'Improve work experience descriptions'
        },
        {
          type: 'optimize-skills',
          name: 'Skills Optimizer',
          description: 'Reorganize and optimize skills section'
        },
        {
          type: 'improve-summary',
          name: 'Summary Improver',
          description: 'Enhance professional summary'
        },
        {
          type: 'add-keywords',
          name: 'Keyword Optimizer',
          description: 'Add ATS-friendly keywords'
        },
        {
          type: 'strengthen-verbs',
          name: 'Action Verb Strengthener',
          description: 'Replace weak verbs with powerful alternatives'
        },
        {
          type: 'format-optimization',
          name: 'Format Optimizer',
          description: 'Optimize LaTeX formatting and structure'
        },
        {
          type: 'ats-optimization',
          name: 'ATS Optimizer',
          description: 'Optimize for Applicant Tracking Systems'
        },
        {
          type: 'indian-market-focus',
          name: 'Indian Market Optimizer',
          description: 'Optimize for Indian job market'
        }
      ],
      rateLimit: RATE_LIMIT,
      features: {
        realTimeEnhancement: true,
        latexSpecific: true,
        aiPowered: true,
        productionReady: true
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