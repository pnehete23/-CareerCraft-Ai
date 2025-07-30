// Premium LaTeX resume templates - Advanced professional designs
export class PremiumLatexTemplates {
  constructor() {
    this.templates = {
      'modern-latex': {
        name: 'Modern LaTeX',
        description: 'Clean, modern design with elegant typography',
        premium: true,
        category: 'professional'
      },
      'academic-latex': {
        name: 'Academic LaTeX',
        description: 'Traditional academic format with publications focus',
        premium: true,
        category: 'academic'
      },
      'executive-latex': {
        name: 'Executive LaTeX',
        description: 'Executive-level template with sophisticated layout',
        premium: true,
        category: 'executive'
      },
      'technical-latex': {
        name: 'Technical LaTeX',
        description: 'Skills-focused template for technical professionals',
        premium: true,
        category: 'technical'
      },
      'creative-latex': {
        name: 'Creative LaTeX',
        description: 'Visually appealing template for creative roles',
        premium: true,
        category: 'creative'
      }
    }
  }

  // Generate Modern LaTeX template
  generateModernLatex(resumeData) {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}

% Modern CV theme and colors
\\moderncvstyle{banking}
\\moderncvcolor{blue}

% Character encoding
\\usepackage[utf8]{inputenc}

% Adjust page margins
\\usepackage[scale=0.85]{geometry}

% Personal data
\\name{${resumeData.personal?.name || 'Your Name'}}{${resumeData.personal?.title || ''}}
\\title{${resumeData.personal?.title || 'Professional Title'}}
\\address{${resumeData.personal?.location || 'Location'}}{}{}
\\phone[mobile]{${resumeData.personal?.phone || 'Phone'}}
\\email{${resumeData.personal?.email || 'email@example.com'}}
\\social[linkedin]{${resumeData.personal?.linkedin || 'linkedin-profile'}}
\\social[github]{${resumeData.personal?.github || 'github-profile'}}

% Font configuration
\\usepackage{fontspec}
\\setmainfont{Source Sans Pro}

% Custom colors
\\definecolor{darkblue}{RGB}{0,51,102}
\\definecolor{lightgray}{RGB}{128,128,128}

\\begin{document}

% Title
\\makecvtitle

% Professional Summary
\\section{Professional Summary}
\\cvitem{}{\\textit{${resumeData.personal?.summary || 'Professional summary will appear here...'}}}

% Professional Experience
\\section{Professional Experience}
${(resumeData.experience || []).map(exp => `
\\cventry{${exp.startDate || ''} -- ${exp.current ? 'Present' : exp.endDate || ''}}{${exp.position || 'Position'}}{${exp.company || 'Company'}}{${exp.location || ''}}{}{
\\begin{itemize}
${this.formatBulletPoints(exp.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
}
`).join('\n')}

% Education
\\section{Education}
${(resumeData.education || []).map(edu => `
\\cventry{${edu.startDate || ''} -- ${edu.endDate || ''}}{${edu.degree || 'Degree'} in ${edu.field || 'Field'}}{${edu.institution || 'Institution'}}{${edu.location || ''}}{${edu.gpa ? `GPA: ${edu.gpa}` : ''}}{
${edu.achievements ? `\\begin{itemize}\n${this.formatBulletPoints(edu.achievements).map(point => `\\item ${point}`).join('\n')}\n\\end{itemize}` : ''}
}
`).join('\n')}

% Technical Skills
\\section{Technical Skills}
${Object.entries(resumeData.skills || {}).filter(([key, value]) => value).map(([category, skills]) => 
  `\\cvitem{${this.formatSkillCategory(category)}}{${skills}}`
).join('\n')}

% Projects
\\section{Key Projects}
${(resumeData.projects || []).map(project => `
\\cventry{${project.duration || ''}}{${project.name || 'Project'}}{${project.technologies ? `Technologies: ${project.technologies}` : ''}}{}{}{
\\begin{itemize}
${this.formatBulletPoints(project.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
${project.link ? `\\textit{Project Link: \\url{${project.link}}}` : ''}
}
`).join('\n')}

% Achievements
${this.generateAchievementsLatex(resumeData.achievements)}

\\end{document}
    `
  }

  // Generate Academic LaTeX template
  generateAcademicLatex(resumeData) {
    return `
\\documentclass[11pt,a4paper,roman]{moderncv}

% Academic theme
\\moderncvstyle{classic}
\\moderncvcolor{green}

\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.8]{geometry}

% Bibliography
\\usepackage[style=authoryear,sorting=ydnt,dashed=false]{biblatex}
\\addbibresource{publications.bib}

% Personal data
\\name{${resumeData.personal?.name || 'Your Name'}}{${resumeData.personal?.title || ''}}
\\title{${resumeData.personal?.title || 'Academic Title'}}
\\address{${resumeData.personal?.location || 'Location'}}{}{}
\\phone[mobile]{${resumeData.personal?.phone || 'Phone'}}
\\email{${resumeData.personal?.email || 'email@example.com'}}
\\social[orcid]{${resumeData.personal?.orcid || 'orcid-id'}}

\\begin{document}

\\makecvtitle

% Research Interests
\\section{Research Interests}
\\cvitem{}{${resumeData.personal?.summary || 'Research interests and focus areas...'}}

% Education
\\section{Education}
${(resumeData.education || []).map(edu => `
\\cventry{${edu.startDate || ''} -- ${edu.endDate || ''}}{${edu.degree || 'Degree'} in ${edu.field || 'Field'}}{${edu.institution || 'Institution'}}{${edu.location || ''}}{${edu.gpa ? `GPA: ${edu.gpa}` : ''}}{
Thesis: \\textit{${edu.thesis || 'Thesis title'}}\\\\
Advisor: ${edu.advisor || 'Advisor name'}
${edu.achievements ? `\\\\Achievements:\\\\${this.formatBulletPoints(edu.achievements).map(point => `• ${point}`).join('\\\\')}` : ''}
}
`).join('\n')}

% Research Experience
\\section{Research Experience}
${(resumeData.experience || []).map(exp => `
\\cventry{${exp.startDate || ''} -- ${exp.current ? 'Present' : exp.endDate || ''}}{${exp.position || 'Position'}}{${exp.company || 'Institution'}}{${exp.location || ''}}{}{
\\begin{itemize}
${this.formatBulletPoints(exp.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
}
`).join('\n')}

% Publications
\\section{Publications}
\\nocite{*}
\\printbibliography[heading=none]

% Technical Skills
\\section{Technical Skills}
${Object.entries(resumeData.skills || {}).filter(([key, value]) => value).map(([category, skills]) => 
  `\\cvitem{${this.formatSkillCategory(category)}}{${skills}}`
).join('\n')}

% Awards and Honors
${this.generateAchievementsLatex(resumeData.achievements)}

\\end{document}
    `
  }

  // Generate Executive LaTeX template
  generateExecutiveLatex(resumeData) {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}

% Executive theme
\\moderncvstyle{casual}
\\moderncvcolor{grey}

\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.82]{geometry}

% Custom fonts and styling
\\usepackage{fontspec}
\\setmainfont{Crimson Text}
\\setsansfont{Source Sans Pro}

% Personal data
\\name{${resumeData.personal?.name || 'Your Name'}}{${resumeData.personal?.title || ''}}
\\title{\\textbf{\\Large ${resumeData.personal?.title || 'Executive Title'}}}
\\address{${resumeData.personal?.location || 'Location'}}{}{}
\\phone[mobile]{${resumeData.personal?.phone || 'Phone'}}
\\email{${resumeData.personal?.email || 'email@example.com'}}
\\social[linkedin]{${resumeData.personal?.linkedin || 'linkedin-profile'}}

\\begin{document}

\\makecvtitle

% Executive Summary
\\section{Executive Summary}
\\cvitem{}{\\large\\textit{${resumeData.personal?.summary || 'Executive summary highlighting leadership experience and strategic achievements...'}}}

% Core Competencies
\\section{Core Competencies}
\\begin{multicols}{2}
\\begin{itemize}
${Object.entries(resumeData.skills || {}).filter(([key, value]) => value).map(([category, skills]) => 
  skills.split(',').map(skill => `\\item ${skill.trim()}`).join('\n')
).join('\n')}
\\end{itemize}
\\end{multicols}

% Professional Experience
\\section{Professional Experience}
${(resumeData.experience || []).map(exp => `
\\cventry{${exp.startDate || ''} -- ${exp.current ? 'Present' : exp.endDate || ''}}{\\textbf{${exp.position || 'Position'}}}{\\textsc{${exp.company || 'Company'}}}{${exp.location || ''}}{}{
\\textit{Key Achievements:}
\\begin{itemize}
${this.formatBulletPoints(exp.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
}
`).join('\n')}

% Education
\\section{Education \\& Certifications}
${(resumeData.education || []).map(edu => `
\\cventry{${edu.startDate || ''} -- ${edu.endDate || ''}}{${edu.degree || 'Degree'} in ${edu.field || 'Field'}}{${edu.institution || 'Institution'}}{${edu.location || ''}}{${edu.gpa ? `GPA: ${edu.gpa}` : ''}}{
${edu.achievements ? `Honors: ${edu.achievements.replace(/\n/g, ', ')}` : ''}
}
`).join('\n')}

% Board Memberships & Leadership
\\section{Leadership \\& Board Positions}
\\cvitem{Current}{List current board memberships and leadership positions}
\\cvitem{Previous}{List previous significant leadership roles}

% Awards and Recognition
${this.generateAchievementsLatex(resumeData.achievements)}

\\end{document}
    `
  }

  // Generate Technical LaTeX template
  generateTechnicalLatex(resumeData) {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}

% Technical theme
\\moderncvstyle{banking}
\\moderncvcolor{red}

\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.85]{geometry}
\\usepackage{multicol}
\\usepackage{xcolor}

% Define technical colors
\\definecolor{techblue}{RGB}{0,102,204}
\\definecolor{codegray}{RGB}{64,64,64}

% Personal data
\\name{${resumeData.personal?.name || 'Your Name'}}{${resumeData.personal?.title || ''}}
\\title{${resumeData.personal?.title || 'Technical Professional'}}
\\address{${resumeData.personal?.location || 'Location'}}{}{}
\\phone[mobile]{${resumeData.personal?.phone || 'Phone'}}
\\email{${resumeData.personal?.email || 'email@example.com'}}
\\social[github]{${resumeData.personal?.github || 'github-profile'}}
\\social[linkedin]{${resumeData.personal?.linkedin || 'linkedin-profile'}}

\\begin{document}

\\makecvtitle

% Technical Summary
\\section{Technical Summary}
\\cvitem{}{\\textcolor{techblue}{${resumeData.personal?.summary || 'Technical professional with expertise in software development and system architecture...'}}}

% Technical Skills
\\section{Technical Skills}
\\subsection{Programming Languages}
\\cvitem{}{${resumeData.skills?.programming || 'List programming languages'}}

\\subsection{Frameworks \\& Libraries}
\\cvitem{}{${resumeData.skills?.frameworks || 'List frameworks and libraries'}}

\\subsection{Databases \\& Tools}
\\cvitem{Databases}{${resumeData.skills?.databases || 'List databases'}}
\\cvitem{Tools}{${resumeData.skills?.tools || 'List development tools'}}

\\subsection{Cloud \\& DevOps}
\\cvitem{}{${resumeData.skills?.cloud || 'Cloud platforms and DevOps tools'}}

% Professional Experience
\\section{Professional Experience}
${(resumeData.experience || []).map(exp => `
\\cventry{${exp.startDate || ''} -- ${exp.current ? 'Present' : exp.endDate || ''}}{${exp.position || 'Position'}}{${exp.company || 'Company'}}{${exp.location || ''}}{}{
\\textbf{Technologies:} ${exp.technologies || 'Technologies used'}
\\begin{itemize}
${this.formatBulletPoints(exp.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
}
`).join('\n')}

% Key Projects
\\section{Technical Projects}
${(resumeData.projects || []).map(project => `
\\cventry{${project.duration || ''}}{\\textcolor{techblue}{${project.name || 'Project'}}}{}{}{}{
\\textbf{Tech Stack:} ${project.technologies || 'Technologies'}\\\\
\\textbf{Description:}
\\begin{itemize}
${this.formatBulletPoints(project.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
${project.link ? `\\textbf{Repository:} \\url{${project.link}}` : ''}
}
`).join('\n')}

% Education
\\section{Education}
${(resumeData.education || []).map(edu => `
\\cventry{${edu.startDate || ''} -- ${edu.endDate || ''}}{${edu.degree || 'Degree'} in ${edu.field || 'Field'}}{${edu.institution || 'Institution'}}{${edu.location || ''}}{${edu.gpa ? `GPA: ${edu.gpa}` : ''}}{
${edu.achievements ? `Relevant Coursework: ${edu.achievements.replace(/\n/g, ', ')}` : ''}
}
`).join('\n')}

% Certifications
\\section{Certifications \\& Training}
\\cvitem{}{${resumeData.achievements?.certifications || 'List relevant certifications'}}

\\end{document}
    `
  }

  // Generate Creative LaTeX template
  generateCreativeLatex(resumeData) {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}

% Creative theme with custom styling
\\moderncvstyle{casual}
\\moderncvcolor{purple}

\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.85,top=1.5cm,bottom=1.5cm]{geometry}
\\usepackage{tikz}
\\usepackage{fontawesome}
\\usepackage{xcolor}

% Define creative colors
\\definecolor{creativeblue}{RGB}{52,152,219}
\\definecolor{creativeorange}{RGB}{230,126,34}
\\definecolor{creativegray}{RGB}{127,140,141}

% Personal data with icons
\\name{${resumeData.personal?.name || 'Your Name'}}{${resumeData.personal?.title || ''}}
\\title{\\textcolor{creativeblue}{\\Large ${resumeData.personal?.title || 'Creative Professional'}}}
\\address{\\faMapMarker\\ ${resumeData.personal?.location || 'Location'}}{}{}
\\phone[mobile]{\\faMobile\\ ${resumeData.personal?.phone || 'Phone'}}
\\email{\\faEnvelope\\ ${resumeData.personal?.email || 'email@example.com'}}
\\social[linkedin]{\\faLinkedin\\ ${resumeData.personal?.linkedin || 'linkedin-profile'}}
\\social[behance]{\\faBehance\\ ${resumeData.personal?.portfolio || 'portfolio-url'}}

\\begin{document}

% Custom title with design elements
\\begin{tikzpicture}[remember picture,overlay]
\\node [rectangle, fill=creativeblue, anchor=north, minimum width=\\paperwidth, minimum height=3cm] (box) at (current page.north){};
\\end{tikzpicture}

\\makecvtitle

% Creative Summary
\\section{\\textcolor{creativeblue}{Creative Vision}}
\\cvitem{}{\\textit{\\textcolor{creativegray}{${resumeData.personal?.summary || 'Creative professional with a passion for innovative design and user experience...'}}}}

% Skills with visual elements
\\section{\\textcolor{creativeblue}{Core Skills}}
\\begin{multicols}{2}
${Object.entries(resumeData.skills || {}).filter(([key, value]) => value).map(([category, skills]) => `
\\subsection{${this.formatSkillCategory(category)}}
\\begin{itemize}
${skills.split(',').map(skill => `\\item \\textcolor{creativeorange}{${skill.trim()}}`).join('\n')}
\\end{itemize}
`).join('\n')}
\\end{multicols}

% Creative Experience
\\section{\\textcolor{creativeblue}{Professional Experience}}
${(resumeData.experience || []).map(exp => `
\\cventry{${exp.startDate || ''} -- ${exp.current ? 'Present' : exp.endDate || ''}}{\\textbf{\\textcolor{creativeorange}{${exp.position || 'Position'}}}}{${exp.company || 'Company'}}{${exp.location || ''}}{}{
\\begin{itemize}
${this.formatBulletPoints(exp.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
}
`).join('\n')}

% Portfolio Projects
\\section{\\textcolor{creativeblue}{Featured Projects}}
${(resumeData.projects || []).map(project => `
\\cventry{${project.duration || ''}}{\\textcolor{creativeorange}{${project.name || 'Project'}}}{${project.technologies ? `Tools: ${project.technologies}` : ''}}{}{}{
\\begin{itemize}
${this.formatBulletPoints(project.description).map(point => `\\item ${point}`).join('\n')}
\\end{itemize}
${project.link ? `\\textit{\\textcolor{creativeblue}{View Project:} \\url{${project.link}}}` : ''}
}
`).join('\n')}

% Education & Training
\\section{\\textcolor{creativeblue}{Education \\& Training}}
${(resumeData.education || []).map(edu => `
\\cventry{${edu.startDate || ''} -- ${edu.endDate || ''}}{${edu.degree || 'Degree'} in ${edu.field || 'Field'}}{${edu.institution || 'Institution'}}{${edu.location || ''}}{${edu.gpa ? `GPA: ${edu.gpa}` : ''}}{
${edu.achievements ? `Notable Projects: ${edu.achievements.replace(/\n/g, ', ')}` : ''}
}
`).join('\n')}

% Awards and Recognition
${this.generateAchievementsLatex(resumeData.achievements)}

\\end{document}
    `
  }

  // Generate achievements section for LaTeX
  generateAchievementsLatex(achievements) {
    if (!achievements) return ''

    let latex = '\\section{Achievements \\& Recognition}\n'

    if (achievements.awards) {
      latex += `\\cvitem{Awards}{${achievements.awards.replace(/\n/g, ', ')}}\n`
    }

    if (achievements.certifications) {
      latex += `\\cvitem{Certifications}{${achievements.certifications.replace(/\n/g, ', ')}}\n`
    }

    if (achievements.publications) {
      latex += `\\cvitem{Publications}{${achievements.publications.replace(/\n/g, ', ')}}\n`
    }

    if (achievements.languages) {
      latex += `\\cvitem{Languages}{${achievements.languages}}\n`
    }

    return latex
  }

  // Format bullet points for LaTeX
  formatBulletPoints(text) {
    if (!text) return []
    return text.split('\n')
      .filter(line => line.trim())
      .map(line => line.replace(/^[•\-\*]\s*/, '').trim())
      .filter(line => line)
  }

  // Format skill category names
  formatSkillCategory(category) {
    const categoryMap = {
      programming: 'Programming Languages',
      frameworks: 'Frameworks \\& Libraries',
      databases: 'Databases',
      tools: 'Tools \\& Technologies',
      certifications: 'Certifications',
      soft: 'Soft Skills',
      cloud: 'Cloud \\& DevOps'
    }
    return categoryMap[category] || category.charAt(0).toUpperCase() + category.slice(1)
  }

  // Get template by ID
  getTemplate(templateId) {
    return this.templates[templateId]
  }

  // Get all premium templates
  getPremiumTemplates() {
    return Object.entries(this.templates).map(([id, template]) => ({
      id,
      ...template
    }))
  }

  // Generate LaTeX code based on template
  generateLatexCode(resumeData, templateId) {
    switch (templateId) {
      case 'modern-latex':
        return this.generateModernLatex(resumeData)
      case 'academic-latex':
        return this.generateAcademicLatex(resumeData)
      case 'executive-latex':
        return this.generateExecutiveLatex(resumeData)
      case 'technical-latex':
        return this.generateTechnicalLatex(resumeData)
      case 'creative-latex':
        return this.generateCreativeLatex(resumeData)
      default:
        return this.generateModernLatex(resumeData)
    }
  }

  // Check if template is premium
  isPremiumTemplate(templateId) {
    const template = this.templates[templateId]
    return template ? template.premium : false
  }
}

export const premiumLatexTemplates = new PremiumLatexTemplates()
