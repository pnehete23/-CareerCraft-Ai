import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

// Uses ONLY Claude AI - NO OpenAI dependencies whatsoever
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_API_KEY
const MODEL_PRIMARY = 'claude-3-5-sonnet-20241022'
const MODEL_FALLBACK = 'claude-3-haiku-20240307'

export async function POST(request) {
  const startTime = Date.now()
  
  try {
    console.log('🚀 FRIDAY PRODUCTION: Starting bulletproof LaTeX generation...')
    console.log('🧠 FRIDAY: Using Claude AI (Anthropic) - NO OpenAI dependencies')

    // Validate Claude API Key
    if (!CLAUDE_API_KEY) {
      console.error('❌ FRIDAY: Claude API key not configured')
      return NextResponse.json({
        success: false,
        error: 'Claude API key not configured. Please add CLAUDE_API_KEY or ANTHROPIC_API_KEY to environment variables.',
        code: 'CLAUDE_NOT_CONFIGURED',
        details: 'The Claude AI service requires an API key to generate LaTeX resumes. Please check your environment configuration.'
      }, { status: 503 })
    }

    // Initialize Claude client
    const claude = new Anthropic({
      apiKey: CLAUDE_API_KEY,
      maxRetries: 3,
      timeout: 90000
    })

    // Parse request data
    const requestData = await request.json()
    console.log('📋 FRIDAY: Processing request data...')

    // Extract and validate data
    const {
      resumeData,
      jobDescription = '',
      template = 'modern',
      enhancementLevel = 'professional',
      uploadedResumeText = '',
      useAIExtraction = false,
      targetRole = '',
      targetIndustry = '',
      experienceLevel = 'mid',
      fontSize = 'adjustable',
      pageFit = 'single-page',
      optimization = 'ats-friendly'
    } = requestData

    // Validate required data
    if (!resumeData?.personalInfo?.name && !jobDescription && !uploadedResumeText) {
      return NextResponse.json({
        success: false,
        error: 'Either resume data with name, job description, or uploaded resume text is required',
        code: 'MISSING_REQUIRED_DATA'
      }, { status: 400 })
    }

    console.log('✅ FRIDAY: Input validation passed')
    console.log('📝 FRIDAY: Generating professional LaTeX with Claude AI...')

    // Build system prompt with Jake Ryan template
    const systemPrompt = `You are FRIDAY, Tony Stark's advanced AI assistant, specialized in creating exceptional LaTeX resumes using the EXACT Jake Ryan template format. You must generate production-quality, ATS-optimized LaTeX code that follows the provided template structure precisely.

You must use EXACTLY this template structure:

\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

\\pdfgentounicode=1

\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1 \\vspace{-2pt}}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.97\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & #2 \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubSubheading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\textit{\\small#1} & \\textit{\\small #2} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\small#1 & #2 \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubItem}[1]{\\resumeItem{#1}\\vspace{-4pt}}
\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}
\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

CRITICAL: Use EXACTLY this format for experience entries:
\\resumeSubheading
  {Job Title}{Date Range}
  {Company Name}{Location}
  \\resumeItemListStart
    \\resumeItem{Achievement with quantified results}
    \\resumeItem{Another achievement with metrics}
  \\resumeItemListEnd

SECTION ORDER (MANDATORY):
1. Header (centered name and contact info)
2. Education 
3. Experience
4. Projects
5. Technical Skills

CONTACT HEADER FORMAT (EXACT):
\\begin{center}
    \\textbf{\\Huge \\scshape [Name]} \\\\ \\vspace{1pt}
    \\small [Phone] $|$ \\href{mailto:[email]}{\\underline{[email]}} $|$ 
    \\href{[linkedin]}{\\underline{[linkedin]}} $|$
    \\href{[github]}{\\underline{[github]}}
\\end{center}

MANDATORY REQUIREMENTS:
1. Use EXACTLY the Jake Ryan template structure provided above
2. Replace placeholder content with user's actual data
3. Maintain exact formatting, spacing, and command structure
4. Generate quantified achievements with specific metrics
5. Ensure ATS-friendly formatting with standard section headers
6. Use proper date formats: "Month Year -- Month Year" or "Month Year -- Present"
7. Include relevant keywords naturally in content
8. Fill the page: generate sufficient content to reasonably fill a single page at 11pt while avoiding fluff. Prefer adding relevant projects and concise, metric-driven bullets.

Return ONLY the complete, compilable LaTeX code using the EXACT Jake Ryan template structure. No explanations, no markdown formatting, just pure LaTeX code that follows the template precisely.`

    let userPrompt = `Generate LaTeX resume using the EXACT Jake Ryan template format provided in the system prompt. Use the user's data to populate the template while maintaining the exact structure, commands, and formatting.

**USER DATA TO POPULATE:**`

    // Add resume data if available
    if (resumeData) {
      userPrompt += `

**RESUME DATA:**
Personal Information: ${JSON.stringify(resumeData.personalInfo, null, 2)}
Professional Summary: ${resumeData.summary || 'Experienced professional'}
Work Experience: ${JSON.stringify(resumeData.experience || [], null, 2)}
Education: ${JSON.stringify(resumeData.education || [], null, 2)}
Skills: ${JSON.stringify(resumeData.skills || [], null, 2)}
Projects: ${JSON.stringify(resumeData.projects || [], null, 2)}
Achievements: ${JSON.stringify(resumeData.achievements || [], null, 2)}`
    }

    // Add uploaded resume text if available
    if (uploadedResumeText) {
      userPrompt += `

**UPLOADED RESUME CONTENT:**
${uploadedResumeText}`
    }

    // Add job description for targeting
    if (jobDescription) {
      userPrompt += `

**TARGET JOB DESCRIPTION:**
${jobDescription}

**TARGETING INSTRUCTIONS:**
- Extract key requirements and skills from job description
- Use relevant keywords naturally throughout the resume
- Highlight matching qualifications and experience
- Demonstrate alignment with role requirements`
    }

    userPrompt += `

**CRITICAL INSTRUCTIONS:**
1. Use EXACTLY the Jake Ryan template structure from the system prompt
2. Maintain all custom commands, packages, and formatting exactly as provided
3. Populate template with user's data while preserving structure
4. Follow the exact section order: Education, Experience, Projects, Technical Skills
5. Use the exact resumeSubheading format for all entries
6. Include quantified achievements with specific metrics
7. Ensure all dates follow the format: "Month Year -- Month Year" or "Month Year -- Present"
8. At minimum, include:
   - Education: 1–2 entries
   - Experience: 2–4 entries, each with 2–4 bullets
   - Projects: 1–3 entries, each with 2–3 bullets
   - Technical Skills: grouped by Languages, Technologies, Tools & Methods
9. Fill the page without exceeding a single page in 11pt by adjusting bullet counts succinctly
10. Generate ONLY the LaTeX code, no explanations

REMEMBER: The template structure is NON-NEGOTIABLE. Use it exactly as provided in the system prompt.`

    // Generate LaTeX with Claude
    let modelToUse = MODEL_PRIMARY
    let response

    try {
      console.log(`🎯 CLAUDE: Using primary model ${MODEL_PRIMARY}`)
      response = await claude.messages.create({
        model: modelToUse,
        max_tokens: 4000,
        temperature: 0.3,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }]
      })
    } catch (error) {
      if (error.status === 404 || error.message?.includes('model') || error.message?.includes('not found')) {
        console.warn(`⚠️ Primary model ${MODEL_PRIMARY} not available, trying ${MODEL_FALLBACK}`)
        modelToUse = MODEL_FALLBACK
        response = await claude.messages.create({
          model: modelToUse,
          max_tokens: 4000,
          temperature: 0.3,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }]
        })
      } else {
        throw error
      }
    }

    const aiResponseContent = Array.isArray(response.content) ? response.content.map(part => part.text || '').join('') : (response.content?.text || '')

    if (!aiResponseContent) {
      throw new Error('Claude AI did not return any content')
    }

    console.log('✅ CLAUDE: LaTeX generation completed successfully!')

    // Process and validate the generated LaTeX
    let latexCode = aiResponseContent.trim()
    
    // Remove any markdown formatting
    latexCode = latexCode.replace(/```latex\n?/g, '').replace(/```\n?/g, '').trim()

    // Validate LaTeX structure
    if (!latexCode.includes('\\documentclass')) {
      throw new Error('Generated LaTeX missing document class declaration')
    }
    if (!latexCode.includes('\\begin{document}')) {
      throw new Error('Generated LaTeX missing document begin')
    }
    if (!latexCode.includes('\\end{document}')) {
      throw new Error('Generated LaTeX missing document end')
    }

    const duration = Date.now() - startTime

    console.log(`✅ FRIDAY: LaTeX generation completed in ${duration}ms`)

    return NextResponse.json({
      success: true,
      latexCode: latexCode,
      metadata: {
        model: modelToUse,
        template: template,
        enhancementLevel: enhancementLevel,
        targetRole: targetRole || 'Professional',
        aiService: 'claude-anthropic',
        version: '3.0-jake-ryan-template',
        timestamp: new Date().toISOString(),
        duration: duration,
        features: {
          atsOptimized: true,
          jakeRyanTemplate: true,
          quantifiedAchievements: true,
          standardFormatting: true
        }
      }
    })

  } catch (error) {
    const duration = Date.now() - startTime
    console.error('❌ FRIDAY: LaTeX generation error:', error)

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to generate LaTeX code',
      code: 'LATEX_GENERATION_FAILED',
      timestamp: new Date().toISOString(),
      duration
    }, { status: 500 })
  }
}