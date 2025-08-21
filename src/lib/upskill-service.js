// Upskill Service - Streamlined API calls while preserving working functionality
import { enhancedFetch } from './api-migration-helper'

export class UpskillService {
  constructor() {
    this.baseTimeout = 30000 // 30 seconds base timeout
    this.enhanceTimeout = 90000 // 90 seconds for enhancement (reduce abort fallbacks)
  }

  /**
   * Perform AI analysis of resume content
   * Preserves the working API call pattern
   */
  async analyzeResume(resumeContent, jobDescription = '') {
    try {
      console.log('🔄 UpskillService: Starting resume analysis...')
      
      const formData = new FormData()
      
      // Create a text file with the extracted content (same as working method)
      const resumeBlob = new Blob([resumeContent], { type: 'text/plain' })
      formData.append('resume', resumeBlob, 'extracted-resume.txt')
      formData.append('jobDescription', jobDescription || 'General Position')
      formData.append('action', 'analyze')
      
      console.log('📤 Sending analysis request:', {
        hasResumeContent: !!resumeContent,
        jobDescriptionLength: jobDescription?.length || 0
      })
      
      const response = await enhancedFetch('/api/upskill', {
        method: 'POST',
        body: formData,
        signal: AbortSignal.timeout(this.baseTimeout)
      })
      
      console.log('📥 Analysis response received:', {
        status: response.status,
        ok: response.ok
      })
      
      if (!response.ok) {
        const errorText = await response.text()
        let errorData
        try {
          errorData = JSON.parse(errorText)
        } catch {
          errorData = { error: errorText || 'Analysis failed' }
        }
        throw new Error(errorData.error || `Analysis failed: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        console.log('✅ Analysis completed successfully')
        return result.analysis
      } else {
        throw new Error(result.error || 'Analysis failed')
      }

    } catch (error) {
      console.error('❌ Analysis failed:', error)
      
      // Return fallback analysis instead of failing completely
      return this.createFallbackAnalysis(resumeContent, jobDescription)
    }
  }

  /**
   * Enhance resume content with AI
   * Preserves the working API call pattern
   */
  async enhanceResume(originalContent, analysis, jobDescription = '') {
    try {
      console.log('🔄 UpskillService: Starting resume enhancement...')
      
      const response = await enhancedFetch('/api/upskill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeContent: originalContent,
          targetRole: jobDescription || 'General Position',
          jobDescription,
          analysis,
          action: 'enhance'
        }),
        signal: AbortSignal.timeout(this.enhanceTimeout)
      })

      if (!response.ok) {
        const errorText = await response.text()
        let errorData
        try {
          errorData = JSON.parse(errorText)
        } catch {
          errorData = { error: errorText || 'Enhancement failed' }
        }
        throw new Error(errorData.error || `Enhancement failed: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        console.log('✅ Enhancement completed successfully')
        // Return both enhanced resume and analysis to enable single-call savings
        return {
          enhancedResume: result.enhancedResume,
          analysis: result.analysis || null
        }
      } else {
        throw new Error(result.error || 'Enhancement failed')
      }

    } catch (error) {
      console.error('❌ Enhancement failed:', error)
      
      // Return fallback enhanced content (preserve return shape)
      return {
        enhancedResume: this.createFallbackEnhancement(originalContent, analysis),
        analysis: analysis || null
      }
    }
  }

  /**
   * Generate LaTeX resume
   * Uses the separate generate-latex API (as in working code)
   */
  async generateLatex(enhancedData, templateId = 'modern', jobDescription = '') {
    try {
      console.log('🔄 UpskillService: Generating LaTeX resume...')
      
      const response = await fetch('/api/generate-latex', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeData: enhancedData,
          jobDescription: jobDescription,
          template: templateId,
          enhancementLevel: 'professional',
          targetRole: jobDescription ? 'Based on job description' : 'Professional',
          targetIndustry: 'Technology',
          experienceLevel: 'mid',
          useAIExtraction: true,
          fontSize: 'adjustable',
          pageFit: 'single-page',
          optimization: 'ats-friendly'
        })
      })

      console.log('📥 LaTeX generation response:', {
        status: response.status,
        ok: response.ok
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to parse error response' }))
        throw new Error(errorData.error || `LaTeX generation failed: ${response.status}`)
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'LaTeX generation failed')
      }

      if (!data.latexCode) {
        throw new Error('No LaTeX code received from API')
      }

      console.log('✅ LaTeX generation completed successfully')
      return data.latexCode

    } catch (error) {
      console.error('❌ LaTeX generation failed:', error)
      throw new Error(`LaTeX generation failed: ${error.message}`)
    }
  }

  /**
   * Create fallback analysis when API fails
   */
  createFallbackAnalysis(resumeContent, jobDescription) {
    console.log('📄 Creating fallback analysis...')
    
    // Basic content analysis
    const wordCount = resumeContent.split(/\s+/).length
    const hasEmail = /\S+@\S+\.\S+/.test(resumeContent)
    const hasPhone = /\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeContent)
    const hasLinkedIn = /linkedin\.com/i.test(resumeContent)
    
    // Simple keyword matching if job description provided
    let keywordMatch = []
    let missingKeywords = []
    
    if (jobDescription) {
      const jobWords = jobDescription.toLowerCase().match(/\b\w{3,}\b/g) || []
      const resumeWords = resumeContent.toLowerCase().match(/\b\w{3,}\b/g) || []
      
      keywordMatch = jobWords.filter(word => resumeWords.includes(word)).slice(0, 5)
      missingKeywords = jobWords.filter(word => !resumeWords.includes(word)).slice(0, 5)
    }

    return {
      atsScore: Math.min(85, Math.max(60, Math.floor(wordCount / 10))),
      overallScore: Math.min(80, Math.max(55, Math.floor(wordCount / 12))),
      strengths: [
        hasEmail ? 'Contact information present' : 'Content structure',
        hasPhone ? 'Phone number included' : 'Professional formatting',
        wordCount > 300 ? 'Comprehensive content' : 'Concise presentation'
      ],
      skillGaps: [
        'Consider adding more specific achievements',
        'Include quantifiable results where possible',
        'Ensure keywords match job requirements'
      ],
      keywordMatch,
      missingKeywords,
      recommendations: [
        'Add more industry-specific keywords',
        'Include quantifiable achievements',
        'Optimize for ATS scanning'
      ],
      personalInfo: {
        hasEmail,
        hasPhone,
        hasLinkedIn
      },
      fallback: true
    }
  }

  /**
   * Create fallback enhancement when API fails
   */
  createFallbackEnhancement(originalContent, analysis) {
    console.log('📄 Creating fallback enhancement...')
    
    // Simple structure parsing
    const lines = originalContent.split('\n').filter(line => line.trim())
    
    return {
      personalInfo: this.extractPersonalInfo(originalContent),
      summary: this.extractSummary(lines),
      experience: this.extractExperience(lines),
      skills: this.extractSkills(originalContent),
      education: this.extractEducation(lines),
      fallback: true,
      originalContent
    }
  }

  extractPersonalInfo(content) {
    const emailMatch = content.match(/\S+@\S+\.\S+/)
    const phoneMatch = content.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)
    const lines = content.split('\n').filter(line => line.trim())
    
    return {
      name: lines[0]?.trim() || 'Your Name',
      email: emailMatch ? emailMatch[0] : '',
      phone: phoneMatch ? phoneMatch[0] : ''
    }
  }

  extractSummary(lines) {
    // Look for summary/objective section
    const summaryIndex = lines.findIndex(line => 
      /summary|objective|profile/i.test(line) && line.length < 50
    )
    
    if (summaryIndex >= 0 && summaryIndex < lines.length - 1) {
      return lines[summaryIndex + 1]?.trim() || ''
    }
    
    return ''
  }

  extractExperience(lines) {
    // Basic experience extraction
    const experiences = []
    let currentExp = {}
    
    for (const line of lines) {
      if (line.length > 20 && line.length < 80 && !line.includes('@')) {
        if (currentExp.title) {
          experiences.push(currentExp)
        }
        currentExp = { title: line.trim() }
      } else if (currentExp.title && line.length > 50) {
        currentExp.description = line.trim()
      }
    }
    
    if (currentExp.title) {
      experiences.push(currentExp)
    }
    
    return experiences.slice(0, 3)
  }

  extractSkills(content) {
    // Basic skill extraction
    const skillKeywords = [
      'javascript', 'python', 'java', 'react', 'node', 'sql', 'html', 'css',
      'mongodb', 'postgresql', 'git', 'docker', 'aws', 'azure', 'kubernetes',
      'management', 'leadership', 'communication', 'analysis', 'design'
    ]
    
    const contentLower = content.toLowerCase()
    return skillKeywords.filter(skill => contentLower.includes(skill))
  }

  extractEducation(lines) {
    // Basic education extraction
    const educationKeywords = ['university', 'college', 'degree', 'bachelor', 'master', 'phd']
    
    const educationLines = lines.filter(line => 
      educationKeywords.some(keyword => line.toLowerCase().includes(keyword))
    )
    
    return educationLines.map(line => ({ degree: line.trim() })).slice(0, 2)
  }
}

// Export singleton instance
export const upskillService = new UpskillService()