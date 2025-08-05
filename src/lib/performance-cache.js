// Performance Cache Utility for API Optimization
import { createHash } from 'crypto'

class PerformanceCache {
  constructor() {
    this.cache = new Map()
    this.ttl = new Map()
    this.defaultTTL = 5 * 60 * 1000 // 5 minutes default
    this.maxSize = 100 // Maximum cache entries
    
    // Clean expired entries every minute
    setInterval(() => this.cleanup(), 60 * 1000)
  }

  // Generate cache key from request data
  generateKey(data) {
    const hash = createHash('sha256')
    hash.update(JSON.stringify(data))
    return hash.digest('hex').substring(0, 16)
  }

  // Set cache with TTL
  set(key, value, ttl = this.defaultTTL) {
    // Evict oldest entries if at max size
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
      this.ttl.delete(firstKey)
    }

    this.cache.set(key, value)
    this.ttl.set(key, Date.now() + ttl)
    return value
  }

  // Get from cache if not expired
  get(key) {
    if (!this.cache.has(key)) return null
    
    const expiry = this.ttl.get(key)
    if (Date.now() > expiry) {
      this.cache.delete(key)
      this.ttl.delete(key)
      return null
    }
    
    return this.cache.get(key)
  }

  // Check if key exists and is valid
  has(key) {
    return this.get(key) !== null
  }

  // Clear expired entries
  cleanup() {
    const now = Date.now()
    for (const [key, expiry] of this.ttl.entries()) {
      if (now > expiry) {
        this.cache.delete(key)
        this.ttl.delete(key)
      }
    }
  }

  // Get cache stats
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: this.hitCount / (this.hitCount + this.missCount) || 0
    }
  }

  // Clear all cache
  clear() {
    this.cache.clear()
    this.ttl.clear()
  }
}

// Global cache instance
const globalCache = new PerformanceCache()

// Specialized cache for different operations
export const caches = {
  // AI responses cache (5 minutes)
  ai: {
    set: (key, value) => globalCache.set(`ai:${key}`, value, 5 * 60 * 1000),
    get: (key) => globalCache.get(`ai:${key}`),
    has: (key) => globalCache.has(`ai:${key}`)
  },
  
  // PDF extraction cache (10 minutes)
  pdf: {
    set: (key, value) => globalCache.set(`pdf:${key}`, value, 10 * 60 * 1000),
    get: (key) => globalCache.get(`pdf:${key}`),
    has: (key) => globalCache.has(`pdf:${key}`)
  },
  
  // Resume analysis cache (8 minutes)
  analysis: {
    set: (key, value) => globalCache.set(`analysis:${key}`, value, 8 * 60 * 1000),
    get: (key) => globalCache.get(`analysis:${key}`),
    has: (key) => globalCache.has(`analysis:${key}`)
  },
  
  // LaTeX generation cache (12 minutes)
  latex: {
    set: (key, value) => globalCache.set(`latex:${key}`, value, 12 * 60 * 1000),
    get: (key) => globalCache.get(`latex:${key}`),
    has: (key) => globalCache.has(`latex:${key}`)
  }
}

// Cache key generators for different operations
export const cacheKeys = {
  // Generate cache key for AI analysis
  aiAnalysis: (resumeContent, jobDescription) => {
    return globalCache.generateKey({
      type: 'ai-analysis',
      content: resumeContent.substring(0, 1000), // First 1000 chars for uniqueness
      job: jobDescription.substring(0, 500)
    })
  },
  
  // Generate cache key for PDF extraction
  pdfExtraction: (file) => {
    return globalCache.generateKey({
      type: 'pdf-extraction',
      name: file.name,
      size: file.size,
      lastModified: file.lastModified
    })
  },
  
  // Generate cache key for resume analysis
  resumeAnalysis: (resumeData, jobDescription) => {
    return globalCache.generateKey({
      type: 'resume-analysis',
      personal: resumeData.personalInfo?.name || '',
      job: jobDescription.substring(0, 300)
    })
  },
  
  // Generate cache key for LaTeX generation
  latexGeneration: (resumeData, template, jobDescription) => {
    return globalCache.generateKey({
      type: 'latex-generation',
      personal: resumeData.personalInfo?.name || '',
      template,
      job: jobDescription.substring(0, 200)
    })
  }
}

// Performance monitoring utility
export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map()
  }

  // Start timing an operation
  start(operationName) {
    this.metrics.set(operationName, {
      startTime: Date.now(),
      memoryStart: process.memoryUsage().heapUsed
    })
  }

  // End timing and get performance data
  end(operationName) {
    const metric = this.metrics.get(operationName)
    if (!metric) return null

    const endTime = Date.now()
    const memoryEnd = process.memoryUsage().heapUsed
    
    const result = {
      duration: endTime - metric.startTime,
      memoryUsed: memoryEnd - metric.memoryStart,
      timestamp: endTime
    }

    this.metrics.delete(operationName)
    return result
  }

  // Log performance metrics
  log(operationName, additionalData = {}) {
    const metric = this.end(operationName)
    if (metric) {
      console.log(`🚀 PERFORMANCE [${operationName}]:`, {
        ...metric,
        ...additionalData
      })
    }
  }
}

// Global performance monitor
export const performanceMonitor = new PerformanceMonitor()

// Utility for parallel AI operations
export async function parallelAI(operations) {
  const startTime = Date.now()
  
  try {
    const results = await Promise.all(operations.map(async (op, index) => {
      try {
        const result = await op()
        return { success: true, data: result, index }
      } catch (error) {
        console.error(`❌ Parallel AI operation ${index} failed:`, error)
        return { success: false, error: error.message, index }
      }
    }))
    
    const duration = Date.now() - startTime
    console.log(`🚀 PARALLEL AI: Completed ${operations.length} operations in ${duration}ms`)
    
    return results
  } catch (error) {
    console.error('❌ PARALLEL AI: Critical failure:', error)
    throw error
  }
}

export default globalCache