// AI-powered cover letter generation
import OpenAI from 'openai'

// Initialize OpenAI client only if API key is available
let openai = null

// Check for API key in both server and client environments
const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY

if (apiKey && apiKey !== 'dummy_openai_key' && apiKey !== 'your_actual_openai_key_here') {
  try {
    openai = new OpenAI({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true // Allow browser usage for client-side
    })
  } catch (error) {
    console.warn('Failed to initialize OpenAI client:', error.message)
  }
}

export class CoverLetterGenerator {
  constructor() {
    this.templates = {
      professional: {
        name: 'Professional',
        description: 'Clean, formal cover letter for corporate roles',
        tone: 'professional and formal'
      },
      creative: {
        name: 'Creative',
        description: 'Engaging cover letter for creative industries',
        tone: 'creative and engaging'
      },
      technical: {
        name: 'Technical',
        description: 'Skills-focused letter for technical roles',
        tone: 'technical and detail-oriented'
      },
      startup: {
        name: 'Startup',
        description: 'Dynamic letter for startup environments',
        tone: 'dynamic and innovative'
      }
    }
  }

  // Generate cover letter using AI with fallback models
  async generateCoverLetter(resumeData, jobDescription, template = 'professional', customizations = {}) {
    try {
      // Check if OpenAI is available
      if (!openai) {
        return this.generateMockCoverLetter(resumeData, jobDescription, template)
      }

      const templateConfig = this.templates[template]
      const prompt = this.buildCoverLetterPrompt(resumeData, jobDescription, templateConfig, customizations)

      // Try multiple models in order of preference
      const modelsToTry = ['gpt-4o-mini', 'gpt-3.5-turbo', 'gpt-4o', 'gpt-4-turbo']
      
      for (const model of modelsToTry) {
        try {
          console.log(`Attempting to use model: ${model}`)
          
          const completion = await openai.chat.completions.create({
            model: model,
            messages: [
              {
                role: "system",
                content: `You are an expert career consultant and professional writer specializing in creating compelling cover letters for the Indian job market. Your task is to write personalized, ATS-friendly cover letters that highlight the candidate's strengths and align with the job requirements.

Guidelines:
- Write in a ${templateConfig.tone} tone
- Keep it concise (300-400 words)
- Use Indian English conventions
- Include specific achievements and metrics when available
- Address the hiring manager directly when company name is provided
- Ensure ATS compatibility with standard formatting
- Include a strong opening hook and compelling closing
- Demonstrate knowledge of the company and role
- Highlight relevant skills and experiences from the resume`
              },
              {
                role: "user",
                content: prompt
              }
            ],
            temperature: 0.7,
            max_tokens: 800
          })

          const coverLetter = completion.choices[0].message.content

          // Extract key sections
          const sections = this.parseCoverLetter(coverLetter)

          return {
            success: true,
            coverLetter,
            sections,
            template,
            modelUsed: model,
            metadata: {
              wordCount: coverLetter.split(' ').length,
              tone: templateConfig.tone,
              generatedAt: new Date().toISOString()
            }
          }
        } catch (modelError) {
          console.warn(`Model ${model} failed:`, modelError.message)
          // Continue to next model
          continue
        }
      }
      
      // If all models failed, throw the last error
      throw new Error('All available models failed. Please check your OpenAI API key and account status.')

    } catch (error) {
      console.error('Cover letter generation error:', error)
      
      // Provide more specific error messages
      let errorMessage = 'Failed to generate cover letter'
      
      if (error.status === 404) {
        errorMessage = 'Model not found. Please check if you have access to the GPT-4 model or try using GPT-3.5-turbo instead.'
      } else if (error.status === 401) {
        errorMessage = 'Invalid API key. Please check your OpenAI API key configuration.'
      } else if (error.status === 429) {
        errorMessage = 'Rate limit exceeded. Please try again in a few moments.'
      } else if (error.status === 403) {
        errorMessage = 'Access denied. Please check your OpenAI account permissions.'
      } else if (error.message) {
        errorMessage = error.message
      }
      
      return {
        success: false,
        error: errorMessage,
        details: {
          status: error.status,
          code: error.code,
          type: error.type
        }
      }
    }
  }

  // Build comprehensive prompt for cover letter generation
  buildCoverLetterPrompt(resumeData, jobDescription, templateConfig, customizations) {
    const personal = resumeData.personal || {}
    const experience = resumeData.experience || []
    const skills = resumeData.skills || {}
    const education = resumeData.education || []

    return `
Create a compelling cover letter based on the following information:

CANDIDATE INFORMATION:
Name: ${personal.name || 'Candidate'}
Email: ${personal.email || ''}
Phone: ${personal.phone || ''}
Location: ${personal.location || ''}

PROFESSIONAL SUMMARY:
${personal.summary || 'No summary provided'}

WORK EXPERIENCE:
${experience.map(exp => `
- ${exp.position} at ${exp.company} (${exp.startDate} - ${exp.current ? 'Present' : exp.endDate})
  Location: ${exp.location || 'Not specified'}
  Key Achievements: ${exp.description || 'Not specified'}
`).join('\n')}

TECHNICAL SKILLS:
${Object.entries(skills).map(([category, skillList]) => `
- ${category.charAt(0).toUpperCase() + category.slice(1)}: ${skillList}
`).join('\n')}

EDUCATION:
${education.map(edu => `
- ${edu.degree} in ${edu.field} from ${edu.institution} (${edu.startDate} - ${edu.endDate})
  GPA: ${edu.gpa || 'Not specified'}
`).join('\n')}

JOB DESCRIPTION:
${jobDescription}

TEMPLATE STYLE: ${templateConfig.name} (${templateConfig.tone})

CUSTOMIZATIONS:
${customizations.companyName ? `Company Name: ${customizations.companyName}` : ''}
${customizations.hiringManager ? `Hiring Manager: ${customizations.hiringManager}` : ''}
${customizations.roleTitle ? `Role Title: ${customizations.roleTitle}` : ''}
${customizations.keyPoints ? `Key Points to Highlight: ${customizations.keyPoints.join(', ')}` : ''}
${customizations.personalNote ? `Personal Note: ${customizations.personalNote}` : ''}

Please create a cover letter that:
1. Opens with a strong hook related to the role
2. Demonstrates understanding of the company and position
3. Highlights 2-3 most relevant experiences with specific metrics
4. Shows how the candidate's skills align with job requirements
5. Includes a compelling call-to-action
6. Maintains the specified tone throughout
7. Is formatted for ATS compatibility
8. Uses Indian business communication style
    `
  }

  // Parse cover letter into sections
  parseCoverLetter(coverLetter) {
    const lines = coverLetter.split('\n').filter(line => line.trim())
    
    // Basic parsing - can be enhanced with more sophisticated NLP
    const sections = {
      header: lines.slice(0, 3).join('\n'),
      opening: '',
      body: '',
      closing: '',
      signature: ''
    }

    // Simple heuristic parsing
    let currentSection = 'opening'
    let bodyStart = false
    
    for (let i = 3; i < lines.length; i++) {
      const line = lines[i].trim()
      
      if (line.toLowerCase().includes('dear') || line.toLowerCase().includes('hello')) {
        sections.opening += line + '\n'
        continue
      }
      
      if (line.toLowerCase().includes('sincerely') || 
          line.toLowerCase().includes('regards') || 
          line.toLowerCase().includes('best')) {
        currentSection = 'closing'
      }
      
      if (currentSection === 'opening' && !bodyStart && 
          (line.length > 50 || line.toLowerCase().includes('i am writing'))) {
        currentSection = 'body'
        bodyStart = true
      }
      
      sections[currentSection] += line + '\n'
    }

    return sections
  }

  // Generate multiple cover letter variations
  async generateVariations(resumeData, jobDescription, count = 3) {
    try {
      const templates = Object.keys(this.templates)
      const variations = []

      for (let i = 0; i < Math.min(count, templates.length); i++) {
        const template = templates[i]
        const result = await this.generateCoverLetter(resumeData, jobDescription, template)
        
        if (result.success) {
          variations.push({
            ...result,
            id: `variation_${i + 1}`,
            templateName: this.templates[template].name
          })
        }
      }

      return {
        success: true,
        variations,
        totalGenerated: variations.length
      }
    } catch (error) {
      console.error('Variations generation error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Optimize cover letter for specific company
  async optimizeForCompany(coverLetter, companyInfo) {
    try {
      // Check if OpenAI is available
      if (!openai) {
        return {
          success: true,
          optimizedLetter: coverLetter + `\n\n[Note: This is the original cover letter. Company optimization would customize it for ${companyInfo.name} in the full version.]`,
          originalLetter: coverLetter
        }
      }

      const prompt = `
Optimize the following cover letter for ${companyInfo.name}:

COMPANY INFORMATION:
- Name: ${companyInfo.name}
- Industry: ${companyInfo.industry || 'Not specified'}
- Size: ${companyInfo.size || 'Not specified'}
- Culture: ${companyInfo.culture || 'Not specified'}
- Values: ${companyInfo.values || 'Not specified'}
- Recent News: ${companyInfo.recentNews || 'Not specified'}

ORIGINAL COVER LETTER:
${coverLetter}

Please:
1. Add company-specific references and knowledge
2. Align with company culture and values
3. Include recent company achievements or news if relevant
4. Maintain the original tone and structure
5. Ensure all claims are believable and relevant
      `

      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a career consultant specializing in company-specific cover letter optimization."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.6,
        max_tokens: 800
      })

      return {
        success: true,
        optimizedLetter: completion.choices[0].message.content,
        originalLetter: coverLetter
      }
    } catch (error) {
      console.error('Company optimization error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Get cover letter writing tips
  getCoverLetterTips(template = 'professional') {
    const generalTips = [
      'Keep it concise - aim for 300-400 words',
      'Address the hiring manager by name when possible',
      'Use specific examples and metrics from your experience',
      'Research the company and mention specific details',
      'End with a strong call-to-action',
      'Proofread carefully for grammar and spelling',
      'Use professional formatting and standard fonts',
      'Tailor each letter to the specific role and company'
    ]

    const templateSpecificTips = {
      professional: [
        'Use formal language and business terminology',
        'Focus on quantifiable achievements',
        'Maintain a respectful and confident tone',
        'Follow traditional business letter format'
      ],
      creative: [
        'Show personality while remaining professional',
        'Include creative achievements and projects',
        'Use engaging language and storytelling',
        'Consider unique formatting (while keeping ATS-friendly)'
      ],
      technical: [
        'Highlight specific technical skills and tools',
        'Include relevant certifications and projects',
        'Use industry-specific terminology appropriately',
        'Demonstrate problem-solving abilities'
      ],
      startup: [
        'Emphasize adaptability and growth mindset',
        'Show entrepreneurial spirit and initiative',
        'Mention experience with fast-paced environments',
        'Highlight innovative thinking and solutions'
      ]
    }

    return {
      general: generalTips,
      templateSpecific: templateSpecificTips[template] || templateSpecificTips.professional
    }
  }

  // Generate mock cover letter when OpenAI is not available
  generateMockCoverLetter(resumeData, jobDescription, template) {
    const templateConfig = this.templates[template]
    const candidateName = resumeData.personal?.name || resumeData.personalInfo?.name || 'John Doe'
    const company = this.extractCompanyName(jobDescription) || 'Your Company'
    const position = this.extractJobTitle(jobDescription) || 'the position'
    
    // Extract skills from resume data
    const skillsArray = resumeData.skills?.technical || resumeData.skills || []
    const skillsText = Array.isArray(skillsArray) ? skillsArray.slice(0, 3).join(', ') : 'various technical areas'
    
    // Extract experience
    const firstExp = resumeData.experience?.[0]
    const expDescription = firstExp?.description || 'Proven track record of success in previous roles'

    const mockCoverLetter = `Dear Hiring Manager,

I am writing to express my strong interest in ${position} at ${company}. With my background in ${resumeData.summary || 'relevant experience'}, I am confident that I would be a valuable addition to your team.

In my previous roles, I have developed strong skills in ${skillsText}, which align well with the requirements for this position. I am particularly excited about the opportunity to contribute to ${company}'s continued success.

Key highlights of my qualifications include:
• ${expDescription}
• Strong technical skills and ability to learn new technologies quickly
• Excellent communication and teamwork abilities
• Commitment to delivering high-quality results

I would welcome the opportunity to discuss how my skills and enthusiasm can contribute to ${company}. Thank you for considering my application.

Sincerely,
${candidateName}

[Note: This is a sample cover letter. For AI-generated, personalized cover letters, please add your OpenAI API key to the .env.local file.]`

    return {
      success: true,
      coverLetter: mockCoverLetter,
      template: templateConfig.name,
      sections: {
        opening: "I am writing to express my strong interest...",
        body: "In my previous roles, I have developed...",
        closing: "I would welcome the opportunity to discuss..."
      },
      metadata: {
        wordCount: mockCoverLetter.split(' ').length,
        tone: templateConfig.tone,
        generatedAt: new Date().toISOString()
      }
    }
  }

  // Helper methods for mock generation
  extractCompanyName(jobDescription) {
    const companyMatch = jobDescription.match(/(?:at|for|with)\s+([A-Z][a-zA-Z\s&]+?)(?:\s|,|\.|\n)/i)
    return companyMatch ? companyMatch[1].trim() : null
  }

  extractJobTitle(jobDescription) {
    const titleMatch = jobDescription.match(/(?:position|role|job).*?(?:for|as)\s+([a-zA-Z\s]+)/i)
    return titleMatch ? titleMatch[1].trim() : null
  }
}

export const coverLetterGenerator = new CoverLetterGenerator()
