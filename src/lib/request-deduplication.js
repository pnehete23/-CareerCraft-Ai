// Request Deduplication System
// Prevents duplicate AI calls for identical simultaneous requests

class RequestDeduplicator {
  constructor() {
    this.pendingRequests = new Map()
    this.requestStats = {
      total: 0,
      deduplicated: 0,
      unique: 0,
      saved: 0
    }
  }
  
  // Generate unique key for request
  generateKey(type, params) {
    const sortedParams = Object.keys(params)
      .sort()
      .reduce((acc, key) => {
        if (params[key] !== undefined && params[key] !== null) {
          acc[key] = params[key]
        }
        return acc
      }, {})
    
    return `${type}:${JSON.stringify(sortedParams)}`
  }
  
  // Execute request with deduplication
  async execute(key, requestFn) {
    this.requestStats.total++
    
    // Check if identical request is already pending
    if (this.pendingRequests.has(key)) {
      console.log('🔄 Deduplicating request:', key.substring(0, 50))
      this.requestStats.deduplicated++
      
      // Wait for the pending request to complete
      try {
        const result = await this.pendingRequests.get(key)
        this.requestStats.saved++
        return result
      } catch (error) {
        // If the original request failed, retry this one
        console.warn('Original request failed, retrying:', error.message)
      }
    }
    
    // Create new request promise
    this.requestStats.unique++
    const requestPromise = this.createRequestPromise(key, requestFn)
    
    // Store promise for deduplication
    this.pendingRequests.set(key, requestPromise)
    
    try {
      const result = await requestPromise
      return result
    } finally {
      // Clean up after completion
      setTimeout(() => {
        this.pendingRequests.delete(key)
      }, 100) // Small delay to catch very close duplicates
    }
  }
  
  // Create request promise with error handling
  async createRequestPromise(key, requestFn) {
    try {
      const result = await requestFn()
      return result
    } catch (error) {
      // Remove from pending on error
      this.pendingRequests.delete(key)
      throw error
    }
  }
  
  // Get deduplication statistics
  getStats() {
    const savingsRate = this.requestStats.total > 0
      ? (this.requestStats.deduplicated / this.requestStats.total) * 100
      : 0
    
    return {
      ...this.requestStats,
      savingsRate: savingsRate.toFixed(2) + '%',
      pendingCount: this.pendingRequests.size
    }
  }
  
  // Clear all pending requests (for cleanup)
  clear() {
    this.pendingRequests.clear()
  }
}

// Create singleton instance
let deduplicatorInstance = null

export function getDeduplicator() {
  if (!deduplicatorInstance) {
    deduplicatorInstance = new RequestDeduplicator()
  }
  return deduplicatorInstance
}

// Helper function for easy deduplication
export async function deduplicateRequest(type, params, requestFn) {
  const deduplicator = getDeduplicator()
  const key = deduplicator.generateKey(type, params)
  return deduplicator.execute(key, requestFn)
}

// Specific deduplicators for common operations
export const AIDeduplicator = {
  // Deduplicate resume analysis
  analyzeResume: async (resumeContent, jobDescription, requestFn) => {
    return deduplicateRequest('analyze-resume', {
      resume: resumeContent.substring(0, 200), // Use partial content for key
      job: jobDescription?.substring(0, 100)
    }, requestFn)
  },
  
  // Deduplicate cover letter generation
  generateCoverLetter: async (params, requestFn) => {
    return deduplicateRequest('cover-letter', {
      company: params.companyName,
      role: params.jobTitle,
      tone: params.tone,
      length: params.length
    }, requestFn)
  },
  
  // Deduplicate PDF extraction
  extractPDF: async (file, requestFn) => {
    return deduplicateRequest('pdf-extract', {
      name: file.name,
      size: file.size,
      modified: file.lastModified
    }, requestFn)
  },
  
  // Deduplicate job analysis
  analyzeJob: async (jobDescription, resumeData, requestFn) => {
    return deduplicateRequest('job-analysis', {
      job: jobDescription.substring(0, 200),
      hasResume: !!resumeData
    }, requestFn)
  }
}

export default RequestDeduplicator