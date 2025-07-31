import { NextResponse } from 'next/server'
import { openai } from '@/lib/openai'
import { getResumePrompt } from '@/lib/prompts'

export async function POST(request) {
  try {
    const body = await request.json()
    const { personalInfo, jobType, experience, skills } = body

    // Validate required fields
    if (!personalInfo?.name || !jobType) {
      return NextResponse.json(
        { error: 'Missing required fields: name and jobType' },
        { status: 400 }
      )
    }

    // Get the appropriate prompt for Indian job market
    const prompt = getResumePrompt(jobType, personalInfo, experience, skills)

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are an expert resume writer specialized in the Indian job market. You understand:
          - ATS optimization for Indian companies like TCS, Infosys, Wipro, HCL
          - Cultural nuances and expectations
          - Technical skills relevant to Indian IT industry
          - Government job requirements
          - Banking sector preferences
          - Startup ecosystem expectations
          
          Always provide structured, professional content that will pass ATS screening.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1500
    })

    const generatedContent = completion.choices[0].message.content

    // Parse the AI response into structured data
    const resumeData = parseAIResponse(generatedContent, personalInfo, jobType)

    return NextResponse.json({
      success: true,
      resumeData,
      usage: completion.usage
    })

  } catch (error) {
    console.error('Resume generation error:', error)
    
    if (error.code === 'insufficient_quota') {
      return NextResponse.json(
        { error: 'AI service temporarily unavailable. Please try again later.' },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to generate resume content' },
      { status: 500 }
    )
  }
}

function parseAIResponse(content, personalInfo, jobType) {
  try {
    // Try to parse as JSON first
    return JSON.parse(content)
  } catch {
    // If not JSON, parse manually
    const sections = content.split('\n\n')
    
    return {
      summary: extractSection(content, 'SUMMARY', 'EXPERIENCE') || 
               generateFallbackSummary(personalInfo, jobType),
      experience: extractExperience(content) || [],
      skills: extractSkills(content) || generateFallbackSkills(jobType),
      achievements: extractAchievements(content) || [],
      projects: extractProjects(content) || []
    }
  }
}

function extractSection(content, startMarker, endMarker) {
  const startIndex = content.indexOf(startMarker)
  if (startIndex === -1) return null
  
  const endIndex = endMarker ? content.indexOf(endMarker, startIndex) : content.length
  return content.slice(startIndex + startMarker.length, endIndex).trim()
}

function extractExperience(content) {
  const experienceSection = extractSection(content, 'EXPERIENCE', 'EDUCATION')
  if (!experienceSection) return []
  
  // Parse experience entries
  const entries = experienceSection.split('\n\n').filter(entry => entry.trim())
  return entries.map(entry => {
    const lines = entry.split('\n').filter(line => line.trim())
    return {
      title: lines[0] || 'Software Developer',
      company: lines[1] || 'Technology Company',
      duration: lines[2] || '2022 - Present',
      description: lines.slice(3).join('\n') || 'Developed software solutions'
    }
  })
}

function extractSkills(content) {
  const skillsSection = extractSection(content, 'SKILLS', 'PROJECTS')
  if (!skillsSection) return []
  
  return skillsSection.split('\n')
    .filter(skill => skill.trim())
    .map(skill => skill.replace(/^[-•]\s*/, '').trim())
}

function extractAchievements(content) {
  const achievementsSection = extractSection(content, 'ACHIEVEMENTS', null)
  if (!achievementsSection) return []
  
  return achievementsSection.split('\n')
    .filter(achievement => achievement.trim())
    .map(achievement => achievement.replace(/^[-•]\s*/, '').trim())
}

function extractProjects(content) {
  const projectsSection = extractSection(content, 'PROJECTS', 'ACHIEVEMENTS')
  if (!projectsSection) return []
  
  const entries = projectsSection.split('\n\n').filter(entry => entry.trim())
  return entries.map(entry => {
    const lines = entry.split('\n').filter(line => line.trim())
    return {
      title: lines[0] || 'Project',
      description: lines.slice(1).join('\n') || 'Project description',
      technologies: []
    }
  })
}

function generateFallbackSummary(personalInfo, jobType) {
  const summaries = {
    'software-engineer': `Passionate Software Engineer with strong foundation in programming and problem-solving. Experienced in modern technologies and eager to contribute to innovative projects at leading Indian IT companies.`,
    'data-scientist': `Analytical Data Scientist with expertise in machine learning and statistical analysis. Skilled in Python, R, and data visualization tools. Ready to drive data-driven decisions in Indian enterprises.`,
    'business-analyst': `Detail-oriented Business Analyst with strong analytical and communication skills. Experienced in requirement gathering, process improvement, and stakeholder management.`,
    'government': `Dedicated professional with strong academic background and commitment to public service. Excellent communication skills and ability to work in diverse environments.`,
    'banking': `Finance professional with solid understanding of banking operations and customer service. Strong analytical skills and attention to detail.`
  }
  
  return summaries[jobType] || summaries['software-engineer']
}

function generateFallbackSkills(jobType) {
  const skillSets = {
    'software-engineer': [
      'Java', 'Python', 'JavaScript', 'React', 'Node.js', 'MySQL', 'MongoDB', 
      'Git', 'AWS', 'Data Structures', 'Algorithms', 'OOP'
    ],
    'data-scientist': [
      'Python', 'R', 'SQL', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn',
      'Tableau', 'Power BI', 'Statistics', 'Data Visualization', 'TensorFlow'
    ],
    'business-analyst': [
      'SQL', 'Excel', 'Power BI', 'Tableau', 'JIRA', 'Requirements Gathering',
      'Process Mapping', 'Stakeholder Management', 'Documentation', 'Agile'
    ],
    'government': [
      'MS Office', 'Research', 'Report Writing', 'Public Speaking', 'Policy Analysis',
      'Administrative Skills', 'Hindi', 'English', 'Computer Basics'
    ],
    'banking': [
      'Banking Operations', 'Financial Analysis', 'Customer Service', 'Risk Assessment',
      'Compliance', 'MS Office', 'Core Banking', 'KYC', 'Credit Analysis'
    ]
  }
  
  return skillSets[jobType] || skillSets['software-engineer']
}