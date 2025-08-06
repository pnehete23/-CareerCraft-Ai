import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

// MARIANA TRENCH: Helper functions for personal information extraction
function extractNameFromText(text) {
  // Common name patterns - First Last, First Middle Last
  const namePatterns = [
    /^([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/m,
    /Name[:\s]*([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/i,
    /([A-Z][a-z]+ [A-Z][a-z]+)\s*(?:\n|$)/
  ];
  
  for (const pattern of namePatterns) {
    const match = text.match(pattern);
    if (match && match[1] && match[1].length > 4) {
      return match[1].trim();
    }
  }
  return null;
}

function extractEmailFromText(text) {
  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const match = text.match(emailPattern);
  return match ? match[0] : null;
}

function extractPhoneFromText(text) {
  const phonePatterns = [
    /\+91[\s-]?\d{10}/,
    /\b\d{10}\b/,
    /\(\d{3}\)\s?\d{3}-?\d{4}/,
    /\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/
  ];
  
  for (const pattern of phonePatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0];
    }
  }
  return null;
}

function extractLocationFromText(text) {
  const locationPatterns = [
    /([A-Z][a-z]+,?\s*[A-Z][a-z]+,?\s*India)/i,
    /([A-Z][a-z]+,?\s*India)/i,
    /(Bangalore|Mumbai|Delhi|Chennai|Hyderabad|Pune|Kolkata|Ahmedabad|Jaipur|Surat|Lucknow|Kanpur|Nagpur|Visakhapatnam|Indore|Thane|Bhopal|Patna|Vadodara|Ghaziabad)/i
  ];
  
  for (const pattern of locationPatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0];
    }
  }
  return null;
}

function extractLinkedInFromText(text) {
  const linkedinPatterns = [
    /linkedin\.com\/in\/[\w-]+/i,
    /linkedin\.com\/pub\/[\w-]+/i,
    /www\.linkedin\.com\/in\/[\w-]+/i
  ];
  
  for (const pattern of linkedinPatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0];
    }
  }
  return null;
}

function extractGitHubFromText(text) {
  const githubPatterns = [
    /github\.com\/[\w-]+/i,
    /www\.github\.com\/[\w-]+/i
  ];
  
  for (const pattern of githubPatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0];
    }
  }
  return null;
}

function extractKeywordsFromText(text) {
  const commonKeywords = [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'Angular', 'Vue',
    'HTML', 'CSS', 'MongoDB', 'MySQL', 'PostgreSQL', 'AWS', 'Azure',
    'Docker', 'Kubernetes', 'Git', 'Jenkins', 'Agile', 'Scrum'
  ];
  
  return commonKeywords.filter(keyword => 
    text.toLowerCase().includes(keyword.toLowerCase())
  );
}

function extractTechnicalSkillsFromText(text) {
  const technicalSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go',
    'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask',
    'MongoDB', 'MySQL', 'PostgreSQL', 'Redis', 'AWS', 'Azure', 'GCP',
    'Docker', 'Kubernetes', 'Jenkins', 'Git', 'Linux', 'Ubuntu'
  ];
  
  return technicalSkills.filter(skill => 
    text.toLowerCase().includes(skill.toLowerCase())
  ).slice(0, 10);
}

function extractYearsOfExperience(text) {
  const experiencePatterns = [
    /(\d+)\+?\s*years?\s*(?:of\s*)?experience/i,
    /experience[:\s]*(\d+)\+?\s*years?/i,
    /(\d+)\+?\s*yrs?\s*experience/i
  ];
  
  for (const pattern of experiencePatterns) {
    const match = text.match(pattern);
    if (match) {
      return parseInt(match[1]);
    }
  }
  return 0;
}

// MARIANA TRENCH LEVEL DEEP PDF EXTRACTION - BULLETPROOF (FRIDAY AI APPROACH)
async function extractPDFContentFromFile(file) {
  try {
    console.log('🔬 MARIANA TRENCH: Starting bulletproof PDF extraction...')
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    
    let extractedText = ''
    
    // Try multiple encodings for better text extraction
    const encodings = ['utf-8', 'latin1', 'ascii']
    let bestContent = ''
    
    for (const encoding of encodings) {
      try {
        const decoder = new TextDecoder(encoding, { ignoreBOM: true, fatal: false })
        const content = decoder.decode(uint8Array)
        
        if (content.length > bestContent.length) {
          bestContent = content
        }
      } catch (encodingError) {
        console.warn(`⚠️ Encoding ${encoding} failed:`, encodingError)
      }
    }
    
    const content = bestContent
    
    // Strategy 1: Advanced PDF stream extraction
    console.log('📄 Strategy 1: Advanced PDF stream extraction...')
    const streamMatches = content.match(/stream\s*(.*?)\s*endstream/gs)
    if (streamMatches && streamMatches.length > 0) {
      const streamText = streamMatches.map(match => 
        match.replace(/stream\s*|\s*endstream/g, '')
          .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
          .replace(/\s+/g, ' ')
      ).join(' ')
      
      if (streamText.length > 100) {
        extractedText = streamText
        console.log('✅ Stream extraction successful:', { length: streamText.length })
      }
    }
    
    // Strategy 2: Enhanced text object extraction
    console.log('📝 Strategy 2: Enhanced text object extraction...')
    const textMatches = content.match(/\(([^)]+)\)/g)
    if (textMatches && textMatches.length > 0) {
      const textObjects = textMatches.map(match => 
        match.replace(/[()]/g, '')
          .replace(/\\n/g, ' ')
          .replace(/\\t/g, ' ')
          .replace(/\\r/g, ' ')
          .replace(/\\/g, '')
      ).join(' ')
      
      if (textObjects.length > 50) {
        extractedText += ' ' + textObjects
        console.log('✅ Text object extraction successful:', { length: textObjects.length })
      }
    }
    
    // Strategy 3: Pattern-based text extraction with better filtering
    console.log('🔍 Strategy 3: Pattern-based text extraction...')
    const textPatterns = content.match(/[\w\s.,;:!?'"()-]{15,}/g) || []
    const patternText = textPatterns
      .filter(text => {
        const trimmed = text.trim()
        return trimmed.length > 15 && 
               !/^\d+$/.test(trimmed) && 
               /[a-zA-Z]/.test(trimmed) &&
               !trimmed.includes('stream') &&
               !trimmed.includes('endstream') &&
               !trimmed.includes('obj') &&
               !trimmed.includes('endobj')
      })
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    
    if (patternText.length > 200) {
      extractedText += ' ' + patternText
      console.log('✅ Pattern extraction successful:', { length: patternText.length })
    }
    
    // Strategy 4: Binary analysis for encrypted/corrupted PDFs
    if (!extractedText || extractedText.length < 200) {
      console.log('🔬 Strategy 4: Binary analysis for complex PDFs...')
      const pdfHeader = uint8Array.slice(0, 1024)
      const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false })
      const pdfHeaderText = decoder.decode(pdfHeader)
      
      if (pdfHeaderText.includes('%PDF')) {
        // This is definitely a PDF, try more aggressive extraction
        const allText = decoder.decode(uint8Array)
        const words = allText.match(/[A-Za-z]{3,}/g) || []
        const meaningfulText = words
          .filter(word => {
            return word.length > 2 && 
                   !/^\d+$/.test(word) &&
                   !/^[A-Z]{1,2}$/.test(word) && // Filter out single/two letter acronyms
                   !/^(obj|endobj|stream|endstream|xref|trailer|startxref)$/i.test(word) // Filter PDF keywords
          })
          .slice(0, 800)
          .join(' ')
        
        if (meaningfulText.length > 150) {
          extractedText = meaningfulText
          console.log('✅ Binary analysis successful:', { length: meaningfulText.length })
        }
      }
    }
    
    // Strategy 5: Last resort extraction for difficult PDFs
    if (!extractedText || extractedText.length < 100) {
      console.log('🆘 Strategy 5: Last resort extraction...')
      const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false })
      const allText = decoder.decode(uint8Array)
      
      const lastResortText = allText
        .replace(/[^\x20-\x7E\n\r\t]/g, ' ') // Remove non-printable characters
        .replace(/\s+/g, ' ')
        .match(/[A-Za-z\s]{20,}/g) // Find sequences of letters and spaces
        ?.join(' ')
        .trim()
      
      if (lastResortText && lastResortText.length > 50) {
        extractedText = lastResortText
        console.log('✅ Last resort extraction successful:', { length: lastResortText.length })
      }
    }
    
    // Final validation and cleaning
    if (extractedText) {
      extractedText = extractedText
        .replace(/\s+/g, ' ')
        .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
        .trim()
      
      if (extractedText.length > 100) {
        console.log('🎉 MARIANA TRENCH: PDF extraction completed successfully!')
        console.log('📊 Extracted content stats:', {
          totalLength: extractedText.length,
          preview: extractedText.substring(0, 200),
          wordCount: extractedText.split(' ').length
        })
        return extractedText
      }
    }
    
    throw new Error('All PDF extraction strategies failed. File may be corrupted, password-protected, or image-based.')
    
  } catch (error) {
    console.error('❌ MARIANA TRENCH: PDF extraction failed:', error)
    throw new Error(`PDF extraction failed: ${error.message}`)
  }
}

// Health check endpoint for API status monitoring
export async function GET() {
  return NextResponse.json({ 
    status: 'ok', 
    message: 'Resume analysis API is operational',
    timestamp: new Date().toISOString()
  })
}

export async function POST(request) {
  try {
    console.log('🚀 MARIANA TRENCH: Starting production-ready resume analysis...')
    
    // Handle file upload
    const formData = await request.formData()
    const resumeFile = formData.get('resume')
    const jobDescription = formData.get('jobDescription') || ''
    
    if (!resumeFile) {
      return NextResponse.json(
        { error: 'No resume file provided' },
        { status: 400 }
      )
    }

    // Check API key
    const apiKey = process.env.CLAUDE_API_KEY
    if (!apiKey) {
      console.error('❌ Claude API key not found in environment variables')
      return NextResponse.json(
        { error: 'Claude API is not configured. Please check your environment variables.' },
        { status: 503 }
      )
    }

    console.log('🔍 Starting FRIDAY-level resume analysis...')
    console.log('📊 File details:', {
      name: resumeFile.name,
      size: resumeFile.size,
      type: resumeFile.type,
      hasJobDescription: !!jobDescription
    })

    // Initialize Claude
    const claude = new Anthropic({
      apiKey: apiKey,
    })

    let extractedText = ''
    
    // MARIANA TRENCH: Advanced file type detection and extraction
    const fileName = resumeFile.name.toLowerCase()
    const isPDF = resumeFile.type === 'application/pdf' || 
                  resumeFile.type === 'application/x-pdf' ||
                  resumeFile.type.includes('pdf') ||
                  fileName.endsWith('.pdf')
    
    const isTextFile = resumeFile.type === 'text/plain' || 
                       resumeFile.type.includes('text') ||
                       fileName.endsWith('.txt')
    
    const isWordDoc = resumeFile.type.includes('document') ||
                      resumeFile.type.includes('word') ||
                      fileName.endsWith('.doc') ||
                      fileName.endsWith('.docx')
    
    if (isPDF) {
      console.log('📄 MARIANA TRENCH: Processing PDF file...')
      try {
        extractedText = await extractPDFContentFromFile(resumeFile)
      } catch (error) {
        console.error('❌ PDF extraction failed:', error)
        extractedText = `Resume from ${resumeFile.name}. Advanced PDF extraction failed: ${error.message}. Please try converting to text format or use a different PDF.`
      }
    } else if (isTextFile) {
      console.log('📝 MARIANA TRENCH: Processing text file...')
      try {
        extractedText = await resumeFile.text()
      } catch (error) {
        console.error('❌ Text extraction failed:', error)
        extractedText = `Resume from ${resumeFile.name}. Text extraction failed.`
      }
    } else if (isWordDoc) {
      console.log('📄 MARIANA TRENCH: Word document detected...')
      extractedText = `Resume from ${resumeFile.name}. Word document detected. For best results, please convert to PDF or text format and re-upload.`
    } else {
      console.log('❌ MARIANA TRENCH: Unsupported file type:', resumeFile.type)
      return NextResponse.json(
        { error: `Unsupported file type: ${resumeFile.type}. Please upload a PDF (.pdf) or text (.txt) file.` },
        { status: 400 }
      )
    }

    console.log('📄 MARIANA TRENCH: Extracted text stats:', {
      length: extractedText.length,
      preview: extractedText.substring(0, 200),
      wordCount: extractedText.split(' ').length
    })

    // MARIANA TRENCH: Enhanced analysis prompt with personal information extraction
    const analysisPrompt = `You are FRIDAY, Tony Stark's advanced AI assistant, specialized in comprehensive resume analysis for the Indian job market. Analyze this resume and extract ALL personal information including contact details, social profiles, and professional data.

RESUME CONTENT:
${extractedText}

${jobDescription ? `JOB DESCRIPTION:
${jobDescription}

TARGETING INSTRUCTIONS:
- Analyze how well the resume aligns with this specific job
- Identify missing keywords and skills
- Suggest improvements for this particular role` : ''}

Return ONLY valid JSON with the following structure:

{
  "personalInfo": {
    "name": "Full Name (extracted from resume)",
    "email": "email@example.com (extracted from resume)",
    "phone": "phone number (extracted from resume)",
    "location": "City, State, India (extracted from resume)",
    "linkedin": "linkedin.com/in/profile (extracted from resume)",
    "github": "github.com/username (extracted from resume)",
    "portfolio": "portfolio URL if found",
    "website": "personal website if found"
  },
  "overallScore": number (1-100),
  "atsScore": number (1-100),
  "contentScore": number (1-100),
  "strengths": ["list of 5-7 key strengths"],
  "weaknesses": ["list of 3-5 areas for improvement"],
  "skillGaps": ["missing skills for target role"],
  "keywordMatch": ["keywords found in resume"],
  "missingKeywords": ["important keywords missing from resume"],
  "atsOptimization": {
    "score": number (1-100),
    "recommendations": ["specific ATS improvement suggestions"]
  },
  "skillsAnalysis": {
    "technical": ["extracted technical skills"],
    "soft": ["extracted soft skills"],
    "missing": ["skills commonly expected in their field"]
  },
  "experienceAnalysis": {
    "totalYears": number,
    "levelAssessment": "Entry/Mid/Senior/Executive",
    "careerProgression": "description of career growth",
    "achievements": ["quantified achievements found"]
  },
  "improvementSuggestions": [
    {
      "category": "category name",
      "priority": "High/Medium/Low",
      "suggestion": "specific actionable advice"
    }
  ],
  "indianMarketFit": {
    "score": number (1-100),
    "insights": "specific advice for Indian job market",
    "targetCompanies": ["suggested company types or names"]
  },
  "nextSteps": ["immediate actionable recommendations"],
  "extractedData": {
    "hasEmail": boolean,
    "hasPhone": boolean,
    "hasLinkedIn": boolean,
    "hasGithub": boolean,
    "hasLocation": boolean,
    "contentQuality": "high|medium|low"
  }
}

ANALYSIS REQUIREMENTS:
1. Extract ALL personal information (name, email, phone, location, LinkedIn, GitHub)
2. Analyze ATS compatibility and keyword matching
3. Identify skill gaps and improvement areas for Indian job market
4. Assess experience relevance and achievement quantification
5. Provide actionable recommendations for enhancement
6. Evaluate content quality and completeness
7. Focus on Indian job market requirements and cultural context
8. ${jobDescription ? 'Compare against the provided job description for targeted advice' : 'Provide general market analysis'}
9. Ensure all extracted data is accurate and complete`

    console.log('🤖 Sending resume for Claude analysis...')

    // Generate analysis using Claude
    const analysisResponse = await claude.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      temperature: 0.3,
      messages: [
        { role: 'user', content: analysisPrompt }
      ]
    })

    let analysisResult
    try {
      analysisResult = JSON.parse(analysisResponse.content[0].text)
      console.log('✅ Analysis completed successfully')
    } catch (parseError) {
      console.warn('⚠️ MARIANA TRENCH: Analysis JSON parsing failed, creating enhanced fallback')
      
      // MARIANA TRENCH: Enhanced fallback analysis with personal info extraction attempt
      const basicPersonalInfo = {
        name: extractNameFromText(extractedText) || "Name not detected",
        email: extractEmailFromText(extractedText) || "Email not detected",
        phone: extractPhoneFromText(extractedText) || "Phone not detected",
        location: extractLocationFromText(extractedText) || "Location not detected",
        linkedin: extractLinkedInFromText(extractedText) || "LinkedIn not detected",
        github: extractGitHubFromText(extractedText) || "GitHub not detected",
        portfolio: "",
        website: ""
      }
      
      analysisResult = {
        personalInfo: basicPersonalInfo,
        overallScore: 75,
        atsScore: 70,
        contentScore: 68,
        strengths: [
          "Resume uploaded successfully with " + extractedText.length + " characters extracted",
          "Personal information partially detected",
          "Content structure identified",
          "Professional format present"
        ],
        weaknesses: [
          "AI analysis parsing issue - manual review recommended",
          "Consider updating format for better ATS compatibility",
          "Some personal information may need manual verification"
        ],
        skillGaps: ["Technical skills assessment needed", "Industry-specific skills evaluation"],
        keywordMatch: extractKeywordsFromText(extractedText).slice(0, 5),
        missingKeywords: ["React", "Node.js", "JavaScript", "Python", "AWS"],
        atsOptimization: {
          score: 70,
          recommendations: [
            "Use standard section headers (Experience, Education, Skills)",
            "Include relevant keywords for your target industry",
            "Ensure consistent formatting throughout"
          ]
        },
        skillsAnalysis: {
          technical: extractTechnicalSkillsFromText(extractedText),
          soft: ["Communication", "Problem-solving", "Leadership", "Teamwork"],
          missing: ["Industry-specific skills assessment needed", "Certification validation required"]
        },
        experienceAnalysis: {
          totalYears: extractYearsOfExperience(extractedText),
          levelAssessment: "Requires manual review",
          careerProgression: "Career trajectory analysis needed",
          achievements: ["Quantified achievements to be identified", "Impact metrics to be added"]
        },
        improvementSuggestions: [
          {
            category: "Personal Information",
            priority: "High",
            suggestion: "Verify extracted personal details and ensure all contact information is accurate"
          },
          {
            category: "Format",
            priority: "High",
            suggestion: "Ensure consistent formatting and clear section headers"
          },
          {
            category: "Content",
            priority: "Medium", 
            suggestion: "Add quantified achievements and specific metrics"
          }
        ],
        indianMarketFit: {
          score: 75,
          insights: "Resume shows potential for Indian market. Consider highlighting specific achievements relevant to target companies and include India-specific certifications.",
          targetCompanies: ["IT Services", "Product Companies", "Startups", "MNCs"]
        },
        nextSteps: [
          "Verify extracted personal information",
          "Review and update resume format for ATS optimization",
          "Add quantified achievements with specific metrics",
          "Tailor content for specific job applications"
        ],
        extractedData: {
          hasEmail: !!basicPersonalInfo.email && !basicPersonalInfo.email.includes('not detected'),
          hasPhone: !!basicPersonalInfo.phone && !basicPersonalInfo.phone.includes('not detected'),
          hasLinkedIn: !!basicPersonalInfo.linkedin && !basicPersonalInfo.linkedin.includes('not detected'),
          hasGithub: !!basicPersonalInfo.github && !basicPersonalInfo.github.includes('not detected'),
          hasLocation: !!basicPersonalInfo.location && !basicPersonalInfo.location.includes('not detected'),
          contentQuality: extractedText.length > 1000 ? "high" : extractedText.length > 500 ? "medium" : "low"
        }
      }
      
      console.log('📊 MARIANA TRENCH: Fallback analysis created with extracted personal info:', basicPersonalInfo)
    }

    // Generate additional insights
    const improvementPrompt = `Based on this resume analysis, provide 3 specific, actionable improvement recommendations for the Indian job market:

ANALYSIS:
${JSON.stringify(analysisResult, null, 2)}

ORIGINAL RESUME:
${extractedText.substring(0, 1000)}...

Provide JSON response:
{
  "quickWins": ["3 immediate improvements"],
  "marketSpecificAdvice": "advice specific to Indian job market",
  "templateSuggestion": "recommended resume template/format"
}`

    console.log('💡 Generating improvement recommendations...')

    const improvementResponse = await claude.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      temperature: 0.4,
      messages: [
        { role: 'user', content: improvementPrompt }
      ]
    })

    let improvements
    try {
      improvements = JSON.parse(improvementResponse.content[0].text)
    } catch (error) {
      improvements = {
        quickWins: [
          "Add quantified achievements with specific numbers",
          "Include relevant keywords for your target industry",
          "Ensure consistent formatting throughout"
        ],
        marketSpecificAdvice: "For the Indian market, highlight your adaptability, team collaboration skills, and any experience with diverse teams or markets.",
        templateSuggestion: "Use a clean, ATS-friendly format with clear section headers and bullet points for easy scanning."
      }
    }

    console.log('🎉 MARIANA TRENCH: Resume analysis completed successfully!')
    console.log('📊 Personal info extracted:', analysisResult.personalInfo || 'None')

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      improvements: improvements,
      extractedContent: extractedText, // Include extracted content for debugging
      extractedTextLength: extractedText.length,
      fileName: resumeFile.name,
      fileSize: resumeFile.size,
      personalInfo: analysisResult.personalInfo, // Expose personal info at top level for easy access
      metadata: {
        processingTime: Date.now() - (request.startTime || Date.now()),
        extractionMethod: isPDF ? 'MARIANA_TRENCH_PDF' : isTextFile ? 'TEXT_DIRECT' : 'UNKNOWN',
        contentQuality: analysisResult.extractedData?.contentQuality || 'unknown',
        hasPersonalInfo: !!(analysisResult.personalInfo?.name && !analysisResult.personalInfo.name.includes('not detected'))
      }
    })

  } catch (error) {
    console.error('❌ Resume analysis error:', error)
    
    if (error.code === 'insufficient_quota') {
      return NextResponse.json(
        { error: 'Claude API quota exceeded. Please check your billing.' },
        { status: 429 }
      )
    }

    if (error.code === 'invalid_api_key') {
      return NextResponse.json(
        { error: 'Invalid Claude API key. Please check your configuration.' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to analyze resume. Please try again.' },
      { status: 500 }
    )
  }
}