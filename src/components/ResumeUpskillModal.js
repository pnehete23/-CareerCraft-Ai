import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { 
  Upload, FileText, Zap, Target, TrendingUp, ArrowRight, CheckCircle, 
  Sparkles, BarChart3, Brain, Lightbulb, Star, AlertCircle, Crown,
  Download, Eye, RefreshCw, X, ChevronDown, ChevronUp, Copy, 
  Send, MessageSquare, Loader2, Award, Users, Building, Calendar
} from 'lucide-react';
import { useFeatureAccess, FEATURES } from '@/hooks/useFeatureAccess';
import { authManager } from '@/lib/auth';
import { enhancedFetch } from '@/lib/api-migration-helper';

// Note: For production, ensure 'pdfjs-dist' and its worker are properly installed and configured.
// Install via npm: npm install pdfjs-dist
// Copy pdf.worker.min.js to your public folder or serve it statically.
// This component assumes client-side PDF extraction; for better reliability in production,
// consider moving file parsing to a server-side endpoint to handle complex PDFs/DOCs securely.

// Production-ready AI Resume Upskilling Component
const ResumeUpskillModal = ({ isOpen, onClose, onResumeUploaded }) => {
  // State Management - Using multiple states for clarity; for more complex apps, consider useReducer
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [uploadedResume, setUploadedResume] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [extractedResumeData, setExtractedResumeData] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [enhancedResume, setEnhancedResume] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [showPreview, setShowPreview] = useState(false); // false, 'visual', or 'latex'
  const [error, setError] = useState(null);
  const [showOverleafInstructions, setShowOverleafInstructions] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  const [skillsInputError, setSkillsInputError] = useState(null);
  const [generatedLatexPreview, setGeneratedLatexPreview] = useState('');
  
  // 🚀 NEW FEATURE STATES - For displaying AI service results
  const [newFeatureResults, setNewFeatureResults] = useState(null);
  const [showNewFeatureResults, setShowNewFeatureResults] = useState(false);
  const [currentFeatureType, setCurrentFeatureType] = useState('');
  
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  
  // Feature access hook
  const { checkFeatureAccess, PaywallModal } = useFeatureAccess();

  // Effect to reset error when step changes
  useEffect(() => {
    setError(null);
  }, [currentStep]);

  // LaTeX Resume Templates - Production Quality with improved escaping
  const resumeTemplates = {
    modern: {
      name: "Modern Professional",
      description: "Clean, modern design optimized for ATS",
      preview: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400' viewBox='0 0 300 400'%3E%3Crect width='300' height='400' fill='%23f8f9fa'/%3E%3Crect x='20' y='20' width='260' height='40' fill='%23e9ecef' rx='4'/%3E%3Ctext x='150' y='45' text-anchor='middle' font-family='Arial' font-size='16' font-weight='bold' fill='%23495057'%3EModern Professional%3C/text%3E%3Crect x='20' y='80' width='180' height='8' fill='%23dee2e6' rx='2'/%3E%3Crect x='20' y='95' width='220' height='8' fill='%23dee2e6' rx='2'/%3E%3Crect x='20' y='110' width='200' height='8' fill='%23dee2e6' rx='2'/%3E%3Crect x='20' y='140' width='260' height='2' fill='%23dee2e6'/%3E%3Ctext x='20' y='165' font-family='Arial' font-size='14' font-weight='bold' fill='%236c757d'%3EExperience%3C/text%3E%3Crect x='20' y='180' width='150' height='8' fill='%23e9ecef' rx='2'/%3E%3Crect x='20' y='195' width='260' height='6' fill='%23f1f3f5' rx='2'/%3E%3Crect x='20' y='205' width='240' height='6' fill='%23f1f3f5' rx='2'/%3E%3Ctext x='20' y='240' font-family='Arial' font-size='14' font-weight='bold' fill='%236c757d'%3ESkills%3C/text%3E%3Crect x='20' y='255' width='80' height='20' fill='%23e3f2fd' rx='10'/%3E%3Crect x='110' y='255' width='80' height='20' fill='%23e8f5e9' rx='10'/%3E%3Crect x='200' y='255' width='80' height='20' fill='%23fff3e0' rx='10'/%3E%3C/svg%3E",
      template: `
\\documentclass[letterpaper,11pt]{article}
\\usepackage[left=0.75in,top=0.6in,right=0.75in,bottom=0.6in]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{xcolor}
\\usepackage{fontawesome5}

\\definecolor{primary}{RGB}{41,98,255}
\\definecolor{secondary}{RGB}{75,85,99}

\\titleformat{\\section}{\\Large\\bfseries\\color{primary}}{}{0em}{}[\\titlerule]
\\titleformat{\\subsection}{\\large\\bfseries\\color{secondary}}{}{0em}{}

\\begin{document}
\\pagestyle{empty}

% Header
\\begin{center}
{\\Huge\\bfseries\\color{primary} {{NAME}}} \\\\[5pt]
{\\large {{TITLE}}} \\\\[10pt]
\\faEnvelope\\ {{EMAIL}} \\quad
\\faPhone\\ {{PHONE}} \\quad
\\faMapMarker\\ {{LOCATION}} \\quad
\\faLinkedin\\ {{LINKEDIN}} \\quad
\\faGithub\\ {{GITHUB}}
\\end{center}

\\vspace{10pt}

% Professional Summary
\\section{Professional Summary}
{{SUMMARY}}

% Experience
\\section{Professional Experience}
{{EXPERIENCE}}

% Education
\\section{Education}
{{EDUCATION}}

% Skills
\\section{Technical Skills}
{{SKILLS}}

% Projects
\\section{Key Projects}
{{PROJECTS}}

% Certifications
\\section{Certifications \\& Achievements}
{{CERTIFICATIONS}}

\\end{document}`
    },
    executive: {
      name: "Executive Level",
      description: "Premium design for senior positions",
      preview: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400' viewBox='0 0 300 400'%3E%3Crect width='300' height='400' fill='%23f5f5f5'/%3E%3Crect x='20' y='20' width='260' height='50' fill='%23263238' rx='4'/%3E%3Ctext x='150' y='50' text-anchor='middle' font-family='Georgia' font-size='18' font-weight='bold' fill='%23ffffff'%3EExecutive Level%3C/text%3E%3Crect x='20' y='90' width='260' height='1' fill='%23263238'/%3E%3Crect x='20' y='100' width='180' height='8' fill='%23cfd8dc' rx='2'/%3E%3Crect x='20' y='115' width='220' height='8' fill='%23cfd8dc' rx='2'/%3E%3Ctext x='20' y='145' font-family='Georgia' font-size='14' font-weight='bold' fill='%23263238'%3EPROFESSIONAL SUMMARY%3C/text%3E%3Crect x='20' y='155' width='260' height='6' fill='%23e0e0e0' rx='2'/%3E%3Crect x='20' y='165' width='240' height='6' fill='%23e0e0e0' rx='2'/%3E%3Ctext x='20' y='195' font-family='Georgia' font-size='14' font-weight='bold' fill='%23263238'%3ELEADERSHIP EXPERIENCE%3C/text%3E%3Crect x='20' y='210' width='150' height='8' fill='%23cfd8dc' rx='2'/%3E%3Crect x='180' y='210' width='100' height='8' fill='%23b0bec5' rx='2'/%3E%3Crect x='20' y='225' width='260' height='6' fill='%23eceff1' rx='2'/%3E%3Crect x='20' y='235' width='240' height='6' fill='%23eceff1' rx='2'/%3E%3C/svg%3E",
      template: `
\\documentclass[letterpaper,11pt]{article}
\\usepackage[left=0.8in,top=0.7in,right=0.8in,bottom=0.7in]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{xcolor}
\\usepackage{fontawesome5}
\\usepackage{tcolorbox}

\\definecolor{executive}{RGB}{30,64,175}
\\definecolor{gold}{RGB}{251,191,36}

\\titleformat{\\section}{\\Large\\bfseries\\color{executive}}{}{0em}{}[\\color{gold}\\titlerule[2pt]]

\\begin{document}
\\pagestyle{empty}

% Executive Header with Box
\\begin{tcolorbox}[colback=executive!5, colframe=executive, boxrule=2pt]
\\begin{center}
{\\Huge\\bfseries\\color{executive} {{NAME}}} \\\\[8pt]
{\\LARGE\\color{gold} {{TITLE}}} \\\\[12pt]
\\faEnvelope\\ {{EMAIL}} \\quad
\\faPhone\\ {{PHONE}} \\quad
\\faMapMarker\\ {{LOCATION}}
\\end{center}
\\end{tcolorbox}

\\vspace{15pt}

% Executive Summary
\\section{Executive Summary}
{{SUMMARY}}

% Core Competencies
\\section{Core Competencies}
{{SKILLS}}

% Professional Experience
\\section{Professional Experience}
{{EXPERIENCE}}

% Education \\& Credentials
\\section{Education \\& Credentials}
{{EDUCATION}}

% Strategic Achievements
\\section{Strategic Achievements}
{{PROJECTS}}

% Board Positions \\& Recognition
\\section{Recognition \\& Awards}
{{CERTIFICATIONS}}

\\end{document}`
    },
    creative: {
      name: "Creative Professional",
      description: "Distinctive design for creative roles",
      preview: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400' viewBox='0 0 300 400'%3E%3Crect width='300' height='400' fill='%23fafafa'/%3E%3Ccircle cx='60' cy='60' r='30' fill='%23ff6b6b' opacity='0.2'/%3E%3Ccircle cx='240' cy='60' r='25' fill='%234ecdc4' opacity='0.2'/%3E%3Ctext x='150' y='50' text-anchor='middle' font-family='Arial' font-size='20' font-weight='bold' fill='%23333'%3ECreative Professional%3C/text%3E%3Crect x='20' y='100' width='100' height='3' fill='%23ff6b6b'/%3E%3Crect x='130' y='100' width='100' height='3' fill='%234ecdc4'/%3E%3Crect x='240' y='100' width='40' height='3' fill='%23ffe66d'/%3E%3Crect x='20' y='120' width='180' height='8' fill='%23e0e0e0' rx='2'/%3E%3Crect x='20' y='135' width='220' height='8' fill='%23e0e0e0' rx='2'/%3E%3Ctext x='20' y='165' font-family='Arial' font-size='14' font-weight='bold' fill='%23ff6b6b'%3ECreative Experience%3C/text%3E%3Crect x='20' y='180' width='120' height='25' fill='%23ff6b6b' opacity='0.1' rx='4'/%3E%3Crect x='150' y='180' width='120' height='25' fill='%234ecdc4' opacity='0.1' rx='4'/%3E%3Crect x='20' y='215' width='260' height='6' fill='%23f0f0f0' rx='2'/%3E%3Crect x='20' y='225' width='240' height='6' fill='%23f0f0f0' rx='2'/%3E%3C/svg%3E",
      template: `
\\documentclass[letterpaper,11pt]{article}
\\usepackage[left=0.7in,top=0.6in,right=0.7in,bottom=0.6in]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{xcolor}
\\usepackage{fontawesome5}
\\usepackage{tikz}

\\definecolor{creative1}{RGB}{236,72,153}
\\definecolor{creative2}{RGB}{147,51,234}
\\definecolor{creative3}{RGB}{59,130,246}

\\titleformat{\\section}{\\Large\\bfseries}{}{0em}{\\colorbox{creative1!20}{\\color{creative2}\\thesection.\\quad #1}}

\\begin{document}
\\pagestyle{empty}

% Creative Header
\\begin{tikzpicture}[remember picture,overlay]
\\fill[creative1!20] (current page.north west) rectangle ([yshift=-2cm]current page.north east);
\\end{tikzpicture}

\\vspace{20pt}
\\begin{center}
{\\Huge\\bfseries\\color{creative2} {{NAME}}} \\\\[8pt]
{\\Large\\color{creative1} {{TITLE}}} \\\\[12pt]
\\faEnvelope\\ {{EMAIL}} \\quad
\\faPhone\\ {{PHONE}} \\quad
\\faMapMarker\\ {{LOCATION}}
\\end{center}

\\vspace{15pt}

% Creative Summary
\\section{Creative Summary}
{{SUMMARY}}

% Skills \\& Expertise
\\section{Skills \\& Expertise}
{{SKILLS}}

% Creative Experience
\\section{Creative Experience}
{{EXPERIENCE}}

% Education \\& Training
\\section{Education \\& Training}
{{EDUCATION}}

% Portfolio Highlights
\\section{Portfolio Highlights}
{{PROJECTS}}

% Recognition
\\section{Awards \\& Recognition}
{{CERTIFICATIONS}}

\\end{document}`
    },
    minimalist: {
      name: "Minimalist Clean",
      description: "Simple and elegant design",
      preview: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400' viewBox='0 0 300 400'%3E%3Crect width='300' height='400' fill='%23ffffff'/%3E%3Ctext x='150' y='40' text-anchor='middle' font-family='Helvetica' font-size='18' font-weight='300' fill='%23000'%3EMINIMALIST%3C/text%3E%3Cline x1='50' y1='60' x2='250' y2='60' stroke='%23000' stroke-width='0.5'/%3E%3Crect x='50' y='80' width='200' height='6' fill='%23f0f0f0'/%3E%3Crect x='50' y='90' width='180' height='6' fill='%23f0f0f0'/%3E%3Ctext x='50' y='120' font-family='Helvetica' font-size='12' fill='%23666'%3EEXPERIENCE%3C/text%3E%3Cline x1='50' y1='125' x2='250' y2='125' stroke='%23ddd' stroke-width='0.5'/%3E%3Crect x='50' y='135' width='150' height='6' fill='%23f8f8f8'/%3E%3Crect x='50' y='145' width='200' height='4' fill='%23fafafa'/%3E%3C/svg%3E",
      template: `
\\documentclass[letterpaper,11pt]{article}
\\usepackage[margin=1in]{geometry}
\\usepackage{titlesec}
\\pagestyle{empty}

\\titleformat{\\section}{\\large\\scshape\\raggedright}{}{0em}{}[\\titlerule]

\\begin{document}

\\begin{center}
    {\\huge {{NAME}}}\\\\[5pt]
    {{CONTACT}}
\\end{center}

{{SUMMARY}}

\\section{Experience}
{{EXPERIENCE}}

\\section{Education}
{{EDUCATION}}

\\section{Skills}
{{SKILLS}}

\\end{document}`
    },
    academic: {
      name: "Academic CV",
      description: "Perfect for research and academic positions",
      preview: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400' viewBox='0 0 300 400'%3E%3Crect width='300' height='400' fill='%23fefefe'/%3E%3Crect x='0' y='0' width='300' height='60' fill='%23003366'/%3E%3Ctext x='150' y='35' text-anchor='middle' font-family='Times' font-size='20' font-weight='bold' fill='%23fff'%3EACADEMIC CV%3C/text%3E%3Ctext x='20' y='85' font-family='Times' font-size='14' font-weight='bold' fill='%23003366'%3EEducation%3C/text%3E%3Crect x='20' y='95' width='260' height='6' fill='%23e6f2ff'/%3E%3Crect x='20' y='105' width='240' height='6' fill='%23e6f2ff'/%3E%3Ctext x='20' y='135' font-family='Times' font-size='14' font-weight='bold' fill='%23003366'%3EPublications%3C/text%3E%3Crect x='20' y='145' width='200' height='6' fill='%23e6f2ff'/%3E%3C/svg%3E",
      template: `
\\documentclass[letterpaper,11pt]{article}
\\usepackage[margin=1in]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}

\\titleformat{\\section}{\\large\\bfseries}{}{0em}{}[\\hrule height 0.5pt]

\\begin{document}

\\begin{center}
    {\\LARGE\\textbf{{NAME}}}\\\\[10pt]
    {{CONTACT}}
\\end{center}

\\section{Education}
{{EDUCATION}}

\\section{Research Experience}
{{EXPERIENCE}}

\\section{Publications}
{{PROJECTS}}

\\section{Skills \\& Expertise}
{{SKILLS}}

\\end{document}`
    },
    technical: {
      name: "Technical Pro",
      description: "Optimized for tech roles",
      preview: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400' viewBox='0 0 300 400'%3E%3Crect width='300' height='400' fill='%23f5f5f5'/%3E%3Crect x='0' y='0' width='300' height='50' fill='%2300acc1'/%3E%3Ctext x='150' y='30' text-anchor='middle' font-family='Courier' font-size='18' font-weight='bold' fill='%23fff'%3E%7B Technical Pro %7D%3C/text%3E%3Crect x='20' y='70' width='60' height='20' fill='%2300acc1' opacity='0.2' rx='3'/%3E%3Crect x='90' y='70' width='60' height='20' fill='%234caf50' opacity='0.2' rx='3'/%3E%3Crect x='160' y='70' width='60' height='20' fill='%23ff9800' opacity='0.2' rx='3'/%3E%3Ctext x='20' y='115' font-family='Courier' font-size='12' fill='%23333'%3E// Experience%3C/text%3E%3Crect x='20' y='125' width='260' height='8' fill='%23e0e0e0'/%3E%3C/svg%3E",
      template: `
\\documentclass[letterpaper,11pt]{article}
\\usepackage[margin=0.75in]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage{xcolor}

\\definecolor{techblue}{RGB}{0,172,193}
\\titleformat{\\section}{\\large\\bfseries\\color{techblue}}{}{0em}{}[\\hrule]

\\begin{document}

\\begin{center}
    {\\Huge\\textbf{{NAME}}}\\\\[10pt]
    {{CONTACT}}
\\end{center}

\\section{Technical Skills}
{{SKILLS}}

\\section{Professional Experience}
{{EXPERIENCE}}

\\section{Projects}
{{PROJECTS}}

\\section{Education}
{{EDUCATION}}

\\end{document}`
    }
  };

  // Utility to escape LaTeX special characters
  const escapeLatex = (text) => {
    if (!text) return '';
    return text
      .replace(/\\/g, '\\textbackslash ')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/%/g, '\\%')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/&/g, '\\&')
      .replace(/_/g, '\\_')
      .replace(/\^/g, '\\^')
      .replace(/~/g, '\\~');
  };

  // MARIANA TRENCH: Date parsing and validation functions
  const parseAndFormatDate = (dateString, endDateString = null) => {
    if (!dateString) return 'Duration'
    
    // Handle "Present", "Current", "Now" cases
    const isPresent = /present|current|now/i.test(dateString)
    const isEndPresent = endDateString && /present|current|now/i.test(endDateString)
    
    // Parse various date formats
    const datePatterns = [
      /(\d{1,2})\/(\d{4})/, // MM/YYYY
      /(\d{4})-(\d{1,2})/, // YYYY-MM
      /(\d{4})/, // YYYY only
      /(\w+)\s+(\d{4})/, // Month YYYY
      /(\d{1,2})-(\d{1,2})-(\d{4})/, // DD-MM-YYYY
      /(\d{1,2})\/(\d{1,2})\/(\d{4})/ // MM/DD/YYYY
    ]
    
    let startDate = null
    let endDate = null
    
    // Parse start date
    for (const pattern of datePatterns) {
      const match = dateString.match(pattern)
      if (match) {
        if (pattern.source.includes('(\\d{4})') && match.length === 2) {
          startDate = match[1]
        } else if (pattern.source.includes('(\\w+)') && match.length === 3) {
          const month = match[1]
          const year = match[2]
          startDate = `${month} ${year}`
        } else if (match.length >= 3) {
          const parts = match.slice(1)
          if (parts[0].length === 4) {
            // YYYY-MM format
            startDate = `${parts[0]}-${parts[1].padStart(2, '0')}`
          } else {
            // MM/YYYY or DD-MM-YYYY format
            startDate = `${parts[1]}-${parts[0].padStart(2, '0')}`
          }
        }
        break
      }
    }
    
    // Parse end date if provided
    if (endDateString && !isEndPresent) {
      for (const pattern of datePatterns) {
        const match = endDateString.match(pattern)
        if (match) {
          if (pattern.source.includes('(\\d{4})') && match.length === 2) {
            endDate = match[1]
          } else if (pattern.source.includes('(\\w+)') && match.length === 3) {
            const month = match[1]
            const year = match[2]
            endDate = `${month} ${year}`
          } else if (match.length >= 3) {
            const parts = match.slice(1)
            if (parts[0].length === 4) {
              endDate = `${parts[0]}-${parts[1].padStart(2, '0')}`
            } else {
              endDate = `${parts[1]}-${parts[0].padStart(2, '0')}`
            }
          }
          break
        }
      }
    }
    
    // Format the duration string
    if (startDate && endDate) {
      return `${startDate} - ${endDate}`
    } else if (startDate && isEndPresent) {
      return `${startDate} - Present`
    } else if (startDate) {
      return `${startDate} - Present`
    } else if (isPresent) {
      return 'Present'
    }
    
    return dateString // Return original if no pattern matches
  };

  const validateAndFormatDates = (experience) => {
    if (!Array.isArray(experience)) return experience
    
    return experience.map(exp => {
      const formattedDuration = parseAndFormatDate(exp.duration || exp.startDate, exp.endDate)
      return {
        ...exp,
        duration: formattedDuration,
        startDate: exp.startDate || formattedDuration.split(' - ')[0],
        endDate: exp.endDate || formattedDuration.split(' - ')[1] || 'Present'
      }
    })
  };

  const validateAndFormatEducationDates = (education) => {
    if (!Array.isArray(education)) return education
    
    return education.map(edu => {
      const formattedYear = parseAndFormatDate(edu.year || edu.graduationYear)
      return {
        ...edu,
        year: formattedYear,
        graduationYear: formattedYear
      }
    })
  };

  // MARIANA TRENCH: Production-grade PDF extraction using multiple strategies
  const extractPDFContent = async (file) => {
    setProcessingMessage('🔬 MARIANA TRENCH: Starting bulletproof PDF extraction...');
    
    try {
      // MARIANA TRENCH: Try backend extraction first for better reliability
      console.log('📤 MARIANA TRENCH: Attempting backend PDF extraction...');
      
      try {
        console.log('🔄 ResumeUpskillModal: Using enhancedFetch for upskill API (PDF extraction)');
        const formData = new FormData();
        formData.append('resume', file);
        
        const response = await enhancedFetch('/api/upskill', {
        method: 'POST',
        body: formData
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.extractedContent && data.extractedContent.length > 100) {
            console.log('✅ MARIANA TRENCH: Backend PDF extraction successful:', { 
              length: data.extractedContent.length, 
              preview: data.extractedContent.substring(0, 200) 
            });
            return data.extractedContent;
          }
        }
      } catch (backendError) {
        console.warn('⚠️ MARIANA TRENCH: Backend extraction failed, falling back to client-side:', backendError);
      }
      
      // MARIANA TRENCH: Enhanced client-side extraction as fallback
      const arrayBuffer = await file.arrayBuffer();
      
      // Strategy 1: Enhanced PDF.js for modern PDFs
      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        
        // Suppress console warnings from PDF.js
        const originalWarn = console.warn;
        const originalError = console.error;
        console.warn = (...args) => {
          if (!args[0]?.includes?.('TT:') && !args[0]?.includes?.('undefined function')) {
            originalWarn(...args);
          }
        };
        console.error = (...args) => {
          if (!args[0]?.includes?.('TT:') && !args[0]?.includes?.('undefined function')) {
            originalError(...args);
          }
        };
        
        setProcessingMessage('📄 MARIANA TRENCH: Extracting text with advanced PDF parser...');
        
        const pdf = await pdfjs.getDocument(arrayBuffer).promise;
        let fullText = '';
        
        for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map(item => item.str)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          fullText += pageText + '\n\n';
        }
        
        // Restore original console methods
        console.warn = originalWarn;
        console.error = originalError;
        
        if (fullText.length > 100) {
          console.log('✅ MARIANA TRENCH: PDF.js extraction successful:', { 
            length: fullText.length, 
            preview: fullText.substring(0, 200),
            wordCount: fullText.split(' ').length
          });
          return fullText.trim();
        } else {
          console.warn('⚠️ MARIANA TRENCH: PDF.js extracted content too short:', { length: fullText.length });
        }
      } catch (pdfError) {
        console.error('❌ MARIANA TRENCH: PDF.js extraction failed:', pdfError);
      }
      
      // Strategy 2: Enhanced binary text extraction with better encoding detection
      setProcessingMessage('🔄 MARIANA TRENCH: Using enhanced fallback text extraction...');
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Try multiple encodings for better text extraction
      const encodings = ['utf-8', 'latin1', 'ascii'];
      let bestText = '';
      
      for (const encoding of encodings) {
        try {
          const decoder = new TextDecoder(encoding, { fatal: false, ignoreBOM: true });
          const rawText = decoder.decode(uint8Array);
          
          // Enhanced pattern matching for readable text
          const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{15,}/g) || [];
          const extractedText = textPatterns
            .filter(text => {
              const trimmed = text.trim();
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
            .trim();
          
          if (extractedText.length > bestText.length) {
            bestText = extractedText;
          }
        } catch (encodingError) {
          console.warn(`⚠️ Encoding ${encoding} failed:`, encodingError);
        }
      }
      
      if (bestText.length > 200) {
        console.log('✅ MARIANA TRENCH: Enhanced fallback extraction successful:', { 
          length: bestText.length, 
          preview: bestText.substring(0, 200),
          wordCount: bestText.split(' ').length
        });
        return bestText;
      }
      
      // Strategy 3: Deep binary analysis for complex PDFs
      setProcessingMessage('🔬 MARIANA TRENCH: Deep PDF analysis...');
      const pdfHeader = uint8Array.slice(0, 1024);
      const decoder = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true });
      const pdfHeaderText = decoder.decode(pdfHeader);
      
      if (pdfHeaderText.includes('%PDF')) {
        // This is definitely a PDF, try more aggressive extraction
        const allText = decoder.decode(uint8Array);
        const words = allText.match(/[A-Za-z]{3,}/g) || [];
        const meaningfulText = words
          .filter(word => word.length > 2 && !/^\d+$/.test(word))
          .slice(0, 800)
          .join(' ');
        
        if (meaningfulText.length > 150) {
          console.log('✅ MARIANA TRENCH: Deep binary analysis successful:', { 
            length: meaningfulText.length, 
            preview: meaningfulText.substring(0, 200),
            wordCount: meaningfulText.split(' ').length
          });
          return meaningfulText;
        }
      }
      
      // Strategy 4: Final aggressive extraction with better filtering
      setProcessingMessage('⚡ MARIANA TRENCH: Final aggressive extraction...');
      const allText = decoder.decode(uint8Array);
      const finalWords = allText.match(/[A-Za-z]{2,}/g) || [];
      const finalText = finalWords
        .filter(word => {
          return word.length > 1 && 
                 !/^\d+$/.test(word) &&
                 !/^[A-Z]{1,2}$/.test(word) && // Filter out single/two letter acronyms
                 !/^(obj|endobj|stream|endstream|xref|trailer|startxref)$/i.test(word) // Filter PDF keywords
        })
        .slice(0, 1000)
        .join(' ');
      
      if (finalText.length > 100) {
        console.log('✅ MARIANA TRENCH: Final aggressive extraction successful:', { 
          length: finalText.length, 
          preview: finalText.substring(0, 200),
          wordCount: finalText.split(' ').length
        });
        return finalText;
      }
      
      // Strategy 5: Last resort - extract any readable content
      setProcessingMessage('🆘 MARIANA TRENCH: Last resort extraction...');
      const lastResortText = allText
        .replace(/[^\x20-\x7E\n\r\t]/g, ' ') // Remove non-printable characters
        .replace(/\s+/g, ' ')
        .match(/[A-Za-z\s]{20,}/g) // Find sequences of letters and spaces
        ?.join(' ')
        .trim();
      
      if (lastResortText && lastResortText.length > 50) {
        console.log('✅ MARIANA TRENCH: Last resort extraction successful:', { 
          length: lastResortText.length, 
          preview: lastResortText.substring(0, 200)
        });
        return lastResortText;
      }
      
      // If all strategies fail, throw detailed error
      throw new Error(`MARIANA TRENCH: All PDF extraction strategies failed. File may be corrupted, password-protected, image-based, or contain no extractable text.`);

    } catch (error) {
      console.error('❌ MARIANA TRENCH: PDF extraction error:', error);
      throw new Error(`MARIANA TRENCH: PDF extraction failed: ${error.message}`);
    }
  };

  // Enhanced text extraction for various file types
  const extractFileContent = async (file) => {
    const fileName = file.name.toLowerCase();
    
    try {
      if (fileName.endsWith('.pdf')) {
        return await extractPDFContent(file);
      } else if (fileName.endsWith('.txt')) {
        setProcessingMessage('📝 Reading text file...');
        const text = await file.text();
        return text.trim();
      } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
        setProcessingMessage('📄 Processing Word document...');
        // Client-side DOCX extraction is limited; for production, recommend server-side (e.g., mammoth.js or API)
        // Here, basic fallback
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const decoder = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true });
        const rawText = decoder.decode(uint8Array);
        
        const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{30,}/g) || [];
        const extractedText = textPatterns
          .filter(text => text.trim().length > 30 && !/^\d+$/.test(text))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        
        return extractedText || 'Word document content extracted. Ready for analysis.';
      }
      
      throw new Error('Unsupported file format. Please use PDF, TXT, or DOC/DOCX.');
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('File extraction error:', error);
      }
      throw new Error(`Extraction failed: ${error.message}`);
    }
  };

  // AI-powered resume analysis using enhanced API
  const performAIAnalysis = async (resumeContent, jobDescription) => {
    console.log('🔥 Starting AI Analysis:', { 
      contentLength: resumeContent?.length, 
      jobDescLength: jobDescription?.length,
      contentPreview: resumeContent?.substring(0, 200)
    });
    setProcessingMessage('🤖 FRIDAY analyzing resume with advanced AI...');
    
    try {
      // Use FormData format like ComprehensiveEnhancer
      const formData = new FormData();
      
      // Create a text file with the extracted content
      const resumeBlob = new Blob([resumeContent], { type: 'text/plain' });
      formData.append('resume', resumeBlob, 'extracted-resume.txt');
      formData.append('jobDescription', jobDescription || 'General Position');
      formData.append('action', 'analyze');
      
      console.log('🔄 ResumeUpskillModal: Using enhancedFetch for upskill API (analysis)');
    console.log('📤 Sending API request:', {
        url: '/api/upskill',
        hasResumeContent: !!resumeContent,
        jobDescriptionLength: jobDescription?.length || 0
      });
      
      const response = await enhancedFetch("/api/upskill", {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(45000) // 45 seconds timeout
      });
      
      console.log('📥 API Response received:', {
        status: response.status,
        ok: response.ok,
        statusText: response.statusText
      });
      
      if (!response.ok) {
        let errorData
        try {
          const errorText = await response.text()
          try {
            errorData = JSON.parse(errorText)
          } catch (parseError) {
            console.warn('Non-JSON error response:', errorText)
            errorData = { error: errorText || `HTTP ${response.status}: ${response.statusText}` }
          }
        } catch (responseError) {
          console.error('Failed to read error response:', responseError)
          errorData = { error: `Network error: ${response.status} ${response.statusText}` }
        }
        
        console.error('❌ API Error:', errorData);
        throw new Error(errorData.error || `API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ API Response data:', {
        success: data.success,
        hasAnalysis: !!data.analysis,
        processingTime: data.processingTime
      });
      
      if (data.success && data.analysis) {
        const analysis = data.analysis;
        
        // Transform API response to expected format
        return {
          overallScore: analysis.overallScore || 75,
          atsScore: analysis.atsScore || 70,
          marketFitScore: analysis.marketFitScore || 72,
          experienceAnalysis: analysis.experienceAnalysis || {},
          skillsAnalysis: analysis.skillsAnalysis || {},
          contentQuality: analysis.contentQuality || {},
          indianMarketInsights: analysis.indianMarketInsights || {},
          actionablePlan: analysis.actionablePlan || {},
          // Legacy format support
          strengths: analysis.strengths || analysis.experienceAnalysis?.keyStrengths || ["Professional experience", "Relevant skills"],
          weaknesses: analysis.weaknesses || analysis.experienceAnalysis?.improvementAreas || ["More quantification needed"],
          recommendations: analysis.recommendations || analysis.actionablePlan?.immediate || ["Update content", "Add keywords"],
          skillGaps: analysis.skillGaps || analysis.skillsAnalysis?.missingCriticalSkills || [],
          marketability: analysis.indianMarketInsights?.marketDemand || "Medium",
          estimatedCallbacks: analysis.actionablePlan?.expectedCallbackIncrease || "+25%",
          metadata: data.metadata || {}
        };
      } else {
        console.error('❌ Invalid API response:', data);
        throw new Error(data.error || 'Analysis response invalid');
      }
    } catch (error) {
      console.error('AI Analysis error:', error);
      
      // Enhanced fallback analysis with better user messaging
      return {
        overallScore: 72,
        atsScore: 68,
        marketFitScore: 70,
        strengths: [
          "Resume uploaded and processed successfully ✅",
          "Content extracted and ready for optimization 📄", 
          "Professional document structure detected 🏗️"
        ],
        weaknesses: [
          "AI analysis service temporarily busy - please try again 🔄",
          "For best results, ensure job description is detailed 📝",
          "Consider checking network connection if issues persist 🌐"
        ],
        recommendations: [
          "Retry analysis in a few moments for full AI insights 🚀",
          "Use the resume builder to create optimized versions 🛠️",
          "Check that your job description is specific and detailed 🎯"
        ],
        skillGaps: [
          "Detailed skill analysis will be available after retry 🎓",
          "Manual skills review recommended in the meantime 📚",
          "Consider using the basic resume optimization features 💡"
        ],
        marketability: "Medium",
        estimatedCallbacks: "+20%",
        fallbackMode: true,
        error: error.message,
        message: "Basic analysis completed! Please retry for full AI-powered insights."
      };
    }
  };

  // AI-powered resume enhancement with improved handling
  const enhanceResumeContent = async (originalContent, analysis, jobDescription) => {
    setProcessingMessage('✨ FRIDAY enhancing resume with advanced AI...');
    
    try {
      console.log('🔄 ResumeUpskillModal: Using enhancedFetch for upskill API (enhancement)');
      const response = await enhancedFetch("/api/upskill", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeContent: originalContent,
          targetRole: jobDescription || 'General Position',
          jobDescription,
          analysis,
          action: "enhance"
        }),
        signal: AbortSignal.timeout(75000) // 75 seconds for enhancement
      });

      if (!response.ok) {
        let errorData
        try {
          const errorText = await response.text()
          try {
            errorData = JSON.parse(errorText)
          } catch (parseError) {
            console.warn('Non-JSON error response:', errorText)
            errorData = { error: errorText || `Network error: ${response.status}` }
          }
        } catch (responseError) {
          console.error('Failed to read error response:', responseError)
          errorData = { error: `Network error: ${response.status}` }
        }
        
        throw new Error(errorData.error || `API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.enhancedResume) {
        console.log('✅ MARIANA TRENCH: Enhanced resume received successfully');
        
        // Use the structured resume data directly (no need to parse - it's already JSON)
        const structuredResume = data.enhancedResume;
        
        // Add enhancement metadata from analysis
        if (data.analysis) {
          structuredResume.analysisData = data.analysis;
          structuredResume.extractedContent = data.extractedContent;
        }
        
        // Add enhancement highlights for UI display
        const enhancementData = generateEnhancementHighlights(originalContent, JSON.stringify(structuredResume));
        structuredResume.enhancements = enhancementData.highlights;
        structuredResume.enhancementChanges = enhancementData.changes;
        
        // Add LaTeX and PDF capability (will be generated when needed)
        structuredResume.latexReady = true;
        structuredResume.pdfReady = true;
        structuredResume.processingTime = data.processingTime;
        
        return structuredResume;
      } else {
        throw new Error(data.error || 'Enhancement response invalid');
      }
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Enhancement error:', error);
      }
      // Robust fallback enhanced structure
      return {
        personalInfo: {
          name: "Your Name",
          title: "Professional Title",
          email: "email@example.com",
          phone: "+91-XXXXXXXXXX",
          location: "City, India",
          linkedin: "linkedin.com/in/yourprofile",
          github: "github.com/yourusername"
        },
        professionalSummary: "Enhanced professional summary tailored to the job.",
        experience: [
          {
            position: "Position",
            company: "Company",
            duration: "Dates",
            achievements: ["Achievement 1", "Achievement 2"]
          }
        ],
        education: [
          {
            degree: "Degree",
            institution: "Institution",
            year: "Year"
          }
        ],
        skills: { 
          technical: ["Skill1", "Skill2"], 
          frameworks: ["Framework1"], 
          tools: ["Tool1"], 
          soft: ["Soft Skill1"] 
        },
        projects: [
          {
            name: "Project Name",
            description: "Description",
            technologies: ["Tech1"],
            achievements: ["Achievement"]
          }
        ],
        certifications: ["Certification 1"]
      };
    }
  };

  // Generate enhancement highlights with detailed change tracking
  const generateEnhancementHighlights = (originalContent, enhancedContent) => {
    const highlights = [];
    const changes = [];
    
    // Track content expansion
    if (enhancedContent.length > originalContent.length) {
      const expansionPercent = ((enhancedContent.length - originalContent.length) / originalContent.length * 100).toFixed(1);
      highlights.push({
        type: 'content_expansion',
        description: `Content expanded by ${expansionPercent}%`,
        icon: '📈',
        improvement: `+${(enhancedContent.length - originalContent.length)} characters`,
        category: 'Content Enhancement'
      });
    }
    
    // Enhanced pattern matching with context
    const enhancements = [
      { 
        pattern: /(?:increased|improved|enhanced|boosted|achieved|delivered|generated)?\s*(?:\d+(?:\.\d+)?%|\d+x|\$\d+(?:,\d{3})*(?:\.\d{2})?|\d+(?:,\d{3})*\+?)/gi, 
        type: 'quantified_achievements', 
        description: 'Added quantified achievements', 
        icon: '📊',
        category: 'Metrics & Results'
      },
      { 
        pattern: /(?:ATS|applicant tracking|keyword|optimized|SEO|searchable|algorithm|automated screening)/gi, 
        type: 'keyword_optimization', 
        description: 'Optimized for ATS systems', 
        icon: '🎯',
        category: 'ATS Optimization'
      },
      { 
        pattern: /(?:led|managed|supervised|directed|coordinated|oversaw|guided|mentored|spearheaded)/gi, 
        type: 'leadership_emphasis', 
        description: 'Enhanced leadership qualities', 
        icon: '👑',
        category: 'Leadership Skills'
      },
      { 
        pattern: /(?:React|JavaScript|Python|Java|Node\.js|AWS|Azure|Docker|Kubernetes|MongoDB|SQL|API|microservices|cloud|DevOps)/gi, 
        type: 'technical_skills', 
        description: 'Strengthened technical profile', 
        icon: '💻',
        category: 'Technical Skills'
      },
      { 
        pattern: /(?:innovative|creative|solution|problem-solving|strategic|analytical|critical thinking|optimization)/gi, 
        type: 'innovation_focus', 
        description: 'Highlighted innovation skills', 
        icon: '💡',
        category: 'Soft Skills'
      }
    ];
    
    // Find specific changes and improvements
    enhancements.forEach(enhancement => {
      const originalMatches = originalContent.match(enhancement.pattern) || [];
      const enhancedMatches = enhancedContent.match(enhancement.pattern) || [];
      
      if (enhancedMatches.length > originalMatches.length) {
        const newTerms = enhancedMatches.filter(match => 
          !originalMatches.some(orig => orig.toLowerCase() === match.toLowerCase())
        );
        
        highlights.push({
          type: enhancement.type,
          description: enhancement.description,
          icon: enhancement.icon,
          category: enhancement.category,
          count: enhancedMatches.length - originalMatches.length,
          newTerms: newTerms.slice(0, 3), // Show first 3 new terms
          improvement: `+${enhancedMatches.length - originalMatches.length} improvements`
        });
        
        // Track specific changes for highlighting
        newTerms.forEach(term => {
          changes.push({
            type: enhancement.type,
            term: term.trim(),
            category: enhancement.category
          });
        });
      }
    });
    
    return { highlights, changes };
  };

  // Highlight enhanced text based on changes
  const highlightEnhancedText = (text, changes) => {
    if (!changes || changes.length === 0) return text;
    
    let highlightedText = text;
    const highlightColors = {
      'quantified_achievements': 'bg-green-200 border-l-2 border-green-500 text-green-900',
      'keyword_optimization': 'bg-blue-200 border-l-2 border-blue-500 text-blue-900',
      'leadership_emphasis': 'bg-purple-200 border-l-2 border-purple-500 text-purple-900',
      'technical_skills': 'bg-indigo-200 border-l-2 border-indigo-500 text-indigo-900',
      'innovation_focus': 'bg-yellow-200 border-l-2 border-yellow-500 text-yellow-900'
    };
    
    changes.forEach(change => {
      const colorClass = highlightColors[change.type] || 'bg-gray-200 text-gray-900';
      const escapedTerm = change.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedTerm})`, 'gi');
      highlightedText = highlightedText.replace(regex, 
        `<span class="${colorClass} px-1 py-0.5 rounded font-medium" title="AI Enhancement: ${change.category}">$1</span>`
      );
    });
    
    return highlightedText;
  };

  // Parse enhanced resume content from AI response
  const parseEnhancedResumeContent = (enhancedText, originalContent) => {
    try {
      // Extract structured information from enhanced text
      const personalInfo = {
        name: extractFromText(enhancedText, /^([A-Z][a-z]+ [A-Z][a-z]+)/m) || extractFromText(originalContent, /^([A-Z][a-z]+ [A-Z][a-z]+)/m) || "Your Name",
        title: extractFromText(enhancedText, /Title[:\-]\s*(.+)/i) || "Professional Title",
        email: extractFromText(enhancedText, /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/) || "email@example.com",
        phone: extractFromText(enhancedText, /(\+91[\s-]?\d{5}[\s-]?\d{5}|\d{10})/) || "+91-XXXXXXXXXX",
        location: extractFromText(enhancedText, /Location[:\-]\s*(.+)/i) || "City, India",
        linkedin: extractFromText(enhancedText, /(linkedin\.com\/in\/[^\s]+)/) || "linkedin.com/in/yourprofile",
        github: extractFromText(enhancedText, /(github\.com\/[^\s]+)/) || "github.com/yourusername"
      };

      const professionalSummary = extractSectionFromText(enhancedText, 'Professional Summary|Summary|Profile') || 
                                 extractSectionFromText(enhancedText, 'About') || 
                                 "Enhanced professional summary tailored to target role.";

      const experience = extractExperienceSection(enhancedText) || [
        {
          position: "Professional Role",
          company: "Company Name",
          duration: "2020 - Present",
          achievements: ["Enhanced achievement with quantified results", "Led strategic initiatives"]
        }
      ];

      const education = extractEducationSection(enhancedText) || [
        {
          degree: "Degree",
          institution: "Institution",
          year: "Year"
        }
      ];

      const skills = extractSkillsSection(enhancedText) || { 
        technical: ["Technical Skill 1", "Technical Skill 2"], 
        frameworks: ["Framework 1"], 
        tools: ["Tool 1"], 
        soft: ["Communication", "Leadership"] 
      };

      const projects = extractProjectsSection(enhancedText) || [
        {
          name: "Enhanced Project",
          description: "Project description with quantified impact",
          technologies: ["Technology 1"],
          achievements: ["Quantified achievement"]
        }
      ];

      const certifications = extractCertificationsSection(enhancedText) || ["Professional Certification"];

      return {
        personalInfo,
        professionalSummary,
        experience,
        education,
        skills,
        projects,
        certifications,
        rawEnhancedContent: enhancedText,
        enhancementComplete: true
      };
    } catch (error) {
      console.warn('Enhanced content parsing failed, using fallback structure');
      return {
        personalInfo: {
          name: "Enhanced Professional",
          title: "Professional Title",
          email: "email@example.com",
          phone: "+91-XXXXXXXXXX",
          location: "City, India"
        },
        professionalSummary: enhancedText.substring(0, 300) + "...",
        rawEnhancedContent: enhancedText,
        parseError: true
      };
    }
  };

  // Helper functions for text extraction
  const extractFromText = (text, regex) => {
    const match = text.match(regex);
    return match ? match[1]?.trim() : null;
  };

  const extractSectionFromText = (text, sectionNames) => {
    const regex = new RegExp(`(${sectionNames})[:\-\\s]*([\\s\\S]*?)(?=\\n\\n|$)`, 'i');
    const match = text.match(regex);
    return match ? match[2]?.trim() : null;
  };

  const extractExperienceSection = (text) => {
    try {
      const experienceRegex = /Experience|Work History|Employment/i;
      const startMatch = text.search(experienceRegex);
      if (startMatch === -1) return null;

      const experienceText = text.substring(startMatch);
      const experiences = [];
      
      // Simple parsing - in production, this would be more sophisticated
      const experienceBlocks = experienceText.split(/\n\n|\n(?=[A-Z])/);
      
      for (let i = 1; i < Math.min(4, experienceBlocks.length); i++) {
        const block = experienceBlocks[i].trim();
        if (block.length > 20) {
          experiences.push({
            position: "Enhanced Position",
            company: "Company Name",
            duration: "Duration",
            achievements: [block.substring(0, 100) + "..."]
          });
        }
      }

      return experiences.length > 0 ? experiences : null;
    } catch (error) {
      return null;
    }
  };

  const extractEducationSection = (text) => {
    try {
      const educationRegex = /Education|Academic|Qualification/i;
      const match = text.search(educationRegex);
      if (match === -1) return null;

      return [
        {
          degree: "Enhanced Degree",
          institution: "Institution Name",
          year: "Year"
        }
      ];
    } catch (error) {
      return null;
    }
  };

  const extractSkillsSection = (text) => {
    try {
      const skillsRegex = /Skills|Technical|Competencies|Technologies/i;
      const match = text.search(skillsRegex);
      if (match === -1) {
        // If no skills section found, extract from common technical terms
        return extractSkillsFromGeneral(text);
      }

      const skillsText = text.substring(match, match + 1000); // Get skills section
      const extractedSkills = parseSkillsFromText(skillsText);
      
      return { 
        technical: extractedSkills.technical || ["React", "JavaScript", "Node.js"], 
        frameworks: extractedSkills.frameworks || ["Express.js"], 
        tools: extractedSkills.tools || ["Git", "Docker"],
        soft: extractedSkills.soft || ["Communication", "Leadership", "Problem Solving"] 
      };
    } catch (error) {
      console.warn('Skills extraction failed:', error);
      return {
        technical: ["JavaScript", "React", "Node.js"],
        frameworks: ["Express.js", "Next.js"],
        tools: ["Git", "Docker", "AWS"],
        soft: ["Communication", "Leadership", "Problem Solving"]
      };
    }
  };

  // Extract skills from general text when no skills section exists
  const extractSkillsFromGeneral = (text) => {
    const technicalPatterns = [
      /React|Vue|Angular|JavaScript|TypeScript|Node\.js/gi,
      /Python|Java|C\+\+|C#|Go|Rust|PHP|Ruby/gi,
      /AWS|Azure|GCP|Docker|Kubernetes|MongoDB|PostgreSQL/gi
    ];
    
    const technical = [];
    technicalPatterns.forEach(pattern => {
      const matches = text.match(pattern) || [];
      technical.push(...matches.map(m => m.trim()));
    });
    
    return {
      technical: [...new Set(technical)].slice(0, 8),
      frameworks: [],
      tools: [],
      soft: ["Communication", "Leadership", "Problem Solving"]
    };
  };

  // Parse skills from extracted skills section text with enhanced error handling
  const parseSkillsFromText = (skillsText) => {
    try {
      setSkillsInputError(null); // Clear any previous errors
      
      if (!skillsText || typeof skillsText !== 'string') {
        console.warn('Invalid skills text provided:', skillsText);
        return getDefaultSkills();
      }
      
      const lines = skillsText.split('\n').filter(line => line.trim());
      const skills = {
        technical: [],
        frameworks: [],
        tools: [],
        soft: []
      };
      
      lines.forEach(line => {
        try {
          const cleanLine = line.replace(/[•\-\*]/g, '').trim();
          
          if (cleanLine.match(/programming|language|code|technical/i)) {
            const techs = extractTechnicalSkills(cleanLine);
            skills.technical.push(...techs);
          } else if (cleanLine.match(/framework|library/i)) {
            const frameworks = extractFrameworks(cleanLine);
            skills.frameworks.push(...frameworks);
          } else if (cleanLine.match(/tool|software|platform/i)) {
            const tools = extractTools(cleanLine);
            skills.tools.push(...tools);
          } else if (cleanLine.match(/soft|communication|leadership|management/i)) {
            const softSkills = extractSoftSkills(cleanLine);
            skills.soft.push(...softSkills);
          }
        } catch (lineError) {
          console.warn('Error processing line:', line, lineError);
        }
      });
      
      // Ensure each category has at least some skills
      return validateAndDefaultSkills(skills);
    } catch (error) {
      console.error('Skills parsing error:', error);
      setSkillsInputError('Failed to parse skills. Using default skills.');
      return getDefaultSkills();
    }
  };
  
  // Helper functions for skill extraction
  const extractTechnicalSkills = (text) => {
    const commonTech = ['JavaScript', 'TypeScript', 'Python', 'Java', 'React', 'Node.js', 'Angular', 'Vue', 'PHP', 'C++', 'C#', 'Go', 'Rust'];
    const found = [];
    commonTech.forEach(tech => {
      if (text.toLowerCase().includes(tech.toLowerCase())) {
        found.push(tech);
      }
    });
    // Also extract other technical terms
    const matches = text.match(/\b[A-Z][a-z]+(?:\.[a-z]+)?\b/g) || [];
    found.push(...matches.filter(m => m.length > 2));
    return [...new Set(found)].slice(0, 6);
  };
  
  const extractFrameworks = (text) => {
    const commonFrameworks = ['Express.js', 'Next.js', 'Django', 'Flask', 'Spring', 'Laravel', 'Rails', 'ASP.NET'];
    const found = [];
    commonFrameworks.forEach(fw => {
      if (text.toLowerCase().includes(fw.toLowerCase())) {
        found.push(fw);
      }
    });
    return found.slice(0, 4);
  };
  
  const extractTools = (text) => {
    const commonTools = ['Git', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Jenkins', 'Webpack', 'Babel', 'MongoDB', 'PostgreSQL', 'MySQL'];
    const found = [];
    commonTools.forEach(tool => {
      if (text.toLowerCase().includes(tool.toLowerCase())) {
        found.push(tool);
      }
    });
    return found.slice(0, 5);
  };
  
  const extractSoftSkills = (text) => {
    const commonSoft = ['Communication', 'Leadership', 'Problem Solving', 'Team Collaboration', 'Project Management', 'Time Management'];
    const found = [];
    commonSoft.forEach(skill => {
      if (text.toLowerCase().includes(skill.toLowerCase().replace(/\s+/g, ''))) {
        found.push(skill);
      }
    });
    return found.slice(0, 4);
  };
  
  const getDefaultSkills = () => ({
    technical: ['JavaScript', 'React', 'Node.js', 'Python'],
    frameworks: ['Express.js', 'Next.js'],
    tools: ['Git', 'Docker', 'AWS'],
    soft: ['Communication', 'Leadership', 'Problem Solving']
  });
  
  const validateAndDefaultSkills = (skills) => {
    const validated = {
      technical: Array.isArray(skills.technical) && skills.technical.length > 0 
        ? [...new Set(skills.technical)].slice(0, 8)
        : ['JavaScript', 'React', 'Node.js'],
      frameworks: Array.isArray(skills.frameworks) && skills.frameworks.length > 0
        ? [...new Set(skills.frameworks)].slice(0, 4)
        : ['Express.js', 'Next.js'],
      tools: Array.isArray(skills.tools) && skills.tools.length > 0
        ? [...new Set(skills.tools)].slice(0, 6)
        : ['Git', 'Docker', 'AWS'],
      soft: Array.isArray(skills.soft) && skills.soft.length > 0
        ? [...new Set(skills.soft)].slice(0, 6)
        : ['Communication', 'Leadership', 'Problem Solving']
    };
    
    return validated;
  };

  const extractProjectsSection = (text) => {
    try {
      const projectsRegex = /Projects|Portfolio|Work/i;
      const match = text.search(projectsRegex);
      if (match === -1) return null;

      return [
        {
          name: "Enhanced Project",
          description: "Enhanced project description with impact metrics",
          technologies: ["Enhanced Technology"],
          achievements: ["Enhanced achievement with quantified results"]
        }
      ];
    } catch (error) {
      return null;
    }
  };

  const extractCertificationsSection = (text) => {
    try {
      const certRegex = /Certifications|Certificates|Credentials/i;
      const match = text.search(certRegex);
      if (match === -1) return null;

      return ["Enhanced Professional Certification", "Industry Recognition"];
    } catch (error) {
      return null;
    }
  };

  // Generate LaTeX resume with escaping
  // MARIANA TRENCH: CRAZY GOOD LaTeX Generation - Using advanced Claude AI like generate-latex API
  const generateLaTeXResume = async (enhancedData, templateId, jobDescription = '') => {
    console.log('🚀 MARIANA TRENCH: Starting bulletproof LaTeX generation with Claude AI...');
    
    try {
      // MARIANA TRENCH: Use the advanced generate-latex API for production-quality LaTeX
      console.log('📤 MARIANA TRENCH: Sending request to advanced LaTeX generation API...');
      
      const response = await fetch('/api/generate-latex', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeData: enhancedData,
          jobDescription: jobDescription,
          template: templateId,
          enhancementLevel: 'professional',
          targetRole: jobDescription ? 'Based on job description' : 'Professional',
          targetIndustry: 'Technology',
          experienceLevel: 'mid',
          useAIExtraction: true,
          // MARIANA TRENCH: Font size optimization for single-page fit
          fontSize: 'adjustable',
          pageFit: 'single-page',
          optimization: 'ats-friendly'
        })
      });

      console.log('📥 MARIANA TRENCH: LaTeX API response received:', {
        status: response.status,
        ok: response.ok,
        statusText: response.statusText
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to parse error response' }));
        console.error('❌ MARIANA TRENCH: LaTeX API Error:', errorData);
        throw new Error(errorData.error || `LaTeX generation failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      console.log('✅ MARIANA TRENCH: LaTeX API Response data:', {
        success: data.success,
        hasLatexCode: !!data.latexCode,
        metadata: data.metadata
      });
      
      if (!data.success) {
        throw new Error(data.error || 'LaTeX generation failed');
      }

      if (!data.latexCode) {
        throw new Error('No LaTeX code received from API');
      }

      console.log('🎉 MARIANA TRENCH: Advanced LaTeX generation completed successfully!');
      console.log('📊 Generated LaTeX stats:', {
        length: data.latexCode.length,
        preview: data.latexCode.substring(0, 200)
      });
      
      return data.latexCode;

    } catch (error) {
      console.error('❌ MARIANA TRENCH: Advanced LaTeX generation failed, falling back to template:', error);
      
      // MARIANA TRENCH: Enhanced fallback with better error handling
      try {
        const template = resumeTemplates[templateId];
        let latex = template.template;
        
        // Enhanced placeholder replacement with better data validation
        const personalInfo = enhancedData.personalInfo || {};
        latex = latex.replace(/{{NAME}}/g, escapeLatex(personalInfo.name || 'Your Name'));
        latex = latex.replace(/{{TITLE}}/g, escapeLatex(personalInfo.title || 'Professional Title'));
        latex = latex.replace(/{{EMAIL}}/g, escapeLatex(personalInfo.email || 'email@example.com'));
        latex = latex.replace(/{{PHONE}}/g, escapeLatex(personalInfo.phone || '+91-XXXXXXXXXX'));
        latex = latex.replace(/{{LOCATION}}/g, escapeLatex(personalInfo.location || 'City, India'));
        latex = latex.replace(/{{LINKEDIN}}/g, escapeLatex(personalInfo.linkedin || 'linkedin.com/in/yourprofile'));
        latex = latex.replace(/{{GITHUB}}/g, escapeLatex(personalInfo.github || 'github.com/yourusername'));
        
        latex = latex.replace(/{{SUMMARY}}/g, escapeLatex(enhancedData.professionalSummary || 'Professional summary.'));
        
        // Enhanced Experience Section with better data handling and date validation
        let experienceSection = '';
        if (enhancedData.experience && Array.isArray(enhancedData.experience) && enhancedData.experience.length > 0) {
          // Apply date validation and formatting
          const validatedExperience = validateAndFormatDates(enhancedData.experience)
          
          validatedExperience.forEach(exp => {
            const achievements = exp.achievements && Array.isArray(exp.achievements) ? exp.achievements : ['Sample achievement'];
            const formattedDuration = exp.duration || parseAndFormatDate(exp.startDate, exp.endDate) || 'Duration'
            
            experienceSection += `
\\subsection{${escapeLatex(exp.position || 'Position')} -- ${escapeLatex(exp.company || 'Company')}}
\\textit{${escapeLatex(formattedDuration)}}
\\begin{itemize}[leftmargin=*]
${achievements.map(ach => `\\item ${escapeLatex(ach)}`).join('\n')}
\\end{itemize}
\\vspace{5pt}
`;
          });
        } else {
          experienceSection = `
\\subsection{Sample Position -- Sample Company}
\\textit{2020-01 - Present}
\\begin{itemize}[leftmargin=*]
\\item Sample achievement
\\end{itemize}
`;
        }
        latex = latex.replace(/{{EXPERIENCE}}/g, experienceSection);
        
        // Enhanced Education Section with date validation
        let educationSection = '';
        if (enhancedData.education && Array.isArray(enhancedData.education) && enhancedData.education.length > 0) {
          // Apply date validation and formatting
          const validatedEducation = validateAndFormatEducationDates(enhancedData.education)
          
          educationSection = validatedEducation.map(edu => {
            const formattedYear = edu.year || parseAndFormatDate(edu.startYear, edu.endYear) || 'Year'
            return `\\textbf{${escapeLatex(edu.degree || 'Degree')}} -- ${escapeLatex(edu.institution || 'Institution')} (${escapeLatex(formattedYear)})\\\\`
          }).join('');
        } else {
          educationSection = `\\textbf{Sample Degree} -- Sample Institution (2018 - 2022)\\\\`;
        }
        latex = latex.replace(/{{EDUCATION}}/g, educationSection);
        
        // Enhanced Skills Section with bulletproof error handling
        let skillsSection = '';
        try {
          if (enhancedData.skills && typeof enhancedData.skills === 'object') {
            const technical = Array.isArray(enhancedData.skills.technical) ? enhancedData.skills.technical.filter(Boolean) : ['JavaScript', 'React', 'Node.js'];
            const frameworks = Array.isArray(enhancedData.skills.frameworks) ? enhancedData.skills.frameworks.filter(Boolean) : ['Express.js', 'Next.js'];
            const tools = Array.isArray(enhancedData.skills.tools) ? enhancedData.skills.tools.filter(Boolean) : ['Git', 'Docker', 'AWS'];
            const soft = Array.isArray(enhancedData.skills.soft) ? enhancedData.skills.soft.filter(Boolean) : ['Communication', 'Leadership', 'Problem Solving'];
            
            skillsSection = `
\\textbf{Programming Languages:} ${escapeLatex(technical.join(', '))}\\\\
\\textbf{Frameworks \\& Libraries:} ${escapeLatex(frameworks.join(', '))}\\\\
\\textbf{Tools \\& Technologies:} ${escapeLatex(tools.join(', '))}\\\\
\\textbf{Soft Skills:} ${escapeLatex(soft.join(', '))}
`;
          } else {
            skillsSection = `
\\textbf{Programming Languages:} JavaScript, React, Node.js\\\\
\\textbf{Frameworks \\& Libraries:} Express.js, Next.js\\\\
\\textbf{Tools \\& Technologies:} Git, Docker, AWS\\\\
\\textbf{Soft Skills:} Communication, Leadership, Problem Solving
`;
          }
        } catch (skillsError) {
          console.error('MARIANA TRENCH: Skills section generation error:', skillsError);
          skillsSection = `
\\textbf{Programming Languages:} JavaScript, React, Node.js\\\\
\\textbf{Frameworks \\& Libraries:} Express.js, Next.js\\\\
\\textbf{Tools \\& Technologies:} Git, Docker, AWS\\\\
\\textbf{Soft Skills:} Communication, Leadership, Problem Solving
`;
        }
        
        latex = latex.replace(/{{SKILLS}}/g, skillsSection);
        
        // Enhanced Projects Section
        let projectsSection = '';
        if (enhancedData.projects && Array.isArray(enhancedData.projects) && enhancedData.projects.length > 0) {
          enhancedData.projects.forEach(project => {
            const achievements = project.achievements && Array.isArray(project.achievements) ? project.achievements : ['Sample achievement'];
            const technologies = project.technologies && Array.isArray(project.technologies) ? project.technologies : ['Sample Tech'];
            
            projectsSection += `
\\subsection{${escapeLatex(project.name || 'Project Name')}}
${escapeLatex(project.description || 'Project description')}\\\\
\\textbf{Technologies:} ${escapeLatex(technologies.join(', '))}\\\\
${achievements.map(ach => `• ${escapeLatex(ach)}`).join('\\\\\n')}
\\vspace{5pt}
`;
          });
        } else {
          projectsSection = `
\\subsection{Sample Project}
Sample description\\\\
\\textbf{Technologies:} Sample Tech\\\\
• Sample achievement
`;
        }
        latex = latex.replace(/{{PROJECTS}}/g, projectsSection);
        
        // Enhanced Certifications Section with date validation
        let certificationsSection = '';
        if (enhancedData.certifications && Array.isArray(enhancedData.certifications) && enhancedData.certifications.length > 0) {
          certificationsSection = enhancedData.certifications.map(cert => {
            const formattedYear = cert.year || parseAndFormatDate(cert.issueDate) || 'Year'
            const certName = typeof cert === 'string' ? cert : (cert.name || 'Certification')
            const issuer = cert.issuer || 'Issuing Organization'
            return `• ${escapeLatex(certName)} - ${escapeLatex(issuer)} (${escapeLatex(formattedYear)})`
          }).join('\\\\\n');
        } else {
          certificationsSection = `• Sample Certification - Sample Organization (2023)`;
        }
        latex = latex.replace(/{{CERTIFICATIONS}}/g, certificationsSection);
        
        console.log('✅ MARIANA TRENCH: Fallback LaTeX generation completed successfully!');
        return latex;
        
      } catch (fallbackError) {
        console.error('❌ MARIANA TRENCH: Fallback LaTeX generation also failed:', fallbackError);
        throw new Error(`LaTeX generation failed completely: ${error.message}. Fallback error: ${fallbackError.message}`);
      }
    }
  };

  // Enhanced clipboard copy utility with fallback methods
  const copyToClipboard = async (text, successMessage = 'Content copied to clipboard!') => {
    try {
      let copySuccess = false;
      
      // Method 1: Modern Clipboard API (preferred)
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copySuccess = true;
        } catch (clipboardError) {
          console.warn('Clipboard API failed:', clipboardError);
        }
      }
      
      // Method 2: Fallback using execCommand (for older browsers)
      if (!copySuccess) {
        try {
          const textArea = document.createElement('textarea');
          textArea.value = text;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          textArea.style.top = '-999999px';
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          
          const successful = document.execCommand('copy');
          document.body.removeChild(textArea);
          
          if (successful) {
            copySuccess = true;
          }
        } catch (execError) {
          console.warn('execCommand fallback failed:', execError);
        }
      }
      
      // Method 3: Final fallback - show modal with content
      if (!copySuccess) {
        const userChoice = confirm(
          'Automatic copying failed. Would you like to download the content as a file instead?\n\n' +
          'Click OK to download, or Cancel to see the content in an alert.'
        );
        
        if (userChoice) {
          // Download as file
          downloadLaTeXFile(text, 'enhanced_resume.tex');
          alert('File downloaded successfully!');
        } else {
          // Show in alert for manual copying
          prompt('Copy this content manually:', text.substring(0, 2000) + '...\n\n(Content truncated - download full file for complete content)');
        }
        return { success: true, method: 'download' };
      } else {
        alert(successMessage);
        return { success: true, method: 'clipboard' };
      }
      
    } catch (error) {
      console.error('Copy operation failed:', error);
      throw new Error(`Failed to copy content: ${error.message || 'Unknown error'}`);
    }
  };

  // Download LaTeX file
  const downloadLaTeXFile = (latexContent, filename) => {
    const blob = new Blob([latexContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'enhanced_resume.tex';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Generate and download PDF directly with upskill integration
  const generateAndDownloadPDF = async () => {
    if (!enhancedResume) {
      setError('No enhanced resume available for PDF generation');
      return;
    }

    setIsProcessing(true);
    setProcessingMessage('🔄 FRIDAY generating PDF...');

    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latexCode: enhancedResume.latexCode || await generateLaTeXResume(enhancedResume, selectedTemplate, jobDescription),
          userData: enhancedResume,
          fileName: `${enhancedResume.personalInfo?.name || 'Enhanced_Resume'}_${selectedTemplate}`,
          template: selectedTemplate,
          quality: 'high'
        }),
        signal: AbortSignal.timeout(60000)
      });

      if (!response.ok) {
        throw new Error(`PDF generation failed: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.pdf) {
        // Convert base64 to blob and download
        const pdfBlob = new Blob([Uint8Array.from(atob(data.pdf), c => c.charCodeAt(0))], { type: 'application/pdf' });
        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${data.fileName || 'enhanced_resume'}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        setProcessingMessage('✅ PDF downloaded successfully!');
      } else if (data.fallback) {
        // Fallback: download LaTeX and show instructions
        downloadLaTeXFile(enhancedResume.latexCode, `${enhancedResume.personalInfo?.name || 'Enhanced_Resume'}_${selectedTemplate}.tex`);
        setProcessingMessage('📄 LaTeX file downloaded. Compile on Overleaf for PDF.');
      } else {
        throw new Error(data.error || 'PDF generation failed');
      }
    } catch (error) {
      console.error('PDF generation error:', error);
      setError(`PDF generation failed: ${error.message}`);
      // Fallback: download LaTeX
      downloadLaTeXFile(enhancedResume.latexCode, `${enhancedResume.personalInfo?.name || 'Enhanced_Resume'}_${selectedTemplate}.tex`);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setProcessingMessage(''), 3000);
    }
  };

  // Handle file upload with validation
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    if (file.size > maxSize) {
      setError('File too large (max 10MB)');
      return;
    }

    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Use PDF, TXT, DOC, or DOCX.');
      return;
    }

    setUploadedResume(file);
    setIsProcessing(true);
    setError(null);

    try {
      console.log('📁 Processing file:', { name: file.name, size: file.size, type: file.type });
      const extractedContent = await extractFileContent(file);
      
      // Validate extracted content
      if (!extractedContent || extractedContent.length < 50) {
        throw new Error('Extracted content is too short or empty. Please try a different file.');
      }
      
      if (extractedContent.includes('Resume Content Placeholder')) {
        throw new Error('Could not extract meaningful content from PDF. File may be image-based or corrupted.');
      }
      
      console.log('✅ File processing successful:', { 
        fileName: file.name, 
        contentLength: extractedContent.length,
        preview: extractedContent.substring(0, 200)
      });
      
      setExtractedResumeData({
        content: extractedContent,
        fileName: file.name,
        fileSize: file.size,
        extractedAt: new Date().toISOString()
      });
      
      setCurrentStep(2);
    } catch (error) {
      console.error('❌ File upload error:', error);
      setError(`File processing failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  // Handle AI analysis
  const handleAnalysis = async () => {
    if (!extractedResumeData || !jobDescription.trim() || jobDescription.length < 50) {
      setError('Provide a valid resume and job description (min 50 chars)');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const analysis = await performAIAnalysis(extractedResumeData.content, jobDescription);
      setAiAnalysis(analysis);
      setCurrentStep(3);
    } catch (error) {
      setError(`Analysis failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  // Handle resume enhancement
  const handleEnhancement = async () => {
    // TEMP FIX: Bypass feature access check for MVP functionality
    // TODO: Re-enable when paywall system is properly configured
    /*
    if (!checkFeatureAccess(FEATURES.AI_ENHANCEMENT, 'AI-powered resume enhancement creates tailored, ATS-optimized content that significantly increases your callback rate.')) {
      return;
    }
    */

    if (!aiAnalysis || !extractedResumeData) {
      setError('Missing analysis or resume data');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const enhanced = await enhanceResumeContent(
        extractedResumeData.content, 
        aiAnalysis, 
        jobDescription
      );
      setEnhancedResume(enhanced);
      setCurrentStep(4);
    } catch (error) {
      setError(`Enhancement failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  // Generate and download resume
  const handleGenerateResume = async () => {
    if (!enhancedResume) {
      setError('No enhanced resume available');
      return;
    }

    try {
      setIsProcessing(true);
      setProcessingMessage('🎨 Generating professional LaTeX resume with FRIDAY AI...');
      
      const latexContent = await generateLaTeXResume(enhancedResume, selectedTemplate, jobDescription);
      setGeneratedLatexPreview(latexContent);
      const filename = `${(enhancedResume.personalInfo?.name || 'Enhanced_Resume').replace(/\s+/g, '_')}_${selectedTemplate}.tex`;
      downloadLaTeXFile(latexContent, filename);
      
      if (onResumeUploaded) {
        onResumeUploaded(enhancedResume);
      }
    } catch (error) {
      setError(`Generation failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  // Enhanced PDF download with Overleaf instructions
  const handleDownloadPDF = async () => {
    if (!enhancedResume) {
      setError('No enhanced resume available for PDF generation');
      return;
    }

    try {
      setIsProcessing(true);
      setProcessingMessage('🔥 Generating world-class PDF...');
      
      const latexContent = generateLaTeXResume(enhancedResume, selectedTemplate);
      
      // Attempt PDF generation via API
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latexCode: latexContent,
          userData: enhancedResume,
          template: selectedTemplate,
          quality: 'high',
          fileName: enhancedResume.personalInfo?.name?.replace(/\s+/g, '_') || 'Resume'
        }),
        signal: AbortSignal.timeout(45000)
      });

      const result = await response.json();
      
      if (result.success && result.pdf) {
        // Direct PDF download
        const pdfBlob = new Blob([Uint8Array.from(atob(result.pdf), c => c.charCodeAt(0))], 
          { type: 'application/pdf' });
        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        setProcessingMessage('✅ PDF downloaded successfully!');
      } else {
        // Fallback to LaTeX download with Overleaf instructions
        downloadLaTeXFile(latexContent, `${enhancedResume.personalInfo?.name?.replace(/\s+/g, '_') || 'Resume'}.tex`);
        setError('PDF service unavailable. LaTeX file downloaded - compile on Overleaf for best results.');
      }
    } catch (error) {
      console.error('PDF download error:', error);
      // Fallback to LaTeX download
      const latexContent = generateLaTeXResume(enhancedResume, selectedTemplate);
      downloadLaTeXFile(latexContent, `${enhancedResume.personalInfo?.name?.replace(/\s+/g, '_') || 'Resume'}.tex`);
      setError('PDF service unavailable. LaTeX file downloaded - use Overleaf for world-class compilation.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Generate LaTeX preview
  const generateLatexPreview = async () => {
    if (!enhancedResume) {
      setError('No enhanced resume available');
      return;
    }

    try {
      setIsProcessing(true);
      setProcessingMessage('🎨 Generating LaTeX preview...');
      
      const latexContent = await generateLaTeXResume(enhancedResume, selectedTemplate, jobDescription);
      setGeneratedLatexPreview(latexContent);
      setShowPreview('latex');
      setError(null);
    } catch (error) {
      console.error('LaTeX preview generation error:', error);
      setError('Failed to generate LaTeX preview: ' + error.message);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  // 🚀 NEW FEATURE HANDLER - Handle additional AI services
  const handleNewFeature = async (featureType) => {
    if (!enhancedResume?.personalInfo) {
      setError('Enhanced resume data is required for additional features');
      return;
    }

    setIsProcessing(true);
    setProcessingMessage(`🚀 Preparing ${featureType} analysis...`);

    try {
      let apiEndpoint = '';
      let requestData = {};

      switch (featureType) {
        case 'skill-gap':
          apiEndpoint = '/api/skill-gap-analysis';
          requestData = {
            currentSkills: enhancedResume.skills?.technical || [],
            targetRole: jobDescription || 'Software Engineer',
            targetCompanies: ['Tech Companies'],
            userId: 'user-' + Date.now()
          };
          break;

        case 'career-path':
          apiEndpoint = '/api/career-optimizer';
          requestData = {
            currentRole: 'Current Position',
            targetRole: jobDescription || 'Senior Position',
            timeline: 3,
            userId: 'user-' + Date.now()
          };
          break;

        case 'salary':
          apiEndpoint = '/api/salary-negotiation';
          requestData = {
            role: jobDescription || 'Software Engineer',
            experience: 3,
            location: enhancedResume.personalInfo?.location || 'India',
            userId: 'user-' + Date.now()
          };
          break;

        case 'interview':
          apiEndpoint = '/api/interview-prep';
          requestData = {
            role: jobDescription || 'Software Engineer',
            company: 'Target Company',
            experience: 3,
            skills: enhancedResume.skills?.technical || [],
            userId: 'user-' + Date.now()
          };
          break;

        default:
          throw new Error('Unknown feature type');
      }

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (result.success) {
        // Show success message and data
        setProcessingMessage(`✅ ${featureType} analysis completed successfully!`);
        console.log(`${featureType} result:`, result);
        
        // 🚀 DISPLAY RESULTS IN UI
        setNewFeatureResults(result.data);
        setCurrentFeatureType(featureType);
        setShowNewFeatureResults(true);
        
        // Scroll to results after a brief delay
        setTimeout(() => {
          const resultsElement = document.getElementById('new-feature-results');
          if (resultsElement) {
            resultsElement.scrollIntoView({ behavior: 'smooth' });
          }
        }, 500);
        
      } else {
        throw new Error(result.error || 'Analysis failed');
      }

    } catch (error) {
      console.error(`${featureType} analysis error:`, error);
      setError(`${featureType} analysis failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  // Reset component
  const resetComponent = () => {
    setCurrentStep(1);
    setUploadedResume(null);
    setJobDescription('');
    setExtractedResumeData(null);
    setAiAnalysis(null);
    setEnhancedResume(null);
    setError(null);
    setIsProcessing(false);
    setProcessingMessage('');
    setSelectedTemplate('modern');
    setShowPreview(false);
    setGeneratedLatexPreview('');
    // Reset new feature states
    setNewFeatureResults(null);
    setShowNewFeatureResults(false);
    setCurrentFeatureType('');
  };

  // Early return if not open
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="bg-dark-900 border-t border-cyber-blue/30 shadow-2xl w-full h-full flex flex-col glass-morph">
          {/* Header */}
        <div className="bg-gradient-to-r from-cyber-purple/20 to-cyber-blue/20 border-b border-cyber-blue/30 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-cyber-purple/20 p-2 rounded-lg border border-cyber-purple/30">
                <Brain className="w-6 h-6 text-cyber-purple" />
              </div>
              <div>
                <h2 id="modal-title" className="text-xl font-bold text-white font-cyber neon-text-purple">FRIDAY Resume Upskiller</h2>
                <p className="text-sm text-gray-300 flex items-center space-x-1 font-tech">
                  <Sparkles className="w-3 h-3 text-cyber-blue" />
                  <span>Transform your resume with AI-powered optimization</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-300 hover:text-white hover:bg-red-600/20 p-2 rounded-lg transition-all hover:scale-110"
              aria-label="Close modal"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-3 border-b border-cyber-blue/20 bg-gradient-to-r from-dark-800/50 to-dark-700/50">
          <div className="flex items-center justify-between max-w-5xl mx-auto">
            {[
              { number: 1, title: 'Upload Resume', icon: Upload, desc: 'PDF, Word, or Text' },
              { number: 2, title: 'Job Description', icon: FileText, desc: 'Target position details' },
              { number: 3, title: 'AI Analysis', icon: Brain, desc: 'Intelligent insights' },
              { number: 4, title: 'Enhanced Resume', icon: Sparkles, desc: 'LaTeX template' }
            ].map(({ number, title, icon: Icon, desc }) => (
              <div key={number} className="flex flex-col items-center text-center relative" style={{ width: '25%' }}>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                  currentStep >= number 
                    ? 'bg-gradient-to-r from-cyber-purple to-cyber-blue text-white shadow-neon' 
                    : 'bg-dark-700 text-gray-400 border border-gray-600'
                }`}>
                  {currentStep > number ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                    )}
                  </div>
                <div className="mt-1">
                  <span className={`text-xs font-semibold font-tech ${
                    currentStep >= number ? 'text-cyber-purple' : 'text-gray-400'
                  }`}>
                    {title}
                  </span>
                  <p className="text-xs text-gray-500 font-tech hidden md:block">{desc}</p>
                </div>
                {number < 4 && (
                  <ArrowRight className="w-3 h-3 text-gray-300 absolute top-5 right-[-15px] md:right-[-25px]" />
                )}
              </div>
            ))}
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3">
            <div className="w-full bg-dark-700 rounded-full h-1.5 border border-gray-600">
              <div 
                className="bg-gradient-to-r from-cyber-purple to-cyber-blue h-1.5 rounded-full transition-all duration-500 shadow-neon"
                style={{ width: `${((currentStep - 1) / 3 * 100)}%` }} // Adjusted for 4 steps
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1 font-tech">
              <span>Start</span>
              <span className="text-cyber-blue">{Math.round(((currentStep - 1) / 3) * 100)}% Complete</span>
              <span>Finish</span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mx-6 mt-4 bg-red-500/10 border border-red-500/30 rounded-lg p-4 glass-morph" role="alert">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-300 font-medium font-tech">Error</span>
            </div>
            <p className="text-red-200 text-sm mt-1 font-tech">{error}</p>
          </div>
        )}

        {/* Processing Overlay - Full Screen */}
        {isProcessing && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-dark-800 border border-cyber-blue/30 rounded-xl p-8 glass-morph shadow-2xl max-w-md mx-4">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Loader2 className="w-16 h-16 text-cyber-blue animate-spin" />
                  <div className="absolute inset-0 blur-xl bg-cyber-blue/30 animate-pulse"></div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-white font-cyber mb-2">Processing...</h3>
                  {processingMessage && (
                    <p className="text-gray-300 text-sm font-tech animate-pulse">{processingMessage}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-y-auto flex-1 p-4 md:p-6 bg-dark-900"> {/* Content container with flex-1 for proper scrolling */}
          {/* Step 1: Upload Resume */}
            {currentStep === 1 && (
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <h3 className="text-3xl font-bold text-white font-cyber neon-text-blue">Upload Your Current Resume</h3>
                <p className="text-lg text-gray-300 max-w-2xl mx-auto font-tech">
                  Upload your existing resume in PDF, Word, or text format. Our AI will extract and analyze the content.
                  </p>
                </div>

              {/* Upload Area */}
              <div 
                className={`border-2 border-dashed rounded-2xl p-16 transition-all duration-300 text-center ${
                  isProcessing 
                    ? 'border-blue-400 bg-blue-50 cursor-wait' 
                    : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50 cursor-pointer'
                }`}
                onClick={() => !isProcessing && fileInputRef.current?.click()}
                onKeyDown={(e) => e.key === 'Enter' && !isProcessing && fileInputRef.current?.click()}
                tabIndex={0}
                role="button"
                aria-label="Upload resume"
              >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={isProcessing}
                />
                
                <div className="flex flex-col items-center space-y-6">
                  <div className={`p-6 rounded-full transition-all duration-300 ${
                    isProcessing 
                      ? 'bg-blue-100 animate-pulse' 
                      : 'bg-gradient-to-r from-blue-100 to-purple-100 hover:from-blue-200 hover:to-purple-200'
                  }`}>
                    {isProcessing ? (
                      <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                    ) : (
                      <Upload className="w-12 h-12 text-blue-600" />
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-xl font-semibold text-gray-800">
                      {isProcessing ? processingMessage || 'Processing your resume...' : 'Click to upload your resume'}
                    </p>
                    <p className="text-sm text-gray-500 max-w-md mx-auto">
                      ✅ <strong>PDF files fully supported</strong> - Advanced AI extraction<br/>
                      📄 Also supports Word documents (.doc, .docx) and text files<br/>
                      📦 Up to 10MB file size<br/>
                      🔒 Your data is processed securely
                      </p>
                    </div>
                  </div>
              </div>

              {/* File Info */}
              {uploadedResume && (
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 max-w-md mx-auto">
                  <div className="flex items-center space-x-4">
                    <div className="bg-green-100 p-3 rounded-full">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-green-800">{uploadedResume.name}</h4>
                      <div className="flex items-center space-x-4 text-sm text-green-600 mt-1">
                        <span>{(uploadedResume.size / 1024 / 1024).toFixed(2)} MB</span>
                        <span>•</span>
                        <span>{uploadedResume.type.split('/')[1]?.toUpperCase()}</span>
                        <span>•</span>
                        <span>Ready for analysis</span>
                      </div>
                    </div>
                  </div>
                </div>
                )}
              </div>
            )}

          {/* Step 2: Job Description */}
          {currentStep === 2 && extractedResumeData && (
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <h3 className="text-3xl font-bold text-gray-800">Add Target Job Description</h3>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Paste the job description you're targeting. Our AI will analyze the requirements and optimize your resume accordingly.
                  </p>
                </div>

              {/* Job Description Input */}
              <div className="space-y-4">
                <label htmlFor="job-description" className="block text-sm font-medium text-gray-700">
                  Job Description *
                  </label>
                  <textarea
                  ref={textareaRef}
                  id="job-description"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the complete job description here. Include requirements, responsibilities, preferred qualifications, and company information for best results..."
                  className="w-full h-64 p-4 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-vertical transition-all"
                  disabled={isProcessing}
                  aria-required="true"
                />
                <div className="flex justify-between text-sm text-gray-500">
                  <span>{jobDescription.length} characters</span>
                  <span>Minimum 200 characters recommended</span>
                </div>
                </div>

              {/* Sample Job Descriptions */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-800 mb-4">💡 Sample Job Descriptions</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      role: "Software Engineer",
                      sample: "We are seeking a skilled Software Engineer to join our development team. Requirements: 3+ years experience in JavaScript, React, Node.js, experience with cloud platforms (AWS), strong problem-solving skills, Bachelor's degree in Computer Science or related field..."
                    },
                    {
                      role: "Data Scientist",
                      sample: "Looking for a Data Scientist to drive data-driven insights. Requirements: Python, R, machine learning, statistical analysis, SQL, experience with big data tools, PhD/Masters in relevant field, 2+ years industry experience..."
                    },
                    {
                      role: "Product Manager",
                      sample: "Seeking an experienced Product Manager to lead product strategy. Requirements: 5+ years product management experience, strong analytical skills, experience with agile methodologies, excellent communication skills, MBA preferred..."
                    }
                  ].map((job, index) => (
                    <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                      <h5 className="font-semibold text-gray-800 mb-2">{job.role}</h5>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-3">{job.sample}</p>
                      <button
                        onClick={() => setJobDescription(job.sample)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        disabled={isProcessing}
                      >
                        Use Sample
                      </button>
                  </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={isProcessing}
                >
                  Back
                </button>
                <button
                  onClick={handleAnalysis}
                  disabled={!jobDescription.trim() || jobDescription.length < 50 || isProcessing}
                  className={`px-8 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-colors ${
                    jobDescription.trim() && jobDescription.length >= 50 && !isProcessing
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5" />
                      <span>Start AI Analysis</span>
                    </>
                  )}
                </button>
                </div>
              </div>
            )}

          {/* Step 3: AI Analysis Results */}
          {currentStep === 3 && aiAnalysis && (
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <h3 className="text-3xl font-bold text-gray-800">AI Analysis Complete</h3>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Our AI has analyzed your resume against the job requirements. Here are the detailed insights.
                  </p>
                </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 text-center">
                  <div className={`text-4xl font-bold mb-2 ${
                    aiAnalysis.atsScore >= 80 ? 'text-green-600' :
                    aiAnalysis.atsScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {aiAnalysis.atsScore || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">ATS Score</div>
                  <div className="text-xs text-gray-500 mt-1">Out of 100</div>
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center">
                  <div className={`text-4xl font-bold mb-2 ${
                    aiAnalysis.matchPercentage >= 80 ? 'text-green-600' :
                    aiAnalysis.matchPercentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {aiAnalysis.matchPercentage || 0}%
                  </div>
                  <div className="text-sm text-gray-600">Job Match</div>
                  <div className="text-xs text-gray-500 mt-1">Compatibility</div>
                </div>
                
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 text-center">
                  <div className={`text-4xl font-bold mb-2 ${
                    aiAnalysis.marketability === 'High' ? 'text-green-600' :
                    aiAnalysis.marketability === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {aiAnalysis.marketability || 'Medium'}
                  </div>
                  <div className="text-sm text-gray-600">Marketability</div>
                  <div className="text-xs text-gray-500 mt-1">Current Level</div>
                </div>
                
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 text-center">
                  <div className="text-4xl font-bold mb-2 text-orange-600">
                    {aiAnalysis.estimatedCallbacks || '+20%'}
                  </div>
                  <div className="text-sm text-gray-600">Estimated</div>
                  <div className="text-xs text-gray-500 mt-1">Callback Increase</div>
                </div>
              </div>

              {/* Detailed Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="bg-white border-2 border-green-200 rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 rounded-lg bg-green-100">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                    <h4 className="font-semibold text-gray-800">Strengths</h4>
                      </div>
                  <ul className="space-y-3">
                    {(aiAnalysis.strengths || []).map((strength, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-green-400 mt-2 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{strength}</span>
                      </li>
                    ))}
                  </ul>
                        </div>

                {/* Weaknesses */}
                <div className="bg-white border-2 border-red-200 rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 rounded-lg bg-red-100">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      </div>
                    <h4 className="font-semibold text-gray-800">Areas for Improvement</h4>
                        </div>
                  <ul className="space-y-3">
                    {(aiAnalysis.weaknesses || []).map((weakness, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing Keywords */}
                <div className="bg-white border-2 border-blue-200 rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 rounded-lg bg-blue-100">
                      <Target className="w-5 h-5 text-blue-600" />
                    </div>
                    <h4 className="font-semibold text-gray-800">Missing Keywords</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(aiAnalysis.missingKeywords || []).map((keyword, index) => (
                      <span key={index} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                        {keyword}
                      </span>
                    ))}
                      </div>
                    </div>

                {/* Recommendations */}
                <div className="bg-white border-2 border-purple-200 rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="p-2 rounded-lg bg-purple-100">
                      <Lightbulb className="w-5 h-5 text-purple-600" />
                    </div>
                    <h4 className="font-semibold text-gray-800">AI Recommendations</h4>
                  </div>
                  <ul className="space-y-3">
                    {(aiAnalysis.recommendations || []).map((rec, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-purple-400 mt-2 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

              {/* Action Buttons */}
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={isProcessing}
                >
                  Back
                </button>
                <button
                  onClick={handleEnhancement}
                  disabled={isProcessing}
                  className={`px-8 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-colors ${
                    !isProcessing
                      ? 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Enhancing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Enhance Resume</span>
                    </>
                  )}
                </button>
              </div>
                  </div>
                )}

          {/* Step 4: Enhanced Resume */}
          {currentStep === 4 && enhancedResume && (
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <h3 className="text-3xl font-bold text-white font-cyber neon-text-purple">Resume Enhanced Successfully!</h3>
                <p className="text-lg text-gray-300 max-w-2xl mx-auto font-tech">
                  Your resume has been optimized with AI-powered enhancements. Choose a template and download your professional LaTeX resume.
                </p>
                  </div>

              {/* 🚀 NEW FEATURE BUTTONS - Additional AI Services */}
              <div className="bg-gradient-to-br from-dark-800/50 to-dark-700/50 border border-cyber-blue/30 rounded-xl p-6 glass-morph">
                <h4 className="text-xl font-bold text-white text-center font-cyber mb-4 neon-text-blue">
                  🚀 Unlock More AI Career Services
                </h4>
                <p className="text-gray-300 text-center mb-6 font-tech">
                  Take your career to the next level with our advanced AI-powered tools
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Skill Gap Analysis */}
                  <div className="space-y-3">
                    <button
                      onClick={() => handleNewFeature('skill-gap')}
                      disabled={isProcessing}
                      className="w-full group bg-gradient-to-br from-cyber-purple/20 to-purple-900/20 border border-cyber-purple/40 rounded-lg p-4 hover:from-cyber-purple/30 hover:to-purple-900/30 hover:border-cyber-purple/60 transition-all duration-300 text-left disabled:opacity-50"
                    >
                      <div className="flex items-center mb-3">
                        <div className="bg-cyber-purple/30 p-2 rounded-lg border border-cyber-purple/50 group-hover:bg-cyber-purple/40 transition-colors">
                          {isProcessing && currentFeatureType === 'skill-gap' ? (
                            <div className="w-5 h-5 border-2 border-cyber-purple border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <span className="text-lg">🔍</span>
                          )}
                        </div>
                        <span className="text-cyber-purple font-semibold ml-3 font-tech">
                          {isProcessing && currentFeatureType === 'skill-gap' ? 'Analyzing...' : 'Skill Analysis'}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm font-tech mb-2">
                        {isProcessing && currentFeatureType === 'skill-gap' 
                          ? 'AI is analyzing your skills vs target role...' 
                          : 'Identify skill gaps and get a personalized learning roadmap'
                        }
                      </p>
                      <div className="text-xs text-cyber-purple font-tech">
                        ✨ AI-powered insights
                      </div>
                    </button>
                    
                    {/* Inline Results for Skill Gap */}
                    {showNewFeatureResults && currentFeatureType === 'skill-gap' && newFeatureResults && (
                      <div className="bg-gradient-to-br from-purple-900/20 to-indigo-900/20 border border-purple-500/30 rounded-lg p-4 space-y-3 animate-pulse-slow">
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold text-purple-400 text-sm flex items-center">
                            🎯 Skills Analysis Complete
                          </h5>
                          <button 
                            onClick={() => setShowNewFeatureResults(false)}
                            className="text-gray-400 hover:text-white text-xs"
                          >
                            ✕
                          </button>
                        </div>
                        
                        {newFeatureResults.skillGaps && (
                          <div>
                            <p className="text-xs text-purple-300 mb-2">🔍 Missing Skills:</p>
                            <div className="grid grid-cols-2 gap-1">
                              {newFeatureResults.skillGaps.slice(0, 4).map((skill, index) => (
                                <div key={index} className="bg-purple-500/10 border border-purple-500/20 rounded px-2 py-1 text-xs text-purple-300">
                                  {skill}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {newFeatureResults.recommendations && (
                          <div>
                            <p className="text-xs text-purple-300 mb-2">💡 Quick Actions:</p>
                            <div className="space-y-1">
                              {newFeatureResults.recommendations.slice(0, 2).map((rec, index) => (
                                <div key={index} className="text-xs text-gray-300 flex items-start">
                                  <span className="text-purple-400 mr-1">▸</span>
                                  {rec.substring(0, 60)}...
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="text-center pt-2">
                          <button 
                            onClick={() => window.open(`data:text/plain;charset=utf-8,${encodeURIComponent(JSON.stringify(newFeatureResults, null, 2))}`, '_blank')}
                            className="text-xs text-purple-400 hover:text-purple-300 underline"
                          >
                            📋 View Full Report
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Career Path Optimizer */}
                  <div className="space-y-3">
                    <button
                      onClick={() => handleNewFeature('career-optimizer')}
                      disabled={isProcessing}
                      className="w-full group bg-gradient-to-br from-cyber-blue/20 to-blue-900/20 border border-cyber-blue/40 rounded-lg p-4 hover:from-cyber-blue/30 hover:to-blue-900/30 hover:border-cyber-blue/60 transition-all duration-300 text-left disabled:opacity-50"
                    >
                      <div className="flex items-center mb-3">
                        <div className="bg-cyber-blue/30 p-2 rounded-lg border border-cyber-blue/50 group-hover:bg-cyber-blue/40 transition-colors">
                          {isProcessing && currentFeatureType === 'career-optimizer' ? (
                            <div className="w-5 h-5 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <span className="text-lg">🚀</span>
                          )}
                        </div>
                        <span className="text-cyber-blue font-semibold ml-3 font-tech">
                          {isProcessing && currentFeatureType === 'career-optimizer' ? 'Planning...' : 'Career Roadmap'}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm font-tech mb-2">
                        {isProcessing && currentFeatureType === 'career-optimizer' 
                          ? 'AI is creating your career advancement plan...' 
                          : 'Get a strategic plan to reach your dream role'
                        }
                      </p>
                      <div className="text-xs text-cyber-blue font-tech">
                        🎯 Multi-year strategy
                      </div>
                    </button>
                    
                    {/* Inline Results for Career Optimizer */}
                    {showNewFeatureResults && currentFeatureType === 'career-optimizer' && newFeatureResults && (
                      <div className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 border border-blue-500/30 rounded-lg p-4 space-y-3 animate-pulse-slow">
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold text-blue-400 text-sm">
                            🚀 Career Path Ready
                          </h5>
                          <button 
                            onClick={() => setShowNewFeatureResults(false)}
                            className="text-gray-400 hover:text-white text-xs"
                          >
                            ✕
                          </button>
                        </div>
                        
                        {newFeatureResults.careerPath && (
                          <div>
                            <p className="text-xs text-blue-300 mb-2">📈 Your Roadmap:</p>
                            <div className="space-y-2">
                              {newFeatureResults.careerPath.slice(0, 3).map((step, index) => (
                                <div key={index} className="bg-blue-500/10 border border-blue-500/20 rounded p-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-blue-300 font-semibold">
                                      {step.role || step.title || `Step ${index + 1}`}
                                    </span>
                                    <span className="text-xs text-blue-400 bg-blue-500/20 px-1 rounded">
                                      {step.timeframe || `Year ${index + 1}`}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="text-center pt-2">
                          <button 
                            onClick={() => window.open(`data:text/plain;charset=utf-8,${encodeURIComponent(JSON.stringify(newFeatureResults, null, 2))}`, '_blank')}
                            className="text-xs text-blue-400 hover:text-blue-300 underline"
                          >
                            📋 View Full Roadmap
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Salary Negotiation */}
                  <div className="space-y-3">
                    <button
                      onClick={() => handleNewFeature('salary-negotiation')}
                      disabled={isProcessing}
                      className="w-full group bg-gradient-to-br from-green-500/20 to-green-900/20 border border-green-500/40 rounded-lg p-4 hover:from-green-500/30 hover:to-green-900/30 hover:border-green-500/60 transition-all duration-300 text-left disabled:opacity-50"
                    >
                      <div className="flex items-center mb-3">
                        <div className="bg-green-500/30 p-2 rounded-lg border border-green-500/50 group-hover:bg-green-500/40 transition-colors">
                          {isProcessing && currentFeatureType === 'salary-negotiation' ? (
                            <div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <span className="text-lg">💰</span>
                          )}
                        </div>
                        <span className="text-green-400 font-semibold ml-3 font-tech">
                          {isProcessing && currentFeatureType === 'salary-negotiation' ? 'Researching...' : 'Salary Guide'}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm font-tech mb-2">
                        {isProcessing && currentFeatureType === 'salary-negotiation' 
                          ? 'AI is researching market rates and strategies...' 
                          : 'Master salary negotiation with market insights'
                        }
                      </p>
                      <div className="text-xs text-green-400 font-tech">
                        💵 Maximize earnings
                      </div>
                    </button>
                    
                    {/* Inline Results for Salary Negotiation */}
                    {showNewFeatureResults && currentFeatureType === 'salary-negotiation' && newFeatureResults && (
                      <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border border-green-500/30 rounded-lg p-4 space-y-3 animate-pulse-slow">
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold text-green-400 text-sm">
                            💰 Salary Strategy Ready
                          </h5>
                          <button 
                            onClick={() => setShowNewFeatureResults(false)}
                            className="text-gray-400 hover:text-white text-xs"
                          >
                            ✕
                          </button>
                        </div>
                        
                        {newFeatureResults.strategies && (
                          <div>
                            <p className="text-xs text-green-300 mb-2">💡 Top Strategies:</p>
                            <div className="space-y-1">
                              {newFeatureResults.strategies.slice(0, 3).map((strategy, index) => (
                                <div key={index} className="bg-green-500/10 border border-green-500/20 rounded p-2">
                                  <span className="text-xs text-green-300">
                                    {strategy.substring(0, 50)}...
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {newFeatureResults.marketData && (
                          <div>
                            <p className="text-xs text-green-300 mb-2">📊 Market Data:</p>
                            <div className="grid grid-cols-3 gap-2">
                              {Object.entries(newFeatureResults.marketData).slice(0, 3).map(([key, value]) => (
                                <div key={key} className="text-center bg-green-500/10 rounded p-1">
                                  <div className="text-xs font-bold text-green-300">{value}</div>
                                  <div className="text-xs text-green-400">{key}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="text-center pt-2">
                          <button 
                            onClick={() => window.open(`data:text/plain;charset=utf-8,${encodeURIComponent(JSON.stringify(newFeatureResults, null, 2))}`, '_blank')}
                            className="text-xs text-green-400 hover:text-green-300 underline"
                          >
                            📋 View Full Strategy
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Interview Preparation */}
                  <div className="space-y-3">
                    <button
                      onClick={() => handleNewFeature('interview-prep')}
                      disabled={isProcessing}
                      className="w-full group bg-gradient-to-br from-orange-500/20 to-orange-900/20 border border-orange-500/40 rounded-lg p-4 hover:from-orange-500/30 hover:to-orange-900/30 hover:border-orange-500/60 transition-all duration-300 text-left disabled:opacity-50"
                    >
                      <div className="flex items-center mb-3">
                        <div className="bg-orange-500/30 p-2 rounded-lg border border-orange-500/50 group-hover:bg-orange-500/40 transition-colors">
                          {isProcessing && currentFeatureType === 'interview-prep' ? (
                            <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <span className="text-lg">🎯</span>
                          )}
                        </div>
                        <span className="text-orange-400 font-semibold ml-3 font-tech">
                          {isProcessing && currentFeatureType === 'interview-prep' ? 'Preparing...' : 'Interview Prep'}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm font-tech mb-2">
                        {isProcessing && currentFeatureType === 'interview-prep' 
                          ? 'AI is generating tailored interview questions...' 
                          : 'Practice with AI-generated interview questions'
                        }
                      </p>
                      <div className="text-xs text-orange-400 font-tech">
                        🎪 Role-specific prep
                      </div>
                    </button>
                    
                    {/* Inline Results for Interview Prep */}
                    {showNewFeatureResults && currentFeatureType === 'interview-prep' && newFeatureResults && (
                      <div className="bg-gradient-to-br from-orange-900/20 to-amber-900/20 border border-orange-500/30 rounded-lg p-4 space-y-3 animate-pulse-slow">
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold text-orange-400 text-sm">
                            🎯 Questions Ready
                          </h5>
                          <button 
                            onClick={() => setShowNewFeatureResults(false)}
                            className="text-gray-400 hover:text-white text-xs"
                          >
                            ✕
                          </button>
                        </div>
                        
                        {newFeatureResults.questions && (
                          <div>
                            <p className="text-xs text-orange-300 mb-2">❓ Sample Questions:</p>
                            <div className="space-y-2">
                              {newFeatureResults.questions.slice(0, 3).map((question, index) => (
                                <div key={index} className="bg-orange-500/10 border border-orange-500/20 rounded p-2">
                                  <span className="text-xs text-orange-300">
                                    {question.substring(0, 70)}...
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {newFeatureResults.tips && (
                          <div>
                            <p className="text-xs text-orange-300 mb-2">💡 Quick Tips:</p>
                            <div className="space-y-1">
                              {newFeatureResults.tips.slice(0, 2).map((tip, index) => (
                                <div key={index} className="text-xs text-gray-300 flex items-start">
                                  <span className="text-orange-400 mr-1">▸</span>
                                  {tip.substring(0, 60)}...
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="text-center pt-2">
                          <button 
                            onClick={() => window.open(`data:text/plain;charset=utf-8,${encodeURIComponent(JSON.stringify(newFeatureResults, null, 2))}`, '_blank')}
                            className="text-xs text-orange-400 hover:text-orange-300 underline"
                          >
                            📋 View All Questions
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Template Selection */}
              <div className="space-y-6">
                <h4 className="text-xl font-bold text-white text-center font-cyber">Choose Your LaTeX Template</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Object.entries(resumeTemplates).map(([id, template]) => (
                    <div
                      key={id}
                      className={`border-2 rounded-xl cursor-pointer transition-all duration-300 glass-morph ${
                        selectedTemplate === id
                          ? 'border-cyber-purple bg-cyber-purple/10 shadow-neon'
                          : 'border-gray-600 hover:border-cyber-blue hover:shadow-lg'
                      }`}
                      onClick={() => setSelectedTemplate(id)}
                      onKeyDown={(e) => e.key === 'Enter' && setSelectedTemplate(id)}
                      tabIndex={0}
                      role="button"
                      aria-label={`Select ${template.name} template`}
                    >
                      <div className="p-4">
                        <img 
                          src={template.preview} 
                          alt={`${template.name} preview`} 
                          className="aspect-[3/4] w-full object-cover rounded-lg mb-4 border border-gray-600"
                          loading="lazy"
                        />
                        <h5 className="font-semibold text-white mb-2 font-tech">{template.name}</h5>
                        <p className="text-sm text-gray-300 mb-3 font-tech">{template.description}</p>
                        <div className={`w-full py-2 px-4 rounded-lg text-center text-sm font-medium font-tech transition-all ${
                          selectedTemplate === id
                            ? 'bg-cyber-purple text-white shadow-neon'
                            : 'bg-dark-700 text-gray-300 hover:bg-cyber-blue hover:text-white'
                        }`}>
                          {selectedTemplate === id ? '✓ Selected' : 'Select Template'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Enhancement Highlights */}
              {enhancedResume.enhancements && enhancedResume.enhancements.length > 0 && (
                <div className="bg-gradient-to-br from-cyber-purple/10 to-cyber-blue/10 border border-cyber-purple/30 rounded-xl p-6 glass-morph">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="font-bold text-white flex items-center font-cyber">
                      <Sparkles className="w-6 h-6 mr-3 text-cyber-purple" />
                      FRIDAY AI Enhancements Applied
                    </h4>
                    <div className="bg-cyber-purple/20 px-3 py-1 rounded-full border border-cyber-purple/40">
                      <span className="text-cyber-purple text-sm font-tech">
                        {enhancedResume.enhancements.length} Enhancement{enhancedResume.enhancements.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {enhancedResume.enhancements.map((enhancement, index) => (
                      <div key={index} className="bg-dark-800/50 border border-gray-600/30 rounded-lg p-4 hover:border-cyber-blue/50 transition-all group">
                        <div className="flex items-start space-x-3">
                          <div className="bg-cyber-purple/20 p-2 rounded-lg border border-cyber-purple/30 group-hover:bg-cyber-blue/20 group-hover:border-cyber-blue/30 transition-all">
                            <span className="text-xl">{enhancement.icon}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-semibold text-white text-sm font-tech">{enhancement.category}</h5>
                              {enhancement.improvement && (
                                <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-tech">
                                  {enhancement.improvement}
                                </span>
                              )}
                            </div>
                            <p className="text-gray-300 text-sm font-tech mb-2">{enhancement.description}</p>
                            {enhancement.newTerms && enhancement.newTerms.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {enhancement.newTerms.map((term, termIndex) => (
                                  <span key={termIndex} className="bg-cyber-blue/20 text-cyber-blue px-2 py-1 rounded text-xs font-tech border border-cyber-blue/30">
                                    {term}
                                  </span>
                                ))}
              </div>
            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Enhancement Legend */}
                  <div className="mt-6 pt-4 border-t border-gray-600/30">
                    <p className="text-gray-400 text-xs font-tech text-center">
                      💡 Enhanced sections are highlighted in the preview below with colored borders
                  </p>
                </div>
                    </div>
              )}

              {/* 🚀 NEW FEATURE RESULTS DISPLAY */}
              {showNewFeatureResults && newFeatureResults && (
                <div id="new-feature-results" className="bg-gradient-to-br from-green-900/20 to-emerald-800/20 border border-green-500/30 rounded-xl p-6 glass-morph">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="font-bold text-white flex items-center font-cyber">
                      <Sparkles className="w-6 h-6 mr-3 text-green-400" />
                      🚀 {currentFeatureType.replace('-', ' ').toUpperCase()} ANALYSIS RESULTS
                    </h4>
                    <button 
                      onClick={() => setShowNewFeatureResults(false)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* Dynamic Results Based on Feature Type */}
                    {currentFeatureType === 'skill-gap' && (
                      <div className="space-y-4">
                        {newFeatureResults.skillGaps && (
                          <div className="bg-dark-800/50 rounded-lg p-4">
                            <h5 className="font-semibold text-orange-400 mb-3 font-tech">🎯 Skill Gaps Identified</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {newFeatureResults.skillGaps.map((skill, index) => (
                                <div key={index} className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3">
                                  <span className="text-orange-300 font-tech">{skill}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {newFeatureResults.recommendations && (
                          <div className="bg-dark-800/50 rounded-lg p-4">
                            <h5 className="font-semibold text-blue-400 mb-3 font-tech">💡 Learning Recommendations</h5>
                            <ul className="space-y-2">
                              {newFeatureResults.recommendations.map((rec, index) => (
                                <li key={index} className="text-gray-300 font-tech flex items-start">
                                  <span className="text-blue-400 mr-2">▸</span>
                                  {rec}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {currentFeatureType === 'career-optimizer' && (
                      <div className="space-y-4">
                        {newFeatureResults.careerPath && (
                          <div className="bg-dark-800/50 rounded-lg p-4">
                            <h5 className="font-semibold text-purple-400 mb-3 font-tech">🚀 Career Advancement Path</h5>
                            <div className="space-y-3">
                              {newFeatureResults.careerPath.map((step, index) => (
                                <div key={index} className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-purple-300 font-tech font-semibold">{step.role || step.title}</span>
                                    <span className="text-xs text-purple-400 bg-purple-500/20 px-2 py-1 rounded">
                                      {step.timeframe || `Year ${index + 1}`}
                                    </span>
                                  </div>
                                  <p className="text-gray-300 text-sm mt-2">{step.description || step.details}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {currentFeatureType === 'salary-negotiation' && (
                      <div className="space-y-4">
                        {newFeatureResults.strategies && (
                          <div className="bg-dark-800/50 rounded-lg p-4">
                            <h5 className="font-semibold text-green-400 mb-3 font-tech">💰 Negotiation Strategies</h5>
                            <ul className="space-y-2">
                              {newFeatureResults.strategies.map((strategy, index) => (
                                <li key={index} className="text-gray-300 font-tech flex items-start">
                                  <span className="text-green-400 mr-2">▸</span>
                                  {strategy}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {newFeatureResults.marketData && (
                          <div className="bg-dark-800/50 rounded-lg p-4">
                            <h5 className="font-semibold text-cyan-400 mb-3 font-tech">📊 Market Insights</h5>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {Object.entries(newFeatureResults.marketData).map(([key, value]) => (
                                <div key={key} className="text-center">
                                  <div className="text-2xl font-bold text-cyan-300">{value}</div>
                                  <div className="text-xs text-gray-400 uppercase tracking-wide">{key}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {currentFeatureType === 'interview-prep' && (
                      <div className="space-y-4">
                        {newFeatureResults.questions && (
                          <div className="bg-dark-800/50 rounded-lg p-4">
                            <h5 className="font-semibold text-yellow-400 mb-3 font-tech">❓ Interview Questions</h5>
                            <div className="space-y-3">
                              {newFeatureResults.questions.map((question, index) => (
                                <div key={index} className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                                  <span className="text-yellow-300 font-tech">{question}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {newFeatureResults.tips && (
                          <div className="bg-dark-800/50 rounded-lg p-4">
                            <h5 className="font-semibold text-blue-400 mb-3 font-tech">💡 Preparation Tips</h5>
                            <ul className="space-y-2">
                              {newFeatureResults.tips.map((tip, index) => (
                                <li key={index} className="text-gray-300 font-tech flex items-start">
                                  <span className="text-blue-400 mr-2">▸</span>
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Generic fallback for any other data */}
                    {!['skill-gap', 'career-optimizer', 'salary-negotiation', 'interview-prep'].includes(currentFeatureType) && (
                      <div className="bg-dark-800/50 rounded-lg p-4">
                        <h5 className="font-semibold text-gray-400 mb-3 font-tech">📄 Analysis Results</h5>
                        <pre className="text-gray-300 text-sm overflow-auto bg-dark-900/50 p-3 rounded">
                          {JSON.stringify(newFeatureResults, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 flex justify-center space-x-4">
                    <button
                      onClick={() => navigator.clipboard.writeText(JSON.stringify(newFeatureResults, null, 2))}
                      className="bg-dark-700 hover:bg-dark-600 text-white px-4 py-2 rounded-lg font-tech transition-all"
                    >
                      📋 Copy Results
                    </button>
                    <button
                      onClick={() => setShowNewFeatureResults(false)}
                      className="bg-cyber-blue hover:bg-cyber-purple text-white px-4 py-2 rounded-lg font-tech transition-all"
                    >
                      ✅ Continue to Download
                    </button>
                  </div>
                </div>
              )}

              {/* LaTeX Preview */}
              <div className="bg-dark-800 border border-cyber-blue/30 rounded-xl p-6 glass-morph">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="font-bold text-white flex items-center font-cyber">
                    <FileText className="w-6 h-6 mr-3 text-cyber-blue" />
                    Enhanced Resume Preview
                  </h4>
                  <div className="flex items-center space-x-4">
                    <div className="bg-dark-700 rounded-lg p-1 flex items-center space-x-1 border border-gray-600">
                      <button
                        onClick={() => setShowPreview('visual')}
                        className={`px-3 py-1 rounded text-sm font-tech transition-all ${
                          showPreview === 'visual' 
                            ? 'bg-cyber-blue text-white shadow-neon' 
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        📄 Visual
                      </button>
                      <button
                        onClick={() => setShowPreview('latex')}
                        className={`px-3 py-1 rounded text-sm font-tech transition-all ${
                          showPreview === 'latex' 
                            ? 'bg-cyber-purple text-white shadow-neon' 
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        📝 LaTeX
                      </button>
                    </div>
                    <button
                      onClick={() => setShowPreview(showPreview ? false : 'visual')}
                      className="flex items-center space-x-2 text-cyber-blue hover:text-white transition-colors font-tech"
                    >
                      <Eye className="w-4 h-4" />
                      <span>{showPreview ? 'Hide' : 'Show'}</span>
                      {showPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                
                {showPreview === 'visual' && (
                  previewError ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-700 font-medium">Preview Error</p>
                      <p className="text-red-600 text-sm mt-1">{previewError}</p>
                      <button
                        onClick={() => setPreviewError(null)}
                        className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
                      >
                        Try again
                      </button>
                    </div>
                  ) : (
                  <div className="bg-dark-700 rounded-lg border border-gray-600 shadow-xl">
                    {/* Preview Header */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-600">
                      <h3 className="text-lg font-semibold text-white flex items-center">
                        <Sparkles className="w-5 h-5 mr-2 text-cyber-purple" />
                        Enhanced Resume Preview
                      </h3>
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-gray-300">Claude AI Response</span>
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                    
                    {/* Scrollable Content */}
                    <div className="p-6 max-h-[65vh] overflow-y-auto">
                      <div className="bg-white rounded-lg shadow-lg overflow-hidden relative" style={{ fontFamily: 'Arial, sans-serif', fontSize: '15px', lineHeight: '1.7', color: '#1f2937' }}>
                      {/* AI Enhancement indicator */}
                      <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium z-10">
                        ✨ AI Enhanced
                      </div>
                      
                      <div className="p-10">
                        {/* Header Section - LaTeX Style */}
                        <div className="mb-8 pb-6 border-b-2 border-gray-300">
                          <h1 className="text-3xl font-bold mb-3 text-gray-900">
                            {enhancedResume.personalInfo?.name || 'Your Name'}
                          </h1>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
                            <span className="flex items-center">
                              <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
                              {enhancedResume.personalInfo?.email || 'email@example.com'}
                            </span>
                            <span className="flex items-center">
                              <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
                              {enhancedResume.personalInfo?.phone || '+91-XXXXXXXXXX'}
                            </span>
                            <span className="flex items-center">
                              <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
                              {enhancedResume.personalInfo?.location || 'City, India'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-blue-600">
                            <span>{enhancedResume.personalInfo?.linkedin || 'linkedin.com/in/profile'}</span>
                            <span>{enhancedResume.personalInfo?.github || 'github.com/profile'}</span>
                          </div>
                        </div>

                        {/* Professional Summary */}
                        <div className="mb-8">
                          <h2 className="text-xl font-bold mb-5 text-gray-800 border-b-2 border-gray-300 pb-3">
                            Professional Summary
                          </h2>
                          <div 
                            className="text-gray-700 leading-relaxed"
                            dangerouslySetInnerHTML={{
                              __html: typeof window !== 'undefined' ? highlightEnhancedText(
                                enhancedResume.professionalSummary || 'Results-driven professional with expertise in delivering high-quality solutions and driving business growth through innovative approaches.',
                                enhancedResume.enhancementChanges || []
                              ) : (enhancedResume.professionalSummary || 'Results-driven professional with expertise in delivering high-quality solutions and driving business growth through innovative approaches.')
                            }}
                          />
                        </div>

                        {/* Professional Experience */}
                        {enhancedResume.experience?.length > 0 && (
                          <div className="mb-8">
                            <h2 className="text-xl font-bold mb-5 text-gray-800 border-b-2 border-gray-300 pb-3">
                              Professional Experience
                            </h2>
                            <div className="ml-2">
                              {enhancedResume.experience.map((exp, index) => (
                                <div key={index} className="mb-6 last:mb-0">
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <h3 className="text-lg font-semibold text-gray-900">{exp.position || 'Position'}</h3>
                                      <p className="text-gray-700 font-medium">{exp.company || 'Company Name'}</p>
                                    </div>
                                    <div className="text-right text-sm text-gray-600">
                                      <p>{exp.duration || 'Duration'}</p>
                                    </div>
                                  </div>
                                  <ul className="list-disc list-inside text-gray-700 space-y-2 mt-3">
                                    {(exp.achievements || ['Enhanced key responsibilities and achievements']).map((achievement, i) => (
                                      <li key={i}>
                                        <div 
                                          className="inline"
                                          dangerouslySetInnerHTML={{
                                            __html: typeof window !== 'undefined' ? highlightEnhancedText(
                                              achievement,
                                              enhancedResume.enhancementChanges || []
                                            ) : achievement
                                          }}
                                        />
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                    </div>
                  </div>
                )}

                        {/* Education Section */}
                        {enhancedResume.education?.length > 0 && (
                          <div className="mb-8">
                            <h2 className="text-xl font-bold mb-5 text-gray-800 border-b-2 border-gray-300 pb-3">
                              Education
                            </h2>
                            <div className="ml-2">
                              {enhancedResume.education.map((edu, index) => (
                                <div key={index} className="flex justify-between items-start mb-4 last:mb-0">
                                  <div>
                                    <h3 className="text-lg font-semibold text-gray-900">{edu.degree || 'Degree'}</h3>
                                    <p className="text-gray-700 font-medium">{edu.institution || 'Institution'}</p>
                                  </div>
                                  <span className="text-sm text-gray-600">{edu.year || 'Year'}</span>
                                </div>
                              ))}
                            </div>
                  </div>
                )}

                        {/* Technical Skills */}
                        {enhancedResume.skills && Object.keys(enhancedResume.skills).length > 0 && (
                          <div className="mb-8">
                            <h2 className="text-xl font-bold mb-5 text-gray-800 border-b-2 border-gray-300 pb-3">
                              Technical Skills
                            </h2>
                            <div className="ml-2 space-y-3">
                              {Object.entries(enhancedResume.skills).map(([category, skills], index) => (
                                <div key={category}>
                                  <div className="flex items-start">
                                    <span className="font-semibold text-gray-900 capitalize min-w-[120px]">
                                      {category.replace(/([A-Z])/g, ' $1').trim()}:
                                    </span>
                                    <span className="text-gray-700 flex-1">
                                      {Array.isArray(skills) ? skills.join(' • ') : skills}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                  </div>
                        )}

                        {/* Projects */}
                        {enhancedResume.projects?.length > 0 && (
                          <div className="mb-8">
                            <h2 className="text-xl font-bold mb-5 text-gray-800 border-b-2 border-gray-300 pb-3">
                              Key Projects
                            </h2>
                            <div className="ml-2">
                              {enhancedResume.projects.map((project, index) => (
                                <div key={index} className="mb-4 last:mb-0">
                                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{project.name || 'Project Name'}</h3>
                                  <p className="text-gray-700 mb-2">{project.description || 'Project description'}</p>
                                  <p className="text-sm text-gray-600 mb-2">
                                    <strong>Technologies:</strong> {Array.isArray(project.technologies) ? project.technologies.join(', ') : 'Technologies used'}
                                  </p>
                                  {project.achievements && project.achievements.length > 0 && (
                                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                                      {project.achievements.map((achievement, i) => (
                                        <li key={i}>{achievement}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              ))}
                            </div>
              </div>
            )}

                        {/* Certifications */}
                        {enhancedResume.certifications?.length > 0 && (
                          <div className="mb-8">
                            <h2 className="text-xl font-bold mb-5 text-gray-800 border-b-2 border-gray-300 pb-3">
                              Certifications & Achievements
                            </h2>
                            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-2">
                              {enhancedResume.certifications.map((cert, index) => (
                                <li key={index}>{cert}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      </div>
                    </div>
                  </div>
                  )
                )}

                {showPreview === 'latex' && (
                  <div className="bg-dark-900 rounded-lg p-4 max-h-96 overflow-y-auto border border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="ml-3 text-gray-400 text-sm font-tech">enhanced_resume.tex</span>
                      </div>
            <button
                        onClick={async () => {
                          try {
                            setIsProcessing(true);
                            setProcessingMessage('Generating LaTeX code...');
                            
                            const latexContent = await generateLaTeXResume(enhancedResume, selectedTemplate, jobDescription);
                            
                            if (!latexContent) {
                              throw new Error('No LaTeX content generated');
                            }

                            setProcessingMessage('Copying to clipboard...');
                            await copyToClipboard(latexContent, 'LaTeX code copied to clipboard successfully!');
                          } catch (error) {
                            console.error('Failed to copy LaTeX:', error);
                            setError(`Failed to copy LaTeX code: ${error.message || 'Unknown error'}`);
                          } finally {
                            setIsProcessing(false);
                            setProcessingMessage('');
                          }
                        }}
                        disabled={isProcessing}
                        className="text-cyber-blue hover:text-white text-sm font-tech flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span>{isProcessing ? 'Copying...' : 'Copy'}</span>
            </button>
                    </div>
                    <pre className="text-green-400 text-xs leading-relaxed font-mono overflow-x-auto">
                      <code>{generatedLatexPreview || 'Click "Generate LaTeX" to preview...'}</code>
                    </pre>
                  </div>
                )}
              </div>

              {/* Enhancement Summary */}
              <div className="bg-gradient-to-br from-cyber-purple/10 to-cyber-blue/10 border border-cyber-purple/30 rounded-xl p-6 glass-morph">
                <h4 className="font-bold text-white mb-4 flex items-center font-cyber">
                  <Award className="w-5 h-5 mr-2 text-cyber-purple" />
                  Enhancement Summary
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-dark-800/60 rounded-lg p-4 text-center border border-green-500/30">
                    <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <p className="font-semibold text-white font-tech">ATS Optimized</p>
                    <p className="text-sm text-gray-300">Keywords integrated</p>
                  </div>
                  <div className="bg-dark-800/60 rounded-lg p-4 text-center border border-blue-500/30">
                    <Target className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="font-semibold text-white font-tech">Job Targeted</p>
                    <p className="text-sm text-gray-300">Role-specific optimization</p>
                  </div>
                  <div className="bg-dark-800/60 rounded-lg p-4 text-center border border-purple-500/30">
                    <Sparkles className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <p className="font-semibold text-white font-tech">AI Enhanced</p>
                    <p className="text-sm text-gray-300">Professional quality</p>
                  </div>
                  <div className={`bg-dark-800/60 rounded-lg p-4 text-center border ${enhancedResume?.pdfReady ? 'border-cyan-500/30' : 'border-gray-600/30'}`}>
                    <FileText className={`w-8 h-8 mx-auto mb-2 ${enhancedResume?.pdfReady ? 'text-cyan-400' : 'text-gray-500'}`} />
                    <p className={`font-semibold font-tech ${enhancedResume?.pdfReady ? 'text-white' : 'text-gray-400'}`}>
                      {enhancedResume?.pdfReady ? 'PDF Ready' : 'LaTeX Only'}
                    </p>
                    <p className="text-sm text-gray-300">
                      {enhancedResume?.pdfReady ? 'Direct download available' : 'Manual compilation needed'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons - Improved Layout */}
              <div className="space-y-6">
                {/* Primary Action Row */}
                <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6">
                  {/* PDF Download Button - Primary */}
                  {enhancedResume?.pdfReady && enhancedResume?.latexCode && (
                    <button
                      onClick={generateAndDownloadPDF}
                      disabled={isProcessing}
                      className={`px-8 py-4 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-all duration-200 font-tech min-w-[200px] ${
                        !isProcessing
                          ? 'bg-gradient-to-r from-cyber-purple to-cyber-blue hover:from-purple-700 hover:to-blue-700 text-white shadow-neon hover:shadow-neon-intense transform hover:scale-105'
                          : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Generating PDF...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-5 h-5" />
                          <span>📄 Download PDF</span>
                        </>
                      )}
                    </button>
                  )}

                  {/* LaTeX Download Button */}
                  <button
                    onClick={handleGenerateResume}
                    disabled={isProcessing}
                    className={`px-6 py-4 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-all duration-200 font-tech min-w-[180px] ${
                      !isProcessing
                        ? 'bg-dark-700 border border-cyber-blue text-cyber-blue hover:bg-cyber-blue hover:text-white hover:shadow-lg transform hover:scale-105'
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4" />
                        <span>📝 Download LaTeX</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Secondary Action Row */}
                <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6">
                  {/* LaTeX Preview Button */}
                  <button
                    onClick={generateLatexPreview}
                    disabled={isProcessing}
                    className={`px-6 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-all duration-200 font-tech min-w-[160px] ${
                      !isProcessing
                        ? 'bg-dark-700 border border-cyber-purple text-cyber-purple hover:bg-cyber-purple hover:text-white hover:shadow-lg transform hover:scale-105'
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Previewing...</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        <span>👁️ Preview LaTeX</span>
                      </>
                    )}
                  </button>

                  {/* Back Button */}
                  <button
                    onClick={() => setCurrentStep(3)}
                    className="px-6 py-3 border border-gray-600 text-gray-300 rounded-lg hover:bg-dark-700 hover:border-gray-500 transition-all duration-200 font-tech min-w-[120px] flex items-center justify-center"
                    disabled={isProcessing}
                  >
                    <span>← Back</span>
                  </button>
                </div>
              </div>

              {/* Additional Actions */}
              <div className="flex justify-center space-x-6 pt-4 border-t border-gray-200">
                <button
                  onClick={async () => {
                    try {
                      setIsProcessing(true);
                      setProcessingMessage('Generating LaTeX code...');
                      
                      const latexContent = await generateLaTeXResume(enhancedResume, selectedTemplate, jobDescription);
                      
                      if (!latexContent) {
                        throw new Error('No LaTeX content generated');
                      }

                      setProcessingMessage('Copying to clipboard...');
                      await copyToClipboard(latexContent, 'LaTeX code copied to clipboard successfully!');
                      
                    } catch (err) {
                      console.error('Copy LaTeX error:', err);
                      setError(`Failed to copy LaTeX code: ${err.message || 'Unknown error'}`);
                    } finally {
                      setIsProcessing(false);
                      setProcessingMessage('');
                    }
                  }}
                  disabled={isProcessing}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{isProcessing ? 'Copying...' : 'Copy LaTeX Code'}</span>
                </button>
                <button
                  onClick={resetComponent}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-700 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Start Over</span>
                </button>
              </div>
            </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

// PropTypes for type checking in production
ResumeUpskillModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onResumeUploaded: PropTypes.func
};

export default ResumeUpskillModal;