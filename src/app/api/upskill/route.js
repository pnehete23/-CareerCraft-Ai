import { NextResponse } from 'next/server'
import { aiResumeServices } from '@/lib/ai-services'

// Import PDF parsing libraries with proper error handling
let pdfParse = null
try {
  pdfParse = require('pdf-parse')
} catch (error) {
  console.warn('pdf-parse not available:', error.message)
}

export async function POST(request) {
  try {
    console.log('🚀 Starting resume upskill API endpoint')
    
    const formData = await request.formData()
    const file = formData.get('file')
    const targetRole = formData.get('targetRole') || 'Software Developer'
    const jobDescription = formData.get('jobDescription') || ''
    const experienceLevel = formData.get('experienceLevel') || 'mid'
    const industry = formData.get('industry') || 'technology'

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file uploaded' },
        { status: 400 }
      )
    }

    console.log(`📄 Processing file: ${file.name}, size: ${file.size} bytes`)
    
    // Convert file to buffer
    const buffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(buffer)
    
    let resumeText = ''
    
    try {
      // Parse PDF using pdf-parse if available
      if (pdfParse && file.type === 'application/pdf') {
        console.log('📖 Parsing PDF with pdf-parse')
        const pdfData = await pdfParse(uint8Array)
        resumeText = pdfData.text
      } else {
        // Fallback for non-PDF files or when pdf-parse is not available
        console.log('📝 Using text extraction fallback')
        resumeText = new TextDecoder().decode(uint8Array)
      }
      
      console.log(`✅ Extracted ${resumeText.length} characters from resume`)
      
    } catch (parseError) {
      console.warn('⚠️ PDF parsing failed:', parseError.message)
      // Try text fallback
      try {
        resumeText = new TextDecoder().decode(uint8Array)
      } catch (fallbackError) {
        console.error('❌ All parsing methods failed:', fallbackError)
        return NextResponse.json(
          { 
            success: false, 
            error: 'Unable to parse resume file. Please ensure it\'s a valid PDF or text file.',
            details: parseError.message
          },
          { status: 400 }
        )
      }
    }

    if (!resumeText || resumeText.trim().length < 50) {
      console.error('❌ Resume text too short or empty')
      return NextResponse.json(
        { 
          success: false, 
          error: 'Resume appears to be empty or unreadable. Please check the file format.' 
        },
        { status: 400 }
      )
    }

    console.log('🤖 Starting AI analysis and upskilling')
    
    // Use the AI service for analysis and upskilling
    const upskillResult = await aiResumeServices.analyzeAndUpskill({
      resumeText,
      targetRole,
      jobDescription,
      experienceLevel,
      industry,
      includeSkillGaps: true,
      includeLearningPath: true,
      includeEnhancedResume: true,
      removeWatermarks: true,
      professionalOutput: true,
      cleanOutput: true
    })

    if (!upskillResult.success) {
      console.error('❌ AI upskill analysis failed:', upskillResult.error)
      return NextResponse.json(
        { 
          success: false, 
          error: 'AI analysis failed',
          details: upskillResult.error,
          fallback: upskillResult.fallback
        },
        { status: 500 }
      )
    }

    console.log('✅ AI upskill analysis completed successfully')
    
    // Return the comprehensive analysis
    return NextResponse.json({
      success: true,
      message: 'Resume analyzed and enhanced successfully',
      data: {
        originalText: resumeText.substring(0, 500) + '...', // Limited for response size
        enhancedResume: upskillResult.enhancedResume,
        skillGaps: upskillResult.skillGaps,
        learningPath: upskillResult.learningPath,
        improvements: upskillResult.improvements,
        strengths: upskillResult.strengths,
        enhancements: upskillResult.enhancements,
        recommendations: upskillResult.recommendations,
        marketInsights: upskillResult.marketInsights,
        analysis: {
          targetRole,
          experienceLevel,
          industry,
          wordCount: resumeText.split(/\s+/).length,
          charactersProcessed: resumeText.length,
          atsScore: upskillResult.atsScore,
          improvementScore: upskillResult.improvementScore,
          industryAlignment: upskillResult.industryAlignment,
          skillMatching: upskillResult.skillMatching,
          processingTime: Date.now()
        },
        metadata: upskillResult.metadata
      }
    })

  } catch (error) {
    console.error('❌ Upskill API error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error during resume analysis',
        details: error.message
      },
      { status: 500 }
    )
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS(request) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
