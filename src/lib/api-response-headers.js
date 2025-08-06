// API Response Headers Utility
// Adds caching and performance headers to API responses

import { NextResponse } from 'next/server'

// Cache control presets
export const CachePresets = {
  // No caching
  noCache: {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  },
  
  // Cache for 5 minutes
  shortCache: {
    'Cache-Control': 'public, max-age=300, stale-while-revalidate=60',
    'CDN-Cache-Control': 'max-age=300'
  },
  
  // Cache for 1 hour
  mediumCache: {
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=300',
    'CDN-Cache-Control': 'max-age=3600'
  },
  
  // Cache for 24 hours
  longCache: {
    'Cache-Control': 'public, max-age=86400, stale-while-revalidate=3600',
    'CDN-Cache-Control': 'max-age=86400'
  },
  
  // Cache for static assets
  staticCache: {
    'Cache-Control': 'public, max-age=31536000, immutable',
    'CDN-Cache-Control': 'max-age=31536000'
  },
  
  // Cache for user-specific content
  privateCache: {
    'Cache-Control': 'private, max-age=300, stale-while-revalidate=60'
  }
}

// Performance headers
export const PerformanceHeaders = {
  // CORS headers
  cors: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400'
  },
  
  // Security headers
  security: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  },
  
  // Performance hints with compression
  performance: {
    'X-DNS-Prefetch-Control': 'on',
    'Connection': 'keep-alive',
    'Keep-Alive': 'timeout=5, max=1000',
    'Accept-Encoding': 'gzip, deflate, br',
    'Content-Encoding': 'gzip'
  }
}

// Create enhanced response with headers
export function createEnhancedResponse(data, options = {}) {
  const {
    status = 200,
    cache = 'noCache',
    headers = {},
    includeCORS = true,
    includeSecurity = true,
    includePerformance = true,
    etag = null,
    lastModified = null
  } = options
  
  // Get cache headers
  const cacheHeaders = typeof cache === 'string' 
    ? CachePresets[cache] || CachePresets.noCache
    : cache
  
  // Combine all headers
  const responseHeaders = {
    ...cacheHeaders,
    ...(includeCORS ? PerformanceHeaders.cors : {}),
    ...(includeSecurity ? PerformanceHeaders.security : {}),
    ...(includePerformance ? PerformanceHeaders.performance : {}),
    ...headers
  }
  
  // Add ETag if provided
  if (etag) {
    responseHeaders['ETag'] = etag
  }
  
  // Add Last-Modified if provided
  if (lastModified) {
    responseHeaders['Last-Modified'] = lastModified instanceof Date 
      ? lastModified.toUTCString() 
      : lastModified
  }
  
  // Add timing and performance headers
  responseHeaders['X-Response-Time'] = `${Date.now()}ms`
  responseHeaders['X-Content-Size'] = JSON.stringify(data).length.toString()
  
  // Add compression hint for large responses (but don't actually compress - let Next.js handle it)
  if (JSON.stringify(data).length > 1024) {
    responseHeaders['Vary'] = 'Accept-Encoding'
    // Note: Removed Content-Encoding header to fix decoding errors
  }
  
  return NextResponse.json(data, {
    status,
    headers: responseHeaders
  })
}

// Middleware to add headers to existing responses
export function withCacheHeaders(handler, cacheConfig = 'noCache') {
  return async function cachedHandler(request, context) {
    const startTime = Date.now()
    
    try {
      // Execute original handler
      const response = await handler(request, context)
      
      // Clone response to modify headers
      const newResponse = new NextResponse(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: new Headers(response.headers)
      })
      
      // Get cache headers
      const cacheHeaders = typeof cacheConfig === 'string'
        ? CachePresets[cacheConfig] || CachePresets.noCache
        : cacheConfig
      
      // Apply cache headers
      Object.entries(cacheHeaders).forEach(([key, value]) => {
        newResponse.headers.set(key, value)
      })
      
      // Add performance headers
      newResponse.headers.set('X-Response-Time', `${Date.now() - startTime}ms`)
      newResponse.headers.set('X-Served-By', 'resume-builder-api')
      
      // Add vary header for proper caching
      const existingVary = newResponse.headers.get('vary') || ''
      const varyHeaders = new Set(existingVary.split(',').map(h => h.trim()).filter(Boolean))
      varyHeaders.add('Accept-Encoding')
      varyHeaders.add('Accept')
      newResponse.headers.set('vary', Array.from(varyHeaders).join(', '))
      
      return newResponse
    } catch (error) {
      console.error('Cache headers middleware error:', error)
      return handler(request, context)
    }
  }
}

// Helper to determine cache strategy based on request
export function determineCacheStrategy(request, responseData) {
  const url = new URL(request.url)
  const path = url.pathname
  
  // No cache for mutations
  if (request.method !== 'GET') {
    return 'noCache'
  }
  
  // Static assets
  if (path.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/)) {
    return 'staticCache'
  }
  
  // API endpoints
  if (path.startsWith('/api/')) {
    // Analytics can be cached longer
    if (path.includes('analytics') || path.includes('stats')) {
      return 'mediumCache'
    }
    
    // AI responses can be cached briefly
    if (path.includes('analyze') || path.includes('generate')) {
      return 'shortCache'
    }
    
    // User-specific data
    if (path.includes('user') || path.includes('profile')) {
      return 'privateCache'
    }
  }
  
  return 'noCache'
}

// Generate ETag from response data
export function generateETag(data) {
  if (typeof window !== 'undefined') return null
  
  try {
    const crypto = require('crypto')
    const content = typeof data === 'string' ? data : JSON.stringify(data)
    const hash = crypto.createHash('md5').update(content).digest('hex')
    return `"${hash}"`
  } catch (error) {
    return null
  }
}

// Check if request has valid cached version
export function checkConditionalRequest(request, etag, lastModified) {
  const ifNoneMatch = request.headers.get('if-none-match')
  const ifModifiedSince = request.headers.get('if-modified-since')
  
  // Check ETag
  if (ifNoneMatch && etag && ifNoneMatch === etag) {
    return true
  }
  
  // Check Last-Modified
  if (ifModifiedSince && lastModified) {
    const requestDate = new Date(ifModifiedSince)
    const resourceDate = lastModified instanceof Date ? lastModified : new Date(lastModified)
    
    if (requestDate >= resourceDate) {
      return true
    }
  }
  
  return false
}

// Create 304 Not Modified response
export function notModifiedResponse(headers = {}) {
  return new NextResponse(null, {
    status: 304,
    headers: {
      ...PerformanceHeaders.performance,
      ...headers
    }
  })
}

// Export convenience functions
export const ResponseHelpers = {
  // Success responses with caching
  success: (data, options = {}) => 
    createEnhancedResponse(data, { ...options, status: 200 }),
  
  // Error responses (no caching)
  error: (message, status = 500) =>
    createEnhancedResponse({ error: message }, { status, cache: 'noCache' }),
  
  // Cached success response
  cached: (data, cacheType = 'shortCache') =>
    createEnhancedResponse(data, { cache: cacheType, etag: generateETag(data) }),
  
  // Private user data response
  privateData: (data) =>
    createEnhancedResponse(data, { cache: 'privateCache' }),
  
  // Static asset response
  staticAsset: (data) =>
    createEnhancedResponse(data, { cache: 'staticCache' })
}

export default createEnhancedResponse