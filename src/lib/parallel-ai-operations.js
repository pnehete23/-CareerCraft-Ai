// Parallel AI Operations Utility
// Enables efficient batch processing of AI requests

import { executeWithPool } from './ai-connection-pool.js'
import { cacheWithFallback } from './cache/enhanced-cache.js'

class ParallelAIOperations {
  constructor(options = {}) {
    this.config = {
      maxConcurrency: options.maxConcurrency || 8, // Increased for better throughput
      batchSize: options.batchSize || 12, // Slightly larger batches
      timeout: options.timeout || 45000, // More generous timeout
      retryAttempts: options.retryAttempts || 3, // More retries for reliability
      retryDelay: options.retryDelay || 1000
    }
    
    this.stats = {
      totalOperations: 0,
      successfulOperations: 0,
      failedOperations: 0,
      cachedOperations: 0,
      avgResponseTime: 0,
      batchesProcessed: 0
    }
  }
  
  // Execute multiple AI operations in parallel
  async executeParallel(operations, options = {}) {
    const startTime = Date.now()
    const concurrency = options.concurrency || this.config.maxConcurrency
    
    try {
      // Split operations into batches
      const batches = this.createBatches(operations, concurrency)
      const results = []
      
      console.log(`🚀 Processing ${operations.length} AI operations in ${batches.length} batches`)
      
      // Process each batch
      for (const [batchIndex, batch] of batches.entries()) {
        console.log(`📦 Processing batch ${batchIndex + 1}/${batches.length}`)
        
        const batchResults = await this.processBatch(batch, options)
        results.push(...batchResults)
        
        this.stats.batchesProcessed++
      }
      
      // Update statistics
      const totalTime = Date.now() - startTime
      this.updateStats(operations.length, results, totalTime)
      
      console.log(`✅ Completed ${operations.length} operations in ${totalTime}ms`)
      
      return {
        results,
        stats: {
          total: operations.length,
          successful: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          totalTime,
          avgTime: totalTime / operations.length
        }
      }
    } catch (error) {
      console.error('Parallel AI operations error:', error)
      throw error
    }
  }
  
  // Process a single batch of operations
  async processBatch(batch, options) {
    const promises = batch.map(async (operation, index) => {
      try {
        // Check cache first if caching is enabled
        if (operation.cacheKey && operation.cacheType) {
          const cached = await this.checkCache(operation)
          if (cached) {
            this.stats.cachedOperations++
            return {
              success: true,
              cached: true,
              data: cached,
              index: operation.index || index
            }
          }
        }
        
        // Execute operation with retry logic
        const result = await this.executeWithRetry(operation, options)
        
        // Cache successful results
        if (result && operation.cacheKey && operation.cacheType) {
          await this.cacheResult(operation, result)
        }
        
        return {
          success: true,
          cached: false,
          data: result,
          index: operation.index || index
        }
      } catch (error) {
        console.error(`Operation ${index} failed:`, error.message)
        return {
          success: false,
          error: error.message,
          index: operation.index || index
        }
      }
    })
    
    // Use Promise.allSettled to handle partial failures
    const results = await Promise.allSettled(promises)
    
    return results.map(result => 
      result.status === 'fulfilled' ? result.value : {
        success: false,
        error: result.reason?.message || 'Unknown error',
        index: result.index
      }
    )
  }
  
  // Execute operation with retry logic
  async executeWithRetry(operation, options) {
    const maxAttempts = options.retryAttempts || this.config.retryAttempts
    let lastError
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        // Use connection pool for AI operations
        if (operation.type === 'ai') {
          return await executeWithPool(async (client) => {
            return await operation.execute(client)
          })
        } else {
          // Direct execution for non-AI operations
          return await operation.execute()
        }
      } catch (error) {
        lastError = error
        
        // Don't retry on certain errors
        if (this.isNonRetryableError(error)) {
          throw error
        }
        
        // Wait before retry
        if (attempt < maxAttempts) {
          const delay = this.config.retryDelay * attempt
          console.log(`⏳ Retrying operation (attempt ${attempt + 1}/${maxAttempts}) after ${delay}ms`)
          await this.delay(delay)
        }
      }
    }
    
    throw lastError
  }
  
  // Check if error should not be retried
  isNonRetryableError(error) {
    const message = error.message?.toLowerCase() || ''
    return (
      message.includes('invalid api key') ||
      message.includes('insufficient quota') ||
      message.includes('invalid request') ||
      message.includes('bad request')
    )
  }
  
  // Create batches from operations array
  createBatches(operations, batchSize) {
    const batches = []
    
    for (let i = 0; i < operations.length; i += batchSize) {
      batches.push(operations.slice(i, i + batchSize))
    }
    
    return batches
  }
  
  // Check cache for operation result
  async checkCache(operation) {
    try {
      const cache = cacheWithFallback[operation.cacheType]
      if (!cache) return null
      
      return await cache.get(operation.cacheKey)
    } catch (error) {
      console.warn('Cache check error:', error)
      return null
    }
  }
  
  // Cache operation result
  async cacheResult(operation, result) {
    try {
      const cache = cacheWithFallback[operation.cacheType]
      if (!cache) return
      
      await cache.set(operation.cacheKey, result, {
        ttl: operation.cacheTTL,
        tags: operation.cacheTags
      })
    } catch (error) {
      console.warn('Cache set error:', error)
    }
  }
  
  // Update statistics
  updateStats(totalOperations, results, totalTime) {
    this.stats.totalOperations += totalOperations
    this.stats.successfulOperations += results.filter(r => r.success).length
    this.stats.failedOperations += results.filter(r => !r.success).length
    
    // Update average response time
    const currentAvg = this.stats.avgResponseTime
    const currentTotal = this.stats.totalOperations - totalOperations
    const newAvg = ((currentAvg * currentTotal) + totalTime) / this.stats.totalOperations
    this.stats.avgResponseTime = newAvg
  }
  
  // Utility delay function
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
  
  // Get current statistics
  getStats() {
    return {
      ...this.stats,
      successRate: this.stats.totalOperations > 0 
        ? (this.stats.successfulOperations / this.stats.totalOperations) * 100 
        : 0,
      cacheHitRate: this.stats.totalOperations > 0
        ? (this.stats.cachedOperations / this.stats.totalOperations) * 100
        : 0
    }
  }
}

// Create singleton instance
let instance = null

export function getParallelAI() {
  if (!instance) {
    instance = new ParallelAIOperations({
      maxConcurrency: 8,  // Enhanced for better performance
      batchSize: 12,      // Optimized batch size
      timeout: 45000,     // More generous timeout
      retryAttempts: 3    // Better reliability
    })
  }
  return instance
}

// Helper function to create AI operations
export function createAIOperation(config) {
  return {
    type: 'ai',
    execute: config.execute,
    cacheKey: config.cacheKey,
    cacheType: config.cacheType || 'ai',
    cacheTTL: config.cacheTTL,
    cacheTags: config.cacheTags || [],
    index: config.index
  }
}

// Helper to batch similar operations
export function batchOperations(operations, groupBy = 'type') {
  const groups = new Map()
  
  for (const operation of operations) {
    const key = typeof groupBy === 'function' 
      ? groupBy(operation) 
      : operation[groupBy]
    
    if (!groups.has(key)) {
      groups.set(key, [])
    }
    
    groups.get(key).push(operation)
  }
  
  return Array.from(groups.values())
}

// Example usage for common patterns
export const AIPatterns = {
  // Batch resume analysis
  batchResumeAnalysis: async (resumes, jobDescription) => {
    const parallelAI = getParallelAI()
    
    const operations = resumes.map((resume, index) => 
      createAIOperation({
        execute: async (client) => {
          // Your AI analysis logic here
          return { analyzed: true, resumeId: resume.id }
        },
        cacheKey: `resume-analysis-${resume.id}-${jobDescription.substring(0, 50)}`,
        cacheType: 'analysis',
        cacheTTL: 10 * 60 * 1000, // 10 minutes
        index
      })
    )
    
    return parallelAI.executeParallel(operations)
  },
  
  // Batch cover letter generation
  batchCoverLetters: async (applications) => {
    const parallelAI = getParallelAI()
    
    const operations = applications.map((app, index) =>
      createAIOperation({
        execute: async (client) => {
          // Your cover letter generation logic here
          return { generated: true, applicationId: app.id }
        },
        cacheKey: `cover-letter-${app.jobId}-${app.userId}`,
        cacheType: 'ai',
        cacheTTL: 5 * 60 * 1000, // 5 minutes
        index
      })
    )
    
    return parallelAI.executeParallel(operations, { maxConcurrency: 3 })
  }
}

export default ParallelAIOperations