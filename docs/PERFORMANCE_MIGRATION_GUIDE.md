# Performance Migration Guide

## Overview

This guide helps you gradually adopt the new performance optimizations without breaking your existing backend. All new features are designed to work alongside existing code with fallback mechanisms.

## Architecture Improvements

### 1. Enhanced Caching System
- **Location**: `src/lib/cache/enhanced-cache.js`
- **Features**: TTL-based eviction, statistics, tagging, LRU eviction
- **Migration**: The `CacheWithFallback` class automatically falls back to existing cache

### 2. AI Connection Pool
- **Location**: `src/lib/ai-connection-pool.js`
- **Features**: Connection reuse, automatic health checks, queue management
- **Migration**: Use `executeWithPool()` wrapper for new code

### 3. PDF Processing Singleton
- **Location**: `src/lib/pdf-processor-singleton.js`
- **Features**: Single PDF.js instance, result caching, queue management
- **Migration**: Replace `initializePDFjs()` calls with `extractPDFText()`

### 4. Response Compression
- **Location**: `src/lib/middleware/compression.js`
- **Features**: Gzip/Brotli compression, automatic content detection
- **Migration**: Wrap handlers with `withCompression()`

### 5. Cache Headers
- **Location**: `src/lib/api-response-headers.js`
- **Features**: CDN-friendly headers, ETag support, conditional requests
- **Migration**: Use `ResponseHelpers` for new responses

### 6. Parallel AI Operations
- **Location**: `src/lib/parallel-ai-operations.js`
- **Features**: Batch processing, automatic retries, caching integration
- **Migration**: Group similar AI calls and use `executeParallel()`

## Migration Steps

### Step 1: Test New Components (No Risk)

First, test the new components without modifying existing code:

```javascript
// Test enhanced cache
import { enhancedCaches } from '@/lib/cache/enhanced-cache'

// In a test route
const cache = enhancedCaches.ai
await cache.set('test-key', { data: 'test' })
const result = await cache.get('test-key')
console.log(cache.getStats())
```

### Step 2: Create Enhanced Versions of Routes

Create new routes with "-enhanced" suffix to test improvements:

```javascript
// Original: /api/analyze-job
// Enhanced: /api/analyze-job-enhanced

// src/app/api/analyze-job-enhanced/route.js
import { withCompression } from '@/lib/middleware/compression'
import { ResponseHelpers } from '@/lib/api-response-headers'
import { executeWithPool } from '@/lib/ai-connection-pool'

async function handler(request) {
  // Your existing logic, but using new utilities
  const result = await executeWithPool(async (claude) => {
    // AI operations using pooled connection
  })
  
  return ResponseHelpers.cached(result, 'shortCache')
}

export const POST = withCompression(handler)
```

### Step 3: Gradual Route Migration

Migrate routes one by one after testing:

#### Before:
```javascript
// src/app/api/cover-letter/route.js
const claude = new Anthropic({ apiKey: CLAUDE_API_KEY })
const result = await generateCoverLetter(claude, data)
return NextResponse.json(result)
```

#### After:
```javascript
// src/app/api/cover-letter/route.js
import { executeWithPool } from '@/lib/ai-connection-pool'
import { ResponseHelpers } from '@/lib/api-response-headers'
import { cacheWithFallback } from '@/lib/cache/enhanced-cache'

const cacheKey = generateCacheKey(data)
const cached = await cacheWithFallback.ai.get(cacheKey)
if (cached) return ResponseHelpers.cached(cached)

const result = await executeWithPool(async (claude) => {
  return generateCoverLetter(claude, data)
})

await cacheWithFallback.ai.set(cacheKey, result)
return ResponseHelpers.cached(result, 'shortCache')
```

### Step 4: Update PDF Processing

Replace PDF.js initialization with singleton:

#### Before:
```javascript
await initializePDFjs()
const text = await extractPDFContentFromFile(file)
```

#### After:
```javascript
import { extractPDFText } from '@/lib/pdf-processor-singleton'
const { text } = await extractPDFText(file)
```

### Step 5: Implement Parallel Operations

Group similar AI operations:

#### Before:
```javascript
const analysis1 = await analyzeResume(resume1)
const analysis2 = await analyzeResume(resume2)
const analysis3 = await analyzeResume(resume3)
```

#### After:
```javascript
import { getParallelAI, createAIOperation } from '@/lib/parallel-ai-operations'

const parallelAI = getParallelAI()
const operations = resumes.map((resume, index) =>
  createAIOperation({
    execute: async (claude) => analyzeResume(claude, resume),
    cacheKey: `analysis-${resume.id}`,
    cacheType: 'analysis',
    index
  })
)

const { results } = await parallelAI.executeParallel(operations)
```

## Performance Monitoring

Add monitoring to track improvements:

```javascript
// In your routes
const startTime = Date.now()

// ... your logic ...

const processingTime = Date.now() - startTime
console.log(`Route processed in ${processingTime}ms`)

// Check cache stats
console.log('Cache stats:', enhancedCaches.ai.getStats())

// Check connection pool stats
console.log('Pool stats:', getAIConnectionPool().getStats())
```

## Rollback Strategy

If issues occur, you can quickly rollback:

1. **Cache Fallback**: Already built-in, will use old cache if new fails
2. **Remove Middleware**: Simply remove `withCompression()` wrapper
3. **Direct AI Calls**: Replace `executeWithPool()` with direct Claude calls
4. **Use Original Routes**: Switch back from `-enhanced` routes

## Best Practices

1. **Test in Development**: Always test enhanced routes in development first
2. **Monitor Performance**: Use the built-in stats to track improvements
3. **Gradual Migration**: Migrate one route at a time
4. **Keep Backups**: Keep original routes until confident
5. **Load Test**: Test enhanced routes under load before full migration

## Example: Complete Route Migration

Here's a complete example of migrating the analyze-job route:

```javascript
// src/app/api/analyze-job/route.js (Enhanced)
import { NextResponse } from 'next/server'
import { executeWithPool } from '@/lib/ai-connection-pool'
import { cacheWithFallback, cacheKeys } from '@/lib/cache/enhanced-cache'
import { ResponseHelpers, withCacheHeaders } from '@/lib/api-response-headers'
import { withCompression } from '@/lib/middleware/compression'

async function analyzeJobHandler(request) {
  try {
    const { jobDescription, resumeData } = await request.json()
    
    // Generate cache key
    const cacheKey = cacheKeys.aiAnalysis(
      resumeData?.summary || '', 
      jobDescription
    )
    
    // Check cache
    const cached = await cacheWithFallback.analysis.get(cacheKey)
    if (cached) {
      console.log('📋 Cache hit for job analysis')
      return ResponseHelpers.cached(cached, 'shortCache')
    }
    
    // Use connection pool for AI operation
    const analysis = await executeWithPool(async (claude) => {
      // Your existing analysis logic
      return await performJobAnalysis(claude, jobDescription, resumeData)
    })
    
    // Cache the result
    await cacheWithFallback.analysis.set(cacheKey, analysis, {
      ttl: 10 * 60 * 1000, // 10 minutes
      tags: ['job-analysis']
    })
    
    // Return with proper headers
    return ResponseHelpers.cached(analysis, 'shortCache')
    
  } catch (error) {
    console.error('Job analysis error:', error)
    
    if (error.message.includes('rate limit')) {
      return ResponseHelpers.error('Rate limit exceeded', 429)
    }
    
    return ResponseHelpers.error('Analysis failed', 500)
  }
}

// Export with all middleware
export const POST = withCompression(
  withCacheHeaders(analyzeJobHandler, 'shortCache')
)
```

## Troubleshooting

### Issue: Cache not working
- Check cache key generation
- Verify TTL settings
- Look at cache stats for evictions

### Issue: AI calls failing
- Check connection pool stats
- Verify API key is set
- Look for rate limit errors

### Issue: PDF extraction slow
- Check PDF processor stats
- Verify file size limits
- Consider increasing cache size

### Issue: Response compression errors
- Check Accept-Encoding headers
- Verify response size thresholds
- Test with different browsers

## Conclusion

This migration guide provides a safe, gradual path to adopt performance improvements. Start with testing, create enhanced versions, and migrate routes one by one. The fallback mechanisms ensure your application remains stable throughout the process.