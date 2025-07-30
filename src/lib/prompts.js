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

export const getCoverLetterPrompt = (jobTitle, companyName, personalInfo, resumeData) => {
  return `Write a professional cover letter for a ${jobTitle} position at ${companyName} for an Indian job applicant.

Personal Information:
Name: ${personalInfo.name}
Email: ${personalInfo.email}
Phone: ${personalInfo.phone || ''}
Location: ${personalInfo.location || 'India'}

Key qualifications from resume:
- Summary: ${resumeData.summary || 'Professional with relevant experience'}
- Top 5 skills: ${resumeData.skills?.slice(0, 5).join(', ') || 'Technical and analytical skills'}
- Recent experience: ${resumeData.experience?.[0]?.title || 'Relevant experience'} at ${resumeData.experience?.[0]?.company || 'Previous company'}

Requirements:
1. Address it to the hiring manager
2. Show enthusiasm for the specific role and company
3. Highlight 2-3 most relevant achievements with quantifiable results
4. Demonstrate knowledge of Indian business culture and communication style
5. Include a strong call-to-action for next steps
6. Keep it concise (3-4 paragraphs, max 300 words)
7. Use professional but warm tone suitable for Indian corporate environment

The cover letter should be specifically tailored for the Indian job market and show cultural awareness.`
}

export const getLinkedInOptimizationPrompt = (personalInfo, resumeData, targetRole) => {
  return `Optimize LinkedIn profile content for a ${targetRole} professional in the Indian job market.

Current Information:
Name: ${personalInfo.name}
Current Role: ${resumeData.experience?.[0]?.title || 'Professional'}
Skills: ${resumeData.skills?.join(', ') || 'Various skills'}
Summary: ${resumeData.summary || 'Professional summary'}

Create optimized content for:

1. Professional Headline (120 characters max):
- Include target role and key value proposition
- Add relevant keywords for Indian recruiters

2. About Section (2600 characters max):
- Compelling professional story
- Key achievements with metrics
- Relevant skills and expertise
- Call-to-action for connections

3. Skills Section:
- Top 50 skills ranked by relevance for ${targetRole} in India
- Mix of technical and soft skills
- Include emerging skills in the field

4. Experience Descriptions:
- Rewrite current role descriptions with strong action verbs
- Add quantifiable achievements and impact
- Include relevant keywords for ATS optimization

Focus on Indian job market trends and what recruiters from top Indian companies look for.`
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