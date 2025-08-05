// Batch Request Processor
// Combines multiple similar requests into single AI calls for token efficiency

import { executeWithPool } from './ai-connection-pool.js'
import { getDeduplicator } from './request-deduplication.js'

class BatchProcessor {
  constructor(options = {}) {
    this.config = {
      maxBatchSize: options.maxBatchSize || 10,
      batchTimeout: options.batchTimeout || 100, // ms to wait for batch to fill
      maxWaitTime: options.maxWaitTime || 5000, // max time to wait before processing
      enableCompression: options.enableCompression !== false
    }
    
    this.batches = new Map()
    this.stats = {
      totalRequests: 0,
      batchesProcessed: 0,
      averageBatchSize: 0,
      tokensSaved: 0
    }
  }
  
  // Add request to batch
  async addToBatch(type, request) {
    this.stats.totalRequests++
    
    return new Promise((resolve, reject) => {
      // Get or create batch for this type
      if (!this.batches.has(type)) {
        this.batches.set(type, {
          requests: [],
          timeout: null,
          startTime: Date.now()
        })
      }
      
      const batch = this.batches.get(type)
      
      // Add request to batch
      batch.requests.push({
        ...request,
        resolve,
        reject,
        timestamp: Date.now()
      })
      
      // Clear existing timeout
      if (batch.timeout) {
        clearTimeout(batch.timeout)
      }
      
      // Check if batch should be processed
      if (batch.requests.length >= this.config.maxBatchSize) {
        // Process immediately if batch is full
        this.processBatch(type)
      } else {
        // Set timeout to process batch
        batch.timeout = setTimeout(() => {
          this.processBatch(type)
        }, this.config.batchTimeout)
        
        // Also check max wait time
        const waitTime = Date.now() - batch.startTime
        if (waitTime >= this.config.maxWaitTime) {
          this.processBatch(type)
        }
      }
    })
  }
  
  // Process a batch of requests
  async processBatch(type) {
    const batch = this.batches.get(type)
    if (!batch || batch.requests.length === 0) return
    
    // Remove batch from queue
    this.batches.delete(type)
    
    // Clear timeout
    if (batch.timeout) {
      clearTimeout(batch.timeout)
    }
    
    // Update stats
    this.stats.batchesProcessed++
    const currentAvg = this.stats.averageBatchSize
    this.stats.averageBatchSize = 
      (currentAvg * (this.stats.batchesProcessed - 1) + batch.requests.length) / 
      this.stats.batchesProcessed
    
    console.log(`📦 Processing batch of ${batch.requests.length} ${type} requests`)
    
    try {
      // Process based on type
      let results
      
      switch (type) {
        case 'resume-analysis':
          results = await this.processBatchResumeAnalysis(batch.requests)
          break
          
        case 'skill-extraction':
          results = await this.processBatchSkillExtraction(batch.requests)
          break
          
        case 'keyword-optimization':
          results = await this.processBatchKeywordOptimization(batch.requests)
          break
          
        case 'job-matching':
          results = await this.processBatchJobMatching(batch.requests)
          break
          
        default:
          throw new Error(`Unknown batch type: ${type}`)
      }
      
      // Resolve individual requests
      batch.requests.forEach((request, index) => {
        if (results[index].success) {
          request.resolve(results[index].data)
        } else {
          request.reject(new Error(results[index].error))
        }
      })
      
      // Calculate tokens saved (rough estimate)
      const tokensSaved = this.estimateTokensSaved(type, batch.requests.length)
      this.stats.tokensSaved += tokensSaved
      
    } catch (error) {
      console.error(`Batch processing error for ${type}:`, error)
      
      // Reject all requests in batch
      batch.requests.forEach(request => {
        request.reject(error)
      })
    }
  }
  
  // Process batch of resume analyses
  async processBatchResumeAnalysis(requests) {
    const deduplicator = getDeduplicator()
    
    return deduplicator.execute(
      `batch-resume-analysis-${Date.now()}`,
      async () => {
        return executeWithPool(async (claude) => {
          const prompt = `Analyze the following ${requests.length} resumes in batch:

${requests.map((req, index) => `
RESUME ${index + 1}:
Target Role: ${req.targetRole}
Resume Content:
${req.resumeContent.substring(0, 1000)}...

Job Description:
${req.jobDescription || 'General analysis'}
`).join('\n---\n')}

For each resume, provide:
1. Skill match score (0-100)
2. Top 3 strengths
3. Top 3 areas for improvement
4. Key recommendations

Format as JSON array with one object per resume.`

          const response = await claude.messages.create({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 3000,
            temperature: 0.3,
            messages: [{ role: 'user', content: prompt }]
          })
          
          // Parse batch response
          const batchResults = JSON.parse(response.content[0].text)
          
          return requests.map((req, index) => ({
            success: true,
            data: batchResults[index] || { error: 'No result for this resume' }
          }))
        })
      }
    )
  }
  
  // Process batch of skill extractions
  async processBatchSkillExtraction(requests) {
    return executeWithPool(async (claude) => {
      const prompt = `Extract skills from the following ${requests.length} resume sections:

${requests.map((req, index) => `
SECTION ${index + 1}:
${req.text}
`).join('\n---\n')}

For each section, extract:
1. Technical skills
2. Soft skills
3. Tools/Technologies
4. Certifications

Format as JSON array.`

      const response = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        temperature: 0.2,
        messages: [{ role: 'user', content: prompt }]
      })
      
      const results = JSON.parse(response.content[0].text)
      
      return requests.map((req, index) => ({
        success: true,
        data: results[index]
      }))
    })
  }
  
  // Process batch of keyword optimizations
  async processBatchKeywordOptimization(requests) {
    return executeWithPool(async (claude) => {
      const prompt = `Optimize keywords for ATS in the following ${requests.length} resume sections:

${requests.map((req, index) => `
SECTION ${index + 1}:
Original: ${req.originalText}
Target Keywords: ${req.keywords.join(', ')}
`).join('\n---\n')}

For each section, provide optimized text that naturally incorporates the keywords.
Format as JSON array with 'optimizedText' for each section.`

      const response = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 3000,
        temperature: 0.3,
        messages: [{ role: 'user', content: prompt }]
      })
      
      const results = JSON.parse(response.content[0].text)
      
      return requests.map((req, index) => ({
        success: true,
        data: results[index]
      }))
    })
  }
  
  // Process batch of job matching
  async processBatchJobMatching(requests) {
    return executeWithPool(async (claude) => {
      const prompt = `Match the following ${requests.length} candidates to jobs:

${requests.map((req, index) => `
MATCH ${index + 1}:
Resume Summary: ${req.resumeSummary}
Job Title: ${req.jobTitle}
Job Requirements: ${req.jobRequirements}
`).join('\n---\n')}

For each match, provide:
1. Match score (0-100)
2. Matching skills
3. Missing skills
4. Overall fit assessment

Format as JSON array.`

      const response = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2500,
        temperature: 0.3,
        messages: [{ role: 'user', content: prompt }]
      })
      
      const results = JSON.parse(response.content[0].text)
      
      return requests.map((req, index) => ({
        success: true,
        data: results[index]
      }))
    })
  }
  
  // Estimate tokens saved by batching
  estimateTokensSaved(type, batchSize) {
    // Rough estimates based on typical prompt sizes
    const baseTokensPerRequest = {
      'resume-analysis': 2000,
      'skill-extraction': 500,
      'keyword-optimization': 800,
      'job-matching': 1200
    }
    
    const base = baseTokensPerRequest[type] || 1000
    
    // Batching saves approximately 30-50% of tokens due to shared context
    const savingsRate = 0.4
    const saved = base * (batchSize - 1) * savingsRate
    
    return Math.round(saved)
  }
  
  // Get batch processor statistics
  getStats() {
    return {
      ...this.stats,
      pendingBatches: this.batches.size,
      pendingRequests: Array.from(this.batches.values())
        .reduce((sum, batch) => sum + batch.requests.length, 0),
      estimatedDollarsaved: (this.stats.tokensSaved * 0.000003).toFixed(2) // Rough estimate
    }
  }
  
  // Clear all pending batches
  clear() {
    for (const [type, batch] of this.batches.entries()) {
      if (batch.timeout) {
        clearTimeout(batch.timeout)
      }
      
      // Reject pending requests
      batch.requests.forEach(request => {
        request.reject(new Error('Batch processor cleared'))
      })
    }
    
    this.batches.clear()
  }
}

// Create singleton instance
let processorInstance = null

export function getBatchProcessor() {
  if (!processorInstance) {
    processorInstance = new BatchProcessor({
      maxBatchSize: 10,
      batchTimeout: 100,
      maxWaitTime: 5000
    })
  }
  return processorInstance
}

// Helper functions for common batch operations
export const BatchOperations = {
  // Batch analyze resumes
  analyzeResume: async (resumeContent, targetRole, jobDescription) => {
    const processor = getBatchProcessor()
    return processor.addToBatch('resume-analysis', {
      resumeContent,
      targetRole,
      jobDescription
    })
  },
  
  // Batch extract skills
  extractSkills: async (text) => {
    const processor = getBatchProcessor()
    return processor.addToBatch('skill-extraction', { text })
  },
  
  // Batch optimize keywords
  optimizeKeywords: async (originalText, keywords) => {
    const processor = getBatchProcessor()
    return processor.addToBatch('keyword-optimization', {
      originalText,
      keywords
    })
  },
  
  // Batch job matching
  matchJob: async (resumeSummary, jobTitle, jobRequirements) => {
    const processor = getBatchProcessor()
    return processor.addToBatch('job-matching', {
      resumeSummary,
      jobTitle,
      jobRequirements
    })
  }
}

export default BatchProcessor