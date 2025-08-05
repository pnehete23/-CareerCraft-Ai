// AI Service Connection Pool
// Manages Claude API connections efficiently

import Anthropic from '@anthropic-ai/sdk'

class AIConnectionPool {
  constructor(options = {}) {
    this.config = {
      maxConnections: options.maxConnections || 5,
      minConnections: options.minConnections || 2,
      acquireTimeout: options.acquireTimeout || 30000,
      idleTimeout: options.idleTimeout || 30000,
      refreshInterval: options.refreshInterval || 60000,
      apiKey: options.apiKey || process.env.CLAUDE_API_KEY
    }
    
    this.connections = []
    this.activeConnections = new Set()
    this.waitingQueue = []
    this.stats = {
      created: 0,
      acquired: 0,
      released: 0,
      destroyed: 0,
      failed: 0,
      queueSize: 0,
      activeSize: 0
    }
    
    // Initialize minimum connections
    this.initialize()
  }
  
  async initialize() {
    try {
      // Create minimum number of connections
      const promises = []
      for (let i = 0; i < this.config.minConnections; i++) {
        promises.push(this.createConnection())
      }
      
      const connections = await Promise.all(promises)
      this.connections.push(...connections.filter(Boolean))
      
      // Start health check interval
      this.healthCheckInterval = setInterval(() => {
        this.performHealthCheck()
      }, this.config.refreshInterval)
      
      console.log(`✅ AI Connection Pool initialized with ${this.connections.length} connections`)
    } catch (error) {
      console.error('❌ Failed to initialize AI connection pool:', error)
    }
  }
  
  createConnection() {
    try {
      if (!this.config.apiKey) {
        throw new Error('Claude API key not configured')
      }
      
      const connection = {
        id: `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        client: new Anthropic({
          apiKey: this.config.apiKey,
          maxRetries: 3,
          timeout: 30000
        }),
        created: Date.now(),
        lastUsed: Date.now(),
        useCount: 0,
        errors: 0,
        status: 'idle'
      }
      
      this.stats.created++
      return connection
    } catch (error) {
      console.error('Failed to create AI connection:', error)
      this.stats.failed++
      return null
    }
  }
  
  async acquire() {
    const startTime = Date.now()
    
    // Try to get an idle connection
    let connection = this.getIdleConnection()
    
    if (!connection) {
      // Create new connection if under limit
      if (this.getTotalConnections() < this.config.maxConnections) {
        connection = await this.createConnection()
        if (connection) {
          this.connections.push(connection)
        }
      }
    }
    
    // If still no connection, wait in queue
    if (!connection) {
      connection = await this.waitForConnection(this.config.acquireTimeout)
    }
    
    if (!connection) {
      throw new Error('Failed to acquire AI connection: timeout')
    }
    
    // Mark as active
    connection.status = 'active'
    connection.lastUsed = Date.now()
    connection.useCount++
    this.activeConnections.add(connection)
    
    this.stats.acquired++
    this.stats.activeSize = this.activeConnections.size
    
    const acquireTime = Date.now() - startTime
    if (acquireTime > 1000) {
      console.warn(`⚠️ Slow connection acquire: ${acquireTime}ms`)
    }
    
    return connection
  }
  
  release(connection) {
    if (!connection || !this.activeConnections.has(connection)) {
      return
    }
    
    // Remove from active set
    this.activeConnections.delete(connection)
    connection.status = 'idle'
    
    this.stats.released++
    this.stats.activeSize = this.activeConnections.size
    
    // Process waiting queue
    if (this.waitingQueue.length > 0) {
      const { resolve } = this.waitingQueue.shift()
      this.stats.queueSize = this.waitingQueue.length
      resolve(connection)
    }
  }
  
  async destroy(connection) {
    if (!connection) return
    
    // Remove from all tracking
    this.activeConnections.delete(connection)
    const index = this.connections.findIndex(c => c.id === connection.id)
    if (index !== -1) {
      this.connections.splice(index, 1)
    }
    
    connection.status = 'destroyed'
    this.stats.destroyed++
    
    // Ensure minimum connections
    if (this.connections.length < this.config.minConnections) {
      const newConnection = await this.createConnection()
      if (newConnection) {
        this.connections.push(newConnection)
      }
    }
  }
  
  getIdleConnection() {
    const now = Date.now()
    
    for (const connection of this.connections) {
      if (connection.status === 'idle' && 
          connection.errors < 3 &&
          (now - connection.lastUsed) < this.config.idleTimeout) {
        return connection
      }
    }
    
    return null
  }
  
  waitForConnection(timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const index = this.waitingQueue.findIndex(item => item.resolve === resolve)
        if (index !== -1) {
          this.waitingQueue.splice(index, 1)
          this.stats.queueSize = this.waitingQueue.length
        }
        reject(new Error('Connection acquire timeout'))
      }, timeout)
      
      this.waitingQueue.push({
        resolve: (connection) => {
          clearTimeout(timer)
          resolve(connection)
        },
        reject,
        timer
      })
      
      this.stats.queueSize = this.waitingQueue.length
    })
  }
  
  async performHealthCheck() {
    const now = Date.now()
    const unhealthyConnections = []
    
    for (const connection of this.connections) {
      // Check for idle timeout
      if (connection.status === 'idle' && 
          (now - connection.lastUsed) > this.config.idleTimeout &&
          this.connections.length > this.config.minConnections) {
        unhealthyConnections.push(connection)
      }
      
      // Check for high error rate
      if (connection.errors > 5) {
        unhealthyConnections.push(connection)
      }
    }
    
    // Destroy unhealthy connections
    for (const connection of unhealthyConnections) {
      await this.destroy(connection)
    }
  }
  
  getTotalConnections() {
    return this.connections.length
  }
  
  getStats() {
    return {
      ...this.stats,
      totalConnections: this.connections.length,
      idleConnections: this.connections.filter(c => c.status === 'idle').length,
      averageUseCount: this.connections.reduce((sum, c) => sum + c.useCount, 0) / this.connections.length || 0
    }
  }
  
  async execute(fn) {
    let connection = null
    
    try {
      // Acquire connection
      connection = await this.acquire()
      
      // Execute function with connection
      const result = await fn(connection.client)
      
      // Release on success
      this.release(connection)
      
      return result
    } catch (error) {
      // Track errors
      if (connection) {
        connection.errors++
        
        // Destroy if too many errors
        if (connection.errors > 3) {
          await this.destroy(connection)
        } else {
          this.release(connection)
        }
      }
      
      throw error
    }
  }
  
  async shutdown() {
    // Clear health check interval
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
    }
    
    // Reject all waiting requests
    for (const { reject, timer } of this.waitingQueue) {
      clearTimeout(timer)
      reject(new Error('Connection pool shutting down'))
    }
    this.waitingQueue = []
    
    // Destroy all connections
    const connections = [...this.connections]
    for (const connection of connections) {
      await this.destroy(connection)
    }
    
    console.log('🔌 AI Connection Pool shut down')
  }
}

// Create singleton instance
let poolInstance = null

export function getAIConnectionPool() {
  if (!poolInstance) {
    poolInstance = new AIConnectionPool({
      maxConnections: 10,
      minConnections: 2,
      acquireTimeout: 30000,
      idleTimeout: 60000,
      refreshInterval: 120000
    })
  }
  
  return poolInstance
}

// Helper function to execute with connection pool
export async function executeWithPool(fn) {
  const pool = getAIConnectionPool()
  return pool.execute(fn)
}

export default AIConnectionPool