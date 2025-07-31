// Resume upskilling service - Upload & enhance existing resumes
import Anthropic from '@anthropic-ai/sdk'
import { PDFExtract } from 'pdf-extract'
import mammoth from 'mammoth'

// Initialize Claude client only if API key is available
let claude = null
if (process.env.CLAUDE_API_KEY && process.env.CLAUDE_API_KEY !== 'dummy_claude_key' && process.env.CLAUDE_API_KEY !== 'your_actual_claude_key_here') {
  try {
    claude = new Anthropic({
      apiKey: process.env.CLAUDE_API_KEY,
    })
  } catch (error) {
    console.warn('Failed to initialize Claude client in resume-upskilling:', error.message)
  }
}

export class ResumeUpskillingService {
  constructor() {
    this.supportedFormats = ['pdf', 'docx', 'doc', 'txt']
    this.maxFileSize = 10 * 1024 * 1024 // 10MB
    this.extractors = {
      pdf: this.extractFromPDF.bind(this),
      docx: this.extractFromDOCX.bind(this),
      doc: this.extractFromDOC.bind(this),
      txt: this.extractFromTXT.bind(this)
    }
  }

  // Main method to analyze and enhance resume
  async analyzeAndEnhanceResume(file, targetRole, jobDescription) {
    try {
      // Validate file
      this.validateFile(file)

      // Extract text from file
      const extractedText = await this.extractTextFromFile(file)
      
      if (!extractedText || extractedText.length < 100) {
        throw new Error('Could not extract meaningful content from the file')
      }

      // Analyze current resume
      const analysis = await this.analyzeResume(extractedText, targetRole)
      
      // Generate enhancement recommendations
      const recommendations = await this.generateRecommendations(
        extractedText, 
        targetRole, 
        jobDescription, 
        analysis
      )

      // Generate enhanced resume content
      const enhancedResume = await this.generateEnhancedResume(
        extractedText,
        targetRole,
        jobDescription,
        recommendations
      )

      return {
        success: true,
        analysis,
        recommendations,
        enhancedResume,
        originalText: extractedText,
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          extractedLength: extractedText.length,
          processedAt: new Date().toISOString()
        }
      }

    } catch (error) {
      console.error('Resume analysis error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Validate uploaded file
  validateFile(file) {
    if (!file) {
      throw new Error('No file provided')
    }

    if (file.size > this.maxFileSize) {
      throw new Error(`File size exceeds ${this.maxFileSize / (1024 * 1024)}MB limit`)
    }

    const fileExtension = file.name.split('.').pop().toLowerCase()
    if (!this.supportedFormats.includes(fileExtension)) {
      throw new Error(`Unsupported file format. Supported formats: ${this.supportedFormats.join(', ')}`)
    }
  }

  // Extract text from different file formats
  async extractTextFromFile(file) {
    const fileExtension = file.name.split('.').pop().toLowerCase()
    const extractor = this.extractors[fileExtension]
    
    if (!extractor) {
      throw new Error(`No extractor available for ${fileExtension} format`)
    }

    return await extractor(file)
  }

  // Extract text from PDF
  async extractFromPDF(file) {
    try {
      // For client-side PDF extraction, we'll use a simple text extraction
      const arrayBuffer = await file.arrayBuffer()
      const text = new TextDecoder().decode(arrayBuffer)
      
      // Basic PDF text extraction (in production, use a proper PDF parser)
      const cleanText = text
        .replace(/[^\x20-\x7E\n]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()

      if (cleanText.length < 50) {
        throw new Error('PDF text extraction failed - content too short')
      }

      return cleanText
    } catch (error) {
      console.error('PDF extraction error:', error)
      throw new Error('Failed to extract text from PDF')
    }
  }

  // Extract text from DOCX
  async extractFromDOCX(file) {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const result = await mammoth.extractRawText({ arrayBuffer })
      return result.value
    } catch (error) {
      console.error('DOCX extraction error:', error)
      throw new Error('Failed to extract text from DOCX')
    }
  }

  // Extract text from DOC (legacy)
  async extractFromDOC(file) {
    // DOC format extraction is complex - for now, suggest conversion
    throw new Error('Legacy DOC format not fully supported. Please convert to DOCX or PDF')
  }

  // Extract text from TXT
  async extractFromTXT(file) {
    try {
      return await file.text()
    } catch (error) {
      console.error('TXT extraction error:', error)
      throw new Error('Failed to read text file')
    }
  }

  // Analyze resume content using Claude
  async analyzeResume(resumeText, targetRole) {
    if (!claude) {
      return this.generateFallbackAnalysis(resumeText, targetRole)
    }

    try {
      const analysisPrompt = `Analyze this resume for the Indian job market and target role:

TARGET ROLE: ${targetRole}

RESUME CONTENT:
${resumeText}

Provide a comprehensive JSON analysis:
{
  "overallScore": number (1-100),
  "experience": {
    "totalYears": number,
    "level": "Entry/Mid/Senior/Executive",
    "relevantExperience": "assessment of relevance to target role"
  },
  "skills": {
    "technical": ["list of technical skills found"],
    "soft": ["list of soft skills identified"],
    "certifications": ["certifications mentioned"],
    "missing": ["skills needed for target role but not found"]
  },
  "strengths": ["top 5 strengths"],
  "weaknesses": ["top 5 areas for improvement"],
  "atsCompatibility": {
    "score": number (1-100),
    "issues": ["ATS compatibility issues found"]
  },
  "formatting": {
    "score": number (1-100),
    "issues": ["formatting improvements needed"]
  },
  "content": {
    "hasQuantifiedAchievements": boolean,
    "hasRelevantKeywords": boolean,
    "professionalSummary": "assessment of summary quality",
    "workExperience": "assessment of experience descriptions"
  },
  "indianMarketFit": {
    "score": number (1-100),
    "recommendations": ["specific advice for Indian job market"]
  }
}

Focus on practical, actionable insights for the Indian job market.`

      const response = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 3000,
        temperature: 0.3,
        messages: [
          { role: 'user', content: analysisPrompt }
        ]
      })

      return JSON.parse(response.content[0].text)

    } catch (error) {
      console.error('Resume analysis error:', error)
      return this.generateFallbackAnalysis(resumeText, targetRole)
    }
  }

  // Generate enhancement recommendations
  async generateRecommendations(resumeText, targetRole, jobDescription, analysis) {
    if (!claude) {
      return this.generateFallbackRecommendations(targetRole, analysis)
    }

    try {
      const recommendationsPrompt = `Based on this resume analysis, provide specific recommendations:

TARGET ROLE: ${targetRole}
JOB DESCRIPTION: ${jobDescription || 'Not provided'}

CURRENT ANALYSIS:
${JSON.stringify(analysis, null, 2)}

ORIGINAL RESUME:
${resumeText.substring(0, 2000)}...

Provide actionable recommendations in JSON format:
{
  "priority": [
    {
      "category": "category name",
      "priority": "High/Medium/Low",
      "action": "specific action to take",
      "impact": "expected impact",
      "effort": "effort required (1-5)"
    }
  ],
  "skillsToAdd": [
    {
      "skill": "skill name",
      "importance": "High/Medium/Low",
      "learningResources": ["resource1", "resource2"]
    }
  ],
  "contentImprovements": [
    {
      "section": "section name",
      "currentIssue": "what's wrong",
      "improvement": "how to fix it",
      "example": "example of improvement"
    }
  ],
  "atsOptimization": [
    "specific ATS improvement recommendations"
  ],
  "indianMarketSpecific": [
    "recommendations specific to Indian job market"
  ]
}

Focus on practical, implementable advice.`

      const response = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 3000,
        temperature: 0.4,
        messages: [
          { role: 'user', content: recommendationsPrompt }
        ]
      })

      return JSON.parse(response.content[0].text)

    } catch (error) {
      console.error('Recommendations generation error:', error)
      return this.generateFallbackRecommendations(targetRole, analysis)
    }
  }

  // Generate enhanced resume content
  async generateEnhancedResume(originalText, targetRole, jobDescription, recommendations) {
    if (!claude) {
      return this.generateFallbackEnhancement(originalText, targetRole)
    }

    try {
      const enhancementPrompt = `Create an enhanced version of this resume for the Indian job market:

TARGET ROLE: ${targetRole}
JOB DESCRIPTION: ${jobDescription || 'Not provided'}

ORIGINAL RESUME:
${originalText}

RECOMMENDATIONS TO IMPLEMENT:
${JSON.stringify(recommendations, null, 2)}

Create an improved resume that:
1. Incorporates the key recommendations
2. Optimizes for Indian ATS systems
3. Uses Indian business communication standards
4. Includes relevant keywords for the target role
5. Quantifies achievements where possible
6. Improves formatting and structure
7. Maintains authenticity while enhancing impact

Provide the enhanced resume content in a clean, professional format.`

      const response = await claude.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        temperature: 0.6,
        messages: [
          { role: 'user', content: enhancementPrompt }
        ]
      })

      return response.content[0].text

    } catch (error) {
      console.error('Resume enhancement error:', error)
      return this.generateFallbackEnhancement(originalText, targetRole)
    }
  }

  // Fallback analysis when Claude is not available
  generateFallbackAnalysis(resumeText, targetRole) {
    const wordCount = resumeText.split(' ').length
    const hasEmail = resumeText.includes('@')
    const hasPhone = /\d{10}/.test(resumeText)
    const hasEducation = /education|degree|university|college/i.test(resumeText)
    const hasExperience = /experience|work|job|company/i.test(resumeText)

    return {
      overallScore: 65,
      experience: {
        totalYears: 'Analysis needed',
        level: 'Mid',
        relevantExperience: 'Manual review required'
      },
      skills: {
        technical: ['Skills extraction needed'],
        soft: ['Communication', 'Teamwork'],
        certifications: ['Manual review required'],
        missing: ['Industry-specific skills analysis needed']
      },
      strengths: [
        'Resume uploaded successfully',
        hasEmail ? 'Contact information present' : 'Basic structure',
        hasEducation ? 'Education section found' : 'Content present',
        hasExperience ? 'Experience section found' : 'Professional background',
        `Adequate length (${wordCount} words)`
      ],
      weaknesses: [
        'Detailed analysis requires Claude API',
        'Skill extraction needs enhancement',
        'Achievement quantification needs review',
        'ATS optimization needs evaluation',
        'Market fit analysis required'
      ],
      atsCompatibility: {
        score: 60,
        issues: ['Detailed ATS analysis requires Claude API']
      },
      formatting: {
        score: 65,
        issues: ['Format analysis requires Claude API']
      },
      content: {
        hasQuantifiedAchievements: false,
        hasRelevantKeywords: true,
        professionalSummary: 'Manual review required',
        workExperience: 'Manual review required'
      },
      indianMarketFit: {
        score: 60,
        recommendations: ['Configure Claude API for detailed Indian market analysis']
      }
    }
  }

  // Fallback recommendations when Claude is not available
  generateFallbackRecommendations(targetRole, analysis) {
    return {
      priority: [
        {
          category: 'API Configuration',
          priority: 'High',
          action: 'Configure Claude API for detailed analysis',
          impact: 'Enables comprehensive resume enhancement',
          effort: 2
        },
        {
          category: 'Content',
          priority: 'High',
          action: 'Add quantified achievements',
          impact: 'Increases resume impact',
          effort: 3
        },
        {
          category: 'Keywords',
          priority: 'Medium',
          action: 'Include industry-specific keywords',
          impact: 'Improves ATS compatibility',
          effort: 2
        }
      ],
      skillsToAdd: [
        {
          skill: 'Industry-specific technical skills',
          importance: 'High',
          learningResources: ['Online courses', 'Certifications']
        }
      ],
      contentImprovements: [
        {
          section: 'Professional Summary',
          currentIssue: 'Manual review needed',
          improvement: 'Create compelling summary with quantified achievements',
          example: 'Results-driven professional with X years of experience...'
        }
      ],
      atsOptimization: [
        'Use standard section headers',
        'Include relevant keywords',
        'Ensure clean formatting'
      ],
      indianMarketSpecific: [
        'Include relevant Indian qualifications',
        'Use Indian salary and location formats',
        'Highlight cultural adaptability'
      ]
    }
  }

  // Fallback enhancement when Claude is not available
  generateFallbackEnhancement(originalText, targetRole) {
    return `ENHANCED RESUME FOR ${targetRole.toUpperCase()}

${originalText}

---
ENHANCEMENT NOTES:
- This is the original resume content
- For AI-powered enhancement, please configure Claude API
- Manual improvements recommended:
  * Add quantified achievements
  * Include relevant keywords for ${targetRole}
  * Optimize formatting for ATS systems
  * Tailor content for Indian job market
  * Add professional summary if missing
  * Ensure contact information is complete

[Note: Full AI enhancement requires Claude API configuration]`
  }
}

// Export singleton instance
export const resumeUpskillingService = new ResumeUpskillingService()
