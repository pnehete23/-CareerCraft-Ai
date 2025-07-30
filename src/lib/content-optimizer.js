// Content Optimization Algorithms for Resume Enhancement
export class ContentOptimizer {
  constructor() {
    this.industryKeywords = {
      technology: [
        'developed', 'implemented', 'optimized', 'designed', 'built', 'created',
        'agile', 'scrum', 'CI/CD', 'microservices', 'API', 'database',
        'cloud', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'DevOps'
      ],
      creative: [
        'designed', 'created', 'conceptualized', 'executed', 'collaborated',
        'brand', 'visual', 'campaign', 'creative', 'content', 'digital',
        'user experience', 'Adobe', 'Figma', 'portfolio', 'storytelling'
      ],
      management: [
        'led', 'managed', 'directed', 'supervised', 'coordinated', 'strategized',
        'budget', 'team', 'stakeholder', 'initiative', 'ROI', 'KPI',
        'transformation', 'growth', 'efficiency', 'leadership', 'vision'
      ],
      universal: [
        'achieved', 'improved', 'increased', 'reduced', 'delivered', 'managed',
        'collaborated', 'analyzed', 'problem-solving', 'communication', 'teamwork'
      ]
    }

    this.actionVerbs = [
      'Achieved', 'Analyzed', 'Built', 'Collaborated', 'Created', 'Delivered',
      'Designed', 'Developed', 'Enhanced', 'Executed', 'Generated', 'Implemented',
      'Improved', 'Increased', 'Led', 'Managed', 'Optimized', 'Reduced',
      'Streamlined', 'Transformed'
    ]

    this.weakWords = [
      'responsible for', 'duties included', 'worked on', 'helped with',
      'assisted in', 'participated in', 'involved in', 'contributed to'
    ]
  }

  // Main optimization function
  optimizeContent(resumeData, jobAnalysis = null) {
    const suggestions = []
    const industry = jobAnalysis?.analysis?.industry || 'universal'

    // Optimize professional summary
    if (resumeData.personal?.summary) {
      suggestions.push(...this.optimizeSummary(resumeData.personal.summary, industry))
    }

    // Optimize experience descriptions
    if (resumeData.experience) {
      resumeData.experience.forEach((exp, index) => {
        if (exp.description) {
          suggestions.push(...this.optimizeExperience(exp.description, index, industry))
        }
      })
    }

    // Optimize skills section
    if (resumeData.skills) {
      suggestions.push(...this.optimizeSkills(resumeData.skills, jobAnalysis))
    }

    // Optimize project descriptions
    if (resumeData.projects) {
      resumeData.projects.forEach((project, index) => {
        if (project.description) {
          suggestions.push(...this.optimizeProject(project.description, index, industry))
        }
      })
    }

    return {
      suggestions,
      score: this.calculateOptimizationScore(resumeData, suggestions),
      industryKeywords: this.industryKeywords[industry] || this.industryKeywords.universal
    }
  }

  // Optimize professional summary
  optimizeSummary(summary, industry) {
    const suggestions = []
    const keywords = this.industryKeywords[industry] || this.industryKeywords.universal

    // Check length
    if (summary.length < 100) {
      suggestions.push({
        type: 'summary',
        severity: 'medium',
        title: 'Expand Professional Summary',
        description: 'Your summary is quite short. Aim for 2-3 sentences highlighting your key achievements and skills.',
        suggestion: 'Add specific achievements, years of experience, and key skills relevant to your target role.'
      })
    }

    if (summary.length > 400) {
      suggestions.push({
        type: 'summary',
        severity: 'low',
        title: 'Shorten Professional Summary',
        description: 'Your summary is quite long. Keep it concise and impactful.',
        suggestion: 'Focus on your most impressive achievements and key skills in 2-3 sentences.'
      })
    }

    // Check for metrics
    const hasMetrics = /\d+[\%\+\-]?|\$|million|thousand|billion/.test(summary)
    if (!hasMetrics) {
      suggestions.push({
        type: 'summary',
        severity: 'high',
        title: 'Add Quantifiable Achievements',
        description: 'Include specific numbers, percentages, or metrics in your summary.',
        suggestion: 'Example: "Increased team productivity by 30%" or "Managed projects worth $2M+"'
      })
    }

    // Check for industry keywords
    const keywordCount = keywords.filter(keyword => 
      summary.toLowerCase().includes(keyword.toLowerCase())
    ).length

    if (keywordCount < 3) {
      suggestions.push({
        type: 'summary',
        severity: 'medium',
        title: 'Add Industry Keywords',
        description: 'Include more industry-relevant keywords to improve ATS compatibility.',
        suggestion: `Consider adding: ${keywords.slice(0, 5).join(', ')}`
      })
    }

    return suggestions
  }

  // Optimize experience descriptions
  optimizeExperience(description, index, industry) {
    const suggestions = []
    const bullets = description.split('\n').filter(line => line.trim())

    // Check bullet point count
    if (bullets.length < 2) {
      suggestions.push({
        type: 'experience',
        target: `Experience ${index + 1}`,
        severity: 'high',
        title: 'Add More Bullet Points',
        description: 'Each role should have 2-4 bullet points highlighting key achievements.',
        suggestion: 'Add specific accomplishments, technologies used, and impact created.'
      })
    }

    if (bullets.length > 5) {
      suggestions.push({
        type: 'experience',
        target: `Experience ${index + 1}`,
        severity: 'medium',
        title: 'Reduce Bullet Points',
        description: 'Too many bullet points can overwhelm recruiters. Keep 3-4 most impactful ones.',
        suggestion: 'Focus on achievements with quantifiable results.'
      })
    }

    // Check for weak language
    const weakLanguage = this.weakWords.some(weak => 
      description.toLowerCase().includes(weak.toLowerCase())
    )

    if (weakLanguage) {
      suggestions.push({
        type: 'experience',
        target: `Experience ${index + 1}`,
        severity: 'high',
        title: 'Use Strong Action Verbs',
        description: 'Replace weak phrases with strong action verbs.',
        suggestion: `Start with: ${this.actionVerbs.slice(0, 5).join(', ')}`
      })
    }

    // Check for metrics
    const hasMetrics = bullets.some(bullet => 
      /\d+[\%\+\-]?|\$|million|thousand|billion|users?|clients?|projects?/.test(bullet)
    )

    if (!hasMetrics) {
      suggestions.push({
        type: 'experience',
        target: `Experience ${index + 1}`,
        severity: 'high',
        title: 'Add Quantifiable Results',
        description: 'Include specific numbers, percentages, or metrics to demonstrate impact.',
        suggestion: 'Example: "Improved performance by 25%" or "Managed team of 8 developers"'
      })
    }

    return suggestions
  }

  // Optimize skills section
  optimizeSkills(skills, jobAnalysis) {
    const suggestions = []
    const requiredSkills = jobAnalysis?.analysis?.requiredSkills || []

    // Check for missing job-specific skills
    if (requiredSkills.length > 0) {
      const currentSkills = Object.values(skills).join(' ').toLowerCase()
      const missingSkills = requiredSkills.filter(skill => 
        !currentSkills.includes(skill.toLowerCase())
      )

      if (missingSkills.length > 0) {
        suggestions.push({
          type: 'skills',
          severity: 'high',
          title: 'Add Job-Relevant Skills',
          description: 'Your resume is missing some key skills mentioned in the job description.',
          suggestion: `Consider adding: ${missingSkills.slice(0, 5).join(', ')}`
        })
      }
    }

    // Check skills organization
    const skillCategories = Object.keys(skills).filter(key => skills[key])
    
    if (skillCategories.length < 3) {
      suggestions.push({
        type: 'skills',
        severity: 'medium',
        title: 'Organize Skills Better',
        description: 'Categorize your skills for better readability (Programming, Frameworks, Tools, etc.).',
        suggestion: 'Use categories like: Programming Languages, Frameworks, Databases, Tools & Technologies'
      })
    }

    return suggestions
  }

  // Optimize project descriptions
  optimizeProject(description, index, industry) {
    const suggestions = []

    // Check for technology mention
    const hasTech = /react|node|python|java|javascript|angular|vue|aws|docker|kubernetes|mongodb|sql/i.test(description)
    
    if (!hasTech) {
      suggestions.push({
        type: 'projects',
        target: `Project ${index + 1}`,
        severity: 'medium',
        title: 'Mention Technologies Used',
        description: 'Include specific technologies, frameworks, or tools used in the project.',
        suggestion: 'Add technologies in the description or use the Technologies field.'
      })
    }

    // Check for impact/results
    const hasImpact = /improved|increased|reduced|achieved|delivered|users|performance|efficiency/i.test(description)
    
    if (!hasImpact) {
      suggestions.push({
        type: 'projects',
        target: `Project ${index + 1}`,
        severity: 'high',
        title: 'Highlight Project Impact',
        description: 'Describe the results or impact of your project.',
        suggestion: 'Example: "Improved user engagement by 40%" or "Reduced load time by 2 seconds"'
      })
    }

    return suggestions
  }

  // Calculate optimization score
  calculateOptimizationScore(resumeData, suggestions) {
    let score = 100
    
    suggestions.forEach(suggestion => {
      switch (suggestion.severity) {
        case 'high':
          score -= 15
          break
        case 'medium':
          score -= 8
          break
        case 'low':
          score -= 3
          break
      }
    })

    return Math.max(0, score)
  }

  // Generate improved content suggestions
  generateImprovedContent(text, type, industry = 'universal') {
    const improvements = []
    const keywords = this.industryKeywords[industry]

    if (type === 'bullet') {
      // Suggest better bullet points
      const bullet = text.trim()
      
      // If starts with weak language, suggest alternatives
      for (const weak of this.weakWords) {
        if (bullet.toLowerCase().startsWith(weak.toLowerCase())) {
          const verb = this.actionVerbs[Math.floor(Math.random() * this.actionVerbs.length)]
          improvements.push({
            original: bullet,
            improved: bullet.replace(new RegExp(weak, 'i'), verb),
            reason: 'Replace weak language with strong action verb'
          })
          break
        }
      }

      // Suggest adding metrics if missing
      if (!/\d+/.test(bullet)) {
        improvements.push({
          original: bullet,
          improved: bullet + ' (increased efficiency by X%)',
          reason: 'Add quantifiable metrics to demonstrate impact'
        })
      }
    }

    return improvements
  }

  // Auto-fix common issues
  autoFixContent(text, type) {
    let fixed = text

    // Fix common grammar issues
    fixed = fixed.replace(/\bi\b/g, 'I') // Capitalize I
    fixed = fixed.replace(/\s+/g, ' ') // Remove extra spaces
    fixed = fixed.trim()

    // Fix bullet points
    if (type === 'bullet') {
      // Ensure bullet points don't end with periods if they're phrases
      if (fixed.length < 100 && fixed.endsWith('.')) {
        fixed = fixed.slice(0, -1)
      }
      
      // Capitalize first letter
      fixed = fixed.charAt(0).toUpperCase() + fixed.slice(1)
    }

    return fixed
  }
}

// Export singleton instance
export const contentOptimizer = new ContentOptimizer()
