// Response Compression Middleware
// Compresses API responses to reduce bandwidth and improve performance

import { NextResponse } from 'next/server'

// Compression utility using native Node.js zlib
async function compressResponse(data, encoding = 'gzip') {
  if (typeof window !== 'undefined') {
    // Client-side, no compression
    return data
  }
  
  const { promisify } = await import('util')
  const zlib = await import('zlib')
  
  try {
    let compress
    
    switch (encoding) {
      case 'gzip':
        compress = promisify(zlib.gzip)
        break
      case 'deflate':
        compress = promisify(zlib.deflate)
        break
      case 'br':
        compress = promisify(zlib.brotliCompress)
        break
      default:
        return data
    }
    
    const input = typeof data === 'string' ? data : JSON.stringify(data)
    const compressed = await compress(input)
    
    return compressed
  } catch (error) {
    console.error('Compression error:', error)
    return data
  }
}

// Check if content should be compressed
function shouldCompress(contentType, contentLength) {
  // Don't compress if too small
  if (contentLength < 1024) return false
  
  // Compress JSON responses
  if (contentType?.includes('application/json')) return true
  
  // Compress text responses
  if (contentType?.includes('text/')) return true
  
  return false
}

// Get accepted encodings from request
function getAcceptedEncodings(request) {
  const acceptEncoding = request.headers.get('accept-encoding') || ''
  const encodings = acceptEncoding.toLowerCase().split(',').map(e => e.trim())
  
  // Prefer brotli, then gzip, then deflate
  if (encodings.includes('br')) return 'br'
  if (encodings.includes('gzip')) return 'gzip'
  if (encodings.includes('deflate')) return 'deflate'
  
  return null
}

// Compression middleware wrapper
export async function withCompression(handler) {
  return async function compressedHandler(request, context) {
    try {
      // Execute the original handler
      const response = await handler(request, context)
      
      // Check if response is already compressed or is streaming
      if (response.headers.get('content-encoding')) {
        return response
      }
      
      // Get response data
      const contentType = response.headers.get('content-type')
      let responseData
      
      if (contentType?.includes('application/json')) {
        responseData = await response.json()
      } else {
        responseData = await response.text()
      }
      
      const dataString = typeof responseData === 'string' 
        ? responseData 
        : JSON.stringify(responseData)
      
      const contentLength = new TextEncoder().encode(dataString).length
      
      // Check if compression is needed
      if (!shouldCompress(contentType, contentLength)) {
        return response
      }
      
      // Get accepted encoding
      const encoding = getAcceptedEncodings(request)
      if (!encoding) {
        return response
      }
      
      // Compress the response
      const compressed = await compressResponse(responseData, encoding)
      
      // Create new response with compressed data
      const compressedResponse = new NextResponse(compressed, {
        status: response.status,
        statusText: response.statusText,
        headers: new Headers(response.headers)
      })
      
      // Update headers
      compressedResponse.headers.set('content-encoding', encoding)
      compressedResponse.headers.set('vary', 'accept-encoding')
      compressedResponse.headers.delete('content-length') // Let Next.js set it
      
      // Add compression stats header for debugging
      if (process.env.NODE_ENV === 'development') {
        const compressionRatio = (1 - (compressed.length / contentLength)) * 100
        compressedResponse.headers.set(
          'x-compression-ratio', 
          `${compressionRatio.toFixed(1)}%`
        )
      }
      
      return compressedResponse
    } catch (error) {
      console.error('Compression middleware error:', error)
      // Return original response on error
      return handler(request, context)
    }
  }
}

// Helper to create compressed JSON response
export async function compressedJSON(data, options = {}) {
  const {
    status = 200,
    headers = {},
    encoding = 'gzip'
  } = options
  
  try {
    const jsonString = JSON.stringify(data)
    const compressed = await compressResponse(jsonString, encoding)
    
    return new NextResponse(compressed, {
      status,
      headers: {
        'content-type': 'application/json',
        'content-encoding': encoding,
        'vary': 'accept-encoding',
        ...headers
      }
    })
  } catch (error) {
    // Fallback to uncompressed
    return NextResponse.json(data, { status, headers })
  }
}

// Middleware configuration helper
export function createCompressionConfig(options = {}) {
  return {
    threshold: options.threshold || 1024, // 1KB default
    encodings: options.encodings || ['br', 'gzip', 'deflate'],
    contentTypes: options.contentTypes || [
      'application/json',
      'text/html',
      'text/css',
      'text/javascript',
      'application/javascript',
      'text/plain'
    ],
    excludePaths: options.excludePaths || [
      '/_next',
      '/api/health',
      '/api/status'
    ]
  }
}

export default withCompression