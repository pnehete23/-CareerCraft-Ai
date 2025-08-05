// Enhanced AI Engine for Resume Builder India
// Advanced context-aware AI with improved accuracy and intelligence

import { claude } from './claude'
import { cacheWithFallback } from './cache/enhanced-cache'

// Advanced context extraction patterns
const CONTEXT_PATTERNS = {
  // Experience level detection with Indian context
  EXPERIENCE_LEVELS: {
    patterns: [
      /(?:fresher|fresh|graduate|entry.level|0.(?:years?|yrs?))/i,
      /(?:junior|1-2|one.to.two).*?(?:years?|yrs?|experience)/i,
      /(?:mid.level|2-5|two.to.five|intermediate).*?(?:years?|yrs?|experience)/i,
      /(?:senior|5-8|five.to.eight|lead).*?(?:years?|yrs?|experience)/i,
      /(?:principal|staff|architect|8\+|eight.plus).*?(?:years?|yrs?|experience)/i
    ],
    levels: ['fresher', 'junior', 'mid', 'senior', 'principal']
  },

  // Indian company detection
  INDIAN_COMPANIES: {
    it_services: ['tcs', 'infosys', 'wipro', 'hcl', 'tech mahindra', 'lti', 'mindtree', 'mphasis'],
    mnc_india: ['microsoft india', 'google india', 'amazon india', 'ibm india', 'oracle india'],
    startups: ['flipkart', 'paytm', 'byju\'s', 'ola', 'swiggy', 'zomato', 'unacademy', 'freshworks'],
    banking: ['hdfc', 'icici', 'axis', 'kotak', 'sbi', 'yes bank'],
    consulting: ['accenture', 'deloitte', 'ey', 'pwc', 'kpmg']
  },

  // Technical skill categories with weightings
  SKILL_CATEGORIES: {
    programming: {
      weight: 1.0,
      skills: ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'kotlin', 'swift']
    },
    frameworks: {
      weight: 0.9,
      skills: ['react', 'angular', 'vue', 'next.js', 'nuxt', 'svelte', 'django', 'flask', 'spring', 'express']
    },
    cloud: {
      weight: 0.8,
      skills: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'gitlab ci']
    },
    databases: {
      weight: 0.7,
      skills: ['mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'cassandra']
    },
    tools: {
      weight: 0.6,
      skills: ['git', 'jira', 'confluence', 'figma', 'postman', 'slack', 'teams']
    }
  },

  // Indian educational institutions
  INDIAN_INSTITUTIONS: {
    iit: ['iit delhi', 'iit bombay', 'iit madras', 'iit kanpur', 'iit kharagpur', 'iit roorkee'],
    nit: ['nit trichy', 'nit warangal', 'nit surathkal', 'nit calicut', 'nit durgapur'],
    iiit: ['iiit hyderabad', 'iiit bangalore', 'iiit delhi', 'iiit allahabad'],
    bits: ['bits pilani', 'bits goa', 'bits hyderabad'],
    tier1: ['dtu', 'nsit', 'pec chandigarh', 'thapar', 'manipal', 'vit', 'srm']
  },

  // Project complexity indicators
  PROJECT_COMPLEXITY: {
    high: ['machine learning', 'ai', 'blockchain', 'microservices', 'distributed systems', 'big data'],
    medium: ['full stack', 'rest api', 'database design', 'responsive design', 'automation'],
    basic: ['crud', 'form validation', 'static website', 'basic ui']
  }
}

export class EnhancedAIEngine {
  constructor() {
    this.cache = new Map()
    this.contextCache = new Map()
    this.isAvailable = (typeof window === 'undefined') && !!claude
  }

  // Advanced context extraction from resume
  async extractAdvancedContext(resumeText) {
    const cacheKey = `context_${this.hashString(resumeText.substring(0, 500))}`
    
    if (this.contextCache.has(cacheKey)) {
      return this.contextCache.get(cacheKey)
    }

    const context = {
      experienceLevel: this.detectExperienceLevel(resumeText),
      companyTypes: this.detectCompanyTypes(resumeText),
      technicalSkills: this.extractTechnicalSkills(resumeText),
      educationTier: this.detectEducationTier(resumeText),
      projectComplexity: this.assessProjectComplexity(resumeText),
      careerProgression: this.analyzeCareerProgression(resumeText),
      specializations: this.detectSpecializations(resumeText),
      geographicalContext: this.extractGeographicalContext(resumeText),
      industryContext: this.detectIndustryContext(resumeText)
    }

    this.contextCache.set(cacheKey, context)
    return context
  }

  // Detect experience level with high accuracy
  detectExperienceLevel(text) {
    const lowerText = text.toLowerCase()
    let scores = { fresher: 0, junior: 0, mid: 0, senior: 0, principal: 0 }

    // Experience year extraction
    const yearMatches = text.match(/(\d+)[\+\-\s]*(?:years?|yrs?).*?(?:experience|exp)/gi) || []
    if (yearMatches.length > 0) {
      const maxYears = Math.max(...yearMatches.map(match => {
        const yearMatch = match.match(/(\d+)/)
        return yearMatch ? parseInt(yearMatch[1]) : 0
      }))

      if (maxYears <= 1) scores.fresher += 3
      else if (maxYears <= 3) scores.junior += 3
      else if (maxYears <= 6) scores.mid += 3
      else if (maxYears <= 10) scores.senior += 3
      else scores.principal += 3
    }

    // Pattern-based detection
    CONTEXT_PATTERNS.EXPERIENCE_LEVELS.patterns.forEach((pattern, index) => {
      if (pattern.test(lowerText)) {
        const level = CONTEXT_PATTERNS.EXPERIENCE_LEVELS.levels[index]
        scores[level] += 2
      }
    })

    // Role-based detection
    if (/(?:intern|trainee)/i.test(text)) scores.fresher += 2
    if (/(?:associate|developer\s*i)/i.test(text)) scores.junior += 2
    if (/(?:developer\s*ii|engineer\s*ii)/i.test(text)) scores.mid += 2
    if (/(?:senior|lead|developer\s*iii)/i.test(text)) scores.senior += 2
    if (/(?:principal|staff|architect|director)/i.test(text)) scores.principal += 2

    const topLevel = Object.entries(scores).reduce((a, b) => scores[a[0]] > scores[b[0]] ? a : b)[0]
    return { level: topLevel, confidence: scores[topLevel] / 10 }
  }

  // Detect company types and culture
  detectCompanyTypes(text) {
    const lowerText = text.toLowerCase()
    const companyTypes = { it_services: 0, mnc: 0, startup: 0, banking: 0, consulting: 0 }

    Object.entries(CONTEXT_PATTERNS.INDIAN_COMPANIES).forEach(([type, companies]) => {
      companies.forEach(company => {
        if (lowerText.includes(company)) {
          companyTypes[type] += 1
        }
      })
    })

    return companyTypes
  }

  // Advanced technical skill extraction with scoring
  extractTechnicalSkills(text) {
    const lowerText = text.toLowerCase()
    const skillScores = {}
    let totalScore = 0

    Object.entries(CONTEXT_PATTERNS.SKILL_CATEGORIES).forEach(([category, data]) => {
      skillScores[category] = []
      data.skills.forEach(skill => {
        // Count occurrences with context
        const regex = new RegExp(`\\b${skill}\\b`, 'gi')
        const matches = text.match(regex) || []
        if (matches.length > 0) {
          const score = matches.length * data.weight
          skillScores[category].push({ skill, score, occurrences: matches.length })
          totalScore += score
        }
      })
    })

    return { skillScores, totalScore, dominantCategory: this.getDominantCategory(skillScores) }
  }

  // Detect education tier and prestige
  detectEducationTier(text) {
    const lowerText = text.toLowerCase()
    let tier = 'general'
    let score = 0

    Object.entries(CONTEXT_PATTERNS.INDIAN_INSTITUTIONS).forEach(([institutionType, institutions]) => {
      institutions.forEach(institution => {
        if (lowerText.includes(institution)) {
          switch (institutionType) {
            case 'iit': tier = 'tier1'; score = Math.max(score, 10); break
            case 'nit': tier = 'tier1'; score = Math.max(score, 8); break
            case 'iiit': tier = 'tier1'; score = Math.max(score, 7); break
            case 'bits': tier = 'tier1'; score = Math.max(score, 6); break
            case 'tier1': tier = 'tier2'; score = Math.max(score, 5); break
          }
        }
      })
    })

    return { tier, score, confidence: score / 10 }
  }

  // Assess project complexity and sophistication
  assessProjectComplexity(text) {
    const lowerText = text.toLowerCase()
    let complexity = { high: 0, medium: 0, basic: 0 }

    Object.entries(CONTEXT_PATTERNS.PROJECT_COMPLEXITY).forEach(([level, indicators]) => {
      indicators.forEach(indicator => {
        if (lowerText.includes(indicator)) {
          complexity[level] += 1
        }
      })
    })

    const dominantComplexity = Object.entries(complexity).reduce((a, b) => 
      complexity[a[0]] > complexity[b[0]] ? a : b
    )[0]

    return { complexity, dominant: dominantComplexity }
  }

  // Analyze career progression pattern
  analyzeCareerProgression(text) {
    const roles = this.extractRoles(text)
    const progression = {
      isProgressive: false,
      jobHopping: false,
      consistentGrowth: false,
      rolePattern: 'unknown'
    }

    if (roles.length >= 2) {
      // Analyze role progression
      const roleHierarchy = ['intern', 'trainee', 'associate', 'developer', 'senior', 'lead', 'principal', 'director']
      let progressionScore = 0

      for (let i = 1; i < roles.length; i++) {
        const prevIndex = this.getRoleHierarchyIndex(roles[i-1], roleHierarchy)
        const currIndex = this.getRoleHierarchyIndex(roles[i], roleHierarchy)
        if (currIndex > prevIndex) progressionScore++
      }

      progression.isProgressive = progressionScore > 0
      progression.consistentGrowth = progressionScore === roles.length - 1
    }

    return progression
  }

  // Detect technical specializations
  detectSpecializations(text) {
    const specializations = {
      'frontend': ['react', 'angular', 'vue', 'javascript', 'typescript', 'css', 'html'],
      'backend': ['node.js', 'django', 'flask', 'spring', 'express', 'api', 'microservices'],
      'fullstack': ['full stack', 'mern', 'mean', 'lamp'],
      'devops': ['docker', 'kubernetes', 'jenkins', 'aws', 'azure', 'terraform'],
      'data': ['python', 'pandas', 'numpy', 'machine learning', 'tensorflow', 'pytorch'],
      'mobile': ['react native', 'flutter', 'ios', 'android', 'xamarin'],
      'testing': ['selenium', 'jest', 'mocha', 'cypress', 'testing', 'qa']
    }

    const lowerText = text.toLowerCase()
    const scores = {}

    Object.entries(specializations).forEach(([spec, keywords]) => {
      scores[spec] = keywords.reduce((score, keyword) => {
        return score + (lowerText.includes(keyword) ? 1 : 0)
      }, 0)
    })

    const dominant = Object.entries(scores).reduce((a, b) => scores[a[0]] > scores[b[0]] ? a : b)[0]
    return { scores, dominant, confidence: scores[dominant] / specializations[dominant].length }
  }

  // Extract geographical context
  extractGeographicalContext(text) {
    const indianCities = [
      'mumbai', 'bangalore', 'bengaluru', 'delhi', 'pune', 'hyderabad', 'chennai', 
      'kolkata', 'gurgaon', 'gurugram', 'noida', 'ahmedabad', 'kochi', 'indore'
    ]
    
    const lowerText = text.toLowerCase()
    const cities = indianCities.filter(city => lowerText.includes(city))
    
    return { 
      cities, 
      primaryCity: cities[0] || 'unknown',
      isMetro: cities.some(city => ['mumbai', 'bangalore', 'delhi', 'pune', 'hyderabad', 'chennai'].includes(city))
    }
  }

  // Detect industry context
  detectIndustryContext(text) {
    const industries = {
      'fintech': ['banking', 'financial', 'payment', 'trading', 'insurance'],
      'ecommerce': ['ecommerce', 'retail', 'marketplace', 'shopping'],
      'edtech': ['education', 'learning', 'teaching', 'course'],
      'healthcare': ['health', 'medical', 'hospital', 'pharma'],
      'gaming': ['game', 'gaming', 'entertainment'],
      'enterprise': ['enterprise', 'b2b', 'erp', 'crm']
    }

    const lowerText = text.toLowerCase()
    const scores = {}

    Object.entries(industries).forEach(([industry, keywords]) => {
      scores[industry] = keywords.reduce((score, keyword) => {
        return score + (lowerText.includes(keyword) ? 1 : 0)
      }, 0)
    })

    const dominant = Object.entries(scores).reduce((a, b) => scores[a[0]] > scores[b[0]] ? a : b)[0]
    return { scores, dominant }
  }

  // Generate hyper-personalized analysis prompt
  async generatePersonalizedPrompt(resumeText, jobDescription, context) {
    const { 
      experienceLevel, 
      companyTypes, 
      technicalSkills, 
      educationTier, 
      specializations,
      geographicalContext,
      industryContext
    } = context

    return `You are FRIDAY, an elite AI career strategist with deep expertise in the Indian job market. You have analyzed 100,000+ resumes and helped professionals land roles at top companies.

CANDIDATE PROFILE ANALYSIS:
Experience Level: ${experienceLevel.level} (${Math.round(experienceLevel.confidence * 100)}% confidence)
Technical Specialization: ${specializations.dominant} (${Math.round(specializations.confidence * 100)}% confidence)
Education Tier: ${educationTier.tier} (Score: ${educationTier.score}/10)
Geographic Context: ${geographicalContext.primaryCity} (Metro: ${geographicalContext.isMetro})
Industry Context: ${industryContext.dominant}
Dominant Skill Category: ${technicalSkills.dominantCategory}

COMPANY BACKGROUND:
Previous Company Types: ${Object.entries(companyTypes).filter(([_, count]) => count > 0).map(([type]) => type).join(', ')}

RESUME CONTENT:
${resumeText.substring(0, 2500)}

JOB DESCRIPTION:
${jobDescription.substring(0, 1500)}

ADVANCED ANALYSIS REQUIREMENTS:

1. CONTEXTUAL SKILL MATCHING:
   - Match skills based on experience level and specialization
   - Consider Indian market demand for specific skill combinations
   - Weight skills based on job description priorities
   - Identify skill gaps specific to experience level progression

2. CULTURAL AND MARKET AWARENESS:
   - Consider Indian corporate culture expectations
   - Factor in regional job market preferences
   - Account for education tier impact on opportunities
   - Include industry-specific requirements

3. PERSONALIZED RECOMMENDATIONS:
   - Career progression advice based on current trajectory
   - Skill development priorities for next career move
   - Company targeting strategy based on background
   - Salary expectations aligned with Indian market

4. ATS OPTIMIZATION FOR INDIAN SYSTEMS:
   - Keywords specific to Indian job boards (Naukri, Monster, Indeed India)
   - Format optimization for Indian ATS systems
   - Cultural terminology and business language

Provide a comprehensive JSON analysis with personalized insights:

{
  "personalizedInsights": {
    "careerStage": "Analysis of current career stage and next logical steps",
    "marketPosition": "Assessment of competitive position in Indian market",
    "uniqueStrengths": ["Strengths specific to background and context"],
    "growthAreas": ["Areas for improvement based on experience level"],
    "targetCompanies": ["Companies that align with background and goals"]
  },
  "contextualSkillAnalysis": {
    "coreStrengths": ["Skills that strongly match experience level"],
    "emergingSkills": ["Skills to develop for next career level"],
    "marketDemandAlignment": "How well skills align with current market demand",
    "skillGapPriority": ["Prioritized list of skills to acquire"]
  },
  "culturalFitAnalysis": {
    "communicationStyle": "Assessment of professional communication",
    "culturalAlignment": "Fit with Indian corporate culture",
    "regionalAdvantages": "Geographic and cultural advantages",
    "improvementAreas": ["Cultural aspects to improve"]
  },
  "enhancementStrategy": {
    "immediateActions": ["Actions to take in next 30 days"],
    "shortTermGoals": ["Goals for next 3-6 months"],
    "longTermVision": ["Career vision for next 2-3 years"],
    "learningPath": ["Structured learning recommendations"]
  },
  "marketIntelligence": {
    "salaryRange": "Expected salary range in Indian market",
    "demandLevel": "Current market demand for this profile",
    "competitionAnalysis": "Assessment of competition level",
    "trendingOpportunities": ["Emerging opportunities in this field"]
  },
  "atsOptimization": {
    "keywords": ["ATS keywords specific to Indian job boards"],
    "formatting": "Resume formatting recommendations",
    "sections": "Section organization for Indian preferences",
    "quantifications": ["Metrics and numbers to highlight"]
  }
}

Focus on actionable, data-driven insights that are specific to the Indian job market and this candidate's unique profile.`
  }

  // Generate enhanced resume with deep personalization
  async generateEnhancedResume(resumeText, jobDescription, analysisContext) {
    try {
      const context = await this.extractAdvancedContext(resumeText)
      const personalizedPrompt = await this.generatePersonalizedPrompt(resumeText, jobDescription, context)

      const response = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        temperature: 0.3,
        messages: [{ role: 'user', content: personalizedPrompt }]
      })

      const analysis = JSON.parse(response.content[0].text)
      
      // Generate actual enhanced resume content
      const enhancementPrompt = this.buildEnhancementPrompt(resumeText, jobDescription, analysis, context)
      
      const enhancementResponse = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 3500,
        temperature: 0.4,
        messages: [{ role: 'user', content: enhancementPrompt }]
      })

      return {
        success: true,
        analysis,
        enhancedContent: enhancementResponse.content[0].text,
        context,
        metadata: {
          processingTime: Date.now(),
          confidenceScore: this.calculateConfidenceScore(context),
          enhancementLevel: 'advanced'
        }
      }

    } catch (error) {
      console.error('Enhanced AI analysis error:', error)
      return this.getFallbackEnhancedAnalysis(resumeText, jobDescription)
    }
  }

  // Helper methods
  hashString(str) {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return Math.abs(hash).toString(36)
  }

  getDominantCategory(skillScores) {
    return Object.entries(skillScores).reduce((dominant, [category, skills]) => {
      const categoryScore = skills.reduce((sum, skill) => sum + skill.score, 0)
      return categoryScore > (skillScores[dominant]?.reduce((sum, skill) => sum + skill.score, 0) || 0) 
        ? category : dominant
    }, Object.keys(skillScores)[0] || 'general')
  }

  extractRoles(text) {
    const rolePattern = /(?:^|\n)\s*([A-Z][a-zA-Z\s]{10,50})\s*(?:at|@)\s*([A-Z][a-zA-Z\s&.]{5,30})/gm
    const matches = text.match(rolePattern) || []
    return matches.map(match => match.split(/\s*(?:at|@)\s*/)[0].trim())
  }

  getRoleHierarchyIndex(role, hierarchy) {
    const lowerRole = role.toLowerCase()
    return hierarchy.findIndex(level => lowerRole.includes(level))
  }

  calculateConfidenceScore(context) {
    const scores = [
      context.experienceLevel.confidence,
      context.specializations.confidence,
      context.educationTier.confidence
    ]
    return scores.reduce((sum, score) => sum + score, 0) / scores.length
  }

  buildEnhancementPrompt(resumeText, jobDescription, analysis, context) {
    return `Based on the detailed analysis, create an enhanced version of this resume:

ORIGINAL RESUME:
${resumeText}

TARGET JOB:
${jobDescription}

ENHANCEMENT INSTRUCTIONS:
1. Leverage insights from personalizedInsights: ${JSON.stringify(analysis.personalizedInsights)}
2. Integrate contextual skills: ${JSON.stringify(analysis.contextualSkillAnalysis)}
3. Optimize for ATS: ${JSON.stringify(analysis.atsOptimization)}
4. Follow enhancement strategy: ${JSON.stringify(analysis.enhancementStrategy)}

Create a significantly improved resume that:
- Incorporates all ATS keywords naturally
- Quantifies achievements with Indian market context
- Aligns with the experience level (${context.experienceLevel.level})
- Highlights the specialization (${context.specializations.dominant})
- Uses culturally appropriate language for Indian market
- Follows the immediate action items from the analysis

Return the enhanced resume in a professional format with clear sections.`
  }

  getFallbackEnhancedAnalysis(resumeText, jobDescription) {
    return {
      success: true,
      analysis: {
        personalizedInsights: {
          careerStage: "Professional with growth potential",
          marketPosition: "Competitive candidate for target role",
          uniqueStrengths: ["Relevant experience", "Technical skills", "Professional background"],
          growthAreas: ["Skill enhancement", "Experience expansion"],
          targetCompanies: ["Tech companies", "Startups", "MNCs"]
        },
        enhancementStrategy: {
          immediateActions: ["Update resume with quantified achievements", "Add relevant keywords"],
          shortTermGoals: ["Skill development", "Network expansion"],
          longTermVision: ["Career advancement", "Leadership roles"]
        }
      },
      enhancedContent: "Enhanced resume content with improved structure and keywords.",
      context: { experienceLevel: { level: 'mid', confidence: 0.7 } },
      metadata: { enhancementLevel: 'basic', fallback: true }
    }
  }
}

export default EnhancedAIEngine