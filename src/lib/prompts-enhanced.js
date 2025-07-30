// Enhanced AI Prompts for Indian Job Market - Production Ready
import { MODELS } from './openai'

// Advanced Resume Analysis Prompts
export const getResumeAnalysisPrompt = (resumeText, targetRole, experience = 'mid') => {
  const experienceLevels = {
    'entry': 'entry-level (0-2 years)',
    'mid': 'mid-level (3-7 years)',
    'senior': 'senior-level (8+ years)',
    'executive': 'executive/leadership (10+ years)'
  }
  
  const indianJobMarketContext = `
You are an expert resume consultant specializing in the Indian job market with deep knowledge of:
- ATS systems used by Indian companies (TCS, Infosys, Wipro, HCL, Accenture, Cognizant)
- Hiring practices of Indian startups (Flipkart, Zomato, Paytm, Ola, Swiggy)
- Government sector recruitment (UPSC, SSC, Banking)
- Multinational companies in India (Google India, Microsoft India, Amazon India)
- Indian cultural nuances in professional communication
- Regional preferences and requirements across Indian cities
`

  return `${indianJobMarketContext}

TASK: Analyze the following resume for a ${targetRole} position at ${experienceLevels[experience]} experience level.

RESUME CONTENT:
${resumeText}

TARGET ROLE: ${targetRole}
EXPERIENCE LEVEL: ${experienceLevels[experience]}

Please provide a comprehensive analysis covering these areas:

1. **ATS COMPATIBILITY SCORE** (0-100):
   - Keyword optimization for Indian ATS systems
   - Format compatibility with major Indian recruiters
   - Section organization and hierarchy
   - Skills alignment with job requirements

2. **CONTENT QUALITY ANALYSIS**:
   - Professional summary effectiveness
   - Experience descriptions with quantified achievements
   - Skills relevance and categorization
   - Education presentation for Indian market
   - Certifications and additional qualifications

3. **INDIAN MARKET ALIGNMENT**:
   - Terminology used by Indian recruiters
   - Cultural appropriateness and communication style
   - Industry-specific keywords and buzzwords
   - Geographic preferences and location advantages

4. **MISSING CRITICAL ELEMENTS**:
   - Essential keywords for the target role
   - Required skills gaps for Indian companies
   - Missing certifications or qualifications
   - Industry-specific experience gaps

5. **IMPROVEMENT RECOMMENDATIONS**:
   - Specific keyword additions with context
   - Experience enhancement suggestions
   - Skills section restructuring
   - Professional summary optimization
   - Industry-specific achievements to highlight

6. **COMPETITION ANALYSIS**:
   - How this resume compares to typical candidates in India
   - Unique selling propositions to emphasize
   - Areas where candidate stands out
   - Competitive disadvantages to address

7. **ACTIONABLE IMPROVEMENTS** (Priority ranked):
   - High Priority (must-fix issues)
   - Medium Priority (significant improvements)
   - Low Priority (polish and optimization)

Please format your response as structured JSON with scores, specific recommendations, and actionable insights for the Indian job market.`
}

// Advanced Cover Letter Generation Prompts
export const getCoverLetterPrompt = (resumeData, jobDescription, companyInfo, role) => {
  const indianCorporateCulture = `
Consider these aspects of Indian corporate culture:
- Respect for hierarchy and formal communication
- Emphasis on educational qualifications and certifications
- Value placed on technical skills and continuous learning
- Importance of cultural fit and team collaboration
- Focus on long-term career growth and stability
- Appreciation for diverse regional backgrounds
`

  return `You are an expert cover letter writer specializing in the Indian job market with deep understanding of corporate communication styles used by both Indian companies and MNCs operating in India.

${indianCorporateCulture}

TASK: Create a compelling, personalized cover letter for an Indian job application.

CANDIDATE INFORMATION:
Name: ${resumeData.personal?.name || 'Candidate'}
Email: ${resumeData.personal?.email || ''}
Phone: ${resumeData.personal?.phone || ''}
Location: ${resumeData.personal?.location || 'India'}

PROFESSIONAL BACKGROUND:
Experience: ${JSON.stringify(resumeData.experience || [])}
Education: ${JSON.stringify(resumeData.education || [])}
Skills: ${JSON.stringify(resumeData.skills || {})}
Projects: ${JSON.stringify(resumeData.projects || [])}

TARGET ROLE: ${role}

COMPANY INFORMATION:
${companyInfo || 'Please research and include relevant company information'}

JOB DESCRIPTION:
${jobDescription}

COVER LETTER REQUIREMENTS:
1. **Opening Paragraph**: Strong hook that immediately connects candidate's value to company needs
2. **Experience Alignment**: Detailed mapping of candidate's experience to job requirements
3. **Skills Demonstration**: Specific examples of how skills solve company challenges
4. **Cultural Fit**: Show understanding of company culture and Indian business environment
5. **Unique Value Proposition**: What makes this candidate stand out in the Indian market
6. **Call to Action**: Professional closing with next steps

WRITING STYLE GUIDELINES:
- Professional yet warm tone suitable for Indian corporate culture
- Balance of confidence and humility
- Specific, quantified achievements where possible
- Cultural sensitivity and appropriate formal language
- Length: 3-4 paragraphs, 300-400 words
- Include subtle references to Indian work culture understanding

Please generate a complete, ready-to-send cover letter that would impress Indian hiring managers and stand out in the competitive Indian job market.`
}

// Advanced Job Analysis Prompts
export const getJobAnalysisPrompt = (jobDescription, candidateProfile) => {
  return `You are an expert job market analyst specializing in the Indian employment landscape with comprehensive knowledge of:

- Indian job market trends and salary benchmarks
- Skill requirements across different experience levels
- Regional job market variations (Bangalore, Mumbai, Delhi, Hyderabad, Pune, Chennai)
- Industry-specific hiring patterns in India
- ATS keyword optimization for Indian companies
- Career progression paths in Indian corporate structure

TASK: Perform a comprehensive analysis of this job posting for an Indian candidate.

JOB DESCRIPTION:
${jobDescription}

CANDIDATE PROFILE:
${candidateProfile ? JSON.stringify(candidateProfile) : 'No candidate profile provided'}

Please provide analysis in these areas:

1. **JOB MARKET INTELLIGENCE**:
   - Salary range expectations for this role in major Indian cities
   - Market demand and competition level
   - Industry growth trends and future prospects
   - Remote work possibilities and hybrid models

2. **SKILLS BREAKDOWN**:
   - Must-have technical skills (with importance ranking)
   - Preferred additional skills
   - Soft skills requirements
   - Certifications that would strengthen application
   - Skills that are growing in demand for this role

3. **EXPERIENCE REQUIREMENTS**:
   - Minimum experience level analysis
   - Preferred experience range
   - Specific domain knowledge requirements
   - Leadership or management expectations

4. **COMPANY CULTURE INSIGHTS**:
   - Company size and work environment expectations
   - Growth opportunities and career progression
   - Work-life balance indicators
   - Innovation vs stability focus

5. **APPLICATION STRATEGY**:
   - Keywords to emphasize in resume/cover letter
   - Application timing recommendations
   - Portfolio or project recommendations
   - Interview preparation focus areas

6. **COMPETITIVE ANALYSIS**:
   - Typical candidate profile for this role
   - Unique angles to differentiate application
   - Common weaknesses in other applications
   - Strategies to stand out

7. **RED FLAGS & CONSIDERATIONS**:
   - Potential concerns or unclear requirements
   - Market realities vs job posting expectations
   - Negotiation leverage points
   - Questions to ask during interview

8. **MATCH ASSESSMENT** (if candidate profile provided):
   - Percentage match with requirements
   - Strengths alignment
   - Gap analysis and improvement suggestions
   - Application readiness score

Provide actionable insights that help optimize job application success in the Indian market.`
}

// Enhanced Resume Enhancement Prompts
export const getResumeEnhancementPrompt = (originalResume, analysisResults, targetRole) => {
  return `You are an expert resume optimization specialist focused on the Indian job market. Your task is to enhance a resume based on comprehensive analysis results.

ORIGINAL RESUME:
${originalResume}

ANALYSIS RESULTS:
${JSON.stringify(analysisResults)}

TARGET ROLE: ${targetRole}

ENHANCEMENT OBJECTIVES:
1. Maximize ATS compatibility for Indian recruitment systems
2. Align content with Indian corporate expectations
3. Incorporate market-relevant keywords and phrases
4. Quantify achievements with impressive metrics
5. Structure content for optimal readability
6. Emphasize skills most valued in Indian market

SPECIFIC IMPROVEMENTS TO MAKE:

**PROFESSIONAL SUMMARY ENHANCEMENT**:
- Create compelling 3-4 line summary highlighting unique value
- Include industry keywords and years of experience
- Mention specific technologies or domains relevant to Indian market
- Add quantified achievements or recognitions

**EXPERIENCE SECTION OPTIMIZATION**:
- Rewrite job descriptions with action verbs and quantified results
- Add industry-relevant keywords naturally
- Highlight achievements that matter to Indian employers
- Include team collaboration and leadership examples
- Emphasize problem-solving and innovation

**SKILLS SECTION RESTRUCTURING**:
- Categorize skills (Technical, Tools, Frameworks, Soft Skills)
- Prioritize skills most demanded in Indian job market
- Remove outdated or irrelevant technologies
- Add emerging skills relevant to the role

**EDUCATION & CERTIFICATIONS**:
- Optimize education presentation for Indian standards
- Highlight relevant certifications and training
- Include GPA if strong (>3.5) or academic honors
- Add online courses or professional development

**PROJECTS SECTION ENHANCEMENT**:
- Describe projects with business impact focus
- Include technologies used and team size
- Quantify results and learning outcomes
- Show progression of complexity and responsibility

**FORMATTING & STRUCTURE**:
- Ensure ATS-friendly formatting
- Optimize section ordering for target role
- Use appropriate keywords density
- Maintain professional visual hierarchy

Please provide the complete enhanced resume with:
1. All sections rewritten and optimized
2. Natural keyword integration
3. Quantified achievements where possible
4. Professional tone suitable for Indian corporate culture
5. ATS-optimized formatting
6. Clear value proposition throughout

The enhanced resume should be ready for immediate use in Indian job applications.`
}

// Original function for backward compatibility
export const getResumePrompt = (jobType, personalInfo, experience = [], skills = []) => {
  const basePrompt = `Create a professional resume optimized for the Indian job market for a ${jobType} position.

Personal Information:
Name: ${personalInfo.name}
Email: ${personalInfo.email}
Phone: ${personalInfo.phone || 'Not provided'}
Location: ${personalInfo.location || 'India'}
LinkedIn: ${personalInfo.linkedin || 'Not provided'}

Experience Level: ${experience.length > 0 ? 'Experienced' : 'Fresher'}
${experience.length > 0 ? `Previous Experience: ${experience.map(exp => `${exp.title} at ${exp.company}`).join(', ')}` : ''}

Skills: ${skills.length > 0 ? skills.join(', ') : 'Technical skills relevant to the role'}

Requirements:
1. Create an ATS-friendly summary that highlights relevant skills for Indian companies
2. Generate 3-4 relevant work experience entries (if fresher, create internship/project experiences)
3. Suggest 15-20 technical and soft skills relevant to ${jobType} in India
4. Create 2-3 project descriptions that showcase problem-solving abilities
5. Add 3-4 achievements with quantifiable results
6. Include relevant certifications or courses for Indian job market

Please provide the response in this JSON format:
{
  "summary": "Professional summary text...",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "duration": "Start Date - End Date",
      "description": "Detailed description with bullet points"
    }
  ],
  "skills": ["Skill1", "Skill2", ...],
  "projects": [
    {
      "title": "Project Name",
      "description": "Project description with technologies used",
      "technologies": ["Tech1", "Tech2"]
    }
  ],
  "achievements": [
    "Achievement with quantifiable result",
    ...
  ],
  "certifications": [
    "Relevant certification for the role"
  ]
}`

  return getJobSpecificPrompt(jobType) + basePrompt
}

const getJobSpecificPrompt = (jobType) => {
  const jobPrompts = {
    'software-engineer': `
Focus on:
- Modern programming languages (Java, Python, JavaScript, React, Node.js)
- Database technologies (MySQL, MongoDB, PostgreSQL)
- Cloud platforms (AWS, Azure, Google Cloud)
- DevOps tools (Git, Docker, Jenkins)
- Agile methodologies and software development lifecycle
- Problem-solving and algorithmic thinking
- Experience with Indian IT companies like TCS, Infosys, Wipro, HCL, Cognizant
- Relevant projects like web applications, mobile apps, or system design
`,

    'data-scientist': `
Focus on:
- Programming languages (Python, R, SQL)
- Machine learning frameworks (Scikit-learn, TensorFlow, PyTorch)
- Data visualization tools (Tableau, Power BI, Matplotlib)
- Statistical analysis and hypothesis testing
- Big data technologies (Hadoop, Spark)
- Database management and data warehousing
- Business intelligence and analytics
- Projects involving data analysis, predictive modeling, or business insights
`,

    'business-analyst': `
Focus on:
- Requirements gathering and documentation
- Process improvement and optimization
- Stakeholder management and communication
- Data analysis and reporting tools (Excel, SQL, Power BI)
- Project management methodologies (Agile, Scrum)
- Business process modeling (BPMN, flowcharts)
- Financial analysis and budgeting
- Experience with ERP systems and business applications
`,

    'government': `
Focus on:
- Public administration and policy knowledge
- Research and analytical skills
- Report writing and documentation
- Regulatory compliance and procedures
- Public speaking and presentation skills
- Knowledge of government schemes and programs
- Computer literacy (MS Office, basic IT skills)
- Language skills (Hindi, English, regional languages)
- Commitment to public service and integrity
`,

    'banking': `
Focus on:
- Banking operations and financial services
- Customer relationship management
- Risk assessment and credit analysis
- Regulatory compliance (RBI guidelines, KYC, AML)
- Financial analysis and reporting
- Core banking systems and fintech knowledge
- Sales and business development
- Investment and wealth management
- Insurance products and services
`,

    'marketing': `
Focus on:
- Digital marketing strategies (SEO, SEM, social media)
- Content creation and copywriting
- Market research and consumer behavior analysis
- Brand management and positioning
- Campaign planning and execution
- Analytics tools (Google Analytics, Facebook Insights)
- Email marketing and automation
- Lead generation and conversion optimization
`,

    'hr': `
Focus on:
- Talent acquisition and recruitment strategies
- Employee relations and engagement
- Performance management systems
- Training and development programs
- HR policies and compliance
- Payroll and benefits administration
- Organizational development and change management
- HRIS systems and HR analytics
`,

    'sales': `
Focus on:
- Sales strategy and business development
- Client relationship management (CRM systems)
- Lead generation and prospecting
- Negotiation and closing techniques
- Territory management and market expansion
- Product knowledge and solution selling
- Revenue growth and target achievement
- Customer service and retention strategies
`
  }

  return jobPrompts[jobType] || jobPrompts['software-engineer']
}

export const getJobDescriptionAnalysisPrompt = (jobDescription, resumeData) => {
  return `Analyze this job description and provide recommendations to improve resume match:

Job Description:
${jobDescription}

Current Resume Summary:
${resumeData.summary || 'Not provided'}

Current Skills:
${resumeData.skills?.join(', ') || 'Not provided'}

Current Experience:
${resumeData.experience?.map(exp => `${exp.title} at ${exp.company}: ${exp.description}`).join('\n') || 'Not provided'}

Provide analysis in this format:

1. MATCH SCORE: X/10
2. MISSING KEYWORDS: [list of important keywords from job description not in resume]
3. SKILL GAPS: [skills mentioned in job description but not in resume]
4. RECOMMENDED CHANGES:
   - Summary improvements
   - Skills to add/emphasize
   - Experience descriptions to modify
5. ATS OPTIMIZATION TIPS: [specific suggestions for this job description]

Focus on actionable recommendations that will improve ATS scoring and recruiter appeal for this specific role.`
}
