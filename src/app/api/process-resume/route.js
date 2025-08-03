import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request) {
  console.log('🔥 PROCESS-RESUME API: Starting file processing...')
  
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    console.log('📄 Processing file:', file.name, 'Type:', file.type, 'Size:', file.size)

    // Check file type and size
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload PDF, DOCX, DOC, or TXT files.' },
        { status: 400 }
      )
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      return NextResponse.json(
        { error: 'File too large. Please upload files smaller than 10MB.' },
        { status: 400 }
      )
    }

    // Extract text based on file type
    let extractedText = ''
    
    try {
      if (file.type === 'application/pdf') {
        extractedText = await extractTextFromPDF(file)
      } else if (file.type.includes('word') || file.type.includes('document')) {
        extractedText = await extractTextFromWord(file)
      } else if (file.type === 'text/plain') {
        extractedText = await file.text()
      }

      if (!extractedText || extractedText.length < 50) {
        throw new Error('Unable to extract readable text from the file')
      }

      console.log('✅ Text extracted successfully, length:', extractedText.length)

      // Process extracted text with AI to structure the data
      const structuredData = await processResumeWithAI(extractedText)

      return NextResponse.json({
        success: true,
        extractedText,
        structuredData,
        fileName: file.name,
        fileSize: file.size,
        message: 'Resume processed successfully'
      })

    } catch (extractionError) {
      console.error('❌ Text extraction error:', extractionError)
      return NextResponse.json(
        { error: `Failed to extract text: ${extractionError.message}` },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('❌ Resume processing error:', error)
    return NextResponse.json(
      { 
        error: 'Resume processing failed',
        details: error.message
      },
      { status: 500 }
    )
  }
}

// Extract text from PDF files
async function extractTextFromPDF(file) {
  try {
    console.log('📖 Extracting text from PDF...')
    
    // For server-side PDF processing, we'll use a different approach
    // Since pdfjs-dist requires DOM, we'll implement a fallback
    
    // Option 1: Try to extract text using simple text extraction
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    
    // Convert to string and try to extract readable content
    let text = ''
    const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false })
    
    try {
      const pdfContent = decoder.decode(uint8Array)
      
      // Extract text between stream objects (basic PDF text extraction)
      const textRegex = /stream\s*(.*?)\s*endstream/gs
      const matches = pdfContent.match(textRegex)
      
      if (matches) {
        text = matches.map(match => {
          return match.replace(/stream\s*|\s*endstream/g, '')
            .replace(/[^\x20-\x7E\n\r\t]/g, ' ') // Keep only printable ASCII
            .replace(/\s+/g, ' ')
            .trim()
        }).join(' ')
      }
      
      // Fallback: extract any readable text
      if (!text || text.length < 50) {
        text = pdfContent
          .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
          .replace(/\s+/g, ' ')
          .split(' ')
          .filter(word => word.length > 2 && /[a-zA-Z]/.test(word))
          .join(' ')
      }
      
    } catch (decodeError) {
      throw new Error('PDF appears to be encrypted or corrupted')
    }
    
    if (!text || text.length < 50) {
      throw new Error('PDF does not contain extractable text. Please ensure the PDF has selectable text.')
    }
    
    console.log('✅ PDF text extracted successfully')
    return text.trim()
    
  } catch (error) {
    console.error('❌ PDF extraction error:', error)
    throw new Error(`PDF processing failed: ${error.message}`)
  }
}

// Extract text from Word documents
async function extractTextFromWord(file) {
  try {
    console.log('📝 Extracting text from Word document...')
    
    // For DOCX files, we can try to extract from the XML structure
    if (file.type.includes('openxmlformats')) {
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)
      
      // Simple text extraction by finding text content in the zip structure
      const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false })
      const content = decoder.decode(uint8Array)
      
      // Extract text content (basic approach)
      let text = content
        .replace(/<[^>]*>/g, ' ') // Remove XML tags
        .replace(/[^\x20-\x7E\n\r\t]/g, ' ') // Keep only printable ASCII
        .replace(/\s+/g, ' ')
        .trim()
      
      if (!text || text.length < 50) {
        throw new Error('Word document does not contain extractable text')
      }
      
      console.log('✅ Word document text extracted successfully')
      return text
    }
    
    // For older DOC files, try basic text extraction
    const text = await file.text()
    if (!text || text.length < 50) {
      throw new Error('Word document does not contain readable text')
    }
    
    return text.trim()
    
  } catch (error) {
    console.error('❌ Word extraction error:', error)
    throw new Error(`Word document processing failed: ${error.message}`)
  }
}

// Process resume text with AI to extract structured data
async function processResumeWithAI(resumeText) {
  try {
    console.log('🤖 Processing resume with AI...')
    
    const apiKey = process.env.CLAUDE_API_KEY
    if (!apiKey) {
      console.log('⚠️ Claude API not configured, returning basic structure')
      return createBasicStructure(resumeText)
    }

    const claude = new Anthropic({ apiKey })

    const prompt = `Extract structured information from this resume text and format it as JSON. 

RESUME TEXT:
${resumeText}

Extract the following information and return ONLY valid JSON:

{
  "personalInfo": {
    "name": "Full Name",
    "email": "email@example.com",
    "phone": "phone number",
    "location": "city, state/country",
    "linkedin": "linkedin profile URL",
    "github": "github profile URL"
  },
  "summary": "Professional summary or objective",
  "experience": [
    {
      "position": "Job Title",
      "company": "Company Name",
      "location": "Location",
      "startDate": "Start Date",
      "endDate": "End Date or Present",
      "current": false,
      "description": "Job description",
      "achievements": ["Achievement 1", "Achievement 2"]
    }
  ],
  "education": [
    {
      "degree": "Degree Type",
      "field": "Field of Study",
      "institution": "Institution Name",
      "location": "Location",
      "startDate": "Start Date",
      "endDate": "End Date",
      "gpa": "GPA if mentioned"
    }
  ],
  "skills": {
    "Technical": ["skill1", "skill2"],
    "Programming Languages": ["language1", "language2"],
    "Frameworks": ["framework1", "framework2"],
    "Tools": ["tool1", "tool2"]
  },
  "projects": [
    {
      "name": "Project Name",
      "date": "Date",
      "description": "Project description",
      "technologies": ["tech1", "tech2"],
      "link": "project URL if available"
    }
  ],
  "achievements": ["Achievement 1", "Achievement 2"],
  "certifications": ["Certification 1", "Certification 2"]
}

Return ONLY the JSON object, no other text.`

    const response = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 3000,
      temperature: 0.1,
      system: 'You are a professional resume parser. Extract information accurately and return only valid JSON.',
      messages: [{
        role: 'user',
        content: prompt
      }]
    })

    const aiResponse = response.content[0]?.text
    
    if (!aiResponse) {
      throw new Error('No response from AI')
    }

    try {
      // Clean the response to extract JSON
      let jsonStr = aiResponse.trim()
      
      // Remove markdown code blocks if present
      if (jsonStr.startsWith('```json')) {
        jsonStr = jsonStr.replace(/```json\s*/, '').replace(/\s*```$/, '')
      } else if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/```\s*/, '').replace(/\s*```$/, '')
      }
      
      const structuredData = JSON.parse(jsonStr)
      console.log('✅ AI processing completed successfully')
      return structuredData
      
    } catch (parseError) {
      console.error('❌ JSON parsing error:', parseError)
      return createBasicStructure(resumeText)
    }

  } catch (error) {
    console.error('❌ AI processing error:', error)
    return createBasicStructure(resumeText)
  }
}

// Create basic structure from resume text (fallback)
function createBasicStructure(resumeText) {
  console.log('📋 Creating basic structure from text...')
  
  // Extract email
  const emailMatch = resumeText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/)
  const email = emailMatch ? emailMatch[0] : ''
  
  // Extract phone
  const phoneMatch = resumeText.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)
  const phone = phoneMatch ? phoneMatch[0] : ''
  
  // Extract name (assume first line or first few words)
  const lines = resumeText.split('\n').filter(line => line.trim())
  const name = lines[0] ? lines[0].split(/\s+/).slice(0, 3).join(' ') : 'Extracted Name'
  
  // Extract skills (look for common skill keywords)
  const skillKeywords = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'AWS', 'Docker', 'Git']
  const foundSkills = skillKeywords.filter(skill => 
    resumeText.toLowerCase().includes(skill.toLowerCase())
  )
  
  return {
    personalInfo: {
      name: name,
      email: email,
      phone: phone,
      location: '',
      linkedin: '',
      github: ''
    },
    summary: 'Professional summary extracted from resume',
    experience: [],
    education: [],
    skills: {
      'Technical': foundSkills,
      'Programming Languages': [],
      'Frameworks': [],
      'Tools': []
    },
    projects: [],
    achievements: [],
    certifications: []
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Resume Processing API',
    status: 'running',
    description: 'Processes uploaded resume files (PDF, DOCX, TXT) and extracts structured data',
    supportedTypes: ['PDF', 'DOCX', 'DOC', 'TXT'],
    maxSize: '10MB'
  })
} 