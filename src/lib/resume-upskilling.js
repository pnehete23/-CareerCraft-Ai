// Resume upskilling service - Upload & enhance existing resumes
import OpenAI from 'openai'
import { PDFExtract } from 'pdf-extract'
import mammoth from 'mammoth'

// Initialize OpenAI client only if API key is available
let openai = null
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'dummy_openai_key' && process.env.OPENAI_API_KEY !== 'your_actual_openai_key_here') {
  try {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  } catch (error) {
    console.warn('Failed to initialize OpenAI client in resume-upskilling:', error.message)
  }
}

export class ResumeUpskillingService {
  constructor() {
    this.supportedFormats = ['pdf', 'docx', 'doc', 'txt']
    this.roleEnhancements = {
      'software-engineer': {
        name: 'Software Engineer',
        keywords: ['JavaScript', 'Python', 'React', 'Node.js', 'AWS', 'Docker', 'Git', 'Agile', 'API', 'Database'],
        skills: ['Full-stack development', 'System design', 'Code review', 'DevOps practices'],
        companies: ['Google', 'Microsoft', 'Amazon', 'Flipkart', 'Zomato', 'Paytm', 'BYJU\'S', 'Swiggy']
      },
      'data-scientist': {
        name: 'Data Scientist',
        keywords: ['Python', 'R', 'SQL', 'Machine Learning', 'TensorFlow', 'Pandas', 'Scikit-learn', 'Statistics'],
        skills: ['Data analysis', 'Machine learning', 'Statistical modeling', 'Data visualization'],
        companies: ['Google', 'Microsoft', 'Amazon', 'Flipkart', 'OLA', 'Uber', 'PhonePe', 'Razorpay']
      },
      'product-manager': {
        name: 'Product Manager',
        keywords: ['Product Strategy', 'Roadmap', 'Analytics', 'A/B Testing', 'User Research', 'Agile', 'KPIs'],
        skills: ['Product strategy', 'Market research', 'User experience', 'Cross-functional leadership'],
        companies: ['Google', 'Facebook', 'Amazon', 'Flipkart', 'Zomato', 'BookMyShow', 'Nykaa', 'Meesho']
      },
      'marketing-manager': {
        name: 'Marketing Manager',
        keywords: ['Digital Marketing', 'SEO', 'SEM', 'Social Media', 'Analytics', 'Campaign Management'],
        skills: ['Campaign strategy', 'Brand management', 'Digital marketing', 'Customer acquisition'],
        companies: ['Unilever', 'P&G', 'Coca-Cola', 'Flipkart', 'Amazon', 'Zomato', 'Myntra', 'BigBasket']
      },
      'business-analyst': {
        name: 'Business Analyst',
        keywords: ['Business Analysis', 'SQL', 'Excel', 'Process Improvement', 'Requirements Gathering'],
        skills: ['Business process analysis', 'Data analysis', 'Stakeholder management', 'Documentation'],
        companies: ['Deloitte', 'PwC', 'EY', 'KPMG', 'Accenture', 'TCS', 'Infosys', 'Wipro']
      },
      'frontend-developer': {
        name: 'Frontend Developer',
        keywords: ['React', 'Vue.js', 'Angular', 'JavaScript', 'HTML', 'CSS', 'TypeScript', 'Responsive Design'],
        skills: ['UI/UX implementation', 'Cross-browser compatibility', 'Performance optimization', 'Mobile-first design'],
        companies: ['Google', 'Facebook', 'Netflix', 'Flipkart', 'Zomato', 'Paytm', 'PhonePe', 'Swiggy']
      }
    }
  }

  // Extract text from uploaded resume file
  async extractResumeText(file, fileType) {
    try {
      let extractedText = ''

      switch (fileType.toLowerCase()) {
        case 'pdf':
          extractedText = await this.extractFromPDF(file)
          break
        case 'docx':
        case 'doc':
          extractedText = await this.extractFromWord(file)
          break
        case 'txt':
          extractedText = await this.extractFromText(file)
          break
        default:
          throw new Error('Unsupported file format')
      }

      return {
        success: true,
        text: extractedText,
        fileType,
        wordCount: extractedText.split(' ').length
      }
    } catch (error) {
      console.error('Text extraction error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Extract text from PDF
  async extractFromPDF(fileBuffer) {
    return new Promise((resolve, reject) => {
      const pdfExtract = new PDFExtract()
      pdfExtract.extract(fileBuffer, {}, (error, data) => {
        if (error) return reject(error)
        
        const text = data.pages
          .map(page => page.content
            .map(item => item.str)
            .join(' ')
          )
          .join('\n')
        
        resolve(text)
      })
    })
  }

  // Extract text from Word document
  async extractFromWord(fileBuffer) {
    const result = await mammoth.extractRawText({ buffer: fileBuffer })
    return result.value
  }

  // Extract text from plain text file
  async extractFromText(fileBuffer) {
    return fileBuffer.toString('utf-8')
  }

  // Parse and structure resume data from text
  async parseResumeStructure(resumeText) {
    try {
      const prompt = `
Analyze and extract structured information from the following resume text. Return a JSON object with the following structure:

{
  "personal": {
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "github": "",
    "summary": ""
  },
  "experience": [
    {
      "company": "",
      "position": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "current": false,
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "gpa": ""
    }
  ],
  "skills": {
    "programming": "",
    "frameworks": "",
    "tools": "",
    "databases": "",
    "soft": ""
  },
  "projects": [
    {
      "name": "",
      "description": "",
      "technologies": "",
      "duration": "",
      "link": ""
    }
  ],
  "achievements": {
    "awards": "",
    "certifications": "",
    "publications": "",
    "languages": ""
  }
}

Resume Text:
${resumeText}

Extract all available information and structure it properly. If information is not available, leave the field empty. For dates, use MM/YYYY format. For descriptions, include all bullet points and achievements.
      `

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert resume parser. Extract and structure resume information accurately into JSON format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })

      const structuredData = JSON.parse(completion.choices[0].message.content)

      return {
        success: true,
        data: structuredData,
        originalText: resumeText
      }
    } catch (error) {
      console.error('Resume parsing error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Analyze resume for improvement opportunities
  async analyzeResumeGaps(resumeData, targetRole) {
    try {
      const roleConfig = this.roleEnhancements[targetRole]
      if (!roleConfig) {
        throw new Error('Unsupported target role')
      }

      const prompt = `
Analyze the following resume for a ${roleConfig.name} role and identify improvement opportunities:

RESUME DATA:
${JSON.stringify(resumeData, null, 2)}

TARGET ROLE: ${roleConfig.name}
REQUIRED KEYWORDS: ${roleConfig.keywords.join(', ')}
KEY SKILLS: ${roleConfig.skills.join(', ')}
TOP COMPANIES: ${roleConfig.companies.join(', ')}

Provide a comprehensive analysis with:

1. MISSING KEYWORDS: Keywords that should be added for better ATS compatibility
2. SKILL GAPS: Technical and soft skills that need highlighting or development
3. EXPERIENCE ENHANCEMENT: How to better present existing experience
4. STRUCTURE IMPROVEMENTS: Resume format and organization suggestions
5. QUANTIFICATION OPPORTUNITIES: Where to add metrics and numbers
6. INDUSTRY ALIGNMENT: How to better align with industry standards
7. ACTION ITEMS: Specific steps to improve the resume

Provide actionable, specific recommendations for the Indian job market.
      `

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a senior career consultant specializing in resume optimization for the Indian tech and business job market."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1500
      })

      const analysis = completion.choices[0].message.content

      return {
        success: true,
        analysis,
        targetRole: roleConfig.name,
        recommendations: this.parseAnalysisRecommendations(analysis)
      }
    } catch (error) {
      console.error('Resume analysis error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Generate enhanced resume based on analysis
  async generateEnhancedResume(originalData, targetRole, improvements) {
    try {
      const roleConfig = this.roleEnhancements[targetRole]
      
      const prompt = `
Enhance the following resume for a ${roleConfig.name} position, incorporating the specified improvements:

ORIGINAL RESUME DATA:
${JSON.stringify(originalData, null, 2)}

TARGET ROLE: ${roleConfig.name}
REQUIRED KEYWORDS: ${roleConfig.keywords.join(', ')}
TARGET COMPANIES: ${roleConfig.companies.join(', ')}

IMPROVEMENTS TO IMPLEMENT:
${improvements.join('\n')}

Generate an enhanced version that:
1. Incorporates missing keywords naturally
2. Strengthens experience descriptions with metrics
3. Adds relevant skills and technologies
4. Improves overall presentation and flow
5. Maintains authenticity while optimizing for ATS
6. Follows Indian resume standards

Return the enhanced resume in the same JSON structure as the original, but with improved content.
      `

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert resume writer specializing in creating ATS-optimized resumes for the Indian job market."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.6,
        max_tokens: 2500
      })

      const enhancedData = JSON.parse(completion.choices[0].message.content)

      // Calculate improvement score
      const improvementScore = this.calculateImprovementScore(originalData, enhancedData, roleConfig)

      return {
        success: true,
        originalResume: originalData,
        enhancedResume: enhancedData,
        improvementScore,
        targetRole: roleConfig.name,
        enhancedAt: new Date().toISOString()
      }
    } catch (error) {
      console.error('Resume enhancement error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Get role-specific suggestions
  getRoleSuggestions(targetRole) {
    const roleConfig = this.roleEnhancements[targetRole]
    if (!roleConfig) return null

    return {
      role: roleConfig.name,
      requiredSkills: roleConfig.skills,
      keywordSuggestions: roleConfig.keywords,
      topCompanies: roleConfig.companies,
      tips: [
        `Highlight ${roleConfig.skills[0]} prominently in your summary`,
        `Include specific metrics and achievements in experience sections`,
        `Add relevant projects that demonstrate ${roleConfig.skills[1]}`,
        `Optimize for ATS by including industry keywords naturally`,
        `Tailor your resume for each application`
      ]
    }
  }

  // Parse analysis recommendations
  parseAnalysisRecommendations(analysisText) {
    const sections = {
      missingKeywords: [],
      skillGaps: [],
      experienceEnhancements: [],
      structureImprovements: [],
      quantificationOpportunities: [],
      actionItems: []
    }

    // Basic parsing logic - can be enhanced with more sophisticated NLP
    const lines = analysisText.split('\n').filter(line => line.trim())
    let currentSection = ''

    lines.forEach(line => {
      const lowerLine = line.toLowerCase()
      
      if (lowerLine.includes('missing keywords')) {
        currentSection = 'missingKeywords'
      } else if (lowerLine.includes('skill gaps')) {
        currentSection = 'skillGaps'
      } else if (lowerLine.includes('experience enhancement')) {
        currentSection = 'experienceEnhancements'
      } else if (lowerLine.includes('structure improvements')) {
        currentSection = 'structureImprovements'
      } else if (lowerLine.includes('quantification')) {
        currentSection = 'quantificationOpportunities'
      } else if (lowerLine.includes('action items')) {
        currentSection = 'actionItems'
      } else if (currentSection && line.trim().startsWith('-')) {
        sections[currentSection].push(line.trim().substring(1).trim())
      }
    })

    return sections
  }

  // Calculate improvement score
  calculateImprovementScore(original, enhanced, roleConfig) {
    let score = 0
    const maxScore = 100

    // Keyword density improvement
    const originalKeywords = this.countKeywords(JSON.stringify(original), roleConfig.keywords)
    const enhancedKeywords = this.countKeywords(JSON.stringify(enhanced), roleConfig.keywords)
    score += Math.min((enhancedKeywords - originalKeywords) * 2, 20)

    // Experience enhancement
    const originalExpLength = (original.experience || []).reduce((sum, exp) => sum + (exp.description || '').length, 0)
    const enhancedExpLength = (enhanced.experience || []).reduce((sum, exp) => sum + (exp.description || '').length, 0)
    if (enhancedExpLength > originalExpLength) score += 15

    // Skills improvement
    const originalSkillsCount = Object.values(original.skills || {}).filter(skill => skill).length
    const enhancedSkillsCount = Object.values(enhanced.skills || {}).filter(skill => skill).length
    score += Math.min((enhancedSkillsCount - originalSkillsCount) * 5, 20)

    // Structure improvements
    if (enhanced.personal?.summary && (!original.personal?.summary || enhanced.personal.summary.length > original.personal.summary.length)) {
      score += 15
    }

    // Projects addition
    const originalProjects = (original.projects || []).length
    const enhancedProjects = (enhanced.projects || []).length
    score += Math.min((enhancedProjects - originalProjects) * 10, 15)

    // General enhancement
    score += 15 // Base improvement score

    return Math.min(Math.max(score, 0), maxScore)
  }

  // Count keyword occurrences
  countKeywords(text, keywords) {
    const lowerText = text.toLowerCase()
    return keywords.reduce((count, keyword) => {
      return count + (lowerText.match(new RegExp(keyword.toLowerCase(), 'g')) || []).length
    }, 0)
  }

  // Get supported roles
  getSupportedRoles() {
    return Object.entries(this.roleEnhancements).map(([key, config]) => ({
      id: key,
      name: config.name,
      description: `Optimize for ${config.name} roles at top companies like ${config.companies.slice(0, 3).join(', ')}`,
      keySkills: config.skills.slice(0, 3),
      topCompanies: config.companies.slice(0, 4)
    }))
  }
}

export const resumeUpskillingService = new ResumeUpskillingService()
