// Professional Resume Templates for Different Industries and Styles
export class ResumeTemplateManager {
  constructor() {
    this.templates = {
      'ats-optimized': new ATSOptimizedTemplate(),
      'creative': new CreativeTemplate(),
      'executive': new ExecutiveTemplate(),
      'minimal': new MinimalTemplate()
    }
  }

  getTemplate(templateName = 'ats-optimized') {
    return this.templates[templateName] || this.templates['ats-optimized']
  }

  getAvailableTemplates() {
    return [
      {
        id: 'ats-optimized',
        name: 'ATS Optimized',
        description: 'Perfect for tech companies and startups. Optimized for Applicant Tracking Systems.',
        industry: 'Technology',
        features: ['ATS-friendly', 'Clean formatting', 'Keyword optimized'],
        preview: '/templates/ats-preview.png'
      },
      {
        id: 'creative',
        name: 'Creative Professional',
        description: 'Modern design for creative roles in marketing, design, and media.',
        industry: 'Creative',
        features: ['Visual elements', 'Color accents', 'Portfolio showcase'],
        preview: '/templates/creative-preview.png'
      },
      {
        id: 'executive',
        name: 'Executive Leadership',
        description: 'Professional template for senior management and C-level positions.',
        industry: 'Management',
        features: ['Leadership focus', 'Achievement highlights', 'Premium design'],
        preview: '/templates/executive-preview.png'
      },
      {
        id: 'minimal',
        name: 'Minimal Clean',
        description: 'Clean and simple design suitable for any industry.',
        industry: 'Universal',
        features: ['Minimalist design', 'Easy to read', 'Universal appeal'],
        preview: '/templates/minimal-preview.png'
      }
    ]
  }
}

// ATS Optimized Template - Perfect for Indian IT companies
export class ATSOptimizedTemplate {
  getLatexTemplate() {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}
\\moderncvstyle{classic}
\\moderncvcolor{blue}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.85]{geometry}
\\usepackage{multicol}

% ATS-friendly formatting
\\renewcommand{\\sectionfont}{\\Large\\bfseries\\upshape}
\\sethintscolumnlength{2.5cm}

\\name{{{NAME}}}{}
\\title{{{TITLE}}}
\\address{{{ADDRESS}}}{}{}
\\phone[mobile]{{{PHONE}}}
\\email{{{EMAIL}}}
\\social[linkedin]{{{LINKEDIN}}}
\\social[github]{{{GITHUB}}}

\\nopagenumbers{}

\\begin{document}
\\makecvtitle

% Professional Summary with ATS keywords
\\section{Professional Summary}
\\cvitem{}{{{SUMMARY}}}

% Core Competencies (ATS-friendly)
\\section{Core Competencies}
\\cvitem{}{{{CORE_SKILLS}}}

% Professional Experience with metrics
\\section{Professional Experience}
{{EXPERIENCE_CONTENT}}

\\section{Education}
{{EDUCATION_CONTENT}}

\\section{Technical Skills}
\\cvitem{Programming Languages}{{{PROGRAMMING_SKILLS}}}
\\cvitem{Frameworks \\& Libraries}{{{FRAMEWORK_SKILLS}}}
\\cvitem{Databases}{{{DATABASE_SKILLS}}}
\\cvitem{Tools \\& Technologies}{{{TOOLS_SKILLS}}}
\\cvitem{Certifications}{{{CERTIFICATIONS}}}

\\section{Key Projects}
{{PROJECTS_CONTENT}}

\\section{Achievements}
{{ACHIEVEMENTS_CONTENT}}

\\end{document}
    `
  }

  getName() {
    return 'ATS Optimized'
  }

  getStyle() {
    return {
      fontFamily: 'Arial, sans-serif',
      colors: {
        primary: '#2563eb',
        secondary: '#64748b',
        text: '#1e293b'
      },
      sections: {
        header: 'center-aligned',
        layout: 'single-column',
        spacing: 'compact'
      }
    }
  }
}

// Creative Template - For design and marketing professionals
export class CreativeTemplate {
  getLatexTemplate() {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}
\\moderncvstyle{casual}
\\moderncvcolor{purple}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.8]{geometry}
\\usepackage{multicol}
\\usepackage{xcolor}
\\usepackage{fontawesome}

% Creative styling
\\definecolor{accent}{RGB}{139, 69, 19}
\\definecolor{secondary}{RGB}{75, 85, 99}

\\name{{{NAME}}}{}
\\title{\\textcolor{accent}{{{TITLE}}}}
\\address{{{ADDRESS}}}{}{}
\\phone[mobile]{{{PHONE}}}
\\email{{{EMAIL}}}
\\social[linkedin]{{{LINKEDIN}}}
\\social[github]{{{GITHUB}}}

\\nopagenumbers{}

\\begin{document}
\\makecvtitle

\\section{\\textcolor{accent}{About Me}}
\\cvitem{}{{{SUMMARY}}}

\\section{\\textcolor{accent}{Professional Journey}}
{{EXPERIENCE_CONTENT}}

\\section{\\textcolor{accent}{Education \\& Learning}}
{{EDUCATION_CONTENT}}

\\section{\\textcolor{accent}{Creative Skills}}
\\begin{multicols}{2}
\\cvitem{Technical}{{{PROGRAMMING_SKILLS}}}
\\cvitem{Design}{{{FRAMEWORK_SKILLS}}}
\\cvitem{Tools}{{{TOOLS_SKILLS}}}
\\cvitem{Soft Skills}{{{SOFT_SKILLS}}}
\\end{multicols}

\\section{\\textcolor{accent}{Portfolio Highlights}}
{{PROJECTS_CONTENT}}

\\section{\\textcolor{accent}{Recognition \\& Achievements}}
{{ACHIEVEMENTS_CONTENT}}

\\end{document}
    `
  }

  getName() {
    return 'Creative Professional'
  }

  getStyle() {
    return {
      fontFamily: 'Georgia, serif',
      colors: {
        primary: '#8b4513',
        secondary: '#4b5563',
        accent: '#7c3aed'
      },
      sections: {
        header: 'left-aligned',
        layout: 'two-column',
        spacing: 'relaxed'
      }
    }
  }
}

// Executive Template - For senior management positions
export class ExecutiveTemplate {
  getLatexTemplate() {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}
\\moderncvstyle{banking}
\\moderncvcolor{black}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.82]{geometry}
\\usepackage{multicol}

% Executive styling - professional and authoritative
\\renewcommand{\\namefont}{\\fontsize{24}{24}\\mdseries\\upshape}
\\renewcommand{\\titlefont}{\\fontsize{14}{14}\\mdseries\\upshape}

\\name{{{NAME}}}{}
\\title{{{TITLE}}}
\\address{{{ADDRESS}}}{}{}
\\phone[mobile]{{{PHONE}}}
\\email{{{EMAIL}}}
\\social[linkedin]{{{LINKEDIN}}}

\\nopagenumbers{}

\\begin{document}
\\makecvtitle

\\section{Executive Summary}
\\cvitem{}{{{SUMMARY}}}

\\section{Leadership Experience}
{{EXPERIENCE_CONTENT}}

\\section{Education \\& Credentials}
{{EDUCATION_CONTENT}}

\\section{Core Competencies}
\\begin{multicols}{2}
\\cvitem{Strategic}{{{STRATEGIC_SKILLS}}}
\\cvitem{Operational}{{{OPERATIONAL_SKILLS}}}
\\cvitem{Technical}{{{TECHNICAL_SKILLS}}}
\\cvitem{Leadership}{{{LEADERSHIP_SKILLS}}}
\\end{multicols}

\\section{Strategic Initiatives}
{{PROJECTS_CONTENT}}

\\section{Recognition \\& Board Positions}
{{ACHIEVEMENTS_CONTENT}}

\\end{document}
    `
  }

  getName() {
    return 'Executive Leadership'
  }

  getStyle() {
    return {
      fontFamily: 'Times, serif',
      colors: {
        primary: '#000000',
        secondary: '#374151',
        accent: '#1f2937'
      },
      sections: {
        header: 'center-aligned',
        layout: 'single-column',
        spacing: 'generous'
      }
    }
  }
}

// Minimal Template - Clean and universal
export class MinimalTemplate {
  getLatexTemplate() {
    return `
\\documentclass[11pt,a4paper,sans]{moderncv}
\\moderncvstyle{classic}
\\moderncvcolor{grey}
\\usepackage[utf8]{inputenc}
\\usepackage[scale=0.88]{geometry}

% Minimal clean styling
\\renewcommand{\\sectionfont}{\\large\\bfseries}

\\name{{{NAME}}}{}
\\title{{{TITLE}}}
\\address{{{ADDRESS}}}{}{}
\\phone[mobile]{{{PHONE}}}
\\email{{{EMAIL}}}
\\social[linkedin]{{{LINKEDIN}}}

\\nopagenumbers{}

\\begin{document}
\\makecvtitle

\\section{Summary}
\\cvitem{}{{{SUMMARY}}}

\\section{Experience}
{{EXPERIENCE_CONTENT}}

\\section{Education}
{{EDUCATION_CONTENT}}

\\section{Skills}
\\cvitem{}{{{ALL_SKILLS}}}

\\section{Projects}
{{PROJECTS_CONTENT}}

\\section{Additional}
{{ACHIEVEMENTS_CONTENT}}

\\end{document}
    `
  }

  getName() {
    return 'Minimal Clean'
  }

  getStyle() {
    return {
      fontFamily: 'system-ui, sans-serif',
      colors: {
        primary: '#6b7280',
        secondary: '#9ca3af',
        text: '#374151'
      },
      sections: {
        header: 'left-aligned',
        layout: 'single-column',
        spacing: 'standard'
      }
    }
  }
}
