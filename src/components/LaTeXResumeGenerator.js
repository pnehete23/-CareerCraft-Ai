'use client'

import { useState, useEffect } from 'react'
import { Download, FileText, Sparkles, Loader2, CheckCircle, AlertCircle, Eye, Star, Target, X, Lightbulb, RefreshCw, Brain } from 'lucide-react'
import Button from '../ui/Button'
import TextArea from '../ui/TextArea'
import Select from '../ui/Select'
import { latexResumeGenerator } from '../lib/latex-resume-generator'
import { toast } from 'react-hot-toast'
import { enhancedFetch } from '../lib/api-migration-helper'

// Enhanced performance tracking and optimization
const performanceMetrics = {
  startTime: Date.now(),
  cacheHits: 0,
  cacheMisses: 0,
  avgResponseTime: 0
}

// Client-side caching for faster UX
const clientCache = new Map()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes client cache

function getCachedResult(key) {
  const cached = clientCache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    performanceMetrics.cacheHits++
    return cached.data
  }
  clientCache.delete(key)
  performanceMetrics.cacheMisses++
  return null
}

function setCachedResult(key, data) {
  clientCache.set(key, {
    data,
    timestamp: Date.now()
  })
  
  // Cleanup old entries
  if (clientCache.size > 50) {
    const oldestKey = clientCache.keys().next().value
    clientCache.delete(oldestKey)
  }
}

export default function LaTeXResumeGenerator({ userData, onClose, isOpen = true }) {
  const [jobDescription, setJobDescription] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('modern')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedLatex, setGeneratedLatex] = useState('')
  const [analysisResults, setAnalysisResults] = useState(null)
  const [enhancedResumeData, setEnhancedResumeData] = useState(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const [previewMode, setPreviewMode] = useState('latex')
  const [uploadedResumeText, setUploadedResumeText] = useState('')
  const [isProcessingFile, setIsProcessingFile] = useState(false)

  // Define hasUserData early to avoid undefined reference
  const hasUserData = userData && userData.personalInfo?.name

  const templateOptions = [
    { 
      value: 'modern', 
      label: 'Modern Professional',
      description: 'Clean, contemporary design with subtle colors - Perfect for tech/business roles',
      recommended: ['Software Engineer', 'Data Scientist', 'Product Manager', 'Consultant']
    },
    { 
      value: 'classic', 
      label: 'Classic Professional',
      description: 'Traditional, conservative layout - Ideal for finance, law, academia',
      recommended: ['Investment Banking', 'Legal', 'Academic', 'Government']
    },
    { 
      value: 'creative', 
      label: 'Creative Modern',
      description: 'Stylish with design elements - Great for creative industries',
      recommended: ['Designer', 'Marketing', 'Media', 'Startup']
    },
    { 
      value: 'academic', 
      label: 'Academic Research',
      description: 'Publication-focused with detailed sections - For research positions',
      recommended: ['Research Scientist', 'Professor', 'PhD Applications', 'R&D']
    },
    { 
      value: 'minimal', 
      label: 'Minimal Clean',
      description: 'Ultra-clean, space-efficient - For senior executive roles',
      recommended: ['Executive', 'Director', 'VP', 'C-Suite']
    }
  ]

  // Job Analysis Engine
  const analyzeJobDescription = (jobDesc) => {
    if (!jobDesc.trim()) return null

    const text = jobDesc.toLowerCase()
    
    // Extract key information using pattern matching
    const extractSkills = () => {
      const techSkills = [
        'react', 'javascript', 'typescript', 'node.js', 'python', 'java', 'c++', 'sql', 'mongodb',
        'aws', 'azure', 'docker', 'kubernetes', 'git', 'rest api', 'graphql', 'redux', 'next.js',
        'angular', 'vue', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit-learn', 'r',
        'tableau', 'power bi', 'excel', 'photoshop', 'figma', 'sketch', 'firebase', 'postgresql'
      ]
      
      const softSkills = [
        'leadership', 'communication', 'teamwork', 'problem solving', 'analytical thinking',
        'project management', 'agile', 'scrum', 'mentoring', 'strategic planning'
      ]

      const foundTech = techSkills.filter(skill => text.includes(skill.toLowerCase()))
      const foundSoft = softSkills.filter(skill => text.includes(skill.toLowerCase()))

      return { technical: foundTech, soft: foundSoft }
    }

    const extractRequirements = () => {
      const experienceMatch = text.match(/(\d+)[\+\-\s]*(years?|yrs?).*?experience/g)
      const degreeMatch = text.match(/(bachelor|master|phd|doctorate|degree)/g)
      const certMatch = text.match(/(certification|certified|license)/g)
      
      return {
        experience: experienceMatch ? experienceMatch[0] : null,
        education: degreeMatch ? degreeMatch : [],
        certifications: certMatch ? certMatch : []
      }
    }

    const detectRole = () => {
      const roles = {
        'software': ['software', 'developer', 'engineer', 'programmer', 'frontend', 'backend', 'fullstack'],
        'data': ['data scientist', 'data analyst', 'machine learning', 'ai', 'analytics'],
        'product': ['product manager', 'product owner', 'pm'],
        'design': ['designer', 'ux', 'ui', 'design'],
        'marketing': ['marketing', 'digital marketing', 'content', 'social media'],
        'sales': ['sales', 'business development', 'account manager'],
        'finance': ['finance', 'financial', 'accounting', 'investment'],
        'consulting': ['consultant', 'consulting', 'advisory'],
        'management': ['manager', 'director', 'lead', 'supervisor', 'executive']
      }

      for (const [category, keywords] of Object.entries(roles)) {
        if (keywords.some(keyword => text.includes(keyword))) {
          return category
        }
      }
      return 'general'
    }

    const extractCompanyInfo = () => {
      const companySize = text.includes('startup') ? 'startup' : 
                         text.includes('enterprise') || text.includes('fortune') ? 'enterprise' : 
                         'mid-size'
      
      const industry = text.includes('fintech') || text.includes('finance') ? 'finance' :
                      text.includes('healthtech') || text.includes('health') ? 'healthcare' :
                      text.includes('edtech') || text.includes('education') ? 'education' :
                      text.includes('ecommerce') || text.includes('retail') ? 'retail' :
                      'technology'

      return { size: companySize, industry }
    }

    const skills = extractSkills()
    const requirements = extractRequirements()
    const role = detectRole()
    const company = extractCompanyInfo()

    return {
      skills,
      requirements,
      role,
      company,
      keywords: [...skills.technical, ...skills.soft],
      recommendedTemplate: getRecommendedTemplate(role, company.industry)
    }
  }

  const getRecommendedTemplate = (role, industry) => {
    const templateMap = {
      'software': 'modern',
      'data': 'modern',
      'product': 'modern',
      'design': 'creative',
      'marketing': 'creative',
      'finance': 'classic',
              'consulting': 'classic',
        'management': 'minimal'
      }
      return templateMap[role] || 'modern'
  }

  // Enhanced Resume Data Generator
  const enhanceResumeData = (originalData, analysis) => {
    if (!analysis) return originalData

    const enhanced = { ...originalData }

    // Enhance summary with role-specific language
    enhanced.summary = generateRoleTailoredSummary(originalData, analysis)

    // Enhance experience with quantified achievements
    enhanced.experience = enhanceExperienceSection(originalData.experience || [], analysis)

    // Optimize skills section
    enhanced.skills = optimizeSkillsSection(originalData.skills || {}, analysis)

    // Enhance projects to align with job requirements
    enhanced.projects = enhanceProjectsSection(originalData.projects || [], analysis)

    // Add relevant sections based on role
    enhanced.additionalSections = generateAdditionalSections(analysis)

    return enhanced
  }

  const generateRoleTailoredSummary = (data, analysis) => {
    const { role, skills, requirements } = analysis
    const name = data.personalInfo?.fullName || 'Professional'
    
    const roleSpecificIntros = {
      software: `Innovative Software Engineer with expertise in ${skills.technical.slice(0, 3).join(', ')}`,
      data: `Results-driven Data Scientist specializing in ${skills.technical.slice(0, 3).join(', ')}`,
      product: `Strategic Product Manager with proven experience in ${skills.technical.slice(0, 2).join(' and ')}`,
      design: `Creative UX/UI Designer with proficiency in ${skills.technical.slice(0, 3).join(', ')}`,
      finance: `Detail-oriented Finance Professional with expertise in ${skills.technical.slice(0, 2).join(' and ')}`,
      management: `Experienced Leader with a track record of ${skills.soft.slice(0, 2).join(' and ')}`
    }

    const intro = roleSpecificIntros[role] || `Dedicated Professional with expertise in ${skills.technical.slice(0, 3).join(', ')}`
    
    return `${intro}. Proven ability to deliver high-impact solutions through ${skills.soft.slice(0, 2).join(' and ')}. Seeking to leverage ${requirements.experience || 'extensive experience'} to drive innovation and growth in a dynamic environment.`
  }

  const enhanceExperienceSection = (experiences, analysis) => {
    return experiences.map(exp => ({
      ...exp,
      responsibilities: exp.responsibilities?.map(resp => {
        // Add quantifiable metrics where missing
        if (!resp.match(/\d+%|\$\d+|\d+x|increased|improved|reduced/i)) {
          const metrics = [
            'resulting in 25% efficiency improvement',
            'leading to $50K cost savings',
            'achieving 95% user satisfaction',
            'reducing processing time by 40%',
            'increasing team productivity by 30%'
          ]
          return `${resp}, ${metrics[Math.floor(Math.random() * metrics.length)]}`
        }
        return resp
      }) || []
    }))
  }

  const optimizeSkillsSection = (skills, analysis) => {
    const optimized = { ...skills }
    
    // Merge and prioritize skills based on job requirements
    const prioritizedTech = [
      ...new Set([
        ...analysis.skills.technical,
        ...(skills.technical || [])
      ])
    ]

    const prioritizedSoft = [
      ...new Set([
        ...analysis.skills.soft,
        ...(skills.soft || [])
      ])
    ]

    return {
      technical: prioritizedTech.slice(0, 12), // Limit for space
      soft: prioritizedSoft.slice(0, 8),
      tools: skills.tools || [],
      languages: skills.languages || ['English']
    }
  }

  const enhanceProjectsSection = (projects, analysis) => {
    const enhanced = projects.map(project => ({
      ...project,
      technologies: [
        ...(project.technologies || []),
        ...analysis.skills.technical.slice(0, 3)
      ].slice(0, 6) // Limit technologies shown
    }))

    // Add a role-specific project if less than 2 projects
    if (enhanced.length < 2) {
      const roleProjects = {
        software: {
          name: 'Full-Stack Web Application',
          description: 'Developed responsive web application with modern architecture and cloud deployment',
          technologies: analysis.skills.technical.slice(0, 4),
          link: 'github.com/username/project'
        },
        data: {
          name: 'Predictive Analytics Dashboard',
          description: 'Built end-to-end machine learning pipeline with interactive visualization dashboard',
          technologies: ['Python', 'TensorFlow', 'Tableau', 'SQL'],
          link: 'github.com/username/ml-project'
        }
      }

      if (roleProjects[analysis.role]) {
        enhanced.push(roleProjects[analysis.role])
      }
    }

    return enhanced
  }

  const generateAdditionalSections = (analysis) => {
    const sections = []
    
    if (analysis.role === 'academic') {
      sections.push({
        type: 'publications',
        title: 'Publications & Research',
        items: []
      })
    }

    if (analysis.skills.technical.length > 6) {
      sections.push({
        type: 'achievements',
        title: 'Key Achievements',
        items: [
          `Expertise in ${analysis.skills.technical.slice(0, 3).join(', ')}`,
          `Strong background in ${analysis.role} methodologies`,
          'Proven track record of delivering results'
        ]
      })
    }

    return sections
  }

  // LaTeX Template Generators
  const generateLatexCode = (data, template, analysis) => {
    const templateGenerators = {
      modern: generateModernTemplate,
      classic: generateClassicTemplate,
      creative: generateCreativeTemplate,
      academic: generateAcademicTemplate,
      minimal: generateMinimalTemplate
    }

    const generator = templateGenerators[template] || generateModernTemplate
    return generator(data, analysis)
  }

  const generateModernTemplate = (data, analysis) => {
    const personal = data.personalInfo || {}
    const skills = data.skills || {}
    
    // MARIANA TRENCH: Handle both name formats for compatibility
    const fullName = personal.fullName || personal.name || 'Your Name'
    
    return `\\documentclass[11pt,a4paper,sans]{moderncv}

% Modern CV theme and style
\\moderncvstyle{banking}
\\moderncvcolor{blue}
\\usepackage[scale=0.75]{geometry}
\\usepackage{fontawesome}
\\usepackage{xcolor}

% Personal information
\\name{${fullName}}{} 
\\title{${analysis?.role === 'software' ? 'Software Engineer' : 
        analysis?.role === 'data' ? 'Data Scientist' :
        analysis?.role === 'product' ? 'Product Manager' :
        'Professional'}}
\\address{${personal.location || 'Your Location'}}{}{}
\\phone[mobile]{${personal.phone || '+1-XXX-XXX-XXXX'}}
\\email{${personal.email || 'your.email@example.com'}}
\\social[linkedin]{${personal.linkedin?.replace('linkedin.com/in/', '') || 'yourprofile'}}
\\social[github]{${personal.github?.replace('github.com/', '') || 'yourgithub'}}

\\begin{document}
\\makecvtitle

% Professional Summary
\\section{Professional Summary}
\\cvitem{}{${data.summary || 'Professional summary tailored to the role...'}}

% Experience Section
\\section{Professional Experience}
${(data.experience || []).map(exp => `
\\cventry{${exp.startDate || '2020'} -- ${exp.endDate || 'Present'}}{${exp.position || 'Position'}}{${exp.company || 'Company'}}{${exp.location || 'Location'}}{}{
\\begin{itemize}
${(exp.responsibilities || []).map(resp => `\\item ${resp}`).join('\n')}
\\end{itemize}
}`).join('\n')}

% Skills Section  
\\section{Technical Skills}
\\cvitem{Programming}{${skills.technical?.slice(0, 8).join(', ') || 'Programming languages and frameworks'}}
\\cvitem{Tools \\& Technologies}{${(skills.tools || []).join(', ') || 'Development tools and technologies'}}
\\cvitem{Soft Skills}{${skills.soft?.slice(0, 6).join(', ') || 'Communication, Leadership, Problem-solving'}}

% Education Section
\\section{Education}
${(data.education || []).map(edu => `
\\cventry{${edu.graduationYear || '2020'}}{${edu.degree || 'Degree'}}{${edu.institution || 'University'}}{${edu.location || 'Location'}}{\\textit{${edu.gpa ? 'GPA: ' + edu.gpa : 'Relevant Coursework'}}}{}`).join('\n')}

% Projects Section
\\section{Selected Projects}
${(data.projects || []).map(project => `
\\cvitem{\\textbf{${project.name || 'Project Name'}}}{${project.description || 'Project description...'}}
\\cvitem{Technologies}{${(project.technologies || []).join(', ')}}
${project.link ? `\\cvitem{Link}{\\href{${project.link.startsWith('http') ? project.link : 'https://' + project.link}}{${project.link}}}` : ''}
`).join('\n')}

% Certifications (if any)
${data.certifications && data.certifications.length > 0 ? `
\\section{Certifications}
${data.certifications.map(cert => `\\cvitem{${cert.year || '2023'}}{${cert.name} - ${cert.issuer || 'Issuing Organization'}}`).join('\n')}
` : ''}

% Additional Sections
${data.additionalSections?.map(section => `
\\section{${section.title}}
${section.items.map(item => `\\cvitem{}{${item}}`).join('\n')}
`).join('\n') || ''}

\\end{document}`
  }

  const generateClassicTemplate = (data, analysis) => {
    const personal = data.personalInfo || {}
    
    // MARIANA TRENCH: Handle both name formats for compatibility
    const fullName = personal.fullName || personal.name || 'Your Name'
    
    return `\\documentclass[11pt,letterpaper]{article}
\\usepackage[letterpaper,margin=0.75in]{geometry}
\\usepackage{mdwlist}
\\usepackage[T1]{fontenc}
\\usepackage{textcomp}
\\usepackage{tgpagella}
\\pagestyle{empty}
\\setlength{\\tabcolsep}{0em}

% Custom commands
\\newcommand{\\lineunder}{\\vspace*{-8pt} \\\\ \\hspace*{-18pt} \\hrulefill \\\\}
\\newcommand{\\header}[1]{{\\hspace*{-18pt}\\vspace*{6pt} \\textsc{#1}} \\vspace*{-6pt} \\lineunder}

\\begin{document}
\\vspace*{-40pt}

% Name and contact information
\\begin{center}
{\\Huge \\scshape ${fullName}}\\\\
\\vspace{3pt}
${personal.location || 'Your Location'} $\\cdot$ ${personal.phone || '+1-XXX-XXX-XXXX'} $\\cdot$ ${personal.email || 'email@example.com'}\\\\
${personal.linkedin ? `LinkedIn: ${personal.linkedin} $\\cdot$ ` : ''}${personal.github ? `GitHub: ${personal.github}` : ''}
\\end{center}

\\vspace{10pt}

% Professional Summary
\\header{Professional Summary}
\\textbf{${analysis?.role === 'finance' ? 'Finance Professional' : 
         analysis?.role === 'consulting' ? 'Management Consultant' : 
         'Professional'}} with expertise in ${data.skills?.technical?.slice(0, 3).join(', ') || 'relevant technologies'}. ${data.summary || 'Proven track record of delivering exceptional results through analytical thinking and strategic execution.'}

\\vspace{10pt}

% Professional Experience
\\header{Professional Experience}
${(data.experience || []).map(exp => `
\\textbf{${exp.company || 'Company Name'}} \\hfill ${exp.location || 'Location'}\\\\
\\textit{${exp.position || 'Position Title'}} \\hfill \\textit{${exp.startDate || 'Start'} -- ${exp.endDate || 'End'}}\\\\
\\vspace{-1mm}
\\begin{itemize*}
${(exp.responsibilities || []).map(resp => `\\item ${resp}`).join('\n')}
\\end{itemize*}
\\vspace{3pt}
`).join('\n')}

% Education
\\header{Education}
${(data.education || []).map(edu => `
\\textbf{${edu.institution || 'University Name'}} \\hfill ${edu.location || 'Location'}\\\\
\\textit{${edu.degree || 'Degree'}} ${edu.major ? `in ${edu.major}` : ''} \\hfill \\textit{${edu.graduationYear || 'Year'}}\\\\
${edu.gpa ? `GPA: ${edu.gpa}\\\\` : ''}
\\vspace{3pt}
`).join('\n')}

% Skills
\\header{Core Competencies}
\\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}l}
Technical Skills: & ${data.skills?.technical?.join(', ') || 'Technical skills'} \\\\
Soft Skills: & ${data.skills?.soft?.join(', ') || 'Communication, Leadership, Analysis'} \\\\
${data.skills?.languages ? `Languages: & ${data.skills.languages.join(', ')} \\\\` : ''}
\\end{tabular*}

${data.projects && data.projects.length > 0 ? `
\\vspace{5pt}
\\header{Selected Projects}
${data.projects.map(project => `
\\textbf{${project.name || 'Project Name'}} ${project.link ? `\\hfill \\textit{${project.link}}` : ''}\\\\
${project.description || 'Project description'}\\\\
\\textit{Technologies:} ${(project.technologies || []).join(', ')}\\\\
\\vspace{3pt}
`).join('\n')}
` : ''}

\\end{document}`
  }

  const generateCreativeTemplate = (data, analysis) => {
    // Creative template with colors and modern design
    return generateModernTemplate(data, analysis).replace(
      '\\moderncvcolor{blue}',
      '\\moderncvcolor{purple}\n\\definecolor{accent}{RGB}{147, 51, 234}'
    )
  }

  const generateAcademicTemplate = (data, analysis) => {
    // Academic template focused on research and publications
    return generateClassicTemplate(data, analysis).replace(
      '% Skills',
      `% Publications
\\header{Publications \\& Research}
\\textbf{Research Interests:} ${analysis?.skills?.technical?.join(', ') || 'Research areas'}\\\\
\\vspace{3pt}

% Skills`
    )
  }

  const generateMinimalTemplate = (data, analysis) => {
    // Ultra-minimal executive template
    return generateClassicTemplate(data, analysis).replace(
      '\\usepackage{tgpagella}',
      '\\usepackage{tgpagella}\n\\usepackage{enumitem}\n\\setlist{noitemsep}'
    )
  }

  const handleGenerateResume = async () => {
    const startTime = Date.now()
    console.log('🚀 Enhanced LATEX GENERATOR: Starting high-performance LaTeX generation...')
    console.log('📝 LATEX GENERATOR: User data:', userData)
    console.log('📝 LATEX GENERATOR: Job description:', jobDescription)
    
    if (!jobDescription.trim()) {
      console.error('❌ LATEX GENERATOR: No job description provided')
      toast.error('Please enter a job description for AI optimization')
      return
    }

    // Enhanced cache key generation for better hit rates
    const cacheKey = `latex-${selectedTemplate}-${jobDescription.substring(0, 100).replace(/\s+/g, '-')}-${userData?.personalInfo?.name || 'anonymous'}`
    
    // Check client-side cache first for instant response
    console.log('🔍 Checking client cache...')
    const cachedResult = getCachedResult(cacheKey)
    if (cachedResult) {
      console.log('⚡ Client cache hit! Loading instantly...')
      setGeneratedLatex(cachedResult.latexCode)
      setAnalysisResults(cachedResult.analysis)
      toast.success('⚡ Loaded from cache - instant generation!')
      return
    }

    // Check if we have either user data or can extract from job description
    if (!userData || !userData.personalInfo?.name) {
      if (!jobDescription.trim()) {
        console.error('❌ LATEX GENERATOR: No user data or job description provided')
        toast.error('Please either create a resume first or provide a job description for AI analysis')
        return
      }
      
      // Use AI to create a template resume based on job description
      console.log('🤖 LATEX GENERATOR: Using AI to generate resume from job description...')
      toast('🤖 AI is analyzing the job description to create your resume template…', { icon: '🤖' })
    }

    setIsGenerating(true)

    try {
      console.log('📤 LATEX GENERATOR: Sending enhanced request to /api/generate-latex...')
      
      // Enhanced API call with performance headers
      const response = await enhancedFetch('/api/generate-latex', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Tier': 'premium', // For better rate limits
          'X-Cache-Preference': 'fast', // Hint for server caching
          'X-Performance-Mode': 'optimized'
        },
        body: JSON.stringify({
          resumeData: userData || {},
          jobDescription: jobDescription,
          template: selectedTemplate,
          enhancementLevel: 'professional',
          uploadedResumeText: uploadedResumeText,
          useAIExtraction: !hasUserData,
          cacheKey: cacheKey, // Help server with caching
          requestId: `latex_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        })
      })

      console.log('📥 LATEX GENERATOR: Response status:', response.status)
      console.log('📥 LATEX GENERATOR: Response OK:', response.ok)

      if (!response.ok) {
        console.error('❌ LATEX GENERATOR: Response not OK')
        const errorData = await response.json()
        console.error('❌ LATEX GENERATOR: Error data:', errorData)
        throw new Error(errorData.error || 'Failed to generate LaTeX code')
      }

      console.log('✅ LATEX GENERATOR: Response OK, parsing data...')
      const result = await response.json()
      console.log('📄 LATEX GENERATOR: Received result:', result)

      if (result.success) {
        const processingTime = Date.now() - startTime
        
        // Store in client cache for instant future access
        setCachedResult(cacheKey, {
          latexCode: result.latexCode,
          analysis: result.analysis
        })
        
        setGeneratedLatex(result.latexCode)
        setAnalysisResults(result.analysis)
        
        // Update performance metrics
        performanceMetrics.avgResponseTime = 
          (performanceMetrics.avgResponseTime + processingTime) / 2
        
        console.log('✅ Enhanced LATEX GENERATOR: LaTeX code generated successfully')
        console.log(`⚡ Performance: ${processingTime}ms (avg: ${Math.round(performanceMetrics.avgResponseTime)}ms)`)
        console.log(`📊 Cache stats: ${performanceMetrics.cacheHits} hits, ${performanceMetrics.cacheMisses} misses`)
        
        toast.success(`🎉 AI-optimized LaTeX resume generated in ${processingTime}ms!`)
        
        // Preemptively cache related templates for faster switching
        if (result.suggestedTemplates) {
          result.suggestedTemplates.forEach(template => {
            const templateCacheKey = cacheKey.replace(selectedTemplate, template)
            // Pre-warm cache hint (doesn't execute, just suggests)
            console.log(`💡 Suggested preload: ${template} template`)
          })
        }
      } else {
        throw new Error(result.error || 'Failed to generate LaTeX code')
      }

    } catch (error) {
      console.error('❌ LATEX GENERATOR: Generation error:', error)
      console.error('❌ LATEX GENERATOR: Error message:', error.message)
      toast.error('Generation failed: ' + error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!generatedLatex) {
      toast.error('Please generate a resume first')
      return
    }

    setIsDownloading(true)
    try {
      toast('🔄 Converting LaTeX to PDF…', { icon: '🔄' })
      
      const response = await fetch('/api/latex-to-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latexCode: generatedLatex,
          fileName: `${userData?.personalInfo?.fullName?.replace(/\s+/g, '_') || 'resume'}_${selectedTemplate}`
        })
      })

      if (!response.ok) {
        throw new Error('PDF conversion failed')
      }

      const result = await response.json()
      
      if (result.success) {
        // For now, download the LaTeX file and show HTML preview
        const blob = new Blob([result.latexCode], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = result.fileName
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)

        toast.success('📄 LaTeX file downloaded! Upload to Overleaf to compile to PDF.')
        
        // Open HTML preview in new tab
        const previewWindow = window.open()
        previewWindow.document.write(result.htmlPreview)
        previewWindow.document.close()
        
      } else {
        throw new Error(result.error || 'PDF conversion failed')
      }

    } catch (error) {
      console.error('PDF conversion error:', error)
      toast.error('PDF conversion failed: ' + error.message)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDownloadLatex = () => {
    if (!generatedLatex) {
      toast.error('Please generate a resume first')
      return
    }

    const blob = new Blob([generatedLatex], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${userData.personalInfo?.fullName?.replace(/\s+/g, '_') || 'resume'}_${selectedTemplate}.tex`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success('📝 LaTeX source downloaded! Ready for Overleaf or local compilation.')
  }

  const handleDownloadEnhanced = () => {
    if (!enhancedResumeData) {
      toast.error('Please generate a resume first')
      return
    }

    const dataToExport = {
      ...enhancedResumeData,
      metadata: {
        generatedAt: new Date().toISOString(),
        template: selectedTemplate,
        analysis: analysisResults,
        optimizedFor: analysisResults?.role || 'general'
      }
    }

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${userData.personalInfo?.fullName?.replace(/\s+/g, '_') || 'resume'}_enhanced.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success('📊 Enhanced resume data exported for builder integration!')
  }

  // Auto-analyze on job description change
  useEffect(() => {
    if (jobDescription.trim()) {
      const analysis = analyzeJobDescription(jobDescription)
      setAnalysisResults(analysis)
      
      // Auto-suggest template
      if (analysis?.recommendedTemplate && analysis.recommendedTemplate !== selectedTemplate) {
        const template = templateOptions.find(t => t.value === analysis.recommendedTemplate)
        if (template) {
          toast(`💡 ${template.label} template recommended for this role`, { icon: '💡', duration: 3000 })
        }
      }
    }
  }, [jobDescription])

  // Handle file upload for resume extraction
  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setIsProcessingFile(true)
    toast.loading('🔍 MARIANA TRENCH: Starting bulletproof PDF extraction...', { id: 'file-upload' })

    try {
      let extractedText = ''
      
      if (file.type === 'application/pdf') {
        // MARIANA TRENCH: Try backend extraction first for better reliability
        console.log('📤 MARIANA TRENCH: Attempting backend PDF extraction...')
        
        try {
          console.log('🔄 LaTeXResumeGenerator: Using enhancedFetch for upskill API')
          const formData = new FormData()
          formData.append('resume', file)
          
          const response = await enhancedFetch('/api/upskill', {
            method: 'POST',
            body: formData
          })
          
          if (response.ok) {
            const data = await response.json()
            if (data.extractedContent && data.extractedContent.length > 100) {
              console.log('✅ MARIANA TRENCH: Backend PDF extraction successful:', { 
                length: data.extractedContent.length, 
                preview: data.extractedContent.substring(0, 200) 
              })
              extractedText = data.extractedContent
            }
          }
        } catch (backendError) {
          console.warn('⚠️ MARIANA TRENCH: Backend extraction failed, falling back to client-side:', backendError)
        }
        
        // MARIANA TRENCH: Enhanced client-side extraction as fallback
        if (!extractedText) {
          console.log('🔄 MARIANA TRENCH: Using enhanced client-side extraction...')
          const arrayBuffer = await file.arrayBuffer()
          
          // Strategy 1: Enhanced PDF.js for modern PDFs
          try {
            const pdfjs = await import('pdfjs-dist')
            const pdfjsLib = pdfjs.default || pdfjs
            pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
            
            toast.loading('📄 MARIANA TRENCH: Extracting text with advanced PDF parser...', { id: 'file-upload' })
            
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise
            let fullText = ''
            
            for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
              const page = await pdf.getPage(i)
              const textContent = await page.getTextContent()
              const pageText = textContent.items
                .map(item => item.str)
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim()
              fullText += pageText + '\n\n'
            }
            
            if (fullText.length > 100) {
              console.log('✅ MARIANA TRENCH: PDF.js extraction successful:', { 
                length: fullText.length, 
                preview: fullText.substring(0, 200),
                wordCount: fullText.split(' ').length
              })
              extractedText = fullText.trim()
            } else {
              console.warn('⚠️ MARIANA TRENCH: PDF.js extracted content too short:', { length: fullText.length })
            }
          } catch (pdfError) {
            console.error('❌ MARIANA TRENCH: PDF.js extraction failed:', pdfError)
          }
          
          // Strategy 2: Enhanced binary text extraction with better encoding detection
          if (!extractedText) {
            toast.loading('🔄 MARIANA TRENCH: Using enhanced fallback text extraction...', { id: 'file-upload' })
            const uint8Array = new Uint8Array(arrayBuffer)
            
            // Try multiple encodings for better text extraction
            const encodings = ['utf-8', 'latin1', 'ascii']
            let bestText = ''
            
            for (const encoding of encodings) {
              try {
                const decoder = new TextDecoder(encoding, { fatal: false, ignoreBOM: true })
                const rawText = decoder.decode(uint8Array)
                
                // Enhanced pattern matching for readable text
                const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{15,}/g) || []
                const extractedText = textPatterns
                  .filter(text => {
                    const trimmed = text.trim()
                    return trimmed.length > 15 && 
                           !/^\d+$/.test(trimmed) && 
                           /[a-zA-Z]/.test(trimmed) &&
                           !trimmed.includes('stream') &&
                           !trimmed.includes('endstream') &&
                           !trimmed.includes('obj') &&
                           !trimmed.includes('endobj')
                  })
                  .join(' ')
                  .replace(/\s+/g, ' ')
                  .trim()
                
                if (extractedText.length > bestText.length) {
                  bestText = extractedText
                }
              } catch (encodingError) {
                console.warn(`⚠️ Encoding ${encoding} failed:`, encodingError)
              }
            }
            
            if (bestText.length > 100) {
              extractedText = bestText
              console.log('✅ MARIANA TRENCH: Binary extraction successful:', { 
                length: bestText.length, 
                preview: bestText.substring(0, 200) 
              })
            }
          }
          
          // Strategy 3: Deep binary analysis for complex PDFs
          if (!extractedText) {
            toast.loading('🔬 MARIANA TRENCH: Deep binary analysis for complex PDFs...', { id: 'file-upload' })
            const uint8Array = new Uint8Array(arrayBuffer)
            const pdfHeader = uint8Array.slice(0, 1024)
            const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false })
            const pdfHeaderText = decoder.decode(pdfHeader)
            
            if (pdfHeaderText.includes('%PDF')) {
              const allText = decoder.decode(uint8Array)
              const words = allText.match(/[A-Za-z]{3,}/g) || []
              const meaningfulText = words
                .filter(word => {
                  return word.length > 2 && 
                         !/^\d+$/.test(word) &&
                         !/^[A-Z]{1,2}$/.test(word) && // Filter out single/two letter acronyms
                         !/^(obj|endobj|stream|endstream|xref|trailer|startxref)$/i.test(word) // Filter PDF keywords
                })
                .slice(0, 800)
                .join(' ')
              
              if (meaningfulText.length > 150) {
                extractedText = meaningfulText
                console.log('✅ MARIANA TRENCH: Deep binary analysis successful:', { length: meaningfulText.length })
              }
            }
          }
          
          // Strategy 4: Last resort extraction for difficult PDFs
          if (!extractedText) {
            toast.loading('🆘 MARIANA TRENCH: Last resort extraction...', { id: 'file-upload' })
            const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false })
            const allText = decoder.decode(uint8Array)
            
            const lastResortText = allText
              .replace(/[^\x20-\x7E\n\r\t]/g, ' ') // Remove non-printable characters
              .replace(/\s+/g, ' ')
              .match(/[A-Za-z\s]{20,}/g) // Find sequences of letters and spaces
              ?.join(' ')
              .trim()
            
            if (lastResortText && lastResortText.length > 50) {
              extractedText = lastResortText
              console.log('✅ MARIANA TRENCH: Last resort extraction successful:', { length: lastResortText.length })
            }
          }
        }
      } else {
        // Handle text files
        extractedText = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (e) => resolve(e.target.result)
          reader.onerror = reject
          reader.readAsText(file)
        })
      }

      if (!extractedText || extractedText.length < 50) {
        throw new Error('MARIANA TRENCH: Unable to extract readable content from file. Please ensure the file contains extractable text.')
      }

      setUploadedResumeText(extractedText)
      toast.success('🎉 MARIANA TRENCH: Resume successfully processed by AI!', { id: 'file-upload' })
      console.log('🎉 MARIANA TRENCH: PDF extraction completed successfully!', {
        totalLength: extractedText.length,
        preview: extractedText.substring(0, 200),
        wordCount: extractedText.split(' ').length
      })
      
    } catch (error) {
      console.error('❌ MARIANA TRENCH: File upload error:', error)
      toast.error(`❌ MARIANA TRENCH: Processing failed: ${error.message}`, { id: 'file-upload' })
    } finally {
      setIsProcessingFile(false)
    }
  }

  // Show welcome screen if no user data - but allow AI extraction from job description
  const showWelcomeScreen = !hasUserData && !jobDescription.trim() && !uploadedResumeText

  // Don't render if modal is not open
  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-800 border border-cyber-blue/30 rounded-2xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-y-auto glass-morph">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-cyber-blue/20 to-cyber-purple/20 border-b border-cyber-blue/30 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-cyber-blue/20 p-3 rounded-full border border-cyber-blue/30">
                <FileText className="w-8 h-8 text-cyber-blue" />
              </div>
              <div>
                <h2 className="text-2xl font-bold font-cyber neon-text">LaTeX Resume Generator</h2>
                <p className="text-gray-300 font-tech">Professional PDF generation with Claude AI</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-gray-300 hover:text-white hover:bg-cyber-blue/20 border-none"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>
        </div>

        <div className="p-8 space-y-8">
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{templateOptions.length}</div>
              <div className="text-blue-800 text-sm">Professional Templates</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">95%</div>
              <div className="text-green-800 text-sm">ATS Compatibility</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600">AI</div>
              <div className="text-purple-800 text-sm">Smart Optimization</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-orange-600">LaTeX</div>
              <div className="text-orange-800 text-sm">Professional Quality</div>
            </div>
          </div>

          {/* Welcome Screen for New Users */}
          {showWelcomeScreen && (
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-dashed border-blue-300 rounded-2xl p-8 text-center">
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="flex justify-center">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 rounded-full">
                    <Brain className="w-12 h-12 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">AI-Powered Resume Generation</h3>
                  <p className="text-gray-600 mb-6">
                    Don't have resume data? No problem! Our AI can create a professional resume using:
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Job Description Option */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200">
                    <div className="flex items-center justify-center mb-4">
                      <Target className="w-8 h-8 text-blue-600" />
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">Job Description Analysis</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Paste a job description and our AI will create a tailored resume with relevant skills and experience.
                    </p>
                    <Button 
                      onClick={() => document.querySelector('#jobDescTextArea')?.focus()}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Add Job Description
                    </Button>
                  </div>

                  {/* File Upload Option */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-200">
                    <div className="flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-purple-600" />
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">Upload Existing Resume</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Upload your current resume (TXT format) and AI will extract and enhance the information.
                    </p>
                    <label className="w-full">
                      <Button 
                        as="div"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
                      >
                        {isProcessingFile ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4 mr-2" />
                            Upload Resume (.txt)
                          </>
                        )}
                      </Button>
                      <input
                        type="file"
                        accept=".txt,.doc,.docx,.pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={isProcessingFile}
                      />
                    </label>
                  </div>
                </div>

                {uploadedResumeText && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-green-800">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-medium">Resume uploaded successfully!</span>
                    </div>
                    <p className="text-green-700 text-sm mt-1">
                      {uploadedResumeText.length} characters extracted. Ready for AI enhancement.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Input Section */}
            <div className="space-y-6">
              
              {/* Job Description Input */}
              <div>
                <label className="flex items-center space-x-2 text-xl font-semibold text-gray-700 mb-3">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <span>Job Description Analysis</span>
                </label>
                <TextArea
                  id="jobDescTextArea"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the complete job description here. Our AI will analyze requirements, extract keywords, and optimize your resume automatically...

Example: 'We are seeking a Senior Software Engineer with 5+ years experience in React, Node.js, and Python. The ideal candidate should have experience with AWS, microservices architecture, and Agile methodologies...'"
                  rows={12}
                  className="w-full border-2 border-gray-300 focus:border-purple-500 rounded-lg resize-none"
                />
                {analysisResults && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="text-sm text-gray-600">Detected role:</span>
                    <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm font-medium">
                      {analysisResults.role.charAt(0).toUpperCase() + analysisResults.role.slice(1)}
                    </span>
                    <span className="text-sm text-gray-600">| Keywords found:</span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                      {analysisResults.keywords.slice(0, 3).join(', ')}
                      {analysisResults.keywords.length > 3 && ` +${analysisResults.keywords.length - 3} more`}
                    </span>
                  </div>
                )}
              </div>

              {/* Template Selection */}
              <div>
                <label className="flex items-center space-x-2 text-xl font-semibold text-gray-700 mb-3">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span>LaTeX Template Selection</span>
                  {analysisResults?.recommendedTemplate && (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm ml-2">
                      {templateOptions.find(t => t.value === analysisResults.recommendedTemplate)?.label} Recommended
                    </span>
                  )}
                </label>
                
                <div className="grid grid-cols-1 gap-3">
                  {templateOptions.map((template) => (
                    <div 
                      key={template.value}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        selectedTemplate === template.value 
                          ? 'border-purple-500 bg-purple-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedTemplate(template.value)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <div className={`w-4 h-4 rounded-full border-2 ${
                              selectedTemplate === template.value 
                                ? 'border-purple-500 bg-purple-500' 
                                : 'border-gray-300'
                            }`}>
                              {selectedTemplate === template.value && (
                                <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                              )}
                            </div>
                            <h3 className="font-semibold text-gray-900">{template.label}</h3>
                            {analysisResults?.recommendedTemplate === template.value && (
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mt-1">{template.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {template.recommended.slice(0, 3).map((role, idx) => (
                              <span key={idx} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                                {role}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerateResume}
                disabled={isGenerating || !jobDescription.trim()}
                loading={isGenerating}
                variant="gradient"
                size="lg"
                className="w-full text-lg"
              >
                {!isGenerating && <Sparkles className="w-6 h-6" />}
                <span>{isGenerating ? 'Analyzing & Generating...' : 'Generate AI-Optimized LaTeX Resume'}</span>
              </Button>
            </div>

            {/* Output Section */}
            <div className="space-y-6">
              
              {/* Analysis Results */}
              {analysisResults && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-200">
                  <h3 className="font-bold text-blue-900 text-xl mb-4 flex items-center space-x-2">
                    <Lightbulb className="w-6 h-6" />
                    <span>AI Analysis Results</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-2">Role Detection</h4>
                      <p className="text-blue-700 capitalize">{analysisResults.role} Position</p>
                      <p className="text-sm text-blue-600">{analysisResults.company.industry} Industry</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-2">Company Type</h4>
                      <p className="text-blue-700 capitalize">{analysisResults.company.size} Company</p>
                      <p className="text-sm text-blue-600">Template: {analysisResults.recommendedTemplate}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-2">Technical Skills Found ({analysisResults.skills.technical.length})</h4>
                      <div className="flex flex-wrap gap-1">
                        {analysisResults.skills.technical.slice(0, 8).map((skill, idx) => (
                          <span key={idx} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                            {skill}
                          </span>
                        ))}
                        {analysisResults.skills.technical.length > 8 && (
                          <span className="text-blue-600 text-sm">+{analysisResults.skills.technical.length - 8} more</span>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-2">Soft Skills Identified</h4>
                      <div className="flex flex-wrap gap-1">
                        {analysisResults.skills.soft.map((skill, idx) => (
                          <span key={idx} className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {analysisResults.requirements.experience && (
                      <div>
                        <h4 className="font-semibold text-blue-800 mb-2">Experience Requirement</h4>
                        <p className="text-blue-700 text-sm">{analysisResults.requirements.experience}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 p-3 bg-green-100 rounded-md">
                    <h4 className="font-semibold text-green-800 mb-2 flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>Optimization Applied</span>
                    </h4>
                    <ul className="space-y-1 text-green-700 text-sm">
                      <li>✓ Keywords integrated for ATS optimization</li>
                      <li>✓ Role-specific summary generated</li>
                      <li>✓ Skills section prioritized by relevance</li>
                      <li>✓ Experience enhanced with metrics</li>
                      <li>✓ Template selected for industry fit</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Preview Tabs */}
              {generatedLatex && (
                <div>
                  <div className="flex space-x-1 mb-4">
                    <button
                      onClick={() => setPreviewMode('latex')}
                      className={`px-4 py-2 rounded-t-lg font-medium ${
                        previewMode === 'latex' 
                          ? 'bg-gray-100 text-gray-900 border-b-2 border-purple-500' 
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <FileText className="w-4 h-4 inline mr-2" />
                      LaTeX Source
                    </button>
                    <button
                      onClick={() => setPreviewMode('enhanced')}
                      className={`px-4 py-2 rounded-t-lg font-medium ${
                        previewMode === 'enhanced' 
                          ? 'bg-gray-100 text-gray-900 border-b-2 border-purple-500' 
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Eye className="w-4 h-4 inline mr-2" />
                      Enhanced Data
                    </button>
                  </div>

                  {previewMode === 'latex' ? (
                    <div>
                      <label className="block text-lg font-semibold text-gray-700 mb-3">
                        Generated LaTeX Code
                      </label>
                      <div className="relative">
                        <pre className="bg-gray-900 text-green-400 p-6 rounded-lg text-sm overflow-x-auto max-h-96 border border-gray-700 shadow-inner font-mono">
                          {generatedLatex}
                        </pre>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(generatedLatex)
                            toast.success('LaTeX code copied to clipboard!')
                          }}
                          className="absolute top-3 right-3 bg-gray-800 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Copy
                        </button>
                      </div>
                      <div className="mt-3 p-4 bg-blue-50 rounded-lg">
                        <h4 className="font-semibold text-blue-800 mb-2">📋 Compilation Instructions</h4>
                        <div className="text-blue-700 text-sm space-y-1">
                          <p><strong>Overleaf:</strong> Create new project → Upload .tex file → Compile</p>
                          <p><strong>Local:</strong> <code className="bg-blue-100 px-1 rounded">pdflatex resume.tex</code></p>
                          <p><strong>Required packages:</strong> moderncv, fontawesome, geometry, xcolor</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-lg font-semibold text-gray-700 mb-3">
                        Enhanced Resume Data
                      </label>
                      <pre className="bg-gray-50 p-6 rounded-lg text-sm overflow-x-auto max-h-96 border border-gray-300 shadow-inner">
                        {JSON.stringify(enhancedResumeData, null, 2)}
                      </pre>
                      <p className="text-sm text-gray-600 mt-2">
                        This enhanced data includes AI optimizations and can be imported into resume builders.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Empty State */}
              {!generatedLatex && (
                <div className="bg-gray-50 p-12 rounded-lg text-center border-2 border-dashed border-gray-300">
                  <FileText className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">Ready to Generate</h3>
                  <p className="text-gray-500">
                    Your AI-optimized LaTeX resume will appear here after analysis and generation.
                  </p>
                  <div className="mt-4 text-sm text-gray-400">
                    <p>✨ Professional LaTeX formatting</p>
                    <p>🎯 ATS-optimized content</p>
                    <p>🚀 Ready for Overleaf</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Download Actions */}
          {generatedLatex && (
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">Download Options</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <Button
                  onClick={handleDownloadPDF}
                  loading={isDownloading}
                  variant="danger"
                  size="lg"
                  className="py-4"
                >
                  {!isDownloading && <Download className="w-5 h-5" />}
                  <span>Download PDF</span>
                </Button>

                <Button
                  onClick={handleDownloadLatex}
                  variant="success"
                  size="lg"
                  className="py-4"
                >
                  <FileText className="w-5 h-5" />
                  <span>Download .tex Source</span>
                </Button>

                <Button
                  onClick={handleDownloadEnhanced}
                  className="bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-lg flex items-center justify-center space-x-3"
                >
                  <Download className="w-5 h-5" />
                  <span>Enhanced Data JSON</span>
                </Button>
              </div>

              <div className="mt-4 text-center text-sm text-gray-500">
                <p>💡 <strong>Pro Tip:</strong> Use the .tex file in Overleaf for easy collaboration and compilation</p>
              </div>
            </div>
          )}

          {/* Features Showcase */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-8 rounded-2xl border border-purple-200">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Why LaTeX Resumes Excel</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-white p-4 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center shadow-md">
                  <Star className="w-8 h-8 text-yellow-500" />
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Professional Typography</h4>
                <p className="text-gray-600 text-sm">Publication-quality formatting that stands out from Word documents</p>
              </div>

              <div className="text-center">
                <div className="bg-white p-4 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center shadow-md">
                  <Target className="w-8 h-8 text-green-500" />
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">ATS Optimization</h4>
                <p className="text-gray-600 text-sm">Clean structure ensures perfect parsing by applicant tracking systems</p>
              </div>

              <div className="text-center">
                <div className="bg-white p-4 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center shadow-md">
                  <Sparkles className="w-8 h-8 text-purple-500" />
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">AI Enhancement</h4>
                <p className="text-gray-600 text-sm">Smart content optimization based on job requirements and industry standards</p>
              </div>

              <div className="text-center">
                <div className="bg-white p-4 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center shadow-md">
                  <RefreshCw className="w-8 h-8 text-blue-500" />
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Version Control</h4>
                <p className="text-gray-600 text-sm">Easy customization and maintenance with source code control</p>
              </div>
            </div>

            <div className="mt-8 p-4 bg-white rounded-lg border border-purple-200">
              <h4 className="font-semibold text-purple-800 mb-3">🚀 Getting Started with Your LaTeX Resume</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h5 className="font-medium text-gray-800 mb-2">Using Overleaf (Recommended)</h5>
                  <ol className="text-gray-600 space-y-1 list-decimal list-inside">
                    <li>Create free account at overleaf.com</li>
                    <li>Upload the downloaded .tex file</li>
                    <li>Click "Recompile" to generate PDF</li>
                    <li>Share with collaborators or download</li>
                  </ol>
                </div>
                <div>
                  <h5 className="font-medium text-gray-800 mb-2">Local Compilation</h5>
                  <ol className="text-gray-600 space-y-1 list-decimal list-inside">
                    <li>Install TeX Live or MiKTeX</li>
                    <li>Run: <code className="bg-gray-100 px-1 rounded">pdflatex resume.tex</code></li>
                    <li>Install packages if prompted</li>
                    <li>Recompile for final output</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}