// Progressive AI Enhancement
// Uses cheaper models for initial analysis, expensive models only when needed

import { executeWithPool } from './ai-connection-pool.js'

// Model configurations with cost and capabilities
const AI_MODELS = {
  // Fastest, cheapest - good for basic tasks
  HAIKU: {
    name: 'claude-3-haiku-20240307',
    costPer1kTokens: 0.00025,
    maxTokens: 4096,
    speed: 'fast',
    capabilities: ['basic-analysis', 'extraction', 'classification', 'summary']
  },
  
  // Balanced - good for most tasks
  SONNET: {
    name: 'claude-3-5-sonnet-20241022',
    costPer1kTokens: 0.003,
    maxTokens: 8192,
    speed: 'medium',
    capabilities: ['detailed-analysis', 'generation', 'complex-reasoning', 'coding']
  },
  
  // Most capable but expensive - for complex tasks only
  OPUS: {
    name: 'claude-3-opus-20240229',
    costPer1kTokens: 0.015,
    maxTokens: 4096,
    speed: 'slow',
    capabilities: ['expert-analysis', 'creative-writing', 'complex-problem-solving']
  }
}

class ProgressiveAI {
  constructor() {
    this.stats = {
      totalRequests: 0,
      modelUsage: {
        HAIKU: 0,
        SONNET: 0,
        OPUS: 0
      },
      costSaved: 0,
      fallbacksUsed: 0
    }
  }
  
  // Determine best model based on task complexity
  selectModel(task, options = {}) {
    const {
      complexity = 'medium',
      maxCost = null,
      minQuality = null,
      urgency = 'normal'
    } = options
    
    // Task-based model selection
    const taskModelMap = {
      // Simple tasks - use Haiku
      'skill-extraction': 'HAIKU',
      'keyword-detection': 'HAIKU',
      'basic-classification': 'HAIKU',
      'format-checking': 'HAIKU',
      
      // Medium tasks - use Sonnet
      'resume-analysis': 'SONNET',
      'cover-letter-generation': 'SONNET',
      'job-matching': 'SONNET',
      'content-enhancement': 'SONNET',
      
      // Complex tasks - consider Opus
      'career-strategy': 'OPUS',
      'executive-resume': 'OPUS',
      'technical-deep-dive': 'OPUS'
    }
    
    let selectedModel = taskModelMap[task] || 'SONNET'
    
    // Adjust based on complexity
    if (complexity === 'simple' && selectedModel !== 'HAIKU') {
      selectedModel = 'HAIKU'
    } else if (complexity === 'complex' && selectedModel === 'HAIKU') {
      selectedModel = 'SONNET'
    }
    
    // Cost constraints
    if (maxCost !== null) {
      if (maxCost < 0.001 && selectedModel !== 'HAIKU') {
        selectedModel = 'HAIKU'
      } else if (maxCost < 0.01 && selectedModel === 'OPUS') {
        selectedModel = 'SONNET'
      }
    }
    
    // Urgency adjustments
    if (urgency === 'high' && selectedModel === 'OPUS') {
      selectedModel = 'SONNET' // Opus is slower
    }
    
    return selectedModel
  }
  
  // Execute request with progressive enhancement
  async execute(task, prompt, options = {}) {
    this.stats.totalRequests++
    
    const modelType = this.selectModel(task, options)
    const model = AI_MODELS[modelType]
    
    console.log(`🤖 Using ${modelType} model for ${task}`)
    this.stats.modelUsage[modelType]++
    
    try {
      // Try with selected model
      const result = await this.executeWithModel(prompt, model, options)
      
      // Calculate cost savings vs always using Opus
      const opusCost = (prompt.length / 1000) * AI_MODELS.OPUS.costPer1kTokens
      const actualCost = (prompt.length / 1000) * model.costPer1kTokens
      this.stats.costSaved += (opusCost - actualCost)
      
      return result
      
    } catch (error) {
      console.warn(`⚠️ ${modelType} failed, trying fallback...`)
      this.stats.fallbacksUsed++
      
      // Fallback strategy
      if (modelType === 'HAIKU') {
        // Try Sonnet if Haiku fails
        return this.executeWithModel(prompt, AI_MODELS.SONNET, options)
      } else if (modelType === 'SONNET') {
        // Try Opus if Sonnet fails
        return this.executeWithModel(prompt, AI_MODELS.OPUS, options)
      }
      
      throw error
    }
  }
  
  // Execute with specific model
  async executeWithModel(prompt, model, options = {}) {
    return executeWithPool(async (claude) => {
      const response = await claude.messages.create({
        model: model.name,
        max_tokens: options.maxTokens || Math.min(2000, model.maxTokens),
        temperature: options.temperature || 0.3,
        messages: [{ role: 'user', content: prompt }]
      })
      
      return response.content[0].text
    })
  }
  
  // Progressive analysis - start simple, enhance if needed
  async progressiveAnalysis(content, requirements) {
    console.log('🔄 Starting progressive analysis...')
    
    // Step 1: Quick assessment with Haiku
    const quickAssessment = await this.execute(
      'basic-classification',
      `Quickly assess this content complexity (simple/medium/complex):
      ${content.substring(0, 500)}...
      
      Requirements: ${requirements}
      
      Return: { complexity: "simple|medium|complex", confidence: 0-100 }`,
      { complexity: 'simple' }
    )
    
    const assessment = JSON.parse(quickAssessment)
    
    // Step 2: Detailed analysis based on complexity
    if (assessment.complexity === 'simple') {
      // Continue with Haiku for simple content
      return this.execute(
        'resume-analysis',
        `Analyze this resume:\n${content}\n\nRequirements: ${requirements}`,
        { complexity: 'simple' }
      )
    } else if (assessment.complexity === 'medium') {
      // Use Sonnet for medium complexity
      return this.execute(
        'resume-analysis',
        `Provide detailed analysis of this resume:\n${content}\n\nRequirements: ${requirements}`,
        { complexity: 'medium' }
      )
    } else {
      // Use Opus for complex cases
      return this.execute(
        'resume-analysis',
        `Provide expert-level analysis of this resume:\n${content}\n\nRequirements: ${requirements}`,
        { complexity: 'complex' }
      )
    }
  }
  
  // Tiered generation - start with draft, refine if needed
  async tieredGeneration(task, params, qualityTarget = 'good') {
    console.log(`📝 Tiered generation for ${task}...`)
    
    // Step 1: Generate draft with Haiku
    const draft = await this.execute(
      task,
      this.buildGenerationPrompt(task, params, 'draft'),
      { complexity: 'simple' }
    )
    
    if (qualityTarget === 'draft') {
      return draft
    }
    
    // Step 2: Refine with Sonnet
    const refined = await this.execute(
      task,
      `Improve this ${task} draft:\n\n${draft}\n\nMake it more professional and impactful.`,
      { complexity: 'medium' }
    )
    
    if (qualityTarget === 'good') {
      return refined
    }
    
    // Step 3: Polish with Opus for premium quality
    const polished = await this.execute(
      task,
      `Perfect this ${task}:\n\n${refined}\n\nMake it exceptional and memorable.`,
      { complexity: 'complex' }
    )
    
    return polished
  }
  
  // Build generation prompts based on task
  buildGenerationPrompt(task, params, quality) {
    const prompts = {
      'cover-letter-generation': {
        draft: `Write a basic cover letter for ${params.role} at ${params.company}`,
        good: `Write a professional cover letter for ${params.role} at ${params.company} that stands out`,
        premium: `Craft an exceptional cover letter for ${params.role} at ${params.company} that guarantees an interview`
      },
      'resume-enhancement': {
        draft: `Improve this resume section: ${params.content}`,
        good: `Enhance this resume section with strong action verbs and metrics: ${params.content}`,
        premium: `Transform this resume section into a compelling career narrative: ${params.content}`
      }
    }
    
    return prompts[task]?.[quality] || `Generate ${task} with ${quality} quality`
  }
  
  // Get usage statistics
  getStats() {
    const totalCost = Object.entries(this.stats.modelUsage).reduce((sum, [model, count]) => {
      const avgTokens = 2000 // Rough average
      const cost = (avgTokens / 1000) * AI_MODELS[model].costPer1kTokens * count
      return sum + cost
    }, 0)
    
    const opusOnlyCost = this.stats.totalRequests * (2000 / 1000) * AI_MODELS.OPUS.costPer1kTokens
    
    return {
      ...this.stats,
      totalCost: totalCost.toFixed(4),
      opusOnlyCost: opusOnlyCost.toFixed(4),
      savingsPercentage: ((this.stats.costSaved / opusOnlyCost) * 100).toFixed(2) + '%',
      modelDistribution: {
        HAIKU: ((this.stats.modelUsage.HAIKU / this.stats.totalRequests) * 100).toFixed(1) + '%',
        SONNET: ((this.stats.modelUsage.SONNET / this.stats.totalRequests) * 100).toFixed(1) + '%',
        OPUS: ((this.stats.modelUsage.OPUS / this.stats.totalRequests) * 100).toFixed(1) + '%'
      }
    }
  }
}

// Create singleton instance
let progressiveInstance = null

export function getProgressiveAI() {
  if (!progressiveInstance) {
    progressiveInstance = new ProgressiveAI()
  }
  return progressiveInstance
}

// Helper functions for common progressive operations
export const ProgressiveOperations = {
  // Analyze resume with appropriate model
  analyzeResume: async (resumeContent, jobDescription, isPremium = false) => {
    const ai = getProgressiveAI()
    
    if (isPremium) {
      // Premium users get better models
      return ai.execute(
        'resume-analysis',
        `Analyze resume:\n${resumeContent}\n\nFor role:\n${jobDescription}`,
        { complexity: 'complex' }
      )
    } else {
      // Free users get progressive analysis
      return ai.progressiveAnalysis(resumeContent, jobDescription)
    }
  },
  
  // Generate cover letter with quality tiers
  generateCoverLetter: async (params, qualityLevel = 'good') => {
    const ai = getProgressiveAI()
    return ai.tieredGeneration('cover-letter-generation', params, qualityLevel)
  },
  
  // Extract skills efficiently
  extractSkills: async (text) => {
    const ai = getProgressiveAI()
    return ai.execute(
      'skill-extraction',
      `Extract all skills from:\n${text}\n\nReturn as JSON array.`,
      { complexity: 'simple' }
    )
  },
  
  // Smart job matching
  matchJob: async (resume, jobDescription, detailed = false) => {
    const ai = getProgressiveAI()
    const complexity = detailed ? 'medium' : 'simple'
    
    return ai.execute(
      'job-matching',
      `Match resume to job:\n\nResume:\n${resume}\n\nJob:\n${jobDescription}`,
      { complexity }
    )
  }
}

export default ProgressiveAI