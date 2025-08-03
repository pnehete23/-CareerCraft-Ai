// Production-Grade API Utilities for FRIDAY Resume Builder
import Anthropic from '@anthropic-ai/sdk'
import { 
  APIError, 
  ValidationError, 
  ExternalServiceError, 
  TimeoutError,
  withErrorHandler,
  validateRequired,
  validateString,
  validateArray,
  validateEmail,
  performanceMonitor,
  retryOperation
} from './error-handler'

// Claude AI Service Manager
export class ClaudeService {
  constructor() {
    this.apiKey = process.env.CLAUDE_API_KEY
    this.client = null
    this.models = {
      primary: 'claude-3-5-sonnet-20241022',
      fallback: 'claude-3-haiku-20240307',
      fast: 'claude-3-haiku-20240307'
    }
    this.initialized = false
  }

  async initialize() {
    if (this.initialized) return

    if (!this.apiKey) {
      throw new APIError(
        'Claude API key not configured. Please set CLAUDE_API_KEY in environment variables.',
        503,
        'CLAUDE_NOT_CONFIGURED'
      )
    }

    try {
      this.client = new Anthropic({
        apiKey: this.apiKey,
        maxRetries: 2,
        timeout: 90000
      })
      
      // Test connection
      await this.healthCheck()
      this.initialized = true
      console.log('✅ Claude AI service initialized successfully')
    } catch (error) {
      throw new ExternalServiceError('Failed to initialize Claude AI service', 'Claude', error)
    }
  }

  async healthCheck() {
    if (!this.client) await this.initialize()

    try {
      const response = await this.client.messages.create({
        model: this.models.fast,
        max_tokens: 10,
        temperature: 0.1,
        messages: [{ role: 'user', content: 'Test' }]
      })
      return { status: 'healthy', model: response.model }
    } catch (error) {
      throw new ExternalServiceError('Claude health check failed', 'Claude', error)
    }
  }

  async generateText(options) {
    const monitor = performanceMonitor('Claude Text Generation')
    
    try {
      if (!this.client) await this.initialize()

      const {
        prompt,
        systemPrompt = '',
        model = this.models.primary,
        maxTokens = 2000,
        temperature = 0.3,
        useRetry = true
      } = options

      validateRequired(prompt, 'prompt')
      validateString(prompt, 'prompt', 10, 100000)

      const operation = async () => {
        return await this.client.messages.create({
          model,
          max_tokens: maxTokens,
          temperature,
          system: systemPrompt,
          messages: [{ role: 'user', content: prompt }]
        })
      }

      let response
      if (useRetry) {
        response = await retryOperation(operation, 3, 1000)
      } else {
        response = await operation()
      }

      const duration = monitor.end()
      const content = response.content[0]?.text

      if (!content) {
        throw new APIError('No content generated from Claude', 500, 'GENERATION_FAILED')
      }

      return {
        content,
        model: response.model,
        usage: response.usage,
        metadata: {
          duration,
          timestamp: new Date().toISOString(),
          service: 'claude'
        }
      }

    } catch (error) {
      monitor.end()
      
      if (error.status === 404) {
        // Try fallback model
        console.warn(`⚠️ Primary model ${model} not available, trying fallback`)
        return this.generateText({ ...options, model: this.models.fallback, useRetry: false })
      }
      
      throw this.handleClaudeError(error)
    }
  }

  handleClaudeError(error) {
    if (error instanceof APIError) {
      return error
    }

    switch (error.status) {
      case 400:
        return new ValidationError(`Invalid request to Claude: ${error.message}`)
      case 401:
        return new APIError('Invalid Claude API key', 401, 'CLAUDE_AUTH_ERROR')
      case 429:
        return new APIError('Claude rate limit exceeded', 429, 'CLAUDE_RATE_LIMIT')
      case 500:
      case 502:
      case 503:
        return new ExternalServiceError('Claude service temporarily unavailable', 'Claude', error)
      default:
        return new ExternalServiceError(`Claude API error: ${error.message}`, 'Claude', error)
    }
  }
}

// PDF Generation Service
export class PDFService {
  constructor() {
    this.endpoints = [
      'https://api.latex.codecogs.com/pdf',
      'https://latex.dev/api/v1/compile'
    ]
  }

  async generateFromLatex(latexCode) {
    validateRequired(latexCode, 'latexCode')
    validateString(latexCode, 'latexCode', 50, 50000)

    const monitor = performanceMonitor('PDF Generation')

    try {
      // Try primary service
      return await this.tryLatexService(latexCode, this.endpoints[0])
    } catch (primaryError) {
      console.warn('⚠️ Primary PDF service failed, trying fallback')
      
      try {
        return await this.tryLatexService(latexCode, this.endpoints[1])
      } catch (fallbackError) {
        monitor.end()
        throw new ExternalServiceError(
          'All PDF generation services failed',
          'PDF Generator',
          fallbackError
        )
      }
    }
  }

  async tryLatexService(latexCode, endpoint) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        latex: latexCode,
        format: 'pdf',
        quality: 'high'
      }),
      timeout: 30000
    })

    if (!response.ok) {
      throw new Error(`PDF service error: ${response.status}`)
    }

    const pdfBuffer = await response.arrayBuffer()
    return {
      pdf: Buffer.from(pdfBuffer),
      size: pdfBuffer.byteLength,
      mimeType: 'application/pdf'
    }
  }
}

// Resume Data Processor
export class ResumeProcessor {
  static validateResumeData(data) {
    if (!data || typeof data !== 'object') {
      throw new ValidationError('Resume data must be a valid object')
    }

    // Validate personal info
    if (data.personalInfo) {
      if (data.personalInfo.email) {
        validateEmail(data.personalInfo.email)
      }
      if (data.personalInfo.name) {
        validateString(data.personalInfo.name, 'name', 2, 100)
      }
    }

    // Validate arrays
    const arrayFields = ['experience', 'education', 'skills', 'projects', 'achievements']
    arrayFields.forEach(field => {
      if (data[field] && !Array.isArray(data[field])) {
        throw new ValidationError(`${field} must be an array`)
      }
    })

    return true
  }

  static sanitizeResumeData(data) {
    const sanitized = JSON.parse(JSON.stringify(data))

    // Sanitize strings
    const sanitizeString = (str) => {
      if (typeof str !== 'string') return str
      return str.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
                .trim()
    }

    // Recursively sanitize object
    const sanitizeObject = (obj) => {
      if (Array.isArray(obj)) {
        return obj.map(sanitizeObject)
      } else if (obj && typeof obj === 'object') {
        const sanitizedObj = {}
        for (const [key, value] of Object.entries(obj)) {
          sanitizedObj[key] = sanitizeObject(value)
        }
        return sanitizedObj
      } else if (typeof obj === 'string') {
        return sanitizeString(obj)
      }
      return obj
    }

    return sanitizeObject(sanitized)
  }

  static enhanceResumeData(data, enhancements = []) {
    const enhanced = { ...data }

    // Apply enhancements based on selected features
    enhancements.forEach(enhancement => {
      switch (enhancement) {
        case 'ats-optimizer':
          enhanced.atsOptimized = true
          break
        case 'keyword-enhancer':
          enhanced.keywordsEnhanced = true
          break
        case 'impact-quantifier':
          enhanced.impactQuantified = true
          break
        // Add more enhancement logic
      }
    })

    return enhanced
  }
}

// File Processing Service
export class FileProcessor {
  static async extractTextFromFile(file, fileType) {
    const monitor = performanceMonitor('File Text Extraction')

    try {
      switch (fileType.toLowerCase()) {
        case 'pdf':
          return await this.extractFromPDF(file)
        case 'docx':
        case 'doc':
          return await this.extractFromWord(file)
        case 'txt':
          return await this.extractFromText(file)
        default:
          throw new ValidationError(`Unsupported file type: ${fileType}`)
      }
    } catch (error) {
      monitor.end()
      throw new APIError(`File processing failed: ${error.message}`, 400, 'FILE_PROCESSING_ERROR')
    }
  }

  static async extractFromPDF(buffer) {
    // Implementation for PDF text extraction
    // This would use a PDF parsing library
    return 'Extracted PDF text'
  }

  static async extractFromWord(buffer) {
    // Implementation for Word document extraction
    return 'Extracted Word text'
  }

  static async extractFromText(buffer) {
    return buffer.toString('utf-8')
  }
}

// Cache Manager
export class CacheManager {
  constructor() {
    this.cache = new Map()
    this.ttl = 5 * 60 * 1000 // 5 minutes
  }

  set(key, value, customTTL = null) {
    const ttl = customTTL || this.ttl
    const expiry = Date.now() + ttl
    this.cache.set(key, { value, expiry })
  }

  get(key) {
    const item = this.cache.get(key)
    if (!item) return null

    if (Date.now() > item.expiry) {
      this.cache.delete(key)
      return null
    }

    return item.value
  }

  delete(key) {
    return this.cache.delete(key)
  }

  clear() {
    this.cache.clear()
  }

  size() {
    return this.cache.size
  }
}

// API Response Builder
export class ResponseBuilder {
  static success(data, metadata = {}) {
    return {
      success: true,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        ...metadata
      }
    }
  }

  static error(message, code = 'UNKNOWN_ERROR', details = null) {
    return {
      success: false,
      error: {
        message,
        code,
        timestamp: new Date().toISOString(),
        details
      }
    }
  }

  static paginated(data, page, limit, total, metadata = {}) {
    return {
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      },
      metadata: {
        timestamp: new Date().toISOString(),
        ...metadata
      }
    }
  }
}

// Initialize services
export const claudeService = new ClaudeService()
export const pdfService = new PDFService()
export const cacheManager = new CacheManager()

// Export all utilities
export default {
  ClaudeService,
  PDFService,
  ResumeProcessor,
  FileProcessor,
  CacheManager,
  ResponseBuilder,
  claudeService,
  pdfService,
  cacheManager,
  withErrorHandler
} 