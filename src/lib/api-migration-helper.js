// API Migration Helper
// Helps gradually migrate to enhanced APIs without breaking existing functionality

const API_MAPPINGS = {
  // Original -> Enhanced mappings (Only for APIs that actually exist)
  '/api/upskill': '/api/upskill-enhanced',
  '/api/ai-enhance': '/api/ai-enhance-v2'
  // Note: Other enhanced APIs are not implemented yet
  // '/api/cover-letter': '/api/cover-letter-enhanced',
  // '/api/analyze-job': '/api/analyze-job-enhanced', 
  // '/api/ats-optimizer': '/api/ats-optimizer-enhanced',
  // '/api/generate-resume': '/api/generate-resume-enhanced',
  // '/api/analyze-resume': '/api/analyze-resume-enhanced',
  // '/api/generate-latex': '/api/generate-latex-enhanced'
}

// Feature flags for gradual rollout - FORCE ENABLE for immediate performance gains
const MIGRATION_FLAGS = {
  useEnhancedAPIs: true, // Force enable enhanced APIs
  percentageRollout: 100, // 100% rollout 
  enabledComponents: [] // Empty array means all components (no restrictions)
}

// Get the appropriate API endpoint
export function getAPIEndpoint(originalPath, componentName = null) {
  // Check if enhanced APIs are disabled
  if (!MIGRATION_FLAGS.useEnhancedAPIs) {
    return originalPath
  }
  
  // Check component-specific enablement (disabled for full rollout)
  if (componentName && MIGRATION_FLAGS.enabledComponents.length > 0) {
    if (!MIGRATION_FLAGS.enabledComponents.includes(componentName)) {
      return originalPath
    }
  }
  
  // Force migration for key APIs regardless of component detection
  if (originalPath === '/api/upskill') {
    console.log(`🚀 FORCE MIGRATION: ${originalPath} -> ${API_MAPPINGS[originalPath]}`)
    return API_MAPPINGS[originalPath] || originalPath
  }
  
  // Check percentage rollout
  if (MIGRATION_FLAGS.percentageRollout < 100) {
    const useEnhanced = Math.random() * 100 < MIGRATION_FLAGS.percentageRollout
    if (!useEnhanced) {
      return originalPath
    }
  }
  
  // Return enhanced endpoint if available
  return API_MAPPINGS[originalPath] || originalPath
}

// Wrapper for fetch that automatically uses enhanced APIs
export async function enhancedFetch(url, options = {}) {
  // Extract component name from stack trace if possible
  const componentName = getCallingComponent()
  
  // Get the appropriate endpoint
  const endpoint = getAPIEndpoint(url, componentName)
  
  // Log migration for monitoring
  if (endpoint !== url) {
    console.log(`🔄 API Migration: ${url} -> ${endpoint}`)
  }
  
  // Add migration headers for tracking
  const headers = {
    ...options.headers,
    'X-API-Version': endpoint.includes('-enhanced') ? 'v2' : 'v1',
    'X-Migration-Source': componentName || 'unknown'
  }
  
  try {
    const response = await fetch(endpoint, {
      ...options,
      headers
    })
    
    // Track success/failure for monitoring
    if (endpoint.includes('-enhanced')) {
      trackMigration(endpoint, response.ok)
    }
    
    return response
  } catch (error) {
    // If enhanced API fails, optionally fallback to original
    if (endpoint.includes('-enhanced') && process.env.NEXT_PUBLIC_ENHANCED_API_FALLBACK === 'true') {
      console.warn(`⚠️ Enhanced API failed, falling back to original: ${url}`)
      return fetch(url, options)
    }
    
    throw error
  }
}

// Get calling component from stack trace
function getCallingComponent() {
  try {
    const stack = new Error().stack
    const matches = stack.match(/at\s+(\w+)\s+\(/g)
    
    if (matches && matches.length > 2) {
      // Skip enhancedFetch and getCallingComponent
      const caller = matches[2].match(/at\s+(\w+)\s+\(/)[1]
      return caller
    }
  } catch (error) {
    // Ignore stack trace errors
  }
  
  return null
}

// Track migration metrics
const migrationMetrics = {
  calls: {},
  successes: {},
  failures: {}
}

function trackMigration(endpoint, success) {
  migrationMetrics.calls[endpoint] = (migrationMetrics.calls[endpoint] || 0) + 1
  
  if (success) {
    migrationMetrics.successes[endpoint] = (migrationMetrics.successes[endpoint] || 0) + 1
  } else {
    migrationMetrics.failures[endpoint] = (migrationMetrics.failures[endpoint] || 0) + 1
  }
  
  // Log metrics periodically
  if (migrationMetrics.calls[endpoint] % 100 === 0) {
    console.log(`📊 Migration metrics for ${endpoint}:`, {
      total: migrationMetrics.calls[endpoint],
      success: migrationMetrics.successes[endpoint] || 0,
      failure: migrationMetrics.failures[endpoint] || 0,
      successRate: ((migrationMetrics.successes[endpoint] || 0) / migrationMetrics.calls[endpoint] * 100).toFixed(2) + '%'
    })
  }
}

// Export migration metrics for monitoring
export function getMigrationMetrics() {
  return migrationMetrics
}

// Helper to check if an API is migrated
export function isAPIMigrated(path) {
  return !!API_MAPPINGS[path]
}

// Get list of all migrated APIs
export function getMigratedAPIs() {
  return Object.keys(API_MAPPINGS)
}

// Component-specific fetch wrappers
export const ComponentFetch = {
  ResumeUpskillModal: (url, options) => enhancedFetch(url, { ...options, component: 'ResumeUpskillModal' }),
  CoverLetterModal: (url, options) => enhancedFetch(url, { ...options, component: 'CoverLetterModal' }),
  CoverLetterGenerator: (url, options) => enhancedFetch(url, { ...options, component: 'CoverLetterGenerator' }),
  LaTeXResumeGenerator: (url, options) => enhancedFetch(url, { ...options, component: 'LaTeXResumeGenerator' })
}

export default enhancedFetch