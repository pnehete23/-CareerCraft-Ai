// Redis Cache Layer for Persistent Caching
// Falls back to in-memory cache if Redis is not available

import { enhancedCaches } from './enhanced-cache.js'
import { getOptionalRedis, createMockRedisClient } from './redis-optional.js'

class RedisCache {
  constructor(options = {}) {
    this.config = {
      url: process.env.REDIS_URL || options.url,
      ttl: options.ttl || 3600, // 1 hour default
      keyPrefix: options.keyPrefix || 'resume-builder:',
      maxRetries: options.maxRetries || 3,
      retryDelay: options.retryDelay || 1000,
      enableCompression: options.enableCompression !== false
    }
    
    this.client = null
    this.connected = false
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      errors: 0,
      compressionSaved: 0
    }
    
    // Initialize Redis connection
    this.initialize()
  }
  
  async initialize() {
    // Only initialize in production or if Redis URL is provided
    if (!this.config.url || process.env.NODE_ENV === 'development') {
      console.log('📦 Redis cache disabled (using in-memory fallback)')
      this.client = createMockRedisClient()
      return
    }
    
    try {
      // Use optional Redis import helper
      const redisModule = await getOptionalRedis()
      if (!redisModule || !redisModule.createClient) {
        console.log('📦 Redis client not available, using in-memory cache')
        this.client = createMockRedisClient()
        return
      }
      
      this.client = redisModule.createClient({
        url: this.config.url,
        socket: {
          reconnectStrategy: (retries) => {
            if (retries > this.config.maxRetries) {
              console.error('❌ Redis max retries reached')
              return new Error('Max retries reached')
            }
            return this.config.retryDelay * retries
          }
        }
      })
      
      // Set up event handlers
      this.client.on('error', (err) => {
        console.error('Redis error:', err)
        this.stats.errors++
      })
      
      this.client.on('connect', () => {
        console.log('✅ Redis connected')
        this.connected = true
      })
      
      this.client.on('disconnect', () => {
        console.log('🔌 Redis disconnected')
        this.connected = false
      })
      
      // Connect to Redis
      await this.client.connect()
      
    } catch (error) {
      console.warn('⚠️ Redis initialization failed, using in-memory fallback:', error.message)
      this.client = createMockRedisClient()
      this.connected = false
    }
  }
  
  // Compress data before storing (optional)
  async compress(data) {
    if (!this.config.enableCompression || typeof window !== 'undefined') {
      return JSON.stringify(data)
    }
    
    try {
      const { promisify } = await import('util')
      const { gzip } = await import('zlib')
      const gzipAsync = promisify(gzip)
      
      const jsonString = JSON.stringify(data)
      const compressed = await gzipAsync(jsonString)
      
      const savedBytes = jsonString.length - compressed.length
      this.stats.compressionSaved += savedBytes
      
      return compressed.toString('base64')
    } catch (error) {
      return JSON.stringify(data)
    }
  }
  
  // Decompress data after retrieval
  async decompress(data) {
    if (!this.config.enableCompression || typeof window !== 'undefined') {
      return JSON.parse(data)
    }
    
    try {
      const { promisify } = await import('util')
      const { gunzip } = await import('zlib')
      const gunzipAsync = promisify(gunzip)
      
      const buffer = Buffer.from(data, 'base64')
      const decompressed = await gunzipAsync(buffer)
      
      return JSON.parse(decompressed.toString())
    } catch (error) {
      // Fallback to direct parse if not compressed
      return JSON.parse(data)
    }
  }
  
  // Get value from cache
  async get(key) {
    const fullKey = this.config.keyPrefix + key
    
    // Try Redis first
    if (this.connected && this.client) {
      try {
        const value = await this.client.get(fullKey)
        
        if (value) {
          this.stats.hits++
          return await this.decompress(value)
        }
      } catch (error) {
        console.error('Redis get error:', error)
        this.stats.errors++
      }
    }
    
    // Fallback to in-memory cache
    this.stats.misses++
    return null
  }
  
  // Set value in cache
  async set(key, value, options = {}) {
    const fullKey = this.config.keyPrefix + key
    const ttl = options.ttl || this.config.ttl
    
    this.stats.sets++
    
    // Try Redis first
    if (this.connected && this.client) {
      try {
        const compressed = await this.compress(value)
        
        await this.client.setEx(fullKey, ttl, compressed)
        
        return value
      } catch (error) {
        console.error('Redis set error:', error)
        this.stats.errors++
      }
    }
    
    // Always set in memory cache as fallback
    return value
  }
  
  // Delete from cache
  async del(key) {
    const fullKey = this.config.keyPrefix + key
    
    if (this.connected && this.client) {
      try {
        await this.client.del(fullKey)
      } catch (error) {
        console.error('Redis del error:', error)
        this.stats.errors++
      }
    }
  }
  
  // Check if key exists
  async has(key) {
    const fullKey = this.config.keyPrefix + key
    
    if (this.connected && this.client) {
      try {
        const exists = await this.client.exists(fullKey)
        return exists === 1
      } catch (error) {
        console.error('Redis exists error:', error)
        this.stats.errors++
      }
    }
    
    return false
  }
  
  // Clear all cache entries with prefix
  async clear() {
    if (this.connected && this.client) {
      try {
        const keys = await this.client.keys(this.config.keyPrefix + '*')
        
        if (keys.length > 0) {
          await this.client.del(keys)
        }
        
        return keys.length
      } catch (error) {
        console.error('Redis clear error:', error)
        this.stats.errors++
      }
    }
    
    return 0
  }
  
  // Get cache statistics
  getStats() {
    return {
      ...this.stats,
      connected: this.connected,
      hitRate: this.stats.hits / (this.stats.hits + this.stats.misses) || 0,
      compressionSavedMB: (this.stats.compressionSaved / 1024 / 1024).toFixed(2)
    }
  }
  
  // Close Redis connection
  async close() {
    if (this.client) {
      await this.client.quit()
      this.connected = false
    }
  }
}

// Create cache instances with Redis backing and optimized TTLs
export const redisCaches = {
  ai: new RedisCache({
    keyPrefix: 'ai:',
    ttl: 1800, // 30 minutes - Match enhanced cache TTL
    enableCompression: true
  }),
  
  pdf: new RedisCache({
    keyPrefix: 'pdf:',
    ttl: 7200, // 2 hours - PDF extraction results last longer
    enableCompression: true
  }),
  
  analysis: new RedisCache({
    keyPrefix: 'analysis:',
    ttl: 3600, // 1 hour - Analysis results are valuable
    enableCompression: true
  }),
  
  latex: new RedisCache({
    keyPrefix: 'latex:',
    ttl: 21600, // 6 hours - LaTeX generation is expensive
    enableCompression: true
  })
}

// Hybrid cache that tries Redis first, then memory
export class HybridCache {
  constructor(redisCache, memoryCache) {
    this.redis = redisCache
    this.memory = memoryCache
  }
  
  async get(key) {
    // Try Redis first
    let value = await this.redis.get(key)
    
    if (value) {
      // Update memory cache
      await this.memory.set(key, value)
      return value
    }
    
    // Try memory cache
    value = await this.memory.get(key)
    
    if (value) {
      // Backfill Redis
      await this.redis.set(key, value)
      return value
    }
    
    return null
  }
  
  async set(key, value, options) {
    // Set in both caches
    await Promise.all([
      this.redis.set(key, value, options),
      this.memory.set(key, value, options)
    ])
    
    return value
  }
  
  async has(key) {
    const [redisHas, memoryHas] = await Promise.all([
      this.redis.has(key),
      this.memory.has(key)
    ])
    
    return redisHas || memoryHas
  }
  
  async del(key) {
    await Promise.all([
      this.redis.del(key),
      this.memory.delete(key)
    ])
  }
}

// Export hybrid caches that use both Redis and memory
export const hybridCaches = {
  ai: new HybridCache(redisCaches.ai, enhancedCaches.ai),
  pdf: new HybridCache(redisCaches.pdf, enhancedCaches.pdf),
  analysis: new HybridCache(redisCaches.analysis, enhancedCaches.analysis),
  latex: new HybridCache(redisCaches.latex, enhancedCaches.latex)
}

export default RedisCache