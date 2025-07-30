// AI-powered LaTeX Resume Generator
import { openai } from './openai'

export class LaTeXResumeGenerator {
  constructor() {
    this.templates = {
      professional: this.getProfessionalTemplate(),
      modern: this.getModernTemplate(),
      academic: this.getAcademicTemplate(),
      creative: this.getCreativeTemplate()
    }
  }

  // Generate AI-enhanced resume based on job description
  async generateAIResume(userData, jobDescription, templateType = 'professional') {
    try {
      // Prepare the AI prompt
      const prompt = this.createAIPrompt(userData, jobDescription, templateType)
      
      // Get AI recommendations
      const aiResponse = await this.getAIRecommendations(prompt)
      
      // Generate LaTeX with AI enhancements
      const latexCode = this.generateLaTeX(userData, aiResponse, templateType)
      
      return {
        success: true,
        latex: latexCode,
        aiRecommendations: aiResponse,
        template: templateType
      }
    } catch (error) {
      console.error('LaTeX resume generation failed:', error)
      return {
        success: false,
        error: error.message,
        fallback: this.generateBasicLaTeX(userData, templateType)
      }
    }
  }

  // Create AI prompt for resume optimization
  createAIPrompt(userData, jobDescription, templateType) {
    return `
    You are an expert resume writer specializing in the Indian job market. 
    
    Job Description:
    ${jobDescription}
    
    User Data:
    Name: ${userData.personalInfo?.fullName || 'Professional'}
    Email: ${userData.personalInfo?.email || ''}
    Phone: ${userData.personalInfo?.phone || ''}
    Experience: ${JSON.stringify(userData.experience || [])}
    Education: ${JSON.stringify(userData.education || [])}
    Skills: ${JSON.stringify(userData.skills || [])}
    Projects: ${JSON.stringify(userData.projects || [])}
    
    Template Type: ${templateType}
    
    Please provide:
    1. Optimized professional summary (2-3 lines)
    2. Enhanced skill keywords matching the job
    3. Improved experience descriptions with quantified achievements
    4. Project descriptions that highlight relevant technologies
    5. Education details with relevant coursework/achievements
    6. Additional sections that would strengthen the application
    
    Format your response as JSON with these keys:
    - summary: string
    - skills: array of strings
    - experience: array with enhanced descriptions
    - projects: array with enhanced descriptions
    - education: array with enhanced details
    - additionalSections: object with extra sections
    
    Focus on ATS optimization and Indian company preferences (TCS, Infosys, Wipro, startups, etc.).
    `
  }

  // Get AI recommendations
  async getAIRecommendations(prompt) {
    try {
      if (!openai) {
        // Return fallback recommendations
        return this.getFallbackRecommendations()
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert resume writer for the Indian job market. Always respond with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7
      })

      const aiContent = response.choices[0].message.content
      return JSON.parse(aiContent)
    } catch (error) {
      console.error('AI recommendations failed:', error)
      return this.getFallbackRecommendations()
    }
  }

  // Generate LaTeX code with AI enhancements
  generateLaTeX(userData, aiRecommendations, templateType) {
    const template = this.templates[templateType] || this.templates.professional
    
    // Extract enhanced data
    const personalInfo = userData.personalInfo || {}
    const summary = aiRecommendations.summary || this.getDefaultSummary(userData)
    const skills = aiRecommendations.skills || userData.skills || []
    const experience = aiRecommendations.experience || userData.experience || []
    const projects = aiRecommendations.projects || userData.projects || []
    const education = aiRecommendations.education || userData.education || []
    
    // Replace placeholders in template
    let latex = template
      .replace('{{FULL_NAME}}', personalInfo.fullName || 'Your Name')
      .replace('{{EMAIL}}', personalInfo.email || 'your.email@example.com')
      .replace('{{PHONE}}', personalInfo.phone || '+91 XXXXX XXXXX')
      .replace('{{LINKEDIN}}', personalInfo.linkedin || 'linkedin.com/in/yourprofile')
      .replace('{{GITHUB}}', personalInfo.github || 'github.com/yourusername')
      .replace('{{LOCATION}}', personalInfo.location || 'City, India')
      .replace('{{SUMMARY}}', summary)
      .replace('{{SKILLS}}', this.formatSkills(skills))
      .replace('{{EXPERIENCE}}', this.formatExperience(experience))
      .replace('{{PROJECTS}}', this.formatProjects(projects))
      .replace('{{EDUCATION}}', this.formatEducation(education))
    
    return latex
  }

  // Professional LaTeX template
  getProfessionalTemplate() {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}
\\moderncvstyle{classic}
\\moderncvcolor{blue}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.75]{geometry}

% Personal data
\\name{{{FULL_NAME}}}{}
\\email{{{EMAIL}}}
\\phone{{{PHONE}}}
\\social[linkedin]{{{LINKEDIN}}}
\\social[github]{{{GITHUB}}}
\\address{{{LOCATION}}}

\\begin{document}
\\makecvtitle

% Professional Summary
\\section{Professional Summary}
\\cvitem{}{{{SUMMARY}}}

% Skills
\\section{Technical Skills}
{{SKILLS}}

% Experience
\\section{Professional Experience}
{{EXPERIENCE}}

% Projects
\\section{Key Projects}
{{PROJECTS}}

% Education
\\section{Education}
{{EDUCATION}}

\\end{document}
    `
  }

  // Modern LaTeX template
  getModernTemplate() {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}
\\moderncvstyle{banking}
\\moderncvcolor{green}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.75]{geometry}
\\usepackage{xcolor}

% Define custom colors
\\definecolor{primary}{RGB}{52, 152, 219}
\\definecolor{secondary}{RGB}{44, 62, 80}

% Personal data
\\name{{{FULL_NAME}}}{}
\\email{{{EMAIL}}}
\\phone{{{PHONE}}}
\\social[linkedin]{{{LINKEDIN}}}
\\social[github]{{{GITHUB}}}
\\address{{{LOCATION}}}

\\begin{document}
\\makecvtitle

% Professional Summary
\\section{\\textcolor{primary}{Professional Summary}}
\\cvitem{}{\\textcolor{secondary}{{{SUMMARY}}}}

% Skills
\\section{\\textcolor{primary}{Core Competencies}}
{{SKILLS}}

% Experience
\\section{\\textcolor{primary}{Professional Experience}}
{{EXPERIENCE}}

% Projects
\\section{\\textcolor{primary}{Featured Projects}}
{{PROJECTS}}

% Education
\\section{\\textcolor{primary}{Academic Background}}
{{EDUCATION}}

\\end{document}
    `
  }

  // Academic LaTeX template
  getAcademicTemplate() {
    return `
\\documentclass[11pt,a4paper,roman]{moderncv}
\\moderncvstyle{classic}
\\moderncvcolor{purple}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.75]{geometry}

% Personal data
\\name{{{FULL_NAME}}}{}
\\email{{{EMAIL}}}
\\phone{{{PHONE}}}
\\social[linkedin]{{{LINKEDIN}}}
\\social[github]{{{GITHUB}}}
\\address{{{LOCATION}}}

\\begin{document}
\\makecvtitle

% Research Interests
\\section{Research Summary}
\\cvitem{}{{{SUMMARY}}}

% Education (First for academic)
\\section{Education}
{{EDUCATION}}

% Technical Skills
\\section{Technical Proficiencies}
{{SKILLS}}

% Research Experience
\\section{Research \& Professional Experience}
{{EXPERIENCE}}

% Projects
\\section{Research Projects \& Publications}
{{PROJECTS}}

\\end{document}
    `
  }

  // Creative LaTeX template
  getCreativeTemplate() {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}
\\moderncvstyle{casual}
\\moderncvcolor{orange}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.75]{geometry}
\\usepackage{fontawesome}

% Personal data
\\name{{{FULL_NAME}}}{}
\\email{{{EMAIL}}}
\\phone{{{PHONE}}}
\\social[linkedin]{{{LINKEDIN}}}
\\social[github]{{{GITHUB}}}
\\address{{{LOCATION}}}

\\begin{document}
\\makecvtitle

% Creative Summary
\\section{\\faUser\\ About Me}
\\cvitem{}{{{SUMMARY}}}

% Skills with icons
\\section{\\faCogs\\ Technical Arsenal}
{{SKILLS}}

% Experience
\\section{\\faBriefcase\\ Professional Journey}
{{EXPERIENCE}}

% Projects
\\section{\\faRocket\\ Creative Projects}
{{PROJECTS}}

% Education
\\section{\\faGraduationCap\\ Academic Foundation}
{{EDUCATION}}

\\end{document}
    `
  }

  // Format skills for LaTeX
  formatSkills(skills) {
    if (!skills || skills.length === 0) return '\\cvitem{Skills}{Not specified}'
    
    const skillGroups = this.groupSkills(skills)
    let latex = ''
    
    Object.keys(skillGroups).forEach(category => {
      const skillList = skillGroups[category].join(', ')
      latex += `\\cvitem{${category}}{${skillList}}\n`
    })
    
    return latex
  }

  // Group skills by category
  groupSkills(skills) {
    const groups = {
      'Programming': [],
      'Frameworks': [],
      'Databases': [],
      'Tools': [],
      'Other': []
    }
    
    skills.forEach(skill => {
      const skillLower = skill.toLowerCase()
      if (skillLower.match(/(java|python|javascript|c\+\+|c#|php|ruby|go|rust)/)) {
        groups['Programming'].push(skill)
      } else if (skillLower.match(/(react|angular|vue|express|django|flask|spring|node)/)) {
        groups['Frameworks'].push(skill)
      } else if (skillLower.match(/(mysql|postgresql|mongodb|redis|sqlite|oracle)/)) {
        groups['Databases'].push(skill)
      } else if (skillLower.match(/(git|docker|kubernetes|aws|azure|jenkins|linux)/)) {
        groups['Tools'].push(skill)
      } else {
        groups['Other'].push(skill)
      }
    })
    
    // Remove empty groups
    Object.keys(groups).forEach(key => {
      if (groups[key].length === 0) delete groups[key]
    })
    
    return groups
  }

  // Format experience for LaTeX
  formatExperience(experience) {
    if (!experience || experience.length === 0) {
      return '\\cventry{}{No experience listed}{}{}{}{}'
    }
    
    return experience.map(exp => {
      const title = exp.title || exp.position || 'Position'
      const company = exp.company || 'Company'
      const duration = exp.duration || exp.startDate ? 
        `${exp.startDate || ''} - ${exp.endDate || 'Present'}` : 'Duration'
      const location = exp.location || ''
      const description = Array.isArray(exp.description) ? 
        exp.description.join('\\newline ') : (exp.description || '')
      
      return `\\cventry{${duration}}{${title}}{${company}}{${location}}{}{${description}}`
    }).join('\n')
  }

  // Format projects for LaTeX
  formatProjects(projects) {
    if (!projects || projects.length === 0) {
      return '\\cventry{}{No projects listed}{}{}{}{}'
    }
    
    return projects.map(project => {
      const name = project.name || project.title || 'Project Name'
      const tech = project.technologies ? project.technologies.join(', ') : 'Technologies'
      const duration = project.duration || project.year || 'Timeline'
      const description = Array.isArray(project.description) ? 
        project.description.join('\\newline ') : (project.description || '')
      
      return `\\cventry{${duration}}{${name}}{${tech}}{}{}{${description}}`
    }).join('\n')
  }

  // Format education for LaTeX
  formatEducation(education) {
    if (!education || education.length === 0) {
      return '\\cventry{}{Degree}{Institution}{}{Grade}{}'
    }
    
    return education.map(edu => {
      const degree = edu.degree || 'Degree'
      const institution = edu.institution || edu.school || 'Institution'
      const year = edu.year || edu.graduationYear || 'Year'
      const grade = edu.grade || edu.gpa || edu.percentage || ''
      const location = edu.location || ''
      const details = edu.coursework || edu.achievements || ''
      
      return `\\cventry{${year}}{${degree}}{${institution}}{${location}}{${grade}}{${details}}`
    }).join('\n')
  }

  // Get fallback recommendations when AI is not available
  getFallbackRecommendations() {
    return {
      summary: "Dedicated professional with strong technical skills and passion for innovation. Experienced in modern technologies and agile methodologies.",
      skills: ["JavaScript", "Python", "React", "Node.js", "MySQL", "Git", "Linux"],
      experience: [],
      projects: [],
      education: [],
      additionalSections: {}
    }
  }

  // Get default summary
  getDefaultSummary(userData) {
    const name = userData.personalInfo?.fullName || 'Professional'
    return `${name} is a motivated professional with expertise in technology and problem-solving. Committed to delivering high-quality solutions and continuous learning.`
  }

  // Generate basic LaTeX without AI enhancements
  generateBasicLaTeX(userData, templateType) {
    const template = this.templates[templateType] || this.templates.professional
    const personalInfo = userData.personalInfo || {}
    
    return template
      .replace('{{FULL_NAME}}', personalInfo.fullName || 'Your Name')
      .replace('{{EMAIL}}', personalInfo.email || 'your.email@example.com')
      .replace('{{PHONE}}', personalInfo.phone || '+91 XXXXX XXXXX')
      .replace('{{LINKEDIN}}', personalInfo.linkedin || 'linkedin.com/in/yourprofile')
      .replace('{{GITHUB}}', personalInfo.github || 'github.com/yourusername')
      .replace('{{LOCATION}}', personalInfo.location || 'City, India')
      .replace('{{SUMMARY}}', this.getDefaultSummary(userData))
      .replace('{{SKILLS}}', this.formatSkills(userData.skills || []))
      .replace('{{EXPERIENCE}}', this.formatExperience(userData.experience || []))
      .replace('{{PROJECTS}}', this.formatProjects(userData.projects || []))
      .replace('{{EDUCATION}}', this.formatEducation(userData.education || []))
  }

  // Convert LaTeX to PDF (browser-compatible)
  async convertToPDF(latexCode, filename = 'resume.pdf') {
    try {
      // In a real implementation, you would use a LaTeX compiler
      // For now, we'll create a styled HTML version and convert to PDF
      const htmlContent = this.convertLatexToHTML(latexCode)
      
      // Use html2pdf for PDF generation
      const { jsPDF } = await import('jspdf')
      const html2canvas = (await import('html2canvas')).default
      
      // Create a temporary div with the HTML content
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = htmlContent
      tempDiv.style.position = 'absolute'
      tempDiv.style.left = '-9999px'
      tempDiv.style.width = '210mm' // A4 width
      tempDiv.style.padding = '20mm'
      tempDiv.style.fontFamily = 'Arial, sans-serif'
      tempDiv.style.fontSize = '11pt'
      tempDiv.style.lineHeight = '1.4'
      tempDiv.style.color = '#333'
      document.body.appendChild(tempDiv)
      
      try {
        const canvas = await html2canvas(tempDiv, {
          scale: 2,
          useCORS: true,
          allowTaint: true
        })
        
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF('p', 'mm', 'a4')
        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = pdf.internal.pageSize.getHeight()
        const imgWidth = pdfWidth
        const imgHeight = (canvas.height * imgWidth) / canvas.width
        
        let heightLeft = imgHeight
        let position = 0
        
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pdfHeight
        
        while (heightLeft >= 0) {
          position = heightLeft - imgHeight
          pdf.addPage()
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
          heightLeft -= pdfHeight
        }
        
        pdf.save(filename)
        return { success: true, message: 'LaTeX resume generated successfully!' }
      } finally {
        document.body.removeChild(tempDiv)
      }
      
    } catch (error) {
      console.error('PDF conversion failed:', error)
      return { success: false, error: error.message }
    }
  }

  // Convert basic LaTeX to HTML for PDF generation
  convertLatexToHTML(latexCode) {
    // Simple LaTeX to HTML conversion
    return latexCode
      .replace(/\\documentclass.*?\n/g, '')
      .replace(/\\moderncv.*?\n/g, '')
      .replace(/\\usepackage.*?\n/g, '')
      .replace(/\\geometry.*?\n/g, '')
      .replace(/\\name\{([^}]+)\}\{\}/g, '<h1 style="text-align: center; margin-bottom: 5px;">$1</h1>')
      .replace(/\\email\{([^}]+)\}/g, '<p style="text-align: center; margin: 2px;">Email: $1</p>')
      .replace(/\\phone\{([^}]+)\}/g, '<p style="text-align: center; margin: 2px;">Phone: $1</p>')
      .replace(/\\social\[linkedin\]\{([^}]+)\}/g, '<p style="text-align: center; margin: 2px;">LinkedIn: $1</p>')
      .replace(/\\social\[github\]\{([^}]+)\}/g, '<p style="text-align: center; margin: 2px;">GitHub: $1</p>')
      .replace(/\\address\{([^}]+)\}/g, '<p style="text-align: center; margin: 2px;">Location: $1</p>')
      .replace(/\\begin\{document\}/g, '<div style="max-width: 800px; margin: 0 auto; padding: 20px;">')
      .replace(/\\end\{document\}/g, '</div>')
      .replace(/\\makecvtitle/g, '<hr style="margin: 20px 0;">')
      .replace(/\\section\{([^}]+)\}/g, '<h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 5px; margin-top: 25px;">$1</h2>')
      .replace(/\\cvitem\{([^}]*)\}\{([^}]+)\}/g, '<p><strong>$1:</strong> $2</p>')
      .replace(/\\cventry\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}/g, 
        '<div style="margin-bottom: 15px;"><p><strong>$2</strong> at <em>$3</em> <span style="float: right;">$1</span></p><p style="margin-left: 20px;">$6</p></div>')
      .replace(/\\newline/g, '<br>')
      .replace(/\\\\/g, '<br>')
      .replace(/\\textcolor\{[^}]+\}\{([^}]+)\}/g, '$1')
      .replace(/\\textbf\{([^}]+)\}/g, '<strong>$1</strong>')
      .replace(/\\emph\{([^}]+)\}/g, '<em>$1</em>')
      .replace(/\\[a-zA-Z]+(\{[^}]*\})?/g, '') // Remove remaining LaTeX commands
      .replace(/\{([^}]+)\}/g, '$1') // Remove remaining braces
  }
}

// Export singleton instance
export const latexResumeGenerator = new LaTeXResumeGenerator()
