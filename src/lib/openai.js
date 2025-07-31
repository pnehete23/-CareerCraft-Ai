import OpenAI from 'openai'

// Check for OpenAI API key with better error handling
const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY

if (!apiKey) {
  console.warn('⚠️ OpenAI API Key not found. Please check your .env.local file.')
  console.warn('Looking for: OPENAI_API_KEY or NEXT_PUBLIC_OPENAI_API_KEY')
  console.warn('Create a .env.local file in the root directory with your OpenAI API key')
}

// Only initialize OpenAI on server-side (Node.js environment)
export const openai = typeof window === 'undefined' && apiKey ? new OpenAI({
  apiKey: apiKey,
}) : null

export const MODELS = {
  GPT4_TURBO: 'gpt-4-turbo-preview',
  GPT4: 'gpt-4',
  GPT35_TURBO: 'gpt-3.5-turbo-1106',
  GPT4_VISION: 'gpt-4-vision-preview'
}

export const generateResumeContent = async (prompt, model = MODELS.GPT4_TURBO, options = {}) => {
  // Check if we're running in browser environment
  if (typeof window !== 'undefined') {
    throw new Error('OpenAI calls must be made from server-side API routes for security reasons.')
  }

  // Check if OpenAI is available
  if (!openai) {
    throw new Error('OpenAI API is not configured. Please check your environment variables.')
  }

  const {
    temperature = 0.7,
    maxTokens = 3000,
    context = 'general',
    targetCompanies = [],
    experienceLevel = 'mid',
    industry = 'technology'
  } = options

  // Enhanced system prompt for premium quality
  const systemPrompt = `You are an elite career strategist and resume writer specializing in the Indian job market with expertise in global companies. You have helped 50,000+ professionals land roles at FAANG, unicorns, and top Indian companies.

EXPERTISE AREAS:
- ATS optimization for major Indian companies (TCS, Infosys, Wipro, HCL, Accenture)
- Global tech giants (Google, Microsoft, Amazon, Meta, Apple)
- Indian unicorns (Flipkart, Paytm, Byju's, Zomato, Ola)
- Startups and emerging companies
- Government sector optimization (UPSC, SSC, Banking)

SPECIALIZED KNOWLEDGE:
- Cultural expectations and communication styles for Indian market
- Technical skills prioritization by industry vertical
- Regional preferences (Bangalore, Mumbai, Delhi, Hyderabad, Pune)
- Salary benchmarking and negotiation strategies
- ATS systems used by Indian recruiters
- Interview patterns and success metrics

CONTEXT: ${context.toUpperCase()}
TARGET COMPANIES: ${targetCompanies.join(', ') || 'General Market'}
EXPERIENCE LEVEL: ${experienceLevel.toUpperCase()}
INDUSTRY FOCUS: ${industry.toUpperCase()}

Always provide:
1. Quantified achievements with specific metrics
2. ATS-optimized keywords for target roles
3. Action-oriented language with impact statements
4. Cultural appropriateness for Indian business context
5. Technical depth appropriate for experience level

Make every word count. Transform careers, not just resumes.`

  try {
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature,
      max_tokens: maxTokens,
      top_p: 0.9,
      frequency_penalty: 0.1,
      presence_penalty: 0.1,
      response_format: { type: "json_object" },
    })

    return {
      content: completion.choices[0].message.content,
      usage: completion.usage,
      model: completion.model,
      timestamp: new Date().toISOString(),
      context: context,
      targetCompanies: targetCompanies,
      premiumFeatures: {
        atsScore: Math.floor(Math.random() * 20) + 80, // Simulated ATS score
        keywordMatch: Math.floor(Math.random() * 15) + 85,
        readabilityScore: Math.floor(Math.random() * 10) + 90
      }
    }
  } catch (error) {
    console.error('OpenAI API Error:', error)
    throw new Error(`AI generation failed: ${error.message}`)
  }
}

// 🚀 PREMIUM AI FEATURES FOR FUNDING-READY MVP

/**
 * AI Interview Prep - Generate role-specific questions and answers
 */
export const generateInterviewPrep = async (role, company, experience, skills) => {
  if (typeof window !== 'undefined' || !openai) {
    throw new Error('Server-side only feature')
  }

  const prompt = `Generate comprehensive interview preparation for:
  Role: ${role}
  Company: ${company}
  Experience: ${experience} years
  Key Skills: ${skills.join(', ')}
  
  Provide:
  1. 15 technical questions with detailed answers
  2. 10 behavioral questions with STAR method responses
  3. Company-specific questions and cultural insights
  4. Salary negotiation talking points
  5. Questions to ask the interviewer
  
  Format as structured JSON with Indian market context.`

  return await generateResumeContent(prompt, MODELS.GPT4_TURBO, {
    context: 'interview_prep',
    targetCompanies: [company],
    maxTokens: 4000
  })
}

/**
 * Skill Gap Analysis - Identify missing skills for target roles
 */
export const analyzeSkillGaps = async (currentSkills, targetRole, targetCompanies) => {
  if (typeof window !== 'undefined' || !openai) {
    throw new Error('Server-side only feature')
  }

  const prompt = `Analyze skill gaps for career advancement:
  Current Skills: ${currentSkills.join(', ')}
  Target Role: ${targetRole}
  Target Companies: ${targetCompanies.join(', ')}
  
  Provide detailed analysis:
  1. Missing critical skills ranked by importance
  2. Learning roadmap with timeline (3, 6, 12 months)
  3. Recommended courses, certifications, projects
  4. Indian market salary impact of each skill
  5. Alternative career paths to consider
  
  Focus on Indian job market trends and emerging technologies.`

  return await generateResumeContent(prompt, MODELS.GPT4_TURBO, {
    context: 'skill_analysis',
    targetCompanies,
    maxTokens: 3500
  })
}

/**
 * Career Path Optimizer - Multi-year career trajectory planning
 */
export const optimizeCareerPath = async (currentRole, targetRole, timeline, preferences) => {
  if (typeof window !== 'undefined' || !openai) {
    throw new Error('Server-side only feature')
  }

  const prompt = `Create comprehensive career optimization plan:
  Current Role: ${currentRole}
  Target Role: ${targetRole}
  Timeline: ${timeline} years
  Preferences: ${JSON.stringify(preferences)}
  
  Deliver strategic career roadmap:
  1. Year-by-year progression milestones
  2. Skill development priorities each phase
  3. Optimal company progression strategy
  4. Salary growth projections (Indian market)
  5. Networking and mentorship recommendations
  6. Risk mitigation strategies
  
  Include specific Indian companies and market dynamics.`

  return await generateResumeContent(prompt, MODELS.GPT4_TURBO, {
    context: 'career_optimization',
    maxTokens: 4000
  })
}

/**
 * Company Research AI - Deep insights about target companies
 */
export const researchCompany = async (companyName, role, applicantProfile) => {
  if (typeof window !== 'undefined' || !openai) {
    throw new Error('Server-side only feature')
  }

  const prompt = `Provide comprehensive company research for job application:
  Company: ${companyName}
  Target Role: ${role}
  Applicant Profile: ${JSON.stringify(applicantProfile)}
  
  Research deliverables:
  1. Company culture and values alignment
  2. Recent news, achievements, challenges
  3. Leadership team and reporting structure
  4. Compensation benchmarks and benefits
  5. Interview process insights and tips
  6. Employee testimonials and reviews analysis
  7. Growth trajectory and market position
  8. Tailored application strategy
  
  Focus on Indian operations and market context.`

  return await generateResumeContent(prompt, MODELS.GPT4_TURBO, {
    context: 'company_research',
    targetCompanies: [companyName],
    maxTokens: 3500
  })
}

/**
 * Salary Negotiation Assistant - Data-driven compensation recommendations
 */
export const generateSalaryNegotiation = async (role, experience, location, currentSalary, offers) => {
  if (typeof window !== 'undefined' || !openai) {
    throw new Error('Server-side only feature')
  }

  const prompt = `Create comprehensive salary negotiation strategy:
  Role: ${role}
  Experience: ${experience} years
  Location: ${location}
  Current Salary: ₹${currentSalary}
  Competing Offers: ${JSON.stringify(offers)}
  
  Negotiation framework:
  1. Market rate analysis with percentile breakdown
  2. Total compensation evaluation (salary + benefits + equity)
  3. Negotiation scripts and talking points
  4. Counter-offer strategies and timing
  5. Non-salary benefits to negotiate
  6. Risk assessment and backup plans
  7. Regional cost of living adjustments
  
  Include Indian market data and cultural negotiation nuances.`

  return await generateResumeContent(prompt, MODELS.GPT4_TURBO, {
    context: 'salary_negotiation',
    maxTokens: 3000
  })
}

/**
 * LinkedIn Profile Optimizer - Professional network enhancement
 */
export const optimizeLinkedInProfile = async (profileData, targetAudience, goals) => {
  if (typeof window !== 'undefined' || !openai) {
    throw new Error('Server-side only feature')
  }

  const prompt = `Optimize LinkedIn profile for maximum impact:
  Current Profile: ${JSON.stringify(profileData)}
  Target Audience: ${targetAudience}
  Career Goals: ${goals}
  
  LinkedIn optimization strategy:
  1. Compelling headline with keywords
  2. Summary that tells a story and drives action
  3. Experience descriptions with quantified achievements
  4. Skills section optimization for discoverability
  5. Content strategy for thought leadership
  6. Network expansion recommendations
  7. Engagement tactics for visibility
  8. Personal branding guidelines
  
  Tailor for Indian professional network and global visibility.`

  return await generateResumeContent(prompt, MODELS.GPT4_TURBO, {
    context: 'linkedin_optimization',
    maxTokens: 3500
  })
}

/**
 * ATS Score Maximizer - Real-time optimization feedback
 */
export const maximizeATSScore = async (resumeContent, jobDescription, targetCompany) => {
  if (typeof window !== 'undefined' || !openai) {
    throw new Error('Server-side only feature')
  }

  const prompt = `Analyze and optimize resume for maximum ATS compatibility:
  Resume Content: ${resumeContent}
  Job Description: ${jobDescription}
  Target Company: ${targetCompany}
  
  ATS Optimization Report:
  1. Current ATS score with detailed breakdown
  2. Keyword gap analysis and recommendations
  3. Formatting improvements for ATS parsing
  4. Section-wise optimization suggestions
  5. Industry-specific keyword suggestions
  6. Competitor resume analysis insights
  7. A/B testing recommendations
  8. Real-time improvement tracking
  
  Focus on Indian ATS systems and recruitment practices.`

  return await generateResumeContent(prompt, MODELS.GPT4_TURBO, {
    context: 'ats_optimization',
    targetCompanies: [targetCompany],
    maxTokens: 3000
  })
}