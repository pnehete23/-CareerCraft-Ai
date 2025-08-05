// Performance Monitoring and Analytics Dashboard
// Tracks API performance improvements and optimizations

class PerformanceDashboard {
  constructor() {
    this.metrics = new Map()
    this.startTime = Date.now()
    this.operationHistory = []
    this.maxHistorySize = 100
  }

  // Track API operation performance
  trackOperation(operationName, duration, metadata = {}) {
    const timestamp = Date.now()
    
    if (!this.metrics.has(operationName)) {
      this.metrics.set(operationName, {
        totalCalls: 0,
        totalDuration: 0,
        averageDuration: 0,
        minDuration: Infinity,
        maxDuration: 0,
        cacheHits: 0,
        cacheMisses: 0,
        errors: 0,
        lastUpdated: timestamp
      })
    }

    const metric = this.metrics.get(operationName)
    metric.totalCalls++
    metric.totalDuration += duration
    metric.averageDuration = metric.totalDuration / metric.totalCalls
    metric.minDuration = Math.min(metric.minDuration, duration)
    metric.maxDuration = Math.max(metric.maxDuration, duration)
    metric.lastUpdated = timestamp

    // Track cache performance
    if (metadata.cached) {
      metric.cacheHits++
    } else if (metadata.cached === false) {
      metric.cacheMisses++
    }

    // Track errors
    if (metadata.error) {
      metric.errors++
    }

    // Add to operation history
    this.operationHistory.push({
      operation: operationName,
      duration,
      timestamp,
      cached: metadata.cached || false,
      error: metadata.error || false,
      metadata
    })

    // Limit history size
    if (this.operationHistory.length > this.maxHistorySize) {
      this.operationHistory.shift()
    }

    // Log performance insights
    this.logPerformanceInsight(operationName, duration, metadata)
  }

  // Log performance insights
  logPerformanceInsight(operationName, duration, metadata) {
    const metric = this.metrics.get(operationName)
    const cacheHitRate = metric.cacheHits / (metric.cacheHits + metric.cacheMisses) || 0
    
    // Performance thresholds
    const thresholds = {
      'ai-analysis': 8000, // 8 seconds
      'resume-enhancement': 10000, // 10 seconds
      'latex-generation': 6000, // 6 seconds
      'pdf-extraction': 3000, // 3 seconds
    }

    const threshold = thresholds[operationName] || 5000
    const improvement = threshold - duration
    const improvementPercent = (improvement / threshold) * 100

    if (duration < threshold) {
      console.log(`🚀 PERFORMANCE WIN [${operationName}]:`, {
        duration: `${duration}ms`,
        improvement: `${improvementPercent.toFixed(1)}% faster than target`,
        cacheHitRate: `${(cacheHitRate * 100).toFixed(1)}%`,
        totalCalls: metric.totalCalls
      })
    } else {
      console.log(`⚠️ PERFORMANCE ALERT [${operationName}]:`, {
        duration: `${duration}ms`,
        overThreshold: `${duration - threshold}ms slower than target`,
        suggestion: 'Consider further optimization'
      })
    }
  }

  // Get performance summary
  getSummary() {
    const summary = {
      totalOperations: Array.from(this.metrics.values()).reduce((sum, m) => sum + m.totalCalls, 0),
      totalDuration: Array.from(this.metrics.values()).reduce((sum, m) => sum + m.totalDuration, 0),
      averageResponseTime: 0,
      cacheEfficiency: 0,
      topPerformers: [],
      needsOptimization: [],
      uptime: Date.now() - this.startTime
    }

    if (summary.totalOperations > 0) {
      summary.averageResponseTime = summary.totalDuration / summary.totalOperations
    }

    // Calculate overall cache efficiency
    let totalCacheHits = 0
    let totalCacheAttempts = 0
    
    for (const metric of this.metrics.values()) {
      totalCacheHits += metric.cacheHits
      totalCacheAttempts += metric.cacheHits + metric.cacheMisses
    }
    
    if (totalCacheAttempts > 0) {
      summary.cacheEfficiency = (totalCacheHits / totalCacheAttempts) * 100
    }

    // Identify top performers and operations needing optimization
    for (const [operation, metric] of this.metrics.entries()) {
      if (metric.averageDuration < 3000) { // Less than 3 seconds
        summary.topPerformers.push({
          operation,
          averageDuration: metric.averageDuration,
          totalCalls: metric.totalCalls
        })
      } else if (metric.averageDuration > 10000) { // More than 10 seconds
        summary.needsOptimization.push({
          operation,
          averageDuration: metric.averageDuration,
          totalCalls: metric.totalCalls
        })
      }
    }

    return summary
  }

  // Get detailed metrics for specific operation
  getOperationMetrics(operationName) {
    return this.metrics.get(operationName) || null
  }

  // Get performance report
  generateReport() {
    const summary = this.getSummary()
    const report = {
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(summary.uptime / 1000)} seconds`,
      summary,
      operations: Object.fromEntries(this.metrics),
      recentHistory: this.operationHistory.slice(-20), // Last 20 operations
      recommendations: this.generateRecommendations()
    }

    console.log('\n📊 PERFORMANCE DASHBOARD REPORT:')
    console.log('=====================================')
    console.log(`📈 Total Operations: ${summary.totalOperations}`)
    console.log(`⚡ Average Response Time: ${summary.averageResponseTime.toFixed(0)}ms`)
    console.log(`🎯 Cache Hit Rate: ${summary.cacheEfficiency.toFixed(1)}%`)
    console.log(`🏆 Top Performers: ${summary.topPerformers.length}`)
    console.log(`⚠️ Need Optimization: ${summary.needsOptimization.length}`)
    console.log('=====================================\n')

    return report
  }

  // Generate optimization recommendations
  generateRecommendations() {
    const recommendations = []
    const summary = this.getSummary()

    // Cache efficiency recommendations
    if (summary.cacheEfficiency < 30) {
      recommendations.push({
        type: 'caching',
        priority: 'high',
        message: 'Low cache hit rate detected. Consider implementing more aggressive caching strategies.',
        impact: 'Could reduce response times by 50-70%'
      })
    } else if (summary.cacheEfficiency < 60) {
      recommendations.push({
        type: 'caching',
        priority: 'medium', 
        message: 'Cache performance is moderate. Review cache TTL and key strategies.',
        impact: 'Could reduce response times by 20-30%'
      })
    }

    // Response time recommendations
    if (summary.averageResponseTime > 8000) {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        message: 'High average response times detected. Consider parallel processing and model optimization.',
        impact: 'Could reduce response times by 60-80%'
      })
    }

    // Operation-specific recommendations
    for (const [operation, metric] of this.metrics.entries()) {
      if (metric.errors > metric.totalCalls * 0.1) { // > 10% error rate
        recommendations.push({
          type: 'reliability',
          priority: 'high',
          operation,
          message: `High error rate for ${operation}. Review error handling and fallback strategies.`,
          impact: 'Improved user experience and reliability'
        })
      }
    }

    return recommendations
  }

  // Reset metrics
  reset() {
    this.metrics.clear()
    this.operationHistory = []
    this.startTime = Date.now()
    console.log('📊 Performance dashboard reset')
  }
}

// Global dashboard instance
export const performanceDashboard = new PerformanceDashboard()

// Middleware to automatically track API performance
export function withPerformanceTracking(apiHandler, operationName) {
  return async (request) => {
    const startTime = Date.now()
    let error = null
    let cached = false
    
    try {
      const response = await apiHandler(request)
      
      // Check if response indicates caching
      if (response.json) {
        const responseData = await response.json()
        cached = responseData.cached || false
        
        // Re-create response since we consumed it
        return new Response(JSON.stringify(responseData), {
          status: response.status,
          headers: response.headers
        })
      }
      
      return response
    } catch (err) {
      error = err
      throw err
    } finally {
      const duration = Date.now() - startTime
      performanceDashboard.trackOperation(operationName, duration, {
        cached,
        error: !!error,
        timestamp: Date.now()
      })
    }
  }
}

// Utility to log performance improvements
export function logPerformanceImprovement(operation, beforeMs, afterMs, optimizations = []) {
  const improvement = beforeMs - afterMs
  const improvementPercent = (improvement / beforeMs) * 100
  
  console.log(`🎯 PERFORMANCE IMPROVEMENT [${operation}]:`)
  console.log(`  ⏱️  Before: ${beforeMs}ms`)
  console.log(`  ⚡ After: ${afterMs}ms`)
  console.log(`  📈 Improvement: ${improvement}ms (${improvementPercent.toFixed(1)}%)`)
  console.log(`  🔧 Optimizations: ${optimizations.join(', ')}`)
}

export default performanceDashboard