// Optimized AI Prompts for Performance Enhancement
// Reduced token usage while maintaining functionality

export const PROMPT_TEMPLATES = {
  // Compact resume analysis prompt (reduced from 6000+ to ~1500 chars)
  RESUME_ANALYSIS: `Extract resume data as JSON:

RESUME: {resumeContent}
JOB: {jobDescription}

Required JSON structure:
{
  "personalInfo": {
    "name": "extracted name",
    "email": "extracted email", 
    "phone": "extracted phone",
    "location": "extracted location",
    "linkedin": "linkedin.com/in/profile",
    "github": "github.com/username"
  },
  "experience": [{
    "position": "title",
    "company": "company", 
    "startDate": "YYYY-MM",
    "endDate": "YYYY-MM or Present",
    "duration": "formatted range",
    "achievements": ["key achievement 1", "key achievement 2"]
  }],
  "education": [{
    "degree": "degree name",
    "institution": "school name",
    "graduationYear": "YYYY"
  }],
  "skills": {
    "technical": ["skill1", "skill2"],
    "soft": ["skill1", "skill2"]
  },
  "projects": [{
    "name": "project name",
    "description": "brief description",
    "technologies": ["tech1", "tech2"]
  }]
}

Return only valid JSON.`,

  // Compact skill gap analysis (reduced from 4000+ to ~800 chars)
  SKILL_GAP_ANALYSIS: `Analyze skill gaps between resume and job:

RESUME SKILLS: {resumeSkills}
JOB REQUIREMENTS: {jobRequirements}

Return JSON:
{
  "gaps": ["missing skill 1", "missing skill 2"],
  "matches": ["matching skill 1", "matching skill 2"], 
  "improvements": ["improvement 1", "improvement 2"],
  "score": 75
}`,

  // Compact LaTeX generation prompt (reduced from 3000+ to ~600 chars)
  LATEX_GENERATION: `Generate LaTeX resume for:

DATA: {resumeData}
TEMPLATE: {template}
TARGET: {jobRole}

Use template format with proper LaTeX syntax. Include:
- Header with contact info
- Professional summary
- Experience with bullet points
- Education section
- Skills section
- Projects if available

Return clean LaTeX code only.`,

  // Compact cover letter prompt (reduced from 2500+ to ~500 chars)
  COVER_LETTER: `Write professional cover letter:

APPLICANT: {personalInfo}
POSITION: {jobTitle}
COMPANY: {companyName}
EXPERIENCE: {keyExperience}

Structure:
1. Professional greeting
2. Strong opening paragraph
3. Relevant experience highlight
4. Company-specific interest
5. Professional closing

Keep to 3-4 paragraphs, professional tone.`,

  // Compact resume enhancement prompt (reduced from 5000+ to ~1200 chars)  
  RESUME_ENHANCEMENT: `Enhance resume for ATS optimization:

CURRENT: {currentResume}
TARGET_JOB: {jobDescription}

Improvements needed:
1. Add relevant keywords from job description
2. Quantify achievements with metrics
3. Strengthen bullet points with action verbs
4. Optimize for ATS parsing
5. Improve professional summary

Return enhanced resume data in same JSON structure with improvements.`,

  // Quick validation prompt for extracted data
  DATA_VALIDATION: `Validate extracted resume data:

DATA: {extractedData}

Check for:
- Missing required fields
- Invalid date formats  
- Incomplete contact info
- Logic errors

Return: {"valid": true/false, "errors": ["error1", "error2"]}`
}

// Smart model selection based on complexity
export const MODEL_SELECTION = {
  // Use faster Haiku for simple operations
  SIMPLE: 'claude-3-haiku-20240307',
  
  // Use Sonnet for complex analysis
  COMPLEX: 'claude-3-5-sonnet-20241022',
  
  // Determine model based on operation
  selectModel: (operation, dataSize) => {
    const complexOperations = ['RESUME_ANALYSIS', 'RESUME_ENHANCEMENT', 'LATEX_GENERATION']
    const isComplex = complexOperations.includes(operation)
    const isLargeData = dataSize > 2000
    
    if (isComplex || isLargeData) {
      return MODEL_SELECTION.COMPLEX
    }
    return MODEL_SELECTION.SIMPLE
  }
}

// Token optimization utilities
export const TokenOptimizer = {
  // Truncate content intelligently
  truncateContent: (content, maxLength) => {
    if (content.length <= maxLength) return content
    
    // Try to cut at sentence boundary
    const truncated = content.substring(0, maxLength)
    const lastSentence = truncated.lastIndexOf('.')
    
    if (lastSentence > maxLength * 0.8) {
      return truncated.substring(0, lastSentence + 1)
    }
    
    return truncated + '...'
  },

  // Extract key information for prompts
  extractKeyInfo: (resumeContent) => {
    const lines = resumeContent.split('\n').filter(line => line.trim())
    
    // Extract contact info (usually in first 10 lines)
    const contactSection = lines.slice(0, 10).join('\n')
    
    // Extract experience section (look for job titles and companies)
    const experienceLines = lines.filter(line => 
      /\b(experience|work|employment|position|role)\b/i.test(line) ||
      /\b(manager|engineer|developer|analyst|specialist)\b/i.test(line) ||
      /\b(company|corp|inc|ltd|pvt)\b/i.test(line)
    )
    
    // Extract skills section
    const skillsLines = lines.filter(line =>
      /\b(skills|technologies|tools|programming|software)\b/i.test(line)
    )
    
    // Extract education section  
    const educationLines = lines.filter(line =>
      /\b(education|degree|university|college|school)\b/i.test(line) ||
      /\b(bachelor|master|phd|b\.tech|m\.tech|mba)\b/i.test(line)
    )
    
    return {
      contact: contactSection,
      experience: experienceLines.slice(0, 10).join('\n'), // Limit experience
      skills: skillsLines.slice(0, 5).join('\n'), // Limit skills
      education: educationLines.slice(0, 5).join('\n') // Limit education
    }
  },

  // Optimize job description for analysis
  optimizeJobDescription: (jobDesc) => {
    const lines = jobDesc.split('\n').filter(line => line.trim())
    
    // Extract key sections
    const requirements = lines.filter(line =>
      /\b(require|must|should|need|prefer)\b/i.test(line) ||
      /\b(experience|skills|knowledge|background)\b/i.test(line)
    )
    
    const responsibilities = lines.filter(line =>
      /\b(responsible|duties|role|will|manage|develop)\b/i.test(line)
    )
    
    return {
      requirements: requirements.slice(0, 8).join('\n'),
      responsibilities: responsibilities.slice(0, 5).join('\n'),
      original_length: jobDesc.length,
      optimized_length: (requirements.slice(0, 8).join('\n') + responsibilities.slice(0, 5).join('\n')).length
    }
  }
}

// Build optimized prompt with template
export function buildOptimizedPrompt(template, variables) {
  let prompt = PROMPT_TEMPLATES[template]
  
  if (!prompt) {
    throw new Error(`Unknown prompt template: ${template}`)
  }
  
  // Replace variables in template
  for (const [key, value] of Object.entries(variables)) {
    const placeholder = `{${key}}`
    
    // Apply token optimization based on key
    let optimizedValue = value
    if (key === 'resumeContent' && typeof value === 'string') {
      optimizedValue = TokenOptimizer.truncateContent(value, 3000)
    } else if (key === 'jobDescription' && typeof value === 'string') {
      const optimized = TokenOptimizer.optimizeJobDescription(value)
      optimizedValue = optimized.requirements + '\n' + optimized.responsibilities
    }
    
    prompt = prompt.replace(new RegExp(placeholder, 'g'), optimizedValue)
  }
  
  return prompt
}

// Calculate estimated token usage
export function estimateTokens(text) {
  // Rough estimation: 1 token ≈ 4 characters for English text
  return Math.ceil(text.length / 4)
}

export default {
  PROMPT_TEMPLATES,
  MODEL_SELECTION,
  TokenOptimizer,
  buildOptimizedPrompt,
  estimateTokens
}