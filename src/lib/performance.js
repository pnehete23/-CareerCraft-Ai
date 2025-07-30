// Performance monitoring utilities for production
export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map()
    this.isEnabled = process.env.NODE_ENV === 'production'
  }

  // Start measuring a performance metric
  startMeasurement(name) {
    if (!this.isEnabled) return

    const start = performance.now()
    this.metrics.set(name, { start, end: null, duration: null })
    
    console.log(`📊 Performance: Started measuring "${name}"`)
  }

  // End measuring a performance metric
  endMeasurement(name) {
    if (!this.isEnabled) return

    const metric = this.metrics.get(name)
    if (!metric) {
      console.warn(`⚠️ Performance: No measurement found for "${name}"`)
      return null
    }

    const end = performance.now()
    const duration = end - metric.start
    
    metric.end = end
    metric.duration = duration

    console.log(`📊 Performance: "${name}" took ${duration.toFixed(2)}ms`)

    // Log slow operations
    if (duration > 1000) {
      console.warn(`🐌 Performance: "${name}" was slow (${duration.toFixed(2)}ms)`)
    }

    return duration
  }

  // Get performance metrics
  getMetrics() {
    const results = {}
    this.metrics.forEach((value, key) => {
      results[key] = {
        duration: value.duration,
        start: value.start,
        end: value.end
      }
    })
    return results
  }

  // Clear all metrics
  clearMetrics() {
    this.metrics.clear()
  }

  // Measure PDF generation performance
  async measurePDFGeneration(generateFunction) {
    this.startMeasurement('pdf-generation')
    
    try {
      const result = await generateFunction()
      this.endMeasurement('pdf-generation')
      return result
    } catch (error) {
      this.endMeasurement('pdf-generation')
      throw error
    }
  }

  // Measure API call performance
  async measureAPICall(name, apiFunction) {
    this.startMeasurement(`api-${name}`)
    
    try {
      const result = await apiFunction()
      this.endMeasurement(`api-${name}`)
      return result
    } catch (error) {
      this.endMeasurement(`api-${name}`)
      throw error
    }
  }

  // Get Web Vitals
  getWebVitals() {
    if (typeof window === 'undefined') return null

    try {
      // Get Core Web Vitals
      const navigation = performance.getEntriesByType('navigation')[0]
      const paint = performance.getEntriesByType('paint')
      
      const metrics = {
        // Page Load Time
        loadTime: navigation?.loadEventEnd - navigation?.loadEventStart,
        
        // DOM Content Loaded
        domContentLoaded: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart,
        
        // First Paint
        firstPaint: paint?.find(entry => entry.name === 'first-paint')?.startTime,
        
        // First Contentful Paint
        firstContentfulPaint: paint?.find(entry => entry.name === 'first-contentful-paint')?.startTime,
        
        // Time to Interactive (approximation)
        timeToInteractive: navigation?.domInteractive - navigation?.navigationStart,
      }

      console.log('📊 Web Vitals:', metrics)
      return metrics
    } catch (error) {
      console.error('Error getting Web Vitals:', error)
      return null
    }
  }
}

// Global instance
export const performanceMonitor = new PerformanceMonitor()

// React hook for performance monitoring
export function usePerformanceMonitor() {
  return performanceMonitor
}

// Performance decorator for functions
export function withPerformanceMonitoring(name) {
  return function(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value

    descriptor.value = async function(...args) {
      performanceMonitor.startMeasurement(`${name}-${propertyKey}`)
      
      try {
        const result = await originalMethod.apply(this, args)
        performanceMonitor.endMeasurement(`${name}-${propertyKey}`)
        return result
      } catch (error) {
        performanceMonitor.endMeasurement(`${name}-${propertyKey}`)
        throw error
      }
    }

    return descriptor
  }
}

export default performanceMonitor
