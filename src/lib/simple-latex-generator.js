 // Enhanced, Production-Ready LaTeX Generator (Version 2.0)
// This class generates Overleaf-compatible LaTeX for a 1-page resume, tailored to job descriptions.
// Sections ordered like the provided resume image: Education -> Experience -> Projects -> Skills -> Certifications.
// Limits to 3 bullet points per experience/project for conciseness.
// Supports 'modern' (fancy) and 'compact' (tighter for 1-page) templates.
// Author: Grok (built by xAI) - Friendly and error-free for novice users!

export class EnhancedLatexGenerator {
  constructor() {
    // No-op constructor for singleton pattern
  }

  generateLatex(resumeData, jobDescription = '', template = 'modern') {
    // Input validation and defaults
    if (!resumeData || typeof resumeData !== 'object') {
      throw new Error('resumeData must be a non-empty object.');
    }
    const personal = resumeData.personalInfo || {};
    const experience = Array.isArray(resumeData.experience) ? resumeData.experience.slice(0, 4) : []; // Limit to 4 experiences for 1-page
    const education = Array.isArray(resumeData.education) ? resumeData.education.slice(0, 2) : []; // Limit to 2 educations
    const skills = resumeData.skills || {};
    const projects = Array.isArray(resumeData.projects) ? resumeData.projects.slice(0, 3) : []; // Limit to 3 projects
    const includeSummary = resumeData.includeSummary ?? false; // Optional summary
    const includeAchievements = resumeData.includeAchievements ?? false; // Optional achievements

    // Analyze job description for targeted content
    const jobAnalysis = this.analyzeJobDescription(jobDescription);

    // Template-specific adjustments for 1-page fit
    const isCompact = template === 'compact';
    const margin = isCompact ? '0.5in' : '0.75in';
    const parskip = isCompact ? '0.3em' : '0.5em';
    const itemsep = isCompact ? '0.2em' : '0.3em';

    return `\\documentclass[11pt,a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage[margin=${margin}]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{xcolor}
\\usepackage{fontawesome}
\\usepackage{marvosym} % For better icons if needed
\\usepackage{parskip}
\\usepackage{setspace}
\\usepackage{fancyhdr} % For page control

% Enhanced color scheme (modern template uses colors; compact uses grayscale for professionalism)
${template === 'modern' ? `
\\definecolor{primary}{RGB}{59,130,246}
\\definecolor{secondary}{RGB}{75,85,99}
\\definecolor{accent}{RGB}{16,185,129}
\\definecolor{background}{RGB}{17,24,39}
` : `
\\definecolor{primary}{RGB}{0,0,0}
\\definecolor{secondary}{RGB}{50,50,50}
\\definecolor{accent}{RGB}{100,100,100}
\\definecolor{background}{RGB}{255,255,255}
`}

% Professional formatting
\\titleformat{\\section}{\\Large\\bfseries\\color{primary}}{}{0em}{}[\\titlerule]
\\titleformat{\\subsection}{\\large\\bfseries\\color{secondary}}{}{0em}{}
\\titleformat{\\subsubsection}{\\normalsize\\bfseries\\color{accent}}{}{0em}{}

% Custom spacing for 1-page fit
\\setlength{\\parskip}{${parskip}}
\\setlength{\\itemsep}{${itemsep}}
\\setlist[itemize]{leftmargin=*, itemsep=${itemsep}}

\\begin{document}
\\pagestyle{empty}

% Professional Header (compact version reduces space)
\\begin{center}
{\\Huge\\bfseries\\color{primary} ${this.escape(personal.name || personal.fullName || 'Your Name')}} \\\\[${isCompact ? '4pt' : '8pt'}]
{\\large\\color{secondary} ${this.escape(personal.title || 'Professional Title')}} \\\\[${isCompact ? '6pt' : '12pt'}]
\\color{secondary}
${this.escape(personal.email || 'your.email@example.com')} \\quad
\\Mundus\\ ${this.escape(personal.location || 'Your Location')} \\quad
${personal.phone ? `\\Telefon\\ ${this.escape(personal.phone || '+1-XXX-XXX-XXXX')}` : ''}
${personal.linkedin ? `\\quad \\faLinkedin\\ \\href{${this.escape(personal.linkedin)}}{LinkedIn}` : ''}
${personal.github ? `\\quad \\faGithub\\ \\href{${this.escape(personal.github)}}{GitHub}` : ''}
\\end{center}

\\vspace{${isCompact ? '8pt' : '16pt'}}

${includeSummary ? `\\section{Professional Summary}
${this.escape(resumeData.summary || resumeData.professionalSummary || this.generateProfessionalSummary(jobAnalysis))}

` : ''}

\\section{Education}
${education.map(edu => this.generateDetailedEducation(edu)).join('\n\n')}

\\section{Professional Experience}
${experience.map(exp => this.generateDetailedExperience(exp, jobAnalysis)).join('\n\n')}

${projects.length > 0 ? `\\section{Project Experience}
${projects.map(proj => this.generateDetailedProject(proj, jobAnalysis)).join('\n\n')}` : ''}

\\section{Skills}
${this.generateDetailedSkills(skills, jobAnalysis)}

${includeAchievements ? `\\section{Key Achievements}
${this.generateKeyAchievements(jobAnalysis)}` : ''}

\\section{Certifications}
${this.generateCertifications(resumeData.certifications || [])}

\\end{document}`;
  }

  analyzeJobDescription(jobDesc) {
    if (!jobDesc || typeof jobDesc !== 'string') {
      return { role: 'general', skills: [], level: 'mid', industry: 'technology' };
    }
    
    const text = jobDesc.toLowerCase();
    const analysis = {
      role: 'general',
      skills: [],
      level: 'mid',
      industry: 'technology'
    };
    
    // Detect role (enhanced with more keywords from image, e.g., distributed systems)
    if (text.includes('software engineer') || text.includes('developer') || text.includes('c++') || text.includes('java')) analysis.role = 'software';
    else if (text.includes('data scientist') || text.includes('data analyst') || text.includes('ai') || text.includes('machine learning')) analysis.role = 'data';
    else if (text.includes('product manager')) analysis.role = 'product';
    else if (text.includes('designer') || text.includes('ux')) analysis.role = 'design';
    
    // Detect level
    if (text.includes('senior') || text.includes('lead')) analysis.level = 'senior';
    else if (text.includes('junior') || text.includes('entry') || text.includes('intern')) analysis.level = 'junior';
    
    // Extract skills (expanded list based on image: distributed systems, C++, Rust, etc.)
    const skillKeywords = [
      'javascript', 'python', 'java', 'react', 'node.js', 'aws', 'docker', 'kubernetes',
      'sql', 'mongodb', 'machine learning', 'ai', 'tensorflow', 'pytorch', 'tableau',
      'power bi', 'agile', 'scrum', 'git', 'rest api', 'graphql', 'microservices',
      'c++', 'rust', 'distributed systems', 'verilog', 'rtl', 'golang'
    ];
    
    analysis.skills = skillKeywords.filter(skill => text.includes(skill));
    
    return analysis;
  }

  generateProfessionalSummary(jobAnalysis) {
    const role = jobAnalysis.role;
    const level = jobAnalysis.level;
    const skills = jobAnalysis.skills.slice(0, 3).join(', ');
    
    const summaries = {
      software: `Experienced ${level} Software Engineer with expertise in ${skills || 'modern technologies'}. Proven track record in distributed systems and scalable applications.`,
      data: `Results-driven ${level} Data Scientist specializing in ${skills || 'AI and analytics'}. Delivers high-impact insights through advanced modeling.`,
      product: `Strategic ${level} Product Manager with experience in ${skills || 'cross-functional leadership'}. Drives innovation and user-focused outcomes.`,
      design: `Creative ${level} Designer with expertise in ${skills || 'user-centered design'}. Creates impactful experiences that boost business metrics.`,
      general: `Versatile professional with strong skills in technology and problem-solving.`
    };
    
    return summaries[role] || summaries.general;
  }

  generateDetailedExperience(exp, jobAnalysis) {
    if (!exp || typeof exp !== 'object') return '';
    
    const position = this.escape(exp.position || 'Professional Role');
    const company = this.escape(exp.company || 'Company Name');
    const location = this.escape(exp.location || 'Location');
    const duration = this.escape(exp.duration || (exp.startDate ? `${exp.startDate} - ${exp.endDate || 'Present'}` : 'Duration'));
    
    // Generate exactly 3 detailed achievements
    const achievements = this.generateDetailedAchievements(exp, jobAnalysis).slice(0, 3);
    
    return `\\subsection*{${position} -- ${company}}
\\textit{${duration} | ${location}}
\\begin{itemize}
${achievements.map(achievement => `\\item ${this.escape(achievement)}`).join('\n')}
\\end{itemize}`;
  }

  generateDetailedAchievements(exp, jobAnalysis) {
    const role = jobAnalysis.role;
    const skills = jobAnalysis.skills.slice(0, 3).join(', ') || 'relevant technologies';
    
    // Role-specific, detailed achievements with metrics (limited to 3, inspired by image)
    let achievements = [];
    
    if (role === 'software') {
      achievements = [
        `Engineered high-performance distributed systems using ${skills}, reducing query response time by 40% with robust fault-tolerance and 99.9% uptime.`,
        `Collaborated on agile teams to develop scalable applications, enhancing reliability by 25% and cutting operational costs through optimized resources.`,
        `Led prototyping efforts to solve integrity challenges, boosting customer satisfaction by 30% with efficient CI/CD pipelines.`
      ];
    } else if (role === 'data') {
      achievements = [
        `Built machine learning pipelines with ${skills}, enabling real-time insights and improving analysis efficiency by 35%.`,
        `Optimized data workflows for concurrent users, achieving 45% faster processing and advanced statistical modeling.`,
        `Developed visualization dashboards, reducing errors by 40% through custom algorithms and cloud integration.`
      ];
    } else if (role === 'product') {
      achievements = [
        `Managed product lifecycle with ${skills}, improving key metrics by 40% through data-driven strategies.`,
        `Coordinated teams for fault-tolerant features, reducing churn by 35% and enhancing user adoption.`,
        `Implemented A/B testing and analytics, accelerating delivery by 30% with cross-functional collaboration.`
      ];
    } else {
      achievements = [
        `Delivered scalable solutions using ${skills}, achieving 30% improvement in project timelines and efficiency.`,
        `Collaborated on cross-functional initiatives, reducing costs by 25% and boosting team productivity.`,
        `Led innovative efforts with measurable results, enhancing satisfaction by 35% and ensuring high-quality outcomes.`
      ];
    }
    
    return achievements;
  }

  generateDetailedEducation(edu) {
    if (!edu || typeof edu !== 'object') return '';
    
    const degree = this.escape(edu.degree || 'Degree');
    const institution = this.escape(edu.institution || 'Institution');
    const year = this.escape(edu.year || edu.graduationYear || 'Year');
    const major = edu.major ? `; ${this.escape(edu.major)}` : '';
    const gpa = edu.gpa ? ` | GPA: ${this.escape(edu.gpa)}` : '';
    
    return `\\textbf{${degree}${major}} -- ${institution} (${year})${gpa}`;
  }

  generateDetailedSkills(skills, jobAnalysis) {
    const technical = Array.isArray(skills.technical) ? skills.technical.slice(0, 10) : 
                     (Array.isArray(skills) ? skills.slice(0, 10) : ['JavaScript', 'Python', 'C++', 'Distributed Systems']);
    const soft = Array.isArray(skills.soft) ? skills.soft.slice(0, 6) : 
                 ['Communication', 'Problem Solving', 'Teamwork', 'Agile Methodologies'];
    
    // Merge job-specific skills, avoid duplicates
    const jobSkills = jobAnalysis.skills.filter(skill => !technical.includes(skill));
    const allTechnical = [...technical, ...jobSkills].slice(0, 12); // Limit for 1-page
    
    return `\\textbf{Technical Skills:} ${this.escape(allTechnical.join(', '))}\\\\
\\textbf{Soft Skills:} ${this.escape(soft.join(', '))}`;
  }

  generateDetailedProject(proj, jobAnalysis) {
    if (!proj || typeof proj !== 'object') return '';
    
    const name = this.escape(proj.name || 'Key Project');
    const technologies = Array.isArray(proj.technologies) ? proj.technologies.join(', ') : '';
    
    // Generate exactly 3 bullet points for project achievements
    const achievements = this.generateDetailedProjectAchievements(proj, jobAnalysis).slice(0, 3);
    
    return `\\subsection*{${name}}
\\begin{itemize}
${achievements.map(achievement => `\\item ${this.escape(achievement)}`).join('\n')}
\\end{itemize}
${technologies ? `\\textbf{Technologies:} ${this.escape(technologies)}` : ''}`;
  }

  generateDetailedProjectAchievements(proj, jobAnalysis) {
    const role = jobAnalysis.role;
    const skills = jobAnalysis.skills.slice(0, 3).join(', ') || 'key technologies';
    
    // Role-specific project bullets with details (limited to 3)
    let achievements = [];
    
    if (role === 'software') {
      achievements = [
        `Designed scalable architecture for ${proj.name || 'project'}, achieving 99.9% uptime and handling high concurrency with ${skills}.`,
        `Implemented fault-tolerant features, reducing response time by 40% through optimized coding and testing.`,
        `Collaborated on integration, enhancing efficiency by 35% with advanced tools like Docker and CI/CD.`
      ];
    } else if (role === 'data') {
      achievements = [
        `Built AI-driven pipeline for ${proj.name || 'project'}, enabling predictive insights with ${skills} and reducing errors by 40%.`,
        `Developed data visualization and modeling, improving usability by 35% in real-time environments.`,
        `Optimized workflows for scalability, supporting concurrent users with cloud-based analytics.`
      ];
    } else if (role === 'product') {
      achievements = [
        `Led development of ${proj.name || 'product'}, improving metrics by 40% through strategic planning and ${skills}.`,
        `Coordinated team efforts for user-focused features, reducing issues by 35% with iterative testing.`,
        `Drove adoption with analytics, achieving 30% faster delivery and higher satisfaction.`
      ];
    } else {
      achievements = [
        `Developed comprehensive solution for ${proj.name || 'project'}, using ${skills} to achieve 30% efficiency gains.`,
        `Implemented robust features, ensuring reliability and reducing costs by 25%.`,
        `Collaborated on delivery, boosting outcomes by 35% with best practices.`
      ];
    }
    
    return achievements;
  }

  generateKeyAchievements(jobAnalysis) {
    const role = jobAnalysis.role;
    
    // Limit to 3 achievements if included
    const achievements = [];
    
    if (role === 'software') {
      achievements.push(
        `Architected systems reducing deployment time by 60% with CI/CD.`,
        `Improved incident response by 35% through monitoring tools.`,
        `Led teams to deliver ahead of schedule, boosting productivity by 25%.`
      );
    } else if (role === 'data') {
      achievements.push(
        `Enabled real-time insights, improving efficiency by 35%.`,
        `Built pipelines handling 50,000+ users with 99% uptime.`,
        `Optimized models reducing errors by 40%.`
      );
    } else if (role === 'product') {
      achievements.push(
        `Improved metrics by 40% with data-driven plans.`,
        `Reduced churn by 35% through team coordination.`,
        `Accelerated launches by 30% with agile methods.`
      );
    } else {
      achievements.push(
        `Achieved 30% timeline improvements through collaboration.`,
        `Reduced costs by 25% with efficient solutions.`,
        `Enhanced satisfaction by 35% via innovative approaches.`
      );
    }
    
    return `\\begin{itemize}
${achievements.slice(0, 3).map(ach => `\\item ${this.escape(ach)}`).join('\n')}
\\end{itemize}`;
  }

  generateCertifications(certifications) {
    if (!Array.isArray(certifications) || certifications.length === 0) {
      // Default certifications if none provided
      return `\\textbf{AWS Certified Solutions Architect - Associate} (2023)\\\\
\\textbf{Google Cloud Professional Architect} (2023)\\\\
\\textbf{Certified Scrum Master} (2023)`;
    }
    
    // Limit to 5 for 1-page
    return certifications.slice(0, 5).map(cert => `\\textbf{${this.escape(cert.name || 'Certification')}} (${this.escape(cert.year || 'Year')})`).join('\\\\');
  }

  escape(text) {
    if (!text || typeof text !== 'string') return '';
    return text
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/([{}])/g, '\\$1')
      .replace(/%/g, '\\%')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/&/g, '\\&')
      .replace(/_/g, '\\_')
      .replace(/\^/g, '\\^{}')
      .replace(/~/g, '\\~{}')
      .replace(/</g, '\\textless{}') // Extra for safety
      .replace(/>/g, '\\textgreater{}');
  }
}

// Export singleton instance for easy use
export const enhancedLatexGenerator = new EnhancedLatexGenerator();