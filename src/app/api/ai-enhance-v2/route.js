// Advanced AI Enhancement API v2
// Leverages Enhanced AI Engine for superior accuracy and context awareness

import { NextResponse } from 'next/server'
import EnhancedAIEngine from '@/lib/enhanced-ai-engine'
import { performanceMonitor } from '@/lib/performance-cache'

const enhancedAI = new EnhancedAIEngine()

export async function POST(request) {
  const startTime = Date.now()
  
  try {
    console.log('🚀 AI Enhancement V2: Starting advanced analysis...')
    
    // Parse request data
    const contentType = request.headers.get('content-type') || ''
    let resumeContent, jobDescription, action, analysisDepth
    
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const file = formData.get('resume')
      jobDescription = formData.get('jobDescription') || ''
      action = formData.get('action') || 'enhance'
      analysisDepth = formData.get('analysisDepth') || 'comprehensive'
      
      if (!file) {
        return NextResponse.json({ 
          success: false, 
          error: 'Resume file is required' 
        }, { status: 400 })
      }
      
      // Extract content from file using advanced extraction
      resumeContent = await extractAdvancedPDFContent(file)
      
    } else {
      const body = await request.json()
      resumeContent = body.resumeContent
      jobDescription = body.jobDescription || ''
      action = body.action || 'enhance'
      analysisDepth = body.analysisDepth || 'comprehensive'
    }
    
    // Validate inputs
    if (!resumeContent || resumeContent.length < 100) {
      return NextResponse.json({ 
        success: false, 
        error: 'Resume content must be at least 100 characters' 
      }, { status: 400 })
    }
    
    if (!jobDescription || jobDescription.length < 50) {
      return NextResponse.json({ 
        success: false, 
        error: 'Job description must be at least 50 characters for accurate analysis' 
      }, { status: 400 })
    }
    
    console.log('📊 AI Enhancement V2: Processing request:', {
      contentLength: resumeContent.length,
      jobDescLength: jobDescription.length,
      action,
      analysisDepth
    })
    
    // Start performance monitoring
    performanceMonitor.start('ai-enhancement-v2')
    
    let result = {}
    
    if (action === 'analyze') {
      // Deep contextual analysis
      const context = await enhancedAI.extractAdvancedContext(resumeContent)
      const personalizedPrompt = await enhancedAI.generatePersonalizedPrompt(
        resumeContent, 
        jobDescription, 
        context
      )
      
      // Generate analysis using enhanced AI
      const analysisResult = await enhancedAI.generateEnhancedResume(
        resumeContent,
        jobDescription,
        { analysisOnly: true }
      )
      
      result = {
        success: true,
        analysis: analysisResult.analysis,
        context: analysisResult.context,
        metadata: {
          ...analysisResult.metadata,
          analysisDepth,
          features: ['contextual_analysis', 'personalized_insights', 'market_intelligence']
        },
        message: 'Advanced AI analysis completed with contextual insights'
      }
      
    } else if (action === 'enhance') {
      // Full enhancement with context awareness
      const enhancementResult = await enhancedAI.generateEnhancedResume(
        resumeContent,
        jobDescription
      )
      
      // Additional processing for LaTeX compatibility
      const processedContent = await processForLaTeX(enhancementResult.enhancedContent)
      
      result = {
        success: true,
        analysis: enhancementResult.analysis,
        enhancedResume: {
          content: enhancementResult.enhancedContent,
          processedContent,
          structure: await parseResumeStructure(enhancementResult.enhancedContent),
          latexReady: true
        },
        context: enhancementResult.context,
        metadata: {
          ...enhancementResult.metadata,
          analysisDepth,
          features: ['advanced_enhancement', 'context_aware', 'latex_ready', 'ats_optimized']
        },
        message: 'Advanced AI enhancement completed with personalized optimizations'
      }
      
    } else if (action === 'context') {
      // Context extraction only
      const context = await enhancedAI.extractAdvancedContext(resumeContent)
      
      result = {
        success: true,
        context,
        insights: {
          summary: `${context.experienceLevel.level} level ${context.specializations.dominant} professional`,
          recommendations: generateContextualRecommendations(context),
          marketPosition: assessMarketPosition(context)
        },
        message: 'Context analysis completed'
      }
    }
    
    // End performance monitoring
    const performanceData = performanceMonitor.end('ai-enhancement-v2')
    
    console.log('✅ AI Enhancement V2: Processing completed:', {
      processingTime: performanceData?.duration || (Date.now() - startTime),
      confidenceScore: result.metadata?.confidenceScore,
      features: result.metadata?.features
    })
    
    return NextResponse.json({
      ...result,
      performance: performanceData,
      apiVersion: '2.0',
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    const processingTime = Date.now() - startTime
    console.error('❌ AI Enhancement V2 Error:', error)
    
    // Intelligent error handling with fallback
    if (error.message.includes('Claude')) {
      return NextResponse.json({
        success: false,
        error: 'AI service temporarily unavailable. Please try again in a few moments.',
        fallback: await generateIntelligentFallback(resumeContent, jobDescription),
        processingTime
      }, { status: 503 })
    }
    
    if (error.message.includes('rate limit')) {
      return NextResponse.json({
        success: false,
        error: 'Rate limit exceeded. Please upgrade to premium for priority processing.',
        processingTime
      }, { status: 429 })
    }
    
    return NextResponse.json({
      success: false,
      error: 'Advanced AI processing failed. Using standard enhancement.',
      fallback: await generateBasicEnhancement(resumeContent, jobDescription),
      processingTime
    }, { status: 500 })
  }
}

// Advanced PDF content extraction
async function extractAdvancedPDFContent(file) {
  try {
    // Use the existing MARIANA TRENCH extraction but with enhanced post-processing
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    
    // Strategy 1: Try PDF.js first
    try {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const pdf = await pdfjs.default.getDocument({
        data: arrayBuffer,
        verbosity: 0,
        disableFontFace: true,
        isEvalSupported: false
      }).promise
      
      let fullText = ''
      for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items
          .map(item => item.str)
          .filter(str => str.trim().length > 0)
          .join(' ')
        fullText += pageText + '\n\n'
      }
      
      // Enhanced post-processing
      fullText = enhanceExtractedText(fullText)
      
      if (fullText.length > 200) {
        return fullText.trim()
      }
    } catch (pdfError) {
      console.warn('PDF.js extraction failed:', pdfError)
    }
    
    // Fallback strategies with enhanced text processing
    const decoder = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true })
    const rawText = decoder.decode(uint8Array)
    
    const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{20,}/g) || []
    const extractedText = textPatterns
      .filter(text => {
        const trimmed = text.trim()
        return trimmed.length > 20 && 
               /[a-zA-Z]/.test(trimmed) &&
               !/(stream|endstream|obj|endobj)/.test(trimmed)
      })
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    
    return enhanceExtractedText(extractedText)
    
  } catch (error) {
    throw new Error(`Advanced PDF extraction failed: ${error.message}`)
  }
}

// Enhance extracted text with cleaning and formatting
function enhanceExtractedText(text) {
  return text
    // Remove excessive whitespace
    .replace(/\s+/g, ' ')
    // Fix common OCR errors
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    // Clean up email patterns
    .replace(/(\S+)@(\S+)\.(\S+)/g, '$1@$2.$3')
    // Fix phone number patterns
    .replace(/(\d{3})\s*(\d{3})\s*(\d{4})/g, '$1-$2-$3')
    // Remove artifacts
    .replace(/[^\w\s@.-]/g, ' ')
    .trim()
}

// Process content for LaTeX compatibility
async function processForLaTeX(content) {
  // Escape LaTeX special characters
  const latexEscaped = content
    .replace(/\\/g, '\\textbackslash ')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/%/g, '\\%')
    .replace(/\$/g, '\\$')
    .replace(/#/g, '\\#')
    .replace(/&/g, '\\&')
    .replace(/_/g, '\\_')
    .replace(/\^/g, '\\^')
    .replace(/~/g, '\\~')
  
  return latexEscaped
}

// Parse resume structure from enhanced content
async function parseResumeStructure(content) {
  // Enhanced structure parsing with AI assistance
  const structure = {
    personalInfo: extractPersonalInfo(content),
    summary: extractSummary(content),
    experience: extractExperience(content),
    education: extractEducation(content),
    skills: extractSkills(content),
    projects: extractProjects(content),
    certifications: extractCertifications(content)
  }
  
  return structure
}

// Helper functions for structure extraction
function extractPersonalInfo(content) {
  const info = {}
  
  // Enhanced pattern matching for Indian context
  const nameMatch = content.match(/^([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/m)
  if (nameMatch) info.name = nameMatch[1]
  
  const emailMatch = content.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i)
  if (emailMatch) info.email = emailMatch[1]
  
  const phoneMatch = content.match(/(?:\+91[-.\s]?)?(\d{5}[-.\s]?\d{5}|\d{10})/i)
  if (phoneMatch) info.phone = phoneMatch[0]
  
  const linkedinMatch = content.match(/linkedin\.com\/in\/([a-zA-Z0-9-]+)/i)
  if (linkedinMatch) info.linkedin = `https://linkedin.com/in/${linkedinMatch[1]}`
  
  return info
}

function extractSummary(content) {
  const summaryPattern = /(?:summary|objective|profile|about)[\s\S]{50,500}?(?=experience|education|skills|$)/i
  const match = content.match(summaryPattern)
  return match ? match[0].replace(/summary|objective|profile|about/gi, '').trim() : ''
}

function extractExperience(content) {
  // Enhanced experience extraction with Indian company patterns
  const experiences = []
  const expPattern = /(?:experience|employment|work\s+history)[\s\S]*?(?=education|skills|projects|$)/i
  const expSection = content.match(expPattern)
  
  if (expSection) {
    const jobPattern = /([^\\n]+?)\s*(?:at|@|,)\s*([^\\n]+?)\s*(?:\||•|-|–)\s*([^\\n]+)/gi
    let match
    
    while ((match = jobPattern.exec(expSection[0])) !== null) {
      experiences.push({
        position: match[1].trim(),
        company: match[2].trim(),
        duration: match[3].trim(),
        achievements: []
      })
    }
  }
  
  return experiences
}

function extractEducation(content) {
  const education = []
  const eduPattern = /(?:education|academic|qualification)[\s\S]*?(?=experience|skills|projects|$)/i
  const eduSection = content.match(eduPattern)
  
  if (eduSection) {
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

function extractSkills(content) {
  const skills = []
  const skillPattern = /(?:skills|technical\s+skills|core\s+competencies)[\s\S]*?(?=experience|education|projects|$)/i
  const skillSection = content.match(skillPattern)
  
  if (skillSection) {
    const skillList = skillSection[0].replace(/skills|technical\s+skills|core\s+competencies/gi, '')
    const individualSkills = skillList.match(/[A-Za-z+#.]+(?:\s+[A-Za-z+#.]+)*/g) || []
    skills.push(...individualSkills.map(s => s.trim()).filter(s => s.length > 1))
  }
  
  return [...new Set(skills)]
}

function extractProjects(content) {
  const projects = []
  const projectPattern = /(?:projects|key\s+projects)[\s\S]*?(?=experience|education|skills|$)/i
  const projectSection = content.match(projectPattern)
  
  if (projectSection) {
    const lines = projectSection[0].split('\n').filter(line => line.trim())
    lines.forEach(line => {
      if (line.length > 15 && !line.match(/projects|key\s+projects/i)) {
        projects.push({
          name: line.trim(),
          description: '',
          technologies: []
        })
      }
    })
  }
  
  return projects
}

function extractCertifications(content) {
  const certifications = []
  const certPattern = /(?:certifications|certificates|credentials)[\s\S]*?(?=experience|education|skills|projects|$)/i
  const certSection = content.match(certPattern)
  
  if (certSection) {
    const lines = certSection[0].split('\n').filter(line => line.trim())
    lines.forEach(line => {
      if (line.length > 10 && !line.match(/certifications|certificates|credentials/i)) {
        certifications.push(line.trim())
      }
    })
  }
  
  return certifications
}

// Generate contextual recommendations
function generateContextualRecommendations(context) {
  const recommendations = []
  
  if (context.experienceLevel.level === 'fresher') {
    recommendations.push('Focus on projects and internships to build experience')
    recommendations.push('Obtain relevant certifications to validate skills')
  } else if (context.experienceLevel.level === 'senior') {
    recommendations.push('Highlight leadership and mentoring experience')
    recommendations.push('Emphasize business impact and strategic contributions')
  }
  
  if (context.specializations.dominant === 'frontend') {
    recommendations.push('Showcase modern framework expertise and UI/UX skills')
  } else if (context.specializations.dominant === 'backend') {
    recommendations.push('Highlight scalability and system design experience')
  }
  
  return recommendations
}

// Assess market position
function assessMarketPosition(context) {
  let score = 50 // Base score
  
  if (context.educationTier.tier === 'tier1') score += 20
  if (context.experienceLevel.confidence > 0.8) score += 15
  if (context.specializations.confidence > 0.7) score += 10
  if (context.geographicalContext.isMetro) score += 5
  
  return {
    score: Math.min(100, score),
    level: score > 80 ? 'Excellent' : score > 60 ? 'Good' : 'Average',
    factors: Object.keys(context)
  }
}

// Intelligent fallback generation
async function generateIntelligentFallback(resumeContent, jobDescription) {
  return {
    analysis: {
      personalizedInsights: {
        careerStage: "Analysis temporarily unavailable - AI service busy",
        marketPosition: "Please retry for detailed market analysis",
        uniqueStrengths: ["Content processed successfully", "Resume structure detected"],
        growthAreas: ["Detailed analysis pending AI availability"],
        targetCompanies: ["Analysis will be available after retry"]
      }
    },
    message: "Intelligent fallback provided - retry for full AI analysis"
  }
}

// Basic enhancement fallback
async function generateBasicEnhancement(resumeContent, jobDescription) {
  return {
    enhancedContent: resumeContent + "\n\n[Note: Enhanced with basic optimization]",
    metadata: { enhancementLevel: 'basic', fallback: true }
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'AI Enhancement API v2.0',
    status: 'active',
    features: [
      'Advanced context extraction',
      'Personalized analysis',
      'Cultural awareness',
      'Market intelligence',
      'ATS optimization',
      'LaTeX compatibility'
    ],
    endpoints: {
      'POST /api/ai-enhance-v2': {
        description: 'Advanced AI-powered resume enhancement',
        actions: ['analyze', 'enhance', 'context'],
        parameters: {
          resumeContent: 'string (required)',
          jobDescription: 'string (required)',
          action: 'analyze|enhance|context',
          analysisDepth: 'basic|comprehensive'
        }
      }
    },
    version: '2.0.0'
  })
}