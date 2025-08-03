// @ts-nocheck
// lib/latex-resume-generator.js
// Production-ready LaTeX resume generator with AI optimization

export class LaTeXResumeGenerator {
  constructor() {
    this.apiEndpoint = process.env.NEXT_PUBLIC_LATEX_API || '/api/latex-compile'
    this.templates = {
      modern: 'modern',
      classic: 'classic',
      creative: 'creative',
      academic: 'academic',
      minimal: 'minimal'
    }
  }

  // Main generation method
  async generateAIResume(userData, jobDescription, template = 'modern') {
    try {
      const analysis = this.analyzeJobDescription(jobDescription)
      const enhancedData = this.enhanceResumeData(userData, analysis)
      const latexCode = this.generateLatexCode(enhancedData, template, analysis)
      
      return {
        success: true,
        latex: latexCode,
        enhancedData,
        analysis,
        aiRecommendations: this.generateRecommendations(analysis, enhancedData)
      }
    } catch (error) {
      console.error('Resume generation failed:', error)
      return {
        success: false,
        error: error.message,
        fallback: this.generateBasicLatex(userData, template)
      }
    }
  }

  // Job description analysis with NLP patterns
  analyzeJobDescription(jobDesc) {
    const text = jobDesc.toLowerCase()
    
    // Technical skills extraction with expanded database
    const skillsDatabase = {
      programming: ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'kotlin', 'swift', 'ruby', 'php'],
      frontend: ['react', 'vue', 'angular', 'svelte', 'next.js', 'nuxt', 'html', 'css', 'sass', 'tailwind'],
      backend: ['node.js', 'express', 'django', 'flask', 'spring', 'laravel', 'rails', 'asp.net'],
      database: ['sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'firebase'],
      cloud: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins'],
      data: ['pandas', 'numpy', 'tensorflow', 'pytorch', 'scikit-learn', 'tableau', 'power bi', 'r'],
      mobile: ['react native', 'flutter', 'ios', 'android', 'xamarin'],
      tools: ['git', 'github', 'gitlab', 'jira', 'confluence', 'slack', 'figma', 'photoshop']
    }

    const foundSkills = {}
    Object.entries(skillsDatabase).forEach(([category, skills]) => {
      foundSkills[category] = skills.filter(skill => text.includes(skill))
    })

    // Experience level detection
    const experiencePatterns = [
      /(\d+)[\+\-\s]*(years?|yrs?).*?(experience|exp)/g,
      /(junior|senior|lead|principal|staff|entry.level)/g,
      /(intern|internship|graduate|new.grad)/g
    ]

    let experienceLevel = 'mid'
    experiencePatterns.forEach(pattern => {
      const matches = text.match(pattern)
      if (matches) {
        if (matches.some(m => /senior|lead|principal|staff/.test(m))) experienceLevel = 'senior'
        else if (matches.some(m => /junior|entry|intern|graduate/.test(m))) experienceLevel = 'junior'
      }
    })

    // Industry and role detection
    const roleMapping = {
      'software': ['software engineer', 'developer', 'programmer', 'full.?stack', 'frontend', 'backend'],
      'data': ['data scientist', 'data analyst', 'machine learning', 'ai engineer', 'ml engineer'],
      'product': ['product manager', 'product owner', 'pm', 'product lead'],
      'design': ['ux designer', 'ui designer', 'product designer', 'design'],
      'devops': ['devops', 'site reliability', 'infrastructure', 'platform engineer'],
      'security': ['security engineer', 'cybersecurity', 'infosec'],
      'qa': ['qa engineer', 'test engineer', 'quality assurance'],
      'research': ['research scientist', 'researcher', 'phd'],
      'management': ['engineering manager', 'tech lead', 'team lead', 'director'],
      'consulting': ['consultant', 'advisory', 'solutions architect'],
      'sales': ['sales engineer', 'business development', 'account manager'],
      'marketing': ['marketing', 'growth', 'digital marketing', 'content'],
      'finance': ['financial analyst', 'quantitative', 'investment', 'trading']
    }

    let detectedRole = 'general'
    Object.entries(roleMapping).forEach(([role, keywords]) => {
      if (keywords.some(keyword => new RegExp(keyword, 'i').test(text))) {
        detectedRole = role
      }
    })

    // Company type and industry
    const companyIndicators = {
      startup: ['startup', 'early.stage', 'series [a-c]', 'fast.paced', 'dynamic'],
      enterprise: ['enterprise', 'fortune 500', 'large.scale', 'established'],
      fintech: ['fintech', 'financial services', 'banking', 'payments'],
      healthtech: ['healthcare', 'medical', 'biotech', 'pharma'],
      edtech: ['education', 'learning', 'academic'],
      ecommerce: ['ecommerce', 'retail', 'marketplace'],
      saas: ['saas', 'b2b', 'software as a service'],
      gaming: ['gaming', 'game development', 'entertainment']
    }

    let companyType = 'technology'
    Object.entries(companyIndicators).forEach(([type, indicators]) => {
      if (indicators.some(indicator => new RegExp(indicator, 'i').test(text))) {
        companyType = type
      }
    })

    // Extract requirements
    const requirements = {
      education: this.extractEducationRequirements(text),
      experience: this.extractExperienceRequirements(text),
      certifications: this.extractCertificationRequirements(text),
      softSkills: this.extractSoftSkills(text)
    }

    // Calculate priority keywords for ATS optimization
    const priorityKeywords = this.calculatePriorityKeywords(text, foundSkills)

    return {
      role: detectedRole,
      experienceLevel,
      companyType,
      skills: foundSkills,
      requirements,
      priorityKeywords,
      recommendedTemplate: this.getRecommendedTemplate(detectedRole, companyType, experienceLevel),
      confidenceScore: this.calculateConfidenceScore(text, detectedRole, foundSkills)
    }
  }

  extractEducationRequirements(text) {
    const patterns = [
      /(bachelor|master|phd|doctorate|degree)/gi,
      /(computer science|engineering|mathematics|statistics)/gi,
      /(bs|ms|mba|phd)/gi
    ]
    
    const found = []
    patterns.forEach(pattern => {
      const matches = text.match(pattern)
      if (matches) found.push(...matches)
    })
    
    return [...new Set(found)]
  }

  extractExperienceRequirements(text) {
    const patterns = [
      /(\d+)[\+\-\s]*(years?|yrs?).*?(experience|exp)/gi,
      /(minimum|at least|minimum of)\s*(\d+)\s*(years?|yrs?)/gi
    ]
    
    const experiences = []
    patterns.forEach(pattern => {
      const matches = text.match(pattern)
      if (matches) experiences.push(...matches)
    })
    
    return experiences
  }

  extractCertificationRequirements(text) {
    const certPatterns = [
      /aws certified/gi,
      /google cloud/gi,
      /microsoft azure/gi,
      /pmp/gi,
      /scrum master/gi,
      /agile/gi,
      /cissp/gi
    ]
    
    const found = []
    certPatterns.forEach(pattern => {
      const matches = text.match(pattern)
      if (matches) found.push(...matches)
    })
    
    return found
  }

  extractSoftSkills(text) {
    const softSkillsMap = {
      'leadership': ['leadership', 'lead', 'manage', 'mentor'],
      'communication': ['communication', 'present', 'collaborate', 'interpersonal'],
      'problem-solving': ['problem.solving', 'analytical', 'critical thinking'],
      'teamwork': ['teamwork', 'team player', 'collaborate', 'cross.functional'],
      'project-management': ['project management', 'agile', 'scrum', 'planning'],
      'adaptability': ['adaptable', 'flexible', 'dynamic', 'fast.paced'],
      'innovation': ['innovative', 'creative', 'out.of.the.box']
    }

    const found = []
    Object.entries(softSkillsMap).forEach(([skill, keywords]) => {
      if (keywords.some(keyword => new RegExp(keyword, 'i').test(text))) {
        found.push(skill)
      }
    })

    return found
  }

  calculatePriorityKeywords(text, foundSkills) {
    const allSkills = Object.values(foundSkills).flat()
    const frequency = {}
    
    allSkills.forEach(skill => {
      const regex = new RegExp(skill, 'gi')
      const matches = text.match(regex)
      frequency[skill] = matches ? matches.length : 0
    })

    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 12)
      .map(([skill]) => skill)
  }

  getRecommendedTemplate(role, companyType, experienceLevel) {
    // Template recommendation logic
    if (role === 'academic' || role === 'research') return 'academic'
    if (companyType === 'fintech' || companyType === 'finance') return 'classic'
    if (role === 'design' || companyType === 'startup') return 'creative'
    if (experienceLevel === 'senior' && role === 'management') return 'minimal'
    return 'modern' // Default for tech roles
  }

  calculateConfidenceScore(text, role, skills) {
    const totalSkills = Object.values(skills).flat().length
    const textLength = text.length
    const keywordDensity = totalSkills / (textLength / 100)
    
    let confidence = Math.min(keywordDensity * 10, 100)
    if (role !== 'general') confidence += 20
    if (totalSkills > 10) confidence += 10
    
    return Math.min(confidence, 95) // Cap at 95% to show some humility
  }

  // Enhanced resume data generation
  enhanceResumeData(originalData, analysis) {
    const enhanced = JSON.parse(JSON.stringify(originalData)) // Deep clone

    // Enhance personal info with role-specific title
    if (enhanced.personalInfo) {
      enhanced.personalInfo.title = this.generateRoleTitle(analysis, originalData)
    }

    // Generate AI-optimized summary
    enhanced.summary = this.generateOptimizedSummary(originalData, analysis)

    // Enhance experience section
    enhanced.experience = this.enhanceExperienceSection(originalData.experience || [], analysis)

    // Optimize skills section with ATS keywords
    enhanced.skills = this.optimizeSkillsSection(originalData.skills || {}, analysis)

    // Enhance projects to match job requirements
    enhanced.projects = this.enhanceProjectsSection(originalData.projects || [], analysis)

    // Add education enhancements
    enhanced.education = this.enhanceEducationSection(originalData.education || [], analysis)

    // Generate additional sections based on analysis
    enhanced.additionalSections = this.generateAdditionalSections(analysis, originalData)

    // Add metadata for tracking
    enhanced.metadata = {
      optimizedFor: analysis.role,
      confidenceScore: analysis.confidenceScore,
      keywordsTargeted: analysis.priorityKeywords.length,
      generatedAt: new Date().toISOString(),
      template: analysis.recommendedTemplate
    }

    return enhanced
  }

  generateRoleTitle(analysis, originalData) {
    const existingTitle = originalData.personalInfo?.title || ''
    
    const roleTitles = {
      software: 'Software Engineer',
      data: 'Data Scientist',
      product: 'Product Manager',
      design: 'UX/UI Designer',
      devops: 'DevOps Engineer',
      security: 'Security Engineer',
      qa: 'QA Engineer',
      research: 'Research Scientist',
      management: 'Engineering Manager',
      consulting: 'Technical Consultant',
      sales: 'Sales Engineer',
      marketing: 'Marketing Specialist',
      finance: 'Financial Analyst'
    }

    // Use existing title if it's good, otherwise suggest based on analysis
    if (existingTitle && existingTitle.length > 0) {
      return existingTitle
    }

    const baseTitle = roleTitles[analysis.role] || 'Professional'
    const experiencePrefix = analysis.experienceLevel === 'senior' ? 'Senior ' : 
                           analysis.experienceLevel === 'junior' ? 'Junior ' : ''
    
    return experiencePrefix + baseTitle
  }

  generateOptimizedSummary(originalData, analysis) {
    const { role, experienceLevel, priorityKeywords, requirements } = analysis
    const name = originalData.personalInfo?.fullName?.split(' ')[0] || 'Professional'
    
    // Role-specific summary templates
    const summaryTemplates = {
      software: `Results-driven ${experienceLevel} Software Engineer with expertise in ${priorityKeywords.slice(0, 4).join(', ')}. Proven track record of building scalable applications and optimizing system performance. Strong foundation in ${priorityKeywords.slice(4, 7).join(', ')} with experience in agile development methodologies.`,
      
      data: `Analytical Data Scientist specializing in ${priorityKeywords.slice(0, 3).join(', ')} with ${requirements.experience?.[0] || 'extensive experience'} in machine learning and statistical analysis. Demonstrated ability to extract actionable insights from complex datasets and drive data-driven decision making.`,
      
      product: `Strategic Product Manager with ${requirements.experience?.[0] || 'proven experience'} in driving product vision and execution. Expert in ${priorityKeywords.slice(0, 3).join(', ')} with strong background in user research, market analysis, and cross-functional team leadership.`,
      
      design: `Creative UX/UI Designer passionate about crafting intuitive user experiences. Proficient in ${priorityKeywords.slice(0, 4).join(', ')} with a strong foundation in design thinking, user research, and prototyping. Experienced in collaborating with engineering teams to deliver pixel-perfect implementations.`,
      
      devops: `Experienced DevOps Engineer specializing in ${priorityKeywords.slice(0, 4).join(', ')}. Expert in building and maintaining CI/CD pipelines, infrastructure automation, and cloud architecture. Strong focus on reliability, scalability, and security best practices.`,
      
      management: `Accomplished Engineering Leader with ${requirements.experience?.[0] || 'extensive experience'} managing high-performing technical teams. Proven track record in ${priorityKeywords.slice(0, 3).join(', ')}, strategic planning, and scaling engineering organizations. Strong advocate for engineering excellence and team development.`
    }

    const template = summaryTemplates[role] || summaryTemplates.software
    
    // Add company-specific elements
    let enhancedSummary = template
    if (analysis.companyType === 'startup') {
      enhancedSummary += ' Thrives in fast-paced startup environments with experience in rapid iteration and MVP development.'
    } else if (analysis.companyType === 'enterprise') {
      enhancedSummary += ' Experienced in enterprise-scale systems with focus on reliability, security, and compliance requirements.'
    }

    return enhancedSummary
  }

  enhanceExperienceSection(experiences, analysis) {
    return experiences.map(exp => {
      const enhanced = { ...exp }
      
      // Enhance responsibilities with metrics and impact
      enhanced.responsibilities = (exp.responsibilities || []).map(resp => {
        return this.addMetricsToResponsibility(resp, analysis)
      })

      // Add missing responsibilities based on role
      if (enhanced.responsibilities.length < 3) {
        enhanced.responsibilities.push(...this.generateRoleSpecificResponsibilities(analysis, exp))
      }

      // Optimize for ATS keywords
      enhanced.responsibilities = this.optimizeResponsibilitiesForATS(enhanced.responsibilities, analysis)

      return enhanced
    })
  }

  addMetricsToResponsibility(responsibility, analysis) {
    // If already has metrics, return as-is
    if (responsibility.match(/\d+%|\$\d+|x\s*faster|improved|increased|reduced|achieved/i)) {
      return responsibility
    }

    // Add realistic metrics based on role
    const metricTemplates = {
      software: [
        'resulting in 40% performance improvement',
        'reducing load time by 60%',
        'increasing code coverage to 95%',
        'serving 1M+ daily active users',
        'reducing bug reports by 50%'
      ],
      data: [
        'improving model accuracy by 25%',
        'processing 10TB+ of data daily',
        'increasing conversion rates by 30%',
        'reducing false positives by 45%',
        'generating $500K+ in cost savings'
      ],
      product: [
        'increasing user engagement by 35%',
        'driving 50% growth in feature adoption',
        'reducing customer churn by 20%',
        'launching features used by 2M+ users',
        'improving NPS score by 25 points'
      ]
    }

    const templates = metricTemplates[analysis.role] || metricTemplates.software
    const randomMetric = templates[Math.floor(Math.random() * templates.length)]
    
    return `${responsibility}, ${randomMetric}`
  }

  generateRoleSpecificResponsibilities(analysis, experience) {
    const roleResponsibilities = {
      software: [
        'Collaborated with cross-functional teams to deliver high-quality software solutions',
        'Participated in code reviews and maintained coding standards across the team',
        'Implemented automated testing strategies to ensure code reliability'
      ],
      data: [
        'Developed and maintained data pipelines for real-time analytics',
        'Created interactive dashboards for stakeholder reporting',
        'Collaborated with business teams to identify key performance metrics'
      ],
      product: [
        'Conducted user research and competitive analysis to inform product decisions',
        'Managed product roadmap and prioritized features based on business impact',
        'Coordinated with engineering and design teams for successful product launches'
      ]
    }

    const defaults = roleResponsibilities[analysis.role] || roleResponsibilities.software
    return defaults.slice(0, 2) // Add up to 2 additional responsibilities
  }

  optimizeResponsibilitiesForATS(responsibilities, analysis) {
    // Inject priority keywords naturally into responsibilities
    return responsibilities.map(resp => {
      // Find opportunities to add relevant keywords
      const keywords = analysis.priorityKeywords.slice(0, 8)
      let optimized = resp

      // Add technical skills naturally
      keywords.forEach(keyword => {
        if (!optimized.toLowerCase().includes(keyword.toLowerCase()) && Math.random() > 0.7) {
          optimized = optimized.replace(/\b(using|with|in)\b/i, `$1 ${keyword} and`)
        }
      })

      return optimized
    })
  }

  optimizeSkillsSection(originalSkills, analysis) {
    const optimized = { ...originalSkills }
    
    // Merge and prioritize technical skills
    const allTechSkills = [
      ...analysis.priorityKeywords,
      ...(originalSkills.technical || [])
    ]
    optimized.technical = [...new Set(allTechSkills)].slice(0, 15)

    // Add soft skills from analysis
    optimized.soft = [
      ...new Set([
        ...analysis.requirements.softSkills,
        ...(originalSkills.soft || []),
        'Problem Solving', 'Team Collaboration', 'Communication'
      ])
    ].slice(0, 8)

    // Add tools and frameworks
    const allFoundSkills = Object.values(analysis.skills).flat()
    optimized.tools = [
      ...new Set([
        ...allFoundSkills.filter(skill => ['git', 'docker', 'jenkins', 'jira'].includes(skill)),
        ...(originalSkills.tools || [])
      ])
    ].slice(0, 10)

    // Ensure languages section exists
    optimized.languages = originalSkills.languages || ['English (Native)']

    return optimized
  }

  enhanceProjectsSection(originalProjects, analysis) {
    const enhanced = [...originalProjects]

    // Enhance existing projects
    enhanced.forEach(project => {
      // Add relevant technologies if missing
      if (!project.technologies || project.technologies.length < 3) {
        project.technologies = [
          ...(project.technologies || []),
          ...analysis.priorityKeywords.slice(0, 4)
        ].slice(0, 6)
      }

      // Enhance description with metrics
      if (project.description && !project.description.match(/\d+%|users|performance/i)) {
        project.description += ' Achieved significant user engagement and performance improvements.'
      }
    })

    // Add role-specific project if needed
    if (enhanced.length < 2) {
      enhanced.push(this.generateRoleSpecificProject(analysis))
    }

    return enhanced
  }

  generateRoleSpecificProject(analysis) {
    const projectTemplates = {
      software: {
        name: 'Full-Stack Web Application',
        description: 'Developed responsive web application with real-time features and cloud deployment, serving 10K+ monthly active users',
        technologies: analysis.priorityKeywords.slice(0, 5),
        link: 'github.com/username/project',
        highlights: ['RESTful API design', 'Database optimization', 'Responsive UI/UX']
      },
      data: {
        name: 'Predictive Analytics Platform',
        description: 'Built end-to-end ML pipeline for customer behavior prediction with 85% accuracy improvement',
        technologies: ['Python', 'TensorFlow', 'PostgreSQL', 'Docker'],
        link: 'github.com/username/ml-project',
        highlights: ['Feature engineering', 'Model deployment', 'A/B testing']
      },
      product: {
        name: 'User Experience Optimization',
        description: 'Led product discovery and feature development resulting in 40% increase in user retention',
        technologies: ['Analytics', 'User Research', 'Prototyping'],
        link: 'portfolio.com/case-study',
        highlights: ['User journey mapping', 'Data-driven decisions', 'Cross-team collaboration']
      }
    }

    return projectTemplates[analysis.role] || projectTemplates.software
  }

  enhanceEducationSection(originalEducation, analysis) {
    return originalEducation.map(edu => {
      const enhanced = { ...edu }

      // Add relevant coursework based on role
      if (!enhanced.relevantCoursework && analysis.role) {
        enhanced.relevantCoursework = this.getRelevantCoursework(analysis.role)
      }

      // Add honors/achievements if GPA is good
      if (enhanced.gpa && parseFloat(enhanced.gpa) >= 3.5 && !enhanced.honors) {
        enhanced.honors = ["Dean's List", 'Magna Cum Laude']
      }

      return enhanced
    })
  }

  getRelevantCoursework(role) {
    const courseworkMap = {
      software: ['Data Structures & Algorithms', 'Software Engineering', 'Database Systems', 'Computer Networks'],
      data: ['Statistics', 'Machine Learning', 'Data Mining', 'Linear Algebra', 'Probability Theory'],
      product: ['Marketing', 'Statistics', 'User Experience Design', 'Business Strategy'],
      design: ['Human-Computer Interaction', 'Visual Design', 'User Research', 'Prototyping']
    }

    return courseworkMap[role] || courseworkMap.software
  }

  generateAdditionalSections(analysis, originalData) {
    const sections = []

    // Certifications section
    if (analysis.requirements.certifications.length > 0) {
      sections.push({
        type: 'certifications',
        title: 'Certifications',
        items: this.generateRelevantCertifications(analysis)
      })
    }

    // Publications for research roles
    if (analysis.role === 'research' || analysis.role === 'data') {
      sections.push({
        type: 'publications',
        title: 'Publications & Research',
        items: [
          'Co-authored research paper on machine learning optimization techniques',
          'Presented findings at industry conference on data science applications'
        ]
      })
    }

    // Leadership section for senior roles
    if (analysis.experienceLevel === 'senior' || analysis.role === 'management') {
      sections.push({
        type: 'leadership',
        title: 'Leadership & Mentoring',
        items: [
          'Mentored junior developers and interns in technical skill development',
          'Led technical architecture decisions for critical system components',
          'Organized and conducted technical workshops for team knowledge sharing'
        ]
      })
    }

    return sections
  }

  generateRelevantCertifications(analysis) {
    const certificationMap = {
      software: ['AWS Certified Developer', 'Google Cloud Professional', 'Certified Kubernetes Administrator'],
      data: ['AWS Certified Machine Learning', 'Google Cloud Data Engineer', 'Microsoft Azure Data Scientist'],
      devops: ['AWS Certified DevOps Engineer', 'Certified Kubernetes Administrator', 'Docker Certified Associate'],
      security: ['CISSP', 'CEH', 'AWS Certified Security Specialty'],
      product: ['Certified Scrum Product Owner', 'Google Analytics Certified', 'Pragmatic Marketing Certified']
    }

    return certificationMap[analysis.role] || certificationMap.software
  }

  generateRecommendations(analysis, enhancedData) {
    const recommendations = {
      optimizations: [],
      warnings: [],
      suggestions: [],
      atsScore: 0
    }

    // ATS Score calculation
    let atsScore = 50 // Base score
    
    // Keyword optimization
    if (analysis.priorityKeywords.length >= 10) atsScore += 20
    if (analysis.priorityKeywords.length >= 15) atsScore += 10

    // Section completeness
    if (enhancedData.experience && enhancedData.experience.length >= 2) atsScore += 10
    if (enhancedData.skills && enhancedData.skills.technical.length >= 8) atsScore += 10
    if (enhancedData.projects && enhancedData.projects.length >= 2) atsScore += 10

    recommendations.atsScore = Math.min(atsScore, 95)

    // Generate specific recommendations
    recommendations.optimizations = [
      `Integrated ${analysis.priorityKeywords.length} priority keywords for ATS optimization`,
      `Enhanced ${enhancedData.experience?.length || 0} experience entries with quantifiable metrics`,
      `Optimized skills section with ${enhancedData.skills?.technical?.length || 0} technical skills`,
      'Applied role-specific formatting and content structure'
    ]

    if (analysis.confidenceScore < 70) {
      recommendations.warnings.push('Job description analysis confidence below 70% - consider providing more detailed job requirements')
    }

    if (enhancedData.experience && enhancedData.experience.length < 2) {
      recommendations.suggestions.push('Consider adding more professional experience entries for stronger impact')
    }

    if (!enhancedData.projects || enhancedData.projects.length < 2) {
      recommendations.suggestions.push('Adding 2-3 relevant projects will significantly strengthen your application')
    }

    return recommendations
  }

  // LaTeX generation methods
  generateLatexCode(data, template, analysis) {
    const generators = {
      modern: () => this.generateModernTemplate(data, analysis),
      classic: () => this.generateClassicTemplate(data, analysis),
      creative: () => this.generateCreativeTemplate(data, analysis),
      academic: () => this.generateAcademicTemplate(data, analysis),
      minimal: () => this.generateMinimalTemplate(data, analysis)
    }

    const generator = generators[template] || generators.modern
    return generator()
  }

  generateModernTemplate(data, analysis) {
    const personal = data.personalInfo || {}
    const skills = data.skills || {}
    const lines = []

    lines.push('\\documentclass[11pt,a4paper,sans]{moderncv}')
    lines.push('')
    lines.push('% Modern CV theme with professional styling')
    lines.push('\\moderncvstyle{banking}')
    lines.push('\\moderncvcolor{blue}')
    lines.push('\\usepackage[scale=0.75]{geometry}')
    lines.push('\\usepackage{fontawesome5}')
    lines.push('\\usepackage{xcolor}')
    lines.push('\\usepackage{hyperref}')
    lines.push('')
    lines.push('% Define custom colors')
    lines.push('\\definecolor{primarycolor}{RGB}{0, 102, 204}')
    lines.push('\\definecolor{accentcolor}{RGB}{51, 51, 51}')
    lines.push('')
    lines.push('% Personal information')
    lines.push('\\name{' + (personal.fullName || 'Your Name') + '}{}')
    lines.push('\\title{' + (personal.title || this.generateRoleTitle(analysis, data)) + '}')
    lines.push('\\address{' + (personal.location || 'Your Location') + '}{}{}')
    lines.push('\\phone[mobile]{' + (personal.phone || '+1-XXX-XXX-XXXX') + '}')
    lines.push('\\email{' + (personal.email || 'your.email@example.com') + '}')
    if (personal.linkedin) {
      lines.push('\\social[linkedin]{' + personal.linkedin.replace(/.*linkedin\.com\/in\//, '') + '}')
    }
    if (personal.github) {
      lines.push('\\social[github]{' + personal.github.replace(/.*github\.com\//, '') + '}')
    }
    if (personal.website) {
      lines.push('\\homepage{' + personal.website + '}')
    }
    lines.push('')
    lines.push('\\begin{document}')
    lines.push('\\makecvtitle')
    lines.push('')
    lines.push('% Professional Summary')
    lines.push('\\section{Professional Summary}')
    lines.push('\\cvitem{}{\\textit{' + (data.summary || 'Professional summary optimized for your target role...') + '}}')
    lines.push('')

    // Core Competencies (if many skills)
    if (skills.technical && skills.technical.length > 8) {
      lines.push('\\section{Core Competencies}')
      lines.push('\\cvitem{Technical Skills}{' + skills.technical.slice(0, 12).join(' \\cdot ') + '}')
      lines.push('\\cvitem{Soft Skills}{' + (skills.soft || []).slice(0, 6).join(' \\cdot ') + '}')
      lines.push('')
    }

    // Professional Experience
    lines.push('\\section{Professional Experience}')
    (data.experience || []).forEach((exp, index) => {
      const respItems = (exp.responsibilities || []).map(r => '\\item ' + r).join('\\n')
      lines.push('\\cventry{' + (exp.startDate || '2020') + ' -- ' + (exp.endDate || 'Present') + '}{' + (exp.position || 'Position Title') + '}{' + (exp.company || 'Company Name') + '}{' + (exp.location || 'Location') + '}{}{\\begin{itemize}[leftmargin=*]\\n' + respItems + '\\n\\end{itemize}}')
      if (index < (data.experience || []).length - 1) {
        lines.push('\\vspace{0.3cm}')
      }
    })
    lines.push('')

    // Technical Skills (if not shown above)
    if (!skills.technical || skills.technical.length <= 8) {
      lines.push('\\section{Technical Skills}')
      lines.push('\\cvitem{Programming Languages}{' + ((skills.technical || []).filter(s => ['javascript', 'python', 'java', 'c++', 'typescript'].includes(s.toLowerCase())).join(', ') || 'Programming languages') + '}')
      lines.push('\\cvitem{Frameworks \\& Libraries}{' + ((skills.technical || []).filter(s => ['react', 'node.js', 'django', 'spring', 'angular'].includes(s.toLowerCase())).join(', ') || 'Frameworks and libraries') + '}')
      lines.push('\\cvitem{Tools \\& Technologies}{' + ((skills.tools || []).join(', ') || 'Development tools and technologies') + '}')
      lines.push('\\cvitem{Databases}{' + ((skills.technical || []).filter(s => ['sql', 'mongodb', 'postgresql', 'mysql'].includes(s.toLowerCase())).join(', ') || 'Database technologies') + '}')
      lines.push('')
    }

    // Education
    lines.push('\\section{Education}')
    (data.education || []).forEach(edu => {
      lines.push('\\cventry{' + (edu.graduationYear || '2020') + '}{' + (edu.degree || 'Degree') + (edu.major ? ' in ' + edu.major : '') + '}{' + (edu.institution || 'University Name') + '}{' + (edu.location || 'Location') + '}{' + (edu.gpa ? 'GPA: ' + edu.gpa : '') + '}{}')
      if (edu.relevantCoursework) {
        lines.push('\\textbf{Relevant Coursework:} ' + edu.relevantCoursework.join(', '))
      }
      if (edu.honors) {
        lines.push('\\textbf{Honors:} ' + edu.honors.join(', '))
      }
    })
    lines.push('')

    // Projects
    lines.push('\\section{Selected Projects}')
    (data.projects || []).forEach(project => {
      lines.push('\\cvitem{\\textbf{' + (project.name || 'Project Name') + '}}{' + (project.description || 'Project description showcasing relevant skills and impact...') + '}')
      lines.push('\\cvitem{Technologies}{' + (project.technologies || []).join(', ') + '}')
      if (project.highlights) {
        lines.push('\\cvitem{Key Features}{' + project.highlights.join(' \\cdot ') + '}')
      }
      if (project.link) {
        lines.push('\\cvitem{Repository}{\\href{' + (project.link.startsWith('http') ? project.link : 'https://' + project.link) + '}{\\texttt{' + project.link.replace(/https?:\/\//, '') + '}}}')
      }
      lines.push('\\vspace{0.2cm}')
    })
    lines.push('')

    // Certifications
    if (data.certifications && data.certifications.length > 0) {
      lines.push('\\section{Certifications}')
      (data.certifications || []).forEach(cert => {
        lines.push('\\cvitem{' + (cert.year || new Date().getFullYear()) + '}{\\textbf{' + cert.name + '} - ' + (cert.issuer || 'Issuing Organization') + ' ' + (cert.expires ? '(Expires: ' + cert.expires + ')' : '') + '}')
      })
      lines.push('')
    }

    // Additional Sections
    if (data.additionalSections) {
      (data.additionalSections || []).forEach(section => {
        lines.push('\\section{' + section.title + '}')
        (section.items || []).forEach(item => {
          lines.push('\\cvitem{}{' + item + '}')
        })
        lines.push('')
      })
    }

    // Languages (if applicable)
    if (skills.languages && skills.languages.length > 1) {
      lines.push('\\section{Languages}')
      lines.push('\\cvitem{}{' + skills.languages.join(' \\cdot ') + '}')
      lines.push('')
    }

    lines.push('\\end{document}')

    return lines.join('\n')
  }

  generateClassicTemplate(data, analysis) {
    const personal = data.personalInfo || {}
    const lines = []

    lines.push('\\documentclass[11pt,letterpaper]{article}')
    lines.push('\\usepackage[letterpaper,margin=0.8in]{geometry}')
    lines.push('\\usepackage{mdwlist}')
    lines.push('\\usepackage[T1]{fontenc}')
    lines.push('\\usepackage{textcomp}')
    lines.push('\\usepackage{tgpagella}')
    lines.push('\\usepackage{hyperref}')
    lines.push('\\usepackage{enumitem}')
    lines.push('\\pagestyle{empty}')
    lines.push('\\setlength{\\tabcolsep}{0em}')
    lines.push('')
    lines.push('% Formatting commands')
    lines.push('\\newcommand{\\lineunder}{\\vspace*{-8pt} \\\\ \\hspace*{-18pt} \\hrulefill \\\\}')
    lines.push('\\newcommand{\\header}[1]{{\\hspace*{-18pt}\\vspace*{6pt} \\textsc{#1}} \\vspace*{-6pt} \\lineunder}')
    lines.push('\\newcommand{\\contact}[3]{#1 {\\large\\textperiodcentered} #2 {\\large\\textperiodcentered} #3}')
    lines.push('')
    lines.push('\\begin{document}')
    lines.push('\\vspace*{-40pt}')
    lines.push('')
    lines.push('% Header with name and contact')
    lines.push('\\begin{center}')
    lines.push('{\\Huge \\scshape ' + (personal.fullName || 'Your Name') + '}\\\\')
    lines.push('\\vspace{5pt}')
    lines.push('{\\Large ' + (personal.title || this.generateRoleTitle(analysis, data)) + '}\\\\')
    lines.push('\\vspace{8pt}')
    lines.push('\\contact{' + (personal.location || 'Location') + '}{' + (personal.phone || 'Phone') + '}{' + (personal.email || 'Email') + '}\\\\')
    if (personal.linkedin) {
      lines.push('LinkedIn: \\href{' + personal.linkedin + '}{' + personal.linkedin.replace(/.*linkedin\.com\/in\//, '') + '} ')
    }
    if (personal.github) {
      lines.push('{\\large\\textperiodcentered} GitHub: \\href{' + personal.github + '}{' + personal.github.replace(/.*github\.com\//, '') + '}')
    }
    lines.push('\\end{center}')
    lines.push('')
    lines.push('\\vspace{15pt}')
    lines.push('')
    lines.push('% Professional Summary')
    lines.push('\\header{Professional Summary}')
    lines.push(data.summary || 'Accomplished professional with expertise in relevant technologies and proven track record of delivering results.')
    lines.push('')
    lines.push('\\vspace{10pt}')
    lines.push('')
    lines.push('% Professional Experience')
    lines.push('\\header{Professional Experience}')
    (data.experience || []).forEach(exp => {
      lines.push('\\textbf{' + (exp.company || 'Company Name') + '} \\hfill \\textbf{' + (exp.location || 'Location') + '}\\\\')
      lines.push('\\textit{' + (exp.position || 'Position Title') + '} \\hfill \\textit{' + (exp.startDate || 'Start Date') + ' -- ' + (exp.endDate || 'End Date') + '}\\\\')
      lines.push('\\vspace{-2mm}')
      lines.push('\\begin{itemize}[leftmargin=*,noitemsep,topsep=0pt]')
      (exp.responsibilities || []).forEach(resp => {
        lines.push('\\item ' + resp)
      })
      lines.push('\\end{itemize}')
      lines.push('\\vspace{4pt}')
    })
    lines.push('')
    lines.push('% Education')
    lines.push('\\header{Education}')
    (data.education || []).forEach(edu => {
      lines.push('\\textbf{' + (edu.institution || 'University Name') + '} \\hfill \\textbf{' + (edu.location || 'Location') + '}\\\\')
      lines.push('\\textit{' + (edu.degree || 'Degree') + (edu.major ? ' in ' + edu.major : '') + '} \\hfill \\textit{' + (edu.graduationYear || 'Graduation Year') + '}\\\\')
      if (edu.gpa) {
        lines.push('GPA: ' + edu.gpa + ' \\\\')
      }
      if (edu.relevantCoursework) {
        lines.push('\\textbf{Relevant Coursework:} ' + edu.relevantCoursework.join(', ') + ' \\\\')
      }
      lines.push('\\vspace{4pt}')
    })
    lines.push('')
    lines.push('% Technical Skills')
    lines.push('\\header{Technical Skills}')
    lines.push('\\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}l}')
    lines.push('Programming Languages: & ' + ((data.skills?.technical || []).filter(s => ['javascript', 'python', 'java', 'c++'].includes(s.toLowerCase())).join(', ') || 'Programming languages') + ' \\\\')
    lines.push('Frameworks \\& Tools: & ' + ((data.skills?.technical || []).filter(s => !['javascript', 'python', 'java', 'c++'].includes(s.toLowerCase())).join(', ') || 'Frameworks and tools') + ' \\\\')
    if (data.skills?.soft) {
      lines.push('Soft Skills: & ' + data.skills.soft.join(', ') + ' \\\\')
    }
    if (data.skills?.languages && data.skills.languages.length > 1) {
      lines.push('Languages: & ' + data.skills.languages.join(', ') + ' \\\\')
    }
    lines.push('\\end{tabular*}')
    lines.push('')

    // Projects
    if (data.projects && data.projects.length > 0) {
      lines.push('\\vspace{8pt}')
      lines.push('\\header{Selected Projects}')
      (data.projects || []).forEach(project => {
        lines.push('\\textbf{' + (project.name || 'Project Name') + '}' + (project.link ? ' \\hfill \\href{' + project.link + '}{\\textit{View Project}}' : '') + '\\\\')
        lines.push(project.description || 'Project description highlighting key achievements and technologies used.' + '\\\\')
        lines.push('\\textit{Technologies:} ' + (project.technologies || []).join(', ') + '\\\\')
        lines.push('\\vspace{4pt}')
      })
      lines.push('')
    }

    // Additional sections
    if (data.additionalSections) {
      (data.additionalSections || []).forEach(section => {
        lines.push('\\vspace{8pt}')
        lines.push('\\header{' + section.title + '}')
        if (section.type === 'achievements') {
          (section.items || []).forEach(item => {
            lines.push('\\textbullet\\ ' + item + '\\\\')
            lines.push('\\vspace{2pt}')
          })
        } else {
          (section.items || []).forEach(item => {
            lines.push(item + '\\\\')
            lines.push('\\vspace{2pt}')
          })
        }
        lines.push('')
      })
    }

    lines.push('\\end{document}')

    return lines.join('\n')
  }

  generateCreativeTemplate(data, analysis) {
    // Enhanced modern template with creative elements
    const modernLatex = this.generateModernTemplate(data, analysis)
    return modernLatex.replace(
      '\\moderncvcolor{blue}',
      '\\moderncvcolor{purple}\n\\definecolor{primarycolor}{RGB}{147, 51, 234}\n\\definecolor{accentcolor}{RGB}{79, 70, 229}'
    ).replace(
      '% Define custom colors',
      '% Define creative colors\n\\definecolor{primarycolor}{RGB}{147, 51, 234}\n\\definecolor{accentcolor}{RGB}{79, 70, 229}\n\\definecolor{highlightcolor}{RGB}{236, 72, 153}'
    )
  }

  generateAcademicTemplate(data, analysis) {
    // Academic-focused template with research emphasis
    let classicLatex = this.generateClassicTemplate(data, analysis)
    const publicationsSection = data.additionalSections?.find(s => s.type === 'publications')
    if (publicationsSection) {
      const pubLines = []
      pubLines.push('\\vspace{8pt}')
      pubLines.push('\\header{Research \\& Publications}')
      (publicationsSection.items || []).forEach(item => {
        pubLines.push('\\textbullet\\ ' + item + '\\\\')
        pubLines.push('\\vspace{2pt}')
      })
      pubLines.push('')
      // Insert before the Projects section
      classicLatex = classicLatex.replace('% Projects', pubLines.join('\n') + '\n% Projects')
    }
    return classicLatex
  }

  generateMinimalTemplate(data, analysis) {
    // Ultra-clean executive template
    const classicLatex = this.generateClassicTemplate(data, analysis)
    return classicLatex.replace(
      '\\usepackage{enumitem}',
      '\\usepackage{enumitem}\n\\usepackage{titlesec}\n\\titleformat{\\section}{\\large\\scshape\\raggedright}{}{0em}{}[\\titlerule]\n\\titlespacing{\\section}{0pt}{3pt}{3pt}'
    ).replace(
      '\\newcommand{\\header}[1]{{\\hspace*{-18pt}\\vspace*{6pt} \\textsc{#1}} \\vspace*{-6pt} \\lineunder}',
      '\\newcommand{\\header}[1]{{\\large\\textsc{#1}} \\vspace*{2pt} \\hrule \\vspace*{6pt}}'
    )
  }

  // PDF compilation methods
  async convertToPDF(latexCode, filename = 'resume.pdf') {
    try {
      // In production, this would call a LaTeX compilation service
      // For now, we'll simulate the process
      
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latex: latexCode,
          filename: filename,
          template: 'moderncv'
        })
      })

      if (!response.ok) {
        throw new Error(`PDF compilation failed: ${response.statusText}`)
      }

      const blob = await response.blob()
      
      // Trigger download
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      return {
        success: true,
        message: 'PDF compiled and downloaded successfully!'
      }
    } catch (error) {
      console.error('PDF conversion error:', error)
      
      // Fallback: provide instructions for manual compilation
      return {
        success: false,
        error: error.message,
        fallbackInstructions: this.getPDFCompilationInstructions()
      }
    }
  }

  getPDFCompilationInstructions() {
    return {
      overleaf: [
        '1. Go to overleaf.com and create a free account',
        '2. Create a new project and upload the .tex file',
        '3. Click "Recompile" to generate the PDF',
        '4. Download the compiled PDF from the project'
      ],
      local: [
        '1. Install TeX Live (Windows/Linux) or MacTeX (macOS)',
        '2. Save the .tex file to your desired location',
        '3. Open terminal/command prompt in that directory',
        '4. Run: pdflatex resume.tex',
        '5. If packages are missing, install them when prompted',
        '6. Run pdflatex again to ensure all references are resolved'
      ],
      online: [
        '1. Visit an online LaTeX compiler like latexbase.com',
        '2. Paste the LaTeX code into the editor',
        '3. Click compile to generate the PDF',
        '4. Download the resulting PDF file'
      ]
    }
  }

  // Utility methods
  generateBasicLatex(userData, template) {
    // Fallback method for basic LaTeX generation without AI
    const personal = userData.personalInfo || {}
    const lines = []

    lines.push('\\documentclass[11pt,a4paper]{moderncv}')
    lines.push('\\moderncvstyle{classic}')
    lines.push('\\moderncvcolor{blue}')
    lines.push('\\usepackage[scale=0.75]{geometry}')
    lines.push('')
    lines.push('\\name{' + (personal.fullName || 'Your Name') + '}{}')
    lines.push('\\title{' + (personal.title || 'Professional') + '}')
    lines.push('\\address{' + (personal.location || 'Your Location') + '}')
    lines.push('\\phone{' + (personal.phone || 'Your Phone') + '}')
    lines.push('\\email{' + (personal.email || 'your.email@example.com') + '}')
    lines.push('')
    lines.push('\\begin{document}')
    lines.push('\\makecvtitle')
    lines.push('')
    lines.push('\\section{Professional Summary}')
    lines.push('\\cvitem{}{' + (userData.summary || 'Professional seeking new opportunities.') + '}')
    lines.push('')
    lines.push('\\section{Experience}')
    (userData.experience || []).forEach(exp => {
      const respItems = (exp.responsibilities || []).map(r => '\\item ' + r).join('\\n')
      lines.push('\\cventry{' + (exp.startDate || '2020') + '--' + (exp.endDate || 'Present') + '}{' + (exp.position || 'Position') + '}{' + (exp.company || 'Company') + '}{' + (exp.location || 'Location') + '}{}{\\begin{itemize}[leftmargin=*]\\n' + respItems + '\\n\\end{itemize}}')
    })
    lines.push('')
    lines.push('\\section{Education}')
    (userData.education || []).forEach(edu => {
      lines.push('\\cventry{' + (edu.graduationYear || '2020') + '}{' + (edu.degree || 'Degree') + '}{' + (edu.institution || 'University') + '}{' + (edu.location || 'Location') + '}{}{}')
    })
    lines.push('')
    lines.push('\\section{Skills}')
    lines.push('\\cvitem{Technical}{' + ((userData.skills?.technical || ['Various technical skills']).join(', ')) + '}')
    lines.push('')
    lines.push('\\end{document}')

    return lines.join('\n')
  }

  // Validation methods
  validateUserData(userData) {
    const errors = []
    const warnings = []

    // Required fields validation
    if (!userData.personalInfo?.fullName) {
      errors.push('Full name is required')
    }

    if (!userData.personalInfo?.email) {
      errors.push('Email address is required')
    }

    if (!userData.experience || userData.experience.length === 0) {
      warnings.push('No work experience provided - consider adding at least one position')
    }

    if (!userData.education || userData.education.length === 0) {
      warnings.push('No education information provided')
    }

    if (!userData.skills?.technical || userData.skills.technical.length === 0) {
      warnings.push('No technical skills listed - this may hurt ATS scoring')
    }

    // Email validation
    if (userData.personalInfo?.email && !this.isValidEmail(userData.personalInfo.email)) {
      errors.push('Invalid email format')
    }

    // Phone validation
    if (userData.personalInfo?.phone && !this.isValidPhone(userData.personalInfo.phone)) {
      warnings.push('Phone number format may not be recognized by ATS systems')
    }

    return { errors, warnings, isValid: errors.length === 0 }
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  isValidPhone(phone) {
    const phoneRegex = /^[\+]?[\d\s\-\(\)]{10,}$/
    return phoneRegex.test(phone)
  }

  // Analytics and tracking
  trackGeneration(analysis, template, success) {
    const event = {
      timestamp: new Date().toISOString(),
      role: analysis.role,
      template: template,
      success: success,
      confidenceScore: analysis.confidenceScore,
      keywordCount: analysis.priorityKeywords.length,
      experienceLevel: analysis.experienceLevel,
      companyType: analysis.companyType
    }

    // In production, send to analytics service
    console.log('Resume generation tracked:', event)
    
    // Store in localStorage for user analytics
    try {
      const history = JSON.parse(localStorage.getItem('resumeGenerationHistory') || '[]')
      history.push(event)
      localStorage.setItem('resumeGenerationHistory', JSON.stringify(history.slice(-50))) // Keep last 50
    } catch (error) {
      console.warn('Could not store generation history:', error)
    }
  }

  // Export methods for different formats
  async exportToWord(resumeData) {
    // Convert to Word format using a service
    throw new Error('Word export not implemented - use LaTeX to PDF for best results')
  }

  exportToJSON(resumeData, analysis) {
    return {
      resumeData,
      analysis,
      exportedAt: new Date().toISOString(),
      format: 'json',
      version: '1.0'
    }
  }

  // Template preview generation
  generateTemplatePreview(template) {
    const previewData = {
      personalInfo: {
        fullName: 'John Doe',
        title: 'Software Engineer',
        email: 'john.doe@example.com',
        phone: '+1-555-123-4567',
        location: 'San Francisco, CA',
        linkedin: 'linkedin.com/in/johndoe',
        github: 'github.com/johndoe'
      },
      summary: 'Experienced software engineer with expertise in full-stack development and cloud technologies.',
      experience: [{
        company: 'Tech Company',
        position: 'Senior Software Engineer',
        location: 'San Francisco, CA',
        startDate: '2021',
        endDate: 'Present',
        responsibilities: [
          'Developed scalable web applications serving 1M+ users',
          'Led architecture decisions for microservices migration',
          'Mentored junior developers and conducted code reviews'
        ]
      }],
      skills: {
        technical: ['JavaScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker'],
        soft: ['Leadership', 'Communication', 'Problem Solving']
      },
      education: [{
        institution: 'University of Technology',
        degree: 'Bachelor of Science',
        major: 'Computer Science',
        location: 'City, State',
        graduationYear: '2019',
        gpa: '3.8'
      }],
      projects: [{
        name: 'E-commerce Platform',
        description: 'Built full-stack e-commerce solution with React and Node.js',
        technologies: ['React', 'Node.js', 'MongoDB', 'Stripe API'],
        link: 'github.com/johndoe/ecommerce'
      }]
    }

    const mockAnalysis = {
      role: 'software',
      experienceLevel: 'senior',
      companyType: 'technology',
      priorityKeywords: ['JavaScript', 'React', 'Node.js', 'AWS']
    }

    return this.generateLatexCode(previewData, template, mockAnalysis)
  }
}

// Export singleton instance
export const latexResumeGenerator = new LaTeXResumeGenerator()

// Additional utility functions
export class ResumeAnalytics {
  static getGenerationStats() {
    try {
      const history = JSON.parse(localStorage.getItem('resumeGenerationHistory') || '[]')
      
      const stats = {
        totalGenerations: history.length,
        successRate: history.filter(h => h.success).length / history.length * 100,
        mostUsedTemplate: this.getMostFrequent(history.map(h => h.template)),
        mostCommonRole: this.getMostFrequent(history.map(h => h.role)),
        averageConfidence: history.reduce((acc, h) => acc + h.confidenceScore, 0) / history.length,
        lastGenerated: history.length > 0 ? new Date(history[history.length - 1].timestamp) : null
      }
      
      return stats
    } catch (error) {
      return {
        totalGenerations: 0,
        successRate: 0,
        mostUsedTemplate: 'modern',
        mostCommonRole: 'software',
        averageConfidence: 0,
        lastGenerated: null
      }
    }
  }

  static getMostFrequent(arr) {
    return arr.sort((a,b) =>
      arr.filter(v => v===a).length - arr.filter(v => v===b).length
    ).pop()
  }

  static clearHistory() {
    localStorage.removeItem('resumeGenerationHistory')
  }
}

// Template metadata for UI
export const TEMPLATE_METADATA = {
  modern: {
    name: 'Modern Professional',
    description: 'Clean, contemporary design perfect for tech and business roles',
    features: ['ATS-friendly', 'Color accents', 'Modern typography', 'Social links'],
    bestFor: ['Software Engineering', 'Product Management', 'Data Science', 'Consulting'],
    preview: '/templates/modern-preview.png',
    complexity: 'medium'
  },
  classic: {
    name: 'Classic Professional',
    description: 'Traditional, conservative layout ideal for established industries',
    features: ['Conservative design', 'High readability', 'Professional formatting'],
    bestFor: ['Finance', 'Legal', 'Academia', 'Government', 'Healthcare'],
    preview: '/templates/classic-preview.png',
    complexity: 'low'
  },
  creative: {
    name: 'Creative Modern',
    description: 'Stylish design with creative elements for design-focused roles',
    features: ['Creative colors', 'Visual elements', 'Modern layout', 'Portfolio friendly'],
    bestFor: ['Design', 'Marketing', 'Media', 'Startups', 'Creative Industries'],
    preview: '/templates/creative-preview.png',
    complexity: 'high'
  },
  academic: {
    name: 'Academic Research',
    description: 'Publication-focused layout optimized for research positions',
    features: ['Research sections', 'Publication lists', 'Academic formatting'],
    bestFor: ['Research', 'Academia', 'PhD Applications', 'Scientific Roles'],
    preview: '/templates/academic-preview.png',
    complexity: 'high'
  },
  minimal: {
    name: 'Minimal Executive',
    description: 'Ultra-clean, space-efficient design for senior leadership roles',
    features: ['Minimal design', 'Executive focus', 'Clean typography', 'Space efficient'],
    bestFor: ['Executive', 'Director', 'VP', 'C-Suite', 'Senior Management'],
    preview: '/templates/minimal-preview.png',
    complexity: 'low'
  }
}