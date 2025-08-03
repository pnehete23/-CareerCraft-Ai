// PRODUCTION-GRADE ERROR MONITORING AND LOGGING SYSTEM

class ErrorMonitor {
  constructor() {
    this.errors = []
    this.errorCounts = {}
    this.performanceMetrics = {}
    this.alertThresholds = {
      errorRate: 0.05, // 5% error rate
      responseTime: 10000, // 10 seconds
      consecutiveErrors: 5
    }
  }

  // Log error with comprehensive details
  logError(error, context = {}) {
    const errorEntry = {
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
        code: error.code || 'UNKNOWN',
        status: error.status || 500
      },
      context: {
        enhancementType: context.enhancementType,
        userId: context.userId,
        requestId: context.requestId,
        userAgent: context.userAgent,
        ip: context.ip,
        requestData: context.requestData ? {
          hasResumeData: !!context.requestData.resumeData,
          hasJobDescription: !!context.requestData.jobDescription,
          enhancementType: context.requestData.enhancementType,
          dataSize: JSON.stringify(context.requestData).length
        } : null
      },
      performance: {
        duration: context.duration || 0,
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage()
      },
      severity: this.calculateSeverity(error, context),
      id: this.generateErrorId()
    }

    this.errors.push(errorEntry)
    this.updateErrorCounts(errorEntry)
    this.checkAlertThresholds(errorEntry)

    // Log to console with appropriate level
    this.logToConsole(errorEntry)

    return errorEntry
  }

  // Calculate error severity
  calculateSeverity(error, context) {
    let severity = 'low'

    // High severity for critical errors
    if (error.status === 500 || error.status === 503) {
      severity = 'high'
    } else if (error.status === 429 || error.status === 401) {
      severity = 'medium'
    }

    // Increase severity for repeated errors
    const errorKey = `${error.message}-${context.enhancementType}`
    const repeatCount = this.errorCounts[errorKey] || 0
    if (repeatCount > 3) {
      severity = 'high'
    }

    // Increase severity for performance issues
    if (context.duration > this.alertThresholds.responseTime) {
      severity = 'medium'
    }

    return severity
  }

  // Update error counts
  updateErrorCounts(errorEntry) {
    const errorKey = `${errorEntry.error.message}-${errorEntry.context.enhancementType}`
    this.errorCounts[errorKey] = (this.errorCounts[errorKey] || 0) + 1
  }

  // Check alert thresholds
  checkAlertThresholds(errorEntry) {
    const recentErrors = this.errors.filter(e => 
      Date.now() - new Date(e.timestamp).getTime() < 60000 // Last minute
    )

    // Check error rate
    const errorRate = recentErrors.length / 100 // Assuming 100 requests per minute
    if (errorRate > this.alertThresholds.errorRate) {
      this.sendAlert('HIGH_ERROR_RATE', {
        errorRate,
        threshold: this.alertThresholds.errorRate,
        recentErrors: recentErrors.length
      })
    }

    // Check consecutive errors
    const consecutiveErrors = this.getConsecutiveErrors()
    if (consecutiveErrors >= this.alertThresholds.consecutiveErrors) {
      this.sendAlert('CONSECUTIVE_ERRORS', {
        count: consecutiveErrors,
        threshold: this.alertThresholds.consecutiveErrors
      })
    }

    // Check response time
    if (errorEntry.performance.duration > this.alertThresholds.responseTime) {
      this.sendAlert('SLOW_RESPONSE', {
        duration: errorEntry.performance.duration,
        threshold: this.alertThresholds.responseTime
      })
    }
  }

  // Get consecutive errors
  getConsecutiveErrors() {
    let count = 0
    for (let i = this.errors.length - 1; i >= 0; i--) {
      if (this.errors[i].error.status >= 400) {
        count++
      } else {
        break
      }
    }
    return count
  }

  // Send alert (implement with your preferred alerting system)
  sendAlert(type, data) {
    console.error(`🚨 ALERT: ${type}`, data)
    
    // In production, send to your alerting system
    // Example: Slack, PagerDuty, email, etc.
    if (process.env.NODE_ENV === 'production') {
      this.sendToAlertingService(type, data)
    }
  }

  // Send to alerting service
  async sendToAlertingService(type, data) {
    try {
      // Example: Send to Slack webhook
      if (process.env.SLACK_WEBHOOK_URL) {
        await fetch(process.env.SLACK_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: `🚨 Resume Builder Alert: ${type}`,
            attachments: [{
              fields: Object.entries(data).map(([key, value]) => ({
                title: key,
                value: value.toString(),
                short: true
              }))
            }]
          })
        })
      }
    } catch (error) {
      console.error('Failed to send alert:', error)
    }
  }

  // Log to console with appropriate formatting
  logToConsole(errorEntry) {
    const { error, context, severity, timestamp } = errorEntry
    
    const logMessage = `
❌ ERROR LOGGED [${severity.toUpperCase()}]
⏰ Time: ${timestamp}
🔧 Enhancement: ${context.enhancementType || 'N/A'}
👤 User: ${context.userId || 'Anonymous'}
🌐 IP: ${context.ip || 'Unknown'}
📊 Duration: ${errorEntry.performance.duration}ms
💬 Message: ${error.message}
🔢 Status: ${error.status}
📝 Code: ${error.code}
${error.stack ? `📚 Stack: ${error.stack}` : ''}
    `.trim()

    switch (severity) {
      case 'high':
        console.error(logMessage)
        break
      case 'medium':
        console.warn(logMessage)
        break
      case 'low':
        console.log(logMessage)
        break
    }
  }

  // Generate unique error ID
  generateErrorId() {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // Get error statistics
  getErrorStats(timeframe = '24h') {
    const now = Date.now()
    const timeframeMs = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000
    }[timeframe] || 24 * 60 * 60 * 1000

    const recentErrors = this.errors.filter(e => 
      now - new Date(e.timestamp).getTime() < timeframeMs
    )

    const errorTypes = recentErrors.reduce((acc, error) => {
      const type = error.error.code || 'UNKNOWN'
      acc[type] = (acc[type] || 0) + 1
      return acc
    }, {})

    const enhancementErrors = recentErrors.reduce((acc, error) => {
      const type = error.context.enhancementType || 'UNKNOWN'
      acc[type] = (acc[type] || 0) + 1
      return acc
    }, {})

    const severityDistribution = recentErrors.reduce((acc, error) => {
      acc[error.severity] = (acc[error.severity] || 0) + 1
      return acc
    }, {})

    return {
      totalErrors: recentErrors.length,
      errorTypes,
      enhancementErrors,
      severityDistribution,
      averageResponseTime: recentErrors.reduce((sum, e) => sum + e.performance.duration, 0) / recentErrors.length,
      timeframe
    }
  }

  // Get performance metrics
  getPerformanceMetrics() {
    const recentErrors = this.errors.filter(e => 
      Date.now() - new Date(e.timestamp).getTime() < 60000 // Last minute
    )

    return {
      averageResponseTime: recentErrors.reduce((sum, e) => sum + e.performance.duration, 0) / recentErrors.length,
      maxResponseTime: Math.max(...recentErrors.map(e => e.performance.duration)),
      minResponseTime: Math.min(...recentErrors.map(e => e.performance.duration)),
      errorRate: recentErrors.length / 100, // Assuming 100 requests per minute
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage()
    }
  }

  // Clear old errors (keep last 1000)
  cleanup() {
    if (this.errors.length > 1000) {
      this.errors = this.errors.slice(-1000)
    }
  }

  // Export errors for analysis
  exportErrors() {
    return {
      errors: this.errors,
      stats: this.getErrorStats(),
      performance: this.getPerformanceMetrics(),
      errorCounts: this.errorCounts
    }
  }
}

// Performance monitoring
class PerformanceMonitor {
  constructor() {
    this.metrics = []
    this.startTime = Date.now()
  }

  // Start timing
  startTimer(operation) {
    return {
      operation,
      startTime: Date.now(),
      startMemory: process.memoryUsage(),
      startCpu: process.cpuUsage()
    }
  }

  // End timing and record metrics
  endTimer(timer) {
    const endTime = Date.now()
    const endMemory = process.memoryUsage()
    const endCpu = process.cpuUsage()

    const metric = {
      operation: timer.operation,
      duration: endTime - timer.startTime,
      memoryDelta: {
        rss: endMemory.rss - timer.startMemory.rss,
        heapUsed: endMemory.heapUsed - timer.startMemory.heapUsed,
        heapTotal: endMemory.heapTotal - timer.startMemory.heapTotal,
        external: endMemory.external - timer.startMemory.external
      },
      cpuDelta: {
        user: endCpu.user - timer.startCpu.user,
        system: endCpu.system - timer.startCpu.system
      },
      timestamp: new Date().toISOString()
    }

    this.metrics.push(metric)
    this.checkPerformanceThresholds(metric)

    return metric
  }

  // Check performance thresholds
  checkPerformanceThresholds(metric) {
    if (metric.duration > 5000) { // 5 seconds
      console.warn(`⚠️ Slow operation detected: ${metric.operation} took ${metric.duration}ms`)
    }

    if (metric.memoryDelta.heapUsed > 50 * 1024 * 1024) { // 50MB
      console.warn(`⚠️ High memory usage detected: ${metric.operation} used ${metric.memoryDelta.heapUsed / 1024 / 1024}MB`)
    }
  }

  // Get performance statistics
  getPerformanceStats() {
    const recentMetrics = this.metrics.filter(m => 
      Date.now() - new Date(m.timestamp).getTime() < 60000 // Last minute
    )

    return {
      totalOperations: recentMetrics.length,
      averageDuration: recentMetrics.reduce((sum, m) => sum + m.duration, 0) / recentMetrics.length,
      maxDuration: Math.max(...recentMetrics.map(m => m.duration)),
      minDuration: Math.min(...recentMetrics.map(m => m.duration)),
      averageMemoryUsage: recentMetrics.reduce((sum, m) => sum + m.memoryDelta.heapUsed, 0) / recentMetrics.length,
      uptime: Date.now() - this.startTime
    }
  }

  // Clear old metrics
  cleanup() {
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000)
    }
  }
}

// Create instances
export const errorMonitor = new ErrorMonitor()
export const performanceMonitor = new PerformanceMonitor()

// Cleanup old data periodically
setInterval(() => {
  errorMonitor.cleanup()
  performanceMonitor.cleanup()
}, 60000) // Every minute

// Export monitoring functions
export const monitoring = {
  logError: (error, context) => errorMonitor.logError(error, context),
  startTimer: (operation) => performanceMonitor.startTimer(operation),
  endTimer: (timer) => performanceMonitor.endTimer(timer),
  getErrorStats: (timeframe) => errorMonitor.getErrorStats(timeframe),
  getPerformanceStats: () => performanceMonitor.getPerformanceStats(),
  exportData: () => ({
    errors: errorMonitor.exportErrors(),
    performance: performanceMonitor.getPerformanceStats()
  })
} 