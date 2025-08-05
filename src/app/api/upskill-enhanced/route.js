// Enhanced Upskill API Route with Performance Optimizations
// This is a new route that demonstrates the improved architecture
// The original route remains untouched at /api/upskill

import { NextResponse } from 'next/server'
import { executeWithPool } from '@/lib/ai-connection-pool'
import { extractPDFText } from '@/lib/pdf-processor-singleton'
import { cacheWithFallback, cacheKeys } from '@/lib/cache/enhanced-cache'
import { hybridCaches } from '@/lib/cache/redis-cache'
import { ResponseHelpers, withCacheHeaders } from '@/lib/api-response-headers'
import { withCompression } from '@/lib/middleware/compression'
import { getParallelAI, createAIOperation } from '@/lib/parallel-ai-operations'
import { AIDeduplicator } from '@/lib/request-deduplication'
import { BatchOperations } from '@/lib/batch-processor'
import { ProgressiveOperations } from '@/lib/progressive-ai'

const MODEL_PRIMARY = 'claude-3-5-sonnet-20241022'

// Enhanced handler with all optimizations
async function enhancedUpskillHandler(request) {
  const startTime = Date.now()
  
  try {
    console.log('🚀 Enhanced Upskill API - Starting with optimizations...')
    
    // Check if request is JSON or FormData
    const contentType = request.headers.get('content-type')
    let resumeFile, targetRole, jobDescription, experienceLevel, industry, action, resumeContent
    
    if (contentType?.includes('application/json')) {
      // Handle JSON request (for analyze/enhance actions)
      const jsonData = await request.json()
      resumeContent = jsonData.resumeContent
      targetRole = jsonData.targetRole || ''
      jobDescription = jsonData.jobDescription || ''
      experienceLevel = jsonData.experienceLevel || 'mid'
      industry = jsonData.industry || 'technology'
      action = jsonData.action || 'analyze'
    } else {
      // Handle FormData (for file upload)
      const formData = await request.formData()
      resumeFile = formData.get('resume')
      targetRole = formData.get('targetRole') || ''
      jobDescription = formData.get('jobDescription') || ''
      experienceLevel = formData.get('experienceLevel') || 'mid'
      industry = formData.get('industry') || 'technology'
      action = 'extract'
    }
    
    // Validate inputs based on action
    if (action === 'extract' && !resumeFile) {
      return ResponseHelpers.error('Missing required field: resume file', 400)
    }
    
    if ((action === 'analyze' || action === 'enhance') && !resumeContent) {
      return ResponseHelpers.error('Missing required field: resumeContent', 400)
    }
    
    // Handle different actions
    let resumeStructure, extractedText
    
    if (action === 'extract') {
      // Use deduplication for simultaneous identical PDF extractions
      const extractionResult = await AIDeduplicator.extractPDF(resumeFile, async () => {
        // Check hybrid cache (Redis + Memory) for file extraction
        const cacheKey = cacheKeys.pdfExtraction(resumeFile)
        const cachedExtraction = await hybridCaches.pdf.get(cacheKey)
        
        if (cachedExtraction) {
          console.log('📋 Returning cached PDF extraction from hybrid cache')
          return {
            success: true,
            extractedContent: cachedExtraction.text,
            pageCount: cachedExtraction.pageCount
          }
        }
        
        // Extract PDF content using singleton
        console.log('📄 Extracting PDF content with optimized processor...')
        const pdfResult = await extractPDFText(resumeFile)
        
        if (!pdfResult.text || pdfResult.text.length < 50) {
          throw new Error('Could not extract sufficient content from PDF')
        }
        
        // Cache extraction result in hybrid cache
        await hybridCaches.pdf.set(cacheKey, pdfResult)
        
        return {
          success: true,
          extractedContent: pdfResult.text,
          pageCount: pdfResult.pageCount,
          extractedPages: pdfResult.extractedPages
        }
      })
      
      return ResponseHelpers.cached(extractionResult, 'shortCache')
    } else {
      // For analyze/enhance, use provided resume content
      extractedText = resumeContent
      resumeStructure = parseResumeStructure(resumeContent)
    }
    
    // Generate cache key for analysis/enhance operations
    const cacheKey = `${action}-${targetRole}-${jobDescription?.substring(0, 50)}`
    
    // Check cache for analysis/enhance results
    const cachedResult = await cacheWithFallback.analysis.get(cacheKey)
    if (cachedResult && action === 'analyze') {
      console.log('📋 Returning cached analysis result')
      return ResponseHelpers.cached(cachedResult, 'shortCache')
    }
    
    // Use parallel AI operations for analysis
    const parallelAI = getParallelAI()
    
    if (action === 'analyze') {
      // Use deduplication for simultaneous identical analyses
      const analysisResult = await AIDeduplicator.analyzeResume(extractedText, jobDescription, async () => {
        // Try batch processing first for efficiency
        try {
          const batchResult = await BatchOperations.analyzeResume(extractedText, targetRole, jobDescription)
          return batchResult
        } catch (batchError) {
          console.log('Batch processing not available, using direct analysis')
          
          // Use progressive AI for cost-effective analysis
          const analysis = await ProgressiveOperations.analyzeResume(
            extractedText, 
            jobDescription,
            false // Not premium for this example
          )
          
          return analysis
        }
      })
      
      const result = {
        success: true,
        analysis: analysisResult,
        extractedContent: extractedText,
        message: 'Resume analysis completed successfully!',
        processingTime: Date.now() - startTime
      }
      
      // Cache in hybrid cache
      await hybridCaches.analysis.set(cacheKey, result, {
        ttl: 10 * 60 * 1000,
        tags: ['analysis', targetRole]
      })
      
      return ResponseHelpers.cached(result, 'shortCache')
      
    } else if (action === 'enhance') {
      // First analyze, then enhance
      const operations = [
        createAIOperation({
          execute: async (claude) => {
            return await analyzeResumeForUpskill(claude, extractedText, jobDescription)
          },
          cacheKey: `analysis-${cacheKey}`,
          cacheType: 'analysis'
        }),
        createAIOperation({
          execute: async (claude) => {
            // This will be executed after analysis completes
            return { pending: true }
          },
          cacheKey: `enhance-${cacheKey}`,
          cacheType: 'analysis'
        })
      ]
      
      // Execute analysis first
      const { results } = await parallelAI.executeParallel([operations[0]])
      const analysis = results[0]?.data
      
      // Now enhance with analysis results
      const enhancedResume = await executeWithPool(async (claude) => {
        return await generateEnhancedResumeForUpskill(claude, extractedText, jobDescription, analysis)
      })
      
      const result = {
        success: true,
        analysis,
        enhancedResume,
        extractedContent: extractedText,
        message: 'Resume enhancement completed successfully!',
        processingTime: Date.now() - startTime
      }
      
      return ResponseHelpers.cached(result, 'shortCache')
    }
    
    return ResponseHelpers.error('Invalid action. Use "analyze" or "enhance"', 400)
    
  } catch (error) {
    console.error('Enhanced upskill error:', error)
    
    // Detailed error response
    if (error.message.includes('rate limit')) {
      return ResponseHelpers.error('Rate limit exceeded. Please try again later.', 429)
    }
    
    if (error.message.includes('Claude')) {
      return ResponseHelpers.error('AI service temporarily unavailable', 503)
    }
    
    return ResponseHelpers.error('Failed to process resume', 500)
  }
}

// Parse resume structure from text
function parseResumeStructure(text) {
  const structure = {
    personalInfo: extractPersonalInfo(text),
    experience: extractExperience(text),
    education: extractEducation(text),
    skills: extractSkills(text),
    projects: extractProjects(text),
    achievements: extractAchievements(text),
    summary: extractSummary(text)
  }
  
  return structure
}

// Extract personal information
function extractPersonalInfo(text) {
  const info = {}
  
  // Extract name (usually at the beginning)
  const nameMatch = text.match(/^([A-Z][a-z]+ [A-Z][a-z]+)/m)
  if (nameMatch) info.name = nameMatch[1]
  
  // Extract email
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i)
  if (emailMatch) info.email = emailMatch[1]
  
  // Extract phone
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9})/i)
  if (phoneMatch) info.phone = phoneMatch[1]
  
  // Extract LinkedIn
  const linkedinMatch = text.match(/linkedin\.com\/in\/([a-zA-Z0-9-]+)/i)
  if (linkedinMatch) info.linkedin = `https://linkedin.com/in/${linkedinMatch[1]}`
  
  return info
}

// Extract experience section
function extractExperience(text) {
  const experiences = []
  const expPattern = /(?:experience|employment|work\s+history)[\s\S]*?(?=education|skills|projects|achievements|$)/i
  const expSection = text.match(expPattern)
  
  if (expSection) {
    // Parse individual experiences
    const jobPattern = /([^\\n]+?)\s*(?:at|@|,)\s*([^\\n]+?)\s*(?:\||•|-|–)\s*([^\\n]+)/gi
    let match
    
    while ((match = jobPattern.exec(expSection[0])) !== null) {
      experiences.push({
        position: match[1].trim(),
        company: match[2].trim(),
        duration: match[3].trim(),
        description: '' // Would need more complex parsing for descriptions
      })
    }
  }
  
  return experiences
}

// Extract education section
function extractEducation(text) {
  const education = []
  const eduPattern = /(?:education|academic|qualification)[\s\S]*?(?=experience|skills|projects|achievements|$)/i
  const eduSection = text.match(eduPattern)
  
  if (eduSection) {
    // Parse individual education entries
    const degreePattern = /([^\\n]+?)\s*(?:from|at|,)\s*([^\\n]+?)\s*(?:\||•|-|–|\()\s*(\d{4})/gi
    let match
    
    while ((match = degreePattern.exec(eduSection[0])) !== null) {
      education.push({
        degree: match[1].trim(),
        institution: match[2].trim(),
        year: match[3].trim()
      })
    }
  }
  
  return education
}

// Extract skills
function extractSkills(text) {
  const skills = []
  const skillPattern = /(?:skills|technical\s+skills|core\s+competencies)[\s\S]*?(?=experience|education|projects|achievements|$)/i
  const skillSection = text.match(skillPattern)
  
  if (skillSection) {
    // Extract comma-separated skills
    const skillList = skillSection[0].replace(/skills|technical\s+skills|core\s+competencies/gi, '')
    const individualSkills = skillList.match(/[A-Za-z+#.]+(?:\s+[A-Za-z+#.]+)*/g) || []
    
    skills.push(...individualSkills.map(s => s.trim()).filter(s => s.length > 1))
  }
  
  return [...new Set(skills)] // Remove duplicates
}

// Extract projects
function extractProjects(text) {
  const projects = []
  const projectPattern = /(?:projects|key\s+projects)[\s\S]*?(?=experience|education|skills|achievements|$)/i
  const projectSection = text.match(projectPattern)
  
  if (projectSection) {
    // Basic project extraction
    const lines = projectSection[0].split('\n').filter(line => line.trim())
    
    lines.forEach(line => {
      if (line.length > 10 && !line.match(/projects|key\s+projects/i)) {
        projects.push({
          name: line.trim(),
          description: '' // Would need more complex parsing
        })
      }
    })
  }
  
  return projects
}

// Extract achievements
function extractAchievements(text) {
  const achievements = []
  const achievementPattern = /(?:achievements|accomplishments|awards)[\s\S]*?(?=experience|education|skills|projects|$)/i
  const achievementSection = text.match(achievementPattern)
  
  if (achievementSection) {
    const lines = achievementSection[0].split('\n').filter(line => line.trim())
    
    lines.forEach(line => {
      if (line.length > 10 && !line.match(/achievements|accomplishments|awards/i)) {
        achievements.push(line.trim())
      }
    })
  }
  
  return achievements
}

// Extract summary
function extractSummary(text) {
  const summaryPattern = /(?:summary|objective|profile|about)[\s\S]{20,500}?(?=experience|education|skills|$)/i
  const summaryMatch = text.match(summaryPattern)
  
  if (summaryMatch) {
    return summaryMatch[0]
      .replace(/summary|objective|profile|about/gi, '')
      .trim()
  }
  
  return ''
}

// AI analysis function matching original API
async function analyzeResumeForUpskill(claude, resumeContent, jobDescription) {
  const prompt = `Analyze this resume for upskilling opportunities:

Resume Content:
${resumeContent}

Target Job Description:
${jobDescription || 'General career advancement'}

Provide a comprehensive analysis including:
1. Current Skill Level Assessment
2. Key Strengths
3. Areas for Improvement
4. Skill Gaps for Target Role
5. Recommended Certifications
6. Suggested Projects
7. Learning Resources
8. Timeline for Skill Development

Format the response in clear sections with actionable insights.`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 2000,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }]
  })
  
  return response.content[0].text
}

// Generate enhanced resume based on analysis
async function generateEnhancedResumeForUpskill(claude, resumeContent, jobDescription, analysis) {
  const prompt = `Enhance this resume based on the analysis provided:

Original Resume:
${resumeContent}

Analysis Results:
${analysis}

Target Job Description:
${jobDescription || 'General career advancement'}

Create an enhanced version that:
1. Highlights relevant skills more effectively
2. Uses stronger action verbs and quantified achievements
3. Aligns better with the target role
4. Incorporates relevant keywords for ATS
5. Improves overall structure and readability
6. Emphasizes transferable skills
7. Adds missing sections if needed

Return the complete enhanced resume maintaining professional formatting.`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 3000,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }]
  })
  
  return response.content[0].text
}

// Original skill gap analysis function (kept for future use)
async function analyzeSkillGaps(claude, resumeStructure, targetRole, jobDescription) {
  const prompt = `Analyze skill gaps for transitioning to ${targetRole}.
Current skills: ${resumeStructure.skills.join(', ')}
Job Description: ${jobDescription}

Provide:
1. Missing technical skills
2. Missing soft skills
3. Skill priority ranking
4. Time to acquire each skill`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 1000,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }]
  })
  
  return response.content[0].text
}

async function generateLearningPath(claude, resumeStructure, targetRole, experienceLevel) {
  const prompt = `Create a learning path for ${experienceLevel} level professional transitioning to ${targetRole}.
Current background: ${JSON.stringify(resumeStructure.experience.slice(0, 2))}

Provide:
1. 3-month learning plan
2. 6-month milestones
3. Recommended courses/certifications
4. Practice projects`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 1000,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }]
  })
  
  return response.content[0].text
}

async function generateEnhancements(claude, resumeStructure, targetRole, industry) {
  const prompt = `Suggest resume enhancements for ${targetRole} in ${industry}.
Current resume summary: ${resumeStructure.summary}

Provide:
1. Improved professional summary
2. Key achievements to highlight
3. Skills to emphasize
4. Keywords for ATS optimization`

  const response = await claude.messages.create({
    model: MODEL_PRIMARY,
    max_tokens: 1000,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }]
  })
  
  return response.content[0].text
}

// Export with middleware wrappers
export const POST = withCompression(
  withCacheHeaders(enhancedUpskillHandler, 'shortCache')
)

// GET endpoint for API info
export async function GET() {
  return ResponseHelpers.cached({
    message: 'Enhanced AI Resume Upskilling API',
    version: '2.0',
    features: [
      'Optimized PDF processing with singleton pattern',
      'Parallel AI operations for faster analysis',
      'Enhanced caching with TTL and tags',
      'Response compression',
      'Connection pooling for AI services',
      'Proper cache headers for CDN'
    ],
    endpoints: {
      POST: {
        description: 'Upload resume for AI-powered upskilling analysis',
        parameters: {
          resume: 'PDF file (required)',
          targetRole: 'Target job role (required)',
          jobDescription: 'Job description (optional)',
          experienceLevel: 'junior|mid|senior (optional)',
          industry: 'Industry sector (optional)'
        }
      }
    }
  }, 'longCache')
}