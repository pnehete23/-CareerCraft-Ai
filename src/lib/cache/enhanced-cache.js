// Enhanced Cache System with Fallback to Existing Cache
// This provides a more robust caching solution while maintaining backward compatibility

import { caches as existingCaches } from '../performance-cache.js'

class EnhancedCache {
  constructor(namespace, options = {}) {
    this.namespace = namespace
    this.memoryCache = new Map()
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      evictions: 0
    }
    
    // Configuration with defaults
    this.config = {
      maxSize: options.maxSize || 1000,
      ttl: options.ttl || 5 * 60 * 1000, // 5 minutes default
      checkPeriod: options.checkPeriod || 60 * 1000, // 1 minute
      enableCompression: options.enableCompression || false,
      enableStats: options.enableStats || true,
      onEviction: options.onEviction || null
    }
    
    // Start cleanup interval
    this.cleanupInterval = setInterval(() => this.cleanup(), this.config.checkPeriod)
    
    // Track cache metadata
    this.metadata = new Map()
  }
  
  // Generate a stable cache key
  generateKey(data) {
    if (typeof data === 'string') return data
    
    // Create a deterministic string representation
    const sortedData = this.sortObject(data)
    return JSON.stringify(sortedData)
  }
  
  // Sort object keys for consistent hashing
  sortObject(obj) {
    if (obj === null || typeof obj !== 'object') return obj
    if (Array.isArray(obj)) return obj.map(item => this.sortObject(item))
    
    return Object.keys(obj)
      .sort()
      .reduce((sorted, key) => {
        sorted[key] = this.sortObject(obj[key])
        return sorted
      }, {})
  }
  
  // Set with metadata tracking
  async set(key, value, options = {}) {
    const ttl = options.ttl || this.config.ttl
    const priority = options.priority || 'normal'
    const tags = options.tags || []
    
    // Evict if at capacity
    if (this.memoryCache.size >= this.config.maxSize) {
      await this.evictLRU()
    }
    
    const cacheKey = this.generateKey(key)
    const expiry = Date.now() + ttl
    
    // Store the value
    this.memoryCache.set(cacheKey, value)
    
    // Store metadata
    this.metadata.set(cacheKey, {
      expiry,
      priority,
      tags,
      lastAccessed: Date.now(),
      accessCount: 0,
      size: this.estimateSize(value)
    })
    
    this.stats.sets++
    
    return value
  }
  
  // Get with metadata update
  async get(key) {
    const cacheKey = this.generateKey(key)
    
    if (!this.memoryCache.has(cacheKey)) {
      this.stats.misses++
      return null
    }
    
    const metadata = this.metadata.get(cacheKey)
    
    // Check expiry
    if (metadata && Date.now() > metadata.expiry) {
      this.delete(cacheKey)
      this.stats.misses++
      return null
    }
    
    // Update access metadata
    if (metadata) {
      metadata.lastAccessed = Date.now()
      metadata.accessCount++
    }
    
    this.stats.hits++
    return this.memoryCache.get(cacheKey)
  }
  
  // Check if key exists and is valid
  async has(key) {
    const value = await this.get(key)
    return value !== null
  }
  
  // Delete a cache entry
  delete(key) {
    const cacheKey = this.generateKey(key)
    const deleted = this.memoryCache.delete(cacheKey)
    this.metadata.delete(cacheKey)
    
    if (deleted && this.config.onEviction) {
      this.config.onEviction(cacheKey, 'manual')
    }
    
    return deleted
  }
  
  // Clear all cache entries
  clear() {
    const size = this.memoryCache.size
    this.memoryCache.clear()
    this.metadata.clear()
    
    if (this.config.onEviction) {
      this.config.onEviction(null, 'clear')
    }
    
    return size
  }
  
  // Evict least recently used entry
  async evictLRU() {
    let lruKey = null
    let lruTime = Infinity
    
    for (const [key, metadata] of this.metadata.entries()) {
      if (metadata.priority === 'high') continue // Skip high priority
      
      if (metadata.lastAccessed < lruTime) {
        lruTime = metadata.lastAccessed
        lruKey = key
      }
    }
    
    if (lruKey) {
      this.delete(lruKey)
      this.stats.evictions++
    }
  }
  
  // Clean up expired entries
  cleanup() {
    const now = Date.now()
    let cleaned = 0
    
    for (const [key, metadata] of this.metadata.entries()) {
      if (now > metadata.expiry) {
        this.delete(key)
        cleaned++
      }
    }
    
    return cleaned
  }
  
  // Estimate size of value in bytes
  estimateSize(value) {
    if (value === null || value === undefined) return 0
    
    const type = typeof value
    if (type === 'boolean') return 4
    if (type === 'number') return 8
    if (type === 'string') return value.length * 2
    
    // For objects/arrays, use JSON string length as estimate
    try {
      return JSON.stringify(value).length * 2
    } catch {
      return 1024 // Default estimate
    }
  }
  
  // Get cache statistics
  getStats() {
    const metadata = Array.from(this.metadata.values())
    const totalSize = metadata.reduce((sum, m) => sum + (m.size || 0), 0)
    
    return {
      ...this.stats,
      size: this.memoryCache.size,
      maxSize: this.config.maxSize,
      hitRate: this.stats.hits / (this.stats.hits + this.stats.misses) || 0,
      totalSizeBytes: totalSize,
      avgAccessCount: metadata.reduce((sum, m) => sum + m.accessCount, 0) / metadata.length || 0
    }
  }
  
  // Get entries by tag
  getByTag(tag) {
    const results = []
    
    for (const [key, value] of this.memoryCache.entries()) {
      const metadata = this.metadata.get(key)
      if (metadata && metadata.tags.includes(tag)) {
        results.push({ key, value, metadata })
      }
    }
    
    return results
  }
  
  // Destroy cache and cleanup
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }
    this.clear()
  }
}

// Create specialized cache instances with optimized TTLs for better performance
export const enhancedCaches = {
  ai: new EnhancedCache('ai', {
    maxSize: 200,
    ttl: 30 * 60 * 1000, // 30 minutes - AI responses are valuable and expensive to regenerate
    enableCompression: true
  }),
  
  pdf: new EnhancedCache('pdf', {
    maxSize: 100,
    ttl: 2 * 60 * 60 * 1000, // 2 hours - PDF extraction is expensive and content rarely changes
    enableCompression: true
  }),
  
  analysis: new EnhancedCache('analysis', {
    maxSize: 300,
    ttl: 60 * 60 * 1000, // 1 hour - Analysis results are valuable and job markets don't change rapidly
    enableCompression: true
  }),
  
  latex: new EnhancedCache('latex', {
    maxSize: 150,
    ttl: 6 * 60 * 60 * 1000, // 6 hours - LaTeX templates are stable and generation is resource-intensive
    enableCompression: true
  })
}

// Wrapper that falls back to existing cache system
export class CacheWithFallback {
  constructor(enhancedCache, existingCache) {
    this.enhanced = enhancedCache
    this.existing = existingCache
  }
  
  async set(key, value, options) {
    try {
      // Try enhanced cache first
      await this.enhanced.set(key, value, options)
      
      // Also set in existing cache for compatibility
      if (this.existing && this.existing.set) {
        this.existing.set(key, value)
      }
      
      return value
    } catch (error) {
      console.warn('Enhanced cache set failed, using existing cache:', error)
      if (this.existing && this.existing.set) {
        return this.existing.set(key, value)
      }
      throw error
    }
  }
  
  async get(key) {
    try {
      // Try enhanced cache first
      const value = await this.enhanced.get(key)
      if (value !== null) return value
      
      // Fall back to existing cache
      if (this.existing && this.existing.get) {
        const existingValue = this.existing.get(key)
        if (existingValue !== null) {
          // Populate enhanced cache
          await this.enhanced.set(key, existingValue)
          return existingValue
        }
      }
      
      return null
    } catch (error) {
      console.warn('Enhanced cache get failed, using existing cache:', error)
      if (this.existing && this.existing.get) {
        return this.existing.get(key)
      }
      return null
    }
  }
  
  async has(key) {
    const hasInEnhanced = await this.enhanced.has(key)
    if (hasInEnhanced) return true
    
    if (this.existing && this.existing.has) {
      return this.existing.has(key)
    }
    
    return false
  }
}

// Export cache instances with fallback
export const cacheWithFallback = {
  ai: new CacheWithFallback(enhancedCaches.ai, existingCaches.ai),
  pdf: new CacheWithFallback(enhancedCaches.pdf, existingCaches.pdf),
  analysis: new CacheWithFallback(enhancedCaches.analysis, existingCaches.analysis),
  latex: new CacheWithFallback(enhancedCaches.latex, existingCaches.latex)
}

// Cache key generators (same as existing for compatibility)
export const cacheKeys = {
  aiAnalysis: (resumeContent, jobDescription) => ({
    type: 'ai-analysis',
    content: resumeContent.substring(0, 1000),
    job: jobDescription.substring(0, 500)
  }),
  
  pdfExtraction: (file) => ({
    type: 'pdf-extraction',
    name: file.name,
    size: file.size,
    lastModified: file.lastModified
  }),
  
  resumeAnalysis: (resumeData, jobDescription) => ({
    type: 'resume-analysis',
    personal: resumeData.personalInfo?.name || '',
    job: jobDescription.substring(0, 300)
  }),
  
  latexGeneration: (resumeData, template, jobDescription) => ({
    type: 'latex-generation',
    personal: resumeData.personalInfo?.name || '',
    template,
    job: jobDescription.substring(0, 200)
  })
}

export default EnhancedCache