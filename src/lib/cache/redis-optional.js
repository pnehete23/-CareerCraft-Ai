// Optional Redis helper - gracefully handles missing Redis dependency
// This prevents webpack build errors when Redis is not installed

let redisModule = null;
let redisLoadAttempted = false;

/**
 * Dynamically loads Redis if available, otherwise returns null
 * Uses dynamic imports to avoid webpack bundling issues
 */
export async function getOptionalRedis() {
  // Return cached result if already attempted
  if (redisLoadAttempted) {
    return redisModule;
  }
  
  redisLoadAttempted = true;
  
  try {
    // Only attempt to load Redis in server environment
    if (typeof window !== 'undefined') {
      console.log('📦 Redis not supported in browser environment');
      return null;
    }
    
    // Dynamic import to avoid webpack resolution at build time
    const redis = await import('redis');
    redisModule = redis.default || redis;
    
    console.log('✅ Redis module loaded successfully');
    return redisModule;
    
  } catch (error) {
    console.log('📦 Redis not available, using in-memory cache fallback');
    console.log('   To enable Redis caching, install: npm install redis');
    redisModule = null;
    return null;
  }
}

/**
 * Check if Redis is available without loading it
 */
export function isRedisAvailable() {
  return redisLoadAttempted && redisModule !== null;
}

/**
 * Creates a mock Redis client that always fails gracefully
 * Used when Redis is not available
 */
export function createMockRedisClient() {
  return {
    connect: async () => { throw new Error('Redis not available'); },
    disconnect: async () => {},
    get: async () => null,
    set: async () => false,
    del: async () => false,
    exists: async () => false,
    ttl: async () => -1,
    expire: async () => false,
    on: () => {},
    off: () => {},
    quit: async () => {}
  };
}