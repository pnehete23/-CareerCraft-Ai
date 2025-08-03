// Production-Grade Error Handling System for FRIDAY Resume Builder
import { NextResponse } from 'next/server'

export class APIError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message)
    this.name = 'APIError'
    this.statusCode = statusCode
    this.code = code
    this.details = details
    this.timestamp = new Date().toISOString()
  }
}

export class ValidationError extends APIError {
  constructor(message, field = null, value = null) {
    super(message, 400, 'VALIDATION_ERROR', { field, value })
  }
}

export class AuthenticationError extends APIError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR')
  }
}

export class AuthorizationError extends APIError {
  constructor(message = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR')
  }
}

export class NotFoundError extends APIError {
  constructor(message = 'Resource not found', resource = null) {
    super(message, 404, 'NOT_FOUND_ERROR', { resource })
  }
}

export class RateLimitError extends APIError {
  constructor(message = 'Rate limit exceeded', retryAfter = 60) {
    super(message, 429, 'RATE_LIMIT_ERROR', { retryAfter })
  }
}

export class ExternalServiceError extends APIError {
  constructor(message, service, originalError = null) {
    super(message, 502, 'EXTERNAL_SERVICE_ERROR', { service, originalError: originalError?.message })
  }
}

export class TimeoutError extends APIError {
  constructor(message = 'Request timeout', timeout = null) {
    super(message, 408, 'TIMEOUT_ERROR', { timeout })
  }
}

// Error Response Formatter
export function formatErrorResponse(error, includeStack = false) {
  const isProduction = process.env.NODE_ENV === 'production'
  
  // Log error for monitoring
  console.error('🚨 API Error:', {
    message: error.message,
    code: error.code || 'UNKNOWN_ERROR',
    statusCode: error.statusCode || 500,
    timestamp: error.timestamp || new Date().toISOString(),
    stack: error.stack,
    details: error.details
  })

  const response = {
    success: false,
    error: {
      message: error.message || 'An unexpected error occurred',
      code: error.code || 'UNKNOWN_ERROR',
      timestamp: error.timestamp || new Date().toISOString()
    }
  }

  // Add details in development or for specific error types
  if (!isProduction || includeStack) {
    response.error.details = error.details
  }

  // Add stack trace in development
  if (!isProduction && includeStack) {
    response.error.stack = error.stack
  }

  return response
}

// Global Error Handler Wrapper
export function withErrorHandler(handler) {
  return async function(request, context) {
    try {
      return await handler(request, context)
    } catch (error) {
      // Handle different error types
      if (error instanceof APIError) {
        return NextResponse.json(
          formatErrorResponse(error),
          { status: error.statusCode }
        )
      }

      // Handle Claude/Anthropic API errors
      if (error.status && error.message) {
        let apiError
        switch (error.status) {
          case 400:
            apiError = new ValidationError(`Invalid request: ${error.message}`)
            break
          case 401:
            apiError = new AuthenticationError('Invalid API key or authentication failed')
            break
          case 403:
            apiError = new AuthorizationError('API access forbidden')
            break
          case 404:
            apiError = new NotFoundError(`Model not found: ${error.message}`)
            break
          case 429:
            apiError = new RateLimitError('API rate limit exceeded')
            break
          case 500:
          case 502:
          case 503:
            apiError = new ExternalServiceError('AI service temporarily unavailable', 'Claude')
            break
          default:
            apiError = new APIError(`External API error: ${error.message}`, error.status)
        }
        
        return NextResponse.json(
          formatErrorResponse(apiError),
          { status: apiError.statusCode }
        )
      }

      // Handle timeout errors
      if (error.name === 'TimeoutError' || error.message?.includes('timeout')) {
        const timeoutError = new TimeoutError('Request timed out')
        return NextResponse.json(
          formatErrorResponse(timeoutError),
          { status: timeoutError.statusCode }
        )
      }

      // Handle validation errors
      if (error.name === 'ValidationError' || error.message?.includes('validation')) {
        const validationError = new ValidationError(error.message)
        return NextResponse.json(
          formatErrorResponse(validationError),
          { status: validationError.statusCode }
        )
      }

      // Generic error fallback
      const genericError = new APIError(
        process.env.NODE_ENV === 'production' 
          ? 'An unexpected error occurred' 
          : error.message,
        500,
        'INTERNAL_ERROR',
        process.env.NODE_ENV !== 'production' ? { originalError: error.message } : null
      )

      return NextResponse.json(
        formatErrorResponse(genericError, process.env.NODE_ENV !== 'production'),
        { status: 500 }
      )
    }
  }
}

// Input Validation Helpers
export function validateRequired(value, fieldName) {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    throw new ValidationError(`${fieldName} is required`, fieldName, value)
  }
  return value
}

export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    throw new ValidationError('Invalid email format', 'email', email)
  }
  return email
}

export function validateString(value, fieldName, minLength = 0, maxLength = Infinity) {
  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string`, fieldName, typeof value)
  }
  if (value.length < minLength) {
    throw new ValidationError(`${fieldName} must be at least ${minLength} characters`, fieldName, value.length)
  }
  if (value.length > maxLength) {
    throw new ValidationError(`${fieldName} must be at most ${maxLength} characters`, fieldName, value.length)
  }
  return value
}

export function validateArray(value, fieldName, minItems = 0, maxItems = Infinity) {
  if (!Array.isArray(value)) {
    throw new ValidationError(`${fieldName} must be an array`, fieldName, typeof value)
  }
  if (value.length < minItems) {
    throw new ValidationError(`${fieldName} must have at least ${minItems} items`, fieldName, value.length)
  }
  if (value.length > maxItems) {
    throw new ValidationError(`${fieldName} must have at most ${maxItems} items`, fieldName, value.length)
  }
  return value
}

export function validateEnum(value, fieldName, allowedValues) {
  if (!allowedValues.includes(value)) {
    throw new ValidationError(
      `${fieldName} must be one of: ${allowedValues.join(', ')}`, 
      fieldName, 
      value
    )
  }
  return value
}

// Rate Limiting Helper
const rateLimitStore = new Map()

export function rateLimit(key, limit = 100, windowMs = 60000) {
  const now = Date.now()
  const windowStart = now - windowMs
  
  if (!rateLimitStore.has(key)) {
    rateLimitStore.set(key, [])
  }
  
  const requests = rateLimitStore.get(key)
  
  // Remove old requests outside the window
  const validRequests = requests.filter(timestamp => timestamp > windowStart)
  
  if (validRequests.length >= limit) {
    throw new RateLimitError(`Rate limit exceeded. Maximum ${limit} requests per ${windowMs/1000} seconds`)
  }
  
  // Add current request
  validRequests.push(now)
  rateLimitStore.set(key, validRequests)
  
  return true
}

// Health Check Helper
export function createHealthCheck(serviceName, version = '1.0.0') {
  return {
    service: serviceName,
    version,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  }
}

// Performance Monitoring
export function performanceMonitor(operationName) {
  const start = performance.now()
  
  return {
    end: () => {
      const duration = performance.now() - start
      console.log(`⚡ ${operationName} completed in ${duration.toFixed(2)}ms`)
      return duration
    }
  }
}

// Retry Logic Helper
export async function retryOperation(operation, maxRetries = 3, delay = 1000) {
  let lastError
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      
      if (attempt === maxRetries) {
        throw new APIError(
          `Operation failed after ${maxRetries} attempts: ${error.message}`,
          500,
          'RETRY_EXHAUSTED',
          { attempts: maxRetries, lastError: error.message }
        )
      }
      
      console.warn(`⚠️ Attempt ${attempt} failed, retrying in ${delay}ms:`, error.message)
      await new Promise(resolve => setTimeout(resolve, delay * attempt))
    }
  }
  
  throw lastError
}

export default {
  APIError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  RateLimitError,
  ExternalServiceError,
  TimeoutError,
  withErrorHandler,
  formatErrorResponse,
  validateRequired,
  validateEmail,
  validateString,
  validateArray,
  validateEnum,
  rateLimit,
  createHealthCheck,
  performanceMonitor,
  retryOperation
} 