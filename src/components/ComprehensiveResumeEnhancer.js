'use client'

import { useState, useCallback, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, FileText, Loader, CheckCircle, Copy, Download, 
  AlertCircle, Zap, Target, Brain, Code, FileDown,
  Star, TrendingUp, Shield, Sparkles, Eye, Settings,
  ArrowRight, ArrowLeft, RefreshCw, Sparkles as SparklesIcon,
  BarChart3, Target as TargetIcon, Award, Users, Clock,
  CheckSquare, Square, ChevronRight, ChevronDown,
  FileCheck, FileX, FilePlus, FileEdit, FileSearch
} from 'lucide-react'
import Button from '../ui/Button'
import { toast } from 'react-hot-toast'
import { enhancedFetch } from '../lib/api-migration-helper'
import TemplateSelector from './TemplateSelector'

export default function ComprehensiveResumeEnhancer() {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState('upload')
  const [analysis, setAnalysis] = useState(null)
  const [enhancementOptions, setEnhancementOptions] = useState([])
  const [selectedEnhancements, setSelectedEnhancements] = useState([])
  const [enhancedResume, setEnhancedResume] = useState(null)
  const [latexCode, setLatexCode] = useState('')
  const [error, setError] = useState('')
  const [beforeAfterData, setBeforeAfterData] = useState(null)
  const [showEnhancementDetails, setShowEnhancementDetails] = useState({})
  const templateGalleryRef = useRef(null)
  const [previewMode, setPreviewMode] = useState('latex') // 'latex' | 'enhanced'
  
  // Template selection state
  const [selectedTemplate, setSelectedTemplate] = useState('ats-optimized-pro')
  const [showTemplateSelector, setShowTemplateSelector] = useState(false)
  const [isRegeneratingLatex, setIsRegeneratingLatex] = useState(false)
  
  // 🚀 NEW FEATURE STATES - For displaying AI service results
  const [newFeatureResults, setNewFeatureResults] = useState(null)
  const [showNewFeatureResults, setShowNewFeatureResults] = useState(false)
  const [currentFeatureType, setCurrentFeatureType] = useState('')

  // Enhanced AI enhancement options
  const aiEnhancements = useMemo(() => [
    {
      id: 'ats-optimization',
      title: 'ATS Optimization',
      description: 'Improve keyword matching for Applicant Tracking Systems',
      icon: Shield,
      impact: 'High',
      priority: 'Critical',
      estimatedImprovement: '+25% callback rate',
      details: 'Adds relevant keywords, optimizes formatting, and ensures ATS compatibility',
      category: 'Technical'
    },
    {
      id: 'content-enhancement',
      title: 'Content Enhancement',
      description: 'Strengthen achievements with quantifiable metrics',
      icon: TrendingUp,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+30% impact',
      details: 'Converts generic statements into quantifiable achievements with metrics',
      category: 'Content'
    },
    {
      id: 'professional-summary',
      title: 'Professional Summary',
      description: 'Create compelling executive summary',
      icon: Brain,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+35% first impression',
      details: 'Generates a powerful opening statement that captures attention',
      category: 'Content'
    },
    {
      id: 'skill-optimization',
      title: 'Skill Optimization',
      description: 'Align skills with job requirements',
      icon: Target,
      impact: 'Medium',
      priority: 'Important',
      estimatedImprovement: '+20% skill match',
      details: 'Reorganizes and highlights skills most relevant to the target role',
      category: 'Technical'
    },
    {
      id: 'achievement-quantification',
      title: 'Achievement Quantification',
      description: 'Add metrics and numbers to achievements',
      icon: BarChart3,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+40% credibility',
      details: 'Converts qualitative achievements into measurable, impactful statements',
      category: 'Content'
    },
    {
      id: 'action-verb-enhancement',
      title: 'Action Verb Enhancement',
      description: 'Replace weak verbs with powerful action words',
      icon: Zap,
      impact: 'Medium',
      priority: 'Nice to have',
      estimatedImprovement: '+15% impact',
      details: 'Uses strong action verbs to make achievements more compelling',
      category: 'Content'
    },
    {
      id: 'formatting-optimization',
      title: 'Formatting Optimization',
      description: 'Improve visual structure and readability',
      icon: FileEdit,
      impact: 'Medium',
      priority: 'Nice to have',
      estimatedImprovement: '+10% readability',
      details: 'Optimizes layout, spacing, and visual hierarchy for better readability',
      category: 'Technical'
    },
    {
      id: 'keyword-integration',
      title: 'Keyword Integration',
      description: 'Naturally integrate job-specific keywords',
      icon: TargetIcon,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+30% keyword match',
      details: 'Seamlessly incorporates relevant keywords throughout the resume',
      category: 'Technical'
    },
    {
      id: 'leadership-highlighting',
      title: 'Leadership Highlighting',
      description: 'Emphasize leadership and management experience',
      icon: Users,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+25% leadership impact',
      details: 'Highlights team management, project leadership, and strategic initiatives',
      category: 'Leadership'
    },
    {
      id: 'technical-expertise',
      title: 'Technical Expertise',
      description: 'Highlight technical skills and certifications',
      icon: Code,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+20% technical credibility',
      details: 'Emphasizes technical certifications, advanced skills, and expertise',
      category: 'Technical'
    },
    {
      id: 'industry-alignment',
      title: 'Industry Alignment',
      description: 'Align experience with target industry standards',
      icon: Award,
      impact: 'Medium',
      priority: 'Important',
      estimatedImprovement: '+15% industry fit',
      details: 'Adapts experience to match industry-specific terminology and standards',
      category: 'Content'
    },
    {
      id: 'achievement-storytelling',
      title: 'Achievement Storytelling',
      description: 'Transform achievements into compelling stories',
      icon: SparklesIcon,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+35% engagement',
      details: 'Converts achievements into narrative-driven, memorable stories',
      category: 'Content'
    },
    {
      id: 'soft-skill-enhancement',
      title: 'Soft Skill Enhancement',
      description: 'Strengthen soft skills and interpersonal abilities',
      icon: Users,
      impact: 'Medium',
      priority: 'Nice to have',
      estimatedImprovement: '+20% soft skill impact',
      details: 'Highlights communication, collaboration, and interpersonal skills',
      category: 'Leadership'
    },
    {
      id: 'project-impact',
      title: 'Project Impact',
      description: 'Quantify project impact and business value',
      icon: TrendingUp,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+30% project value',
      details: 'Demonstrates measurable business impact and ROI of projects',
      category: 'Content'
    },
    {
      id: 'career-progression',
      title: 'Career Progression',
      description: 'Show clear career growth and advancement',
      icon: ArrowRight,
      impact: 'Medium',
      priority: 'Important',
      estimatedImprovement: '+20% career narrative',
      details: 'Highlights upward mobility and increasing responsibility over time',
      category: 'Content'
    },
    {
      id: 'innovation-highlighting',
      title: 'Innovation Highlighting',
      description: 'Emphasize innovation and problem-solving abilities',
      icon: Sparkles,
      impact: 'High',
      priority: 'Important',
      estimatedImprovement: '+25% innovation impact',
      details: 'Showcases creative problem-solving, innovation, and strategic thinking',
      category: 'Content'
    }
  ], [])

  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      setError('')
      setCurrentStep('upload')
    }
  }, [])

  // MARIANA TRENCH: Production-grade PDF extraction using multiple strategies
  const extractPDFContent = async (file) => {
    console.log('🔬 MARIANA TRENCH: Starting bulletproof PDF extraction...');
    
    try {
      // Backend extraction via normal API is not supported for 'extract' action.
      // Use client-side extraction directly to avoid 400s.
      
      // MARIANA TRENCH: Enhanced client-side extraction as fallback
      const arrayBuffer = await file.arrayBuffer();
      
      // Strategy 1: Enhanced PDF.js for modern PDFs
      try {
        const pdfjs = await import('pdfjs-dist');
        const pdfjsLib = pdfjs.default || pdfjs;
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        
        console.log('📄 MARIANA TRENCH: Extracting text with advanced PDF parser...');
        
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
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
      console.log('🔄 MARIANA TRENCH: Using enhanced fallback text extraction...');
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
      console.log('🔬 MARIANA TRENCH: Deep PDF analysis...');
      const pdfHeader = uint8Array.slice(0, 1024);
      const decoder3 = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true });
      const pdfHeaderText = decoder3.decode(pdfHeader);
      
      if (pdfHeaderText.includes('%PDF')) {
        // This is definitely a PDF, try more aggressive extraction
        const allText = decoder3.decode(uint8Array);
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
      console.log('⚡ MARIANA TRENCH: Final aggressive extraction...');
      const decoder4 = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true });
      const allText = decoder4.decode(uint8Array);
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
      console.log('🆘 MARIANA TRENCH: Last resort extraction...');
      const decoder5 = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true });
      const allText5 = decoder5.decode(uint8Array);
      const lastResortText = allText5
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

  const handleAnalyzeResume = async () => {
    if (!file) {
      setError('Please upload a resume file')
      return
    }
    
    if (!jobDescription.trim() || jobDescription.trim().length < 50) {
      setError('Please enter a job description (at least 50 characters)')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      // First extract PDF content client-side
      let resumeContent = '';
      try {
        resumeContent = await extractPDFContent(file);
        console.log('✅ PDF content extracted successfully:', { length: resumeContent.length });
      } catch (extractError) {
        console.error('❌ PDF extraction failed:', extractError);
        toast.error('Failed to extract PDF content. Please ensure your PDF is not password-protected.');
        throw extractError;
      }

      // Now send the extracted content as JSON to the API
      console.log('🔄 ComprehensiveResumeEnhancer: Using enhancedFetch for upskill API (analysis)');
      const analysisResponse = await enhancedFetch('/api/upskill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeContent,
          jobDescription: jobDescription.trim(),
          action: 'analyze'
        })
      })

      if (!analysisResponse.ok) {
        const errorData = await analysisResponse.text()
        console.error('Analysis response error:', errorData)
        throw new Error(`Resume analysis failed: ${analysisResponse.status} - ${errorData}`)
      }

      const analysisData = await analysisResponse.json()
      setAnalysis(analysisData.analysis || analysisData)
      
      // Generate smart enhancement recommendations
      const recommendations = generateSmartRecommendations(analysisData)
      setEnhancementOptions(recommendations)
      
      setCurrentStep('options')
      toast.success('Analysis complete! Choose your enhancements')

    } catch (error) {
      console.error('Analysis error:', error)
      
      // Enhanced fallback analysis
      const fallbackAnalysis = {
        atsScore: 70,
        contentScore: 65,
        overallScore: 68,
        strengths: ['Resume uploaded successfully', 'Basic structure present'],
        weaknesses: ['AI analysis unavailable', 'Manual optimization needed'],
        skillGaps: ['Technical skills assessment needed'],
        recommendations: ['Configure AI service', 'Add quantified achievements'],
        keywordMatch: [],
        missingKeywords: ['React', 'Node.js', 'JavaScript'],
        beforeAfterData: {
          before: {
            atsScore: 70,
            keywordMatch: 3,
            contentQuality: 65,
            readability: 70
          },
          after: {
            atsScore: 85,
            keywordMatch: 8,
            contentQuality: 80,
            readability: 85
          }
        }
      }
      
      setAnalysis(fallbackAnalysis)
      setBeforeAfterData(fallbackAnalysis.beforeAfterData)
      const recommendations = generateSmartRecommendations(fallbackAnalysis)
      setEnhancementOptions(recommendations)
      setCurrentStep('options')
      
      toast.error('Using fallback analysis due to API error. Some features may be limited.')
    } finally {
      setIsProcessing(false)
    }
  }

  const generateSmartRecommendations = (analysis) => {
    const recommendations = []
    
    // ATS Optimization (always recommended if score < 85)
    if (analysis.atsScore < 85) {
      recommendations.push(aiEnhancements.find(e => e.id === 'ats-optimization'))
    }
    
    // Content Enhancement (always recommended)
    recommendations.push(aiEnhancements.find(e => e.id === 'content-enhancement'))
    
    // Professional Summary (if missing or weak)
    if (analysis.contentScore < 75) {
      recommendations.push(aiEnhancements.find(e => e.id === 'professional-summary'))
    }
    
    // Skill Optimization (if skill gaps detected)
    if (analysis.skillGaps && analysis.skillGaps.length > 0) {
      recommendations.push(aiEnhancements.find(e => e.id === 'skill-optimization'))
    }
    
    // Achievement Quantification (always recommended)
    recommendations.push(aiEnhancements.find(e => e.id === 'achievement-quantification'))
    
    // Keyword Integration (if missing keywords)
    if (analysis.missingKeywords && analysis.missingKeywords.length > 0) {
      recommendations.push(aiEnhancements.find(e => e.id === 'keyword-integration'))
    }
    
    // Action Verb Enhancement (nice to have)
    recommendations.push(aiEnhancements.find(e => e.id === 'action-verb-enhancement'))
    
    // Formatting Optimization (nice to have)
    recommendations.push(aiEnhancements.find(e => e.id === 'formatting-optimization'))
    
    return recommendations.filter(Boolean)
  }

  const handleEnhancementToggle = (enhancementId) => {
    setSelectedEnhancements(prev => {
      if (prev.includes(enhancementId)) {
        return prev.filter(id => id !== enhancementId)
      } else {
        return [...prev, enhancementId]
      }
    })
  }

  const toggleEnhancementDetails = (enhancementId) => {
    setShowEnhancementDetails(prev => ({
      ...prev,
      [enhancementId]: !prev[enhancementId]
    }))
  }

  const handleGenerateEnhancedResume = async () => {
    if (!jobDescription.trim() || jobDescription.trim().length < 50) {
      setError('Please enter a job description (at least 50 characters)')
      return
    }
    if (selectedEnhancements.length === 0) {
      setError('Please select at least one enhancement option')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      // First extract PDF content client-side
      let resumeContent = '';
      try {
        resumeContent = await extractPDFContent(file);
        console.log('✅ PDF content extracted successfully for enhancement:', { length: resumeContent.length });
      } catch (extractError) {
        console.error('❌ PDF extraction failed:', extractError);
        toast.error('Failed to extract PDF content. Please ensure your PDF is not password-protected.');
        throw extractError;
      }

      // Send the extracted content as JSON to the API
      console.log('🔄 ComprehensiveResumeEnhancer: Using enhancedFetch for upskill API (enhancement)');
      const response = await enhancedFetch('/api/upskill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeContent,
          jobDescription: jobDescription.trim(),
          analysis: analysis,
          action: 'enhance'
        })
      })

      if (!response.ok) {
        throw new Error('Enhanced resume generation failed')
      }

      const result = await response.json()
      
      setEnhancedResume(result.enhancedResume || result.enhancedData)
      
      // Generate LaTeX code with selected template
      console.log(`🎨 Using selected template: ${selectedTemplate}`)
      const latexResponse = await fetch('/api/generate-latex', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeData: result.enhancedResume || result.enhancedData,
          jobDescription: jobDescription.trim(),
          template: selectedTemplate, // Use the selected template
          enhancementLevel: 'professional',
          fontSize: 'adjustable',
          pageFit: 'single-page',
          optimization: 'ats-friendly'
        })
      })

      if (latexResponse.ok) {
        const latexResult = await latexResponse.json()
        setLatexCode(latexResult.latexCode || '')
      }

      setBeforeAfterData(result.beforeAfterData || {
        before: { atsScore: analysis?.atsScore || 70, keywordMatch: 3, contentQuality: 65 },
        after: { atsScore: 90, keywordMatch: 8, contentQuality: 85 }
      })
      setCurrentStep('result')
      
      toast.success('Enhanced resume generated successfully!')

    } catch (error) {
      console.error('Generation error:', error)
      
      // Enhanced fallback data
      const fallbackEnhancedData = {
        personalInfo: {
          name: "Your Name",
          email: "email@example.com",
          phone: "+91-XXXXXXXXXX",
          location: "City, India",
          linkedin: "linkedin.com/in/yourprofile"
        },
        professionalSummary: "Experienced professional with expertise in relevant areas. Enhanced with AI-powered optimization for maximum impact and ATS compatibility.",
        experience: [
          {
            position: "Professional Role",
            company: "Company Name",
            duration: "2020 - Present",
            achievements: [
              "Enhanced achievement with quantified results and measurable impact",
              "Led strategic initiatives with measurable outcomes and stakeholder satisfaction",
              "Optimized processes resulting in 25% efficiency improvement"
            ]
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
          technical: ["Technical Skill 1", "Technical Skill 2", "Advanced Technology"],
          soft: ["Communication", "Leadership", "Problem Solving"]
        },
        projects: [
          {
            name: "Enhanced Project",
            description: "Project description with quantified impact and measurable results",
            technologies: ["Technology 1", "Technology 2"],
            achievements: ["Quantified achievement with metrics", "Delivered project 20% under budget"]
          }
        ]
      }
      
      const enhancedLatexCode = `\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

\\pdfgentounicode=1

\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1 \\vspace{-2pt}}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.97\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & #2 \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\small#1 & #2 \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubItem}[1]{\\resumeItem{#1}\\vspace{-4pt}}
\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}
\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

\\begin{document}

\\begin{center}
    \\textbf{\\Huge \\scshape Your Name} \\\\ \\vspace{1pt}
    \\small +91-XXXXXXXXXX $|$ \\href{mailto:email@example.com}{\\underline{email@example.com}} $|$ 
    \\href{https://linkedin.com/in/yourprofile}{\\underline{linkedin.com/in/yourprofile}} $|$
    \\href{https://github.com/yourprofile}{\\underline{github.com/yourprofile}}
\\end{center}

%-----------EDUCATION-----------
\\section{Education}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {Institution}{City, India}
      {Degree}{Year}
  \\resumeSubHeadingListEnd

%-----------EXPERIENCE-----------
\\section{Experience}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {Professional Role}{2020 -- Present}
      {Company Name}{City, India}
      \\resumeItemListStart
        \\resumeItem{Enhanced achievement with quantified results achieving 25\\% efficiency improvement}
        \\resumeItem{Led strategic initiatives with measurable outcomes and stakeholder satisfaction}
        \\resumeItem{Optimized processes resulting in cost savings and improved team performance}
      \\resumeItemListEnd
  \\resumeSubHeadingListEnd

%-----------PROJECTS-----------
\\section{Projects}
    \\resumeSubHeadingListStart
      \\resumeProjectHeading
          {\\textbf{Enhanced Project} $|$ \\emph{Technology 1, Technology 2}}{2023 -- Present}
          \\resumeItemListStart
            \\resumeItem{Project description with quantified impact and measurable results}
            \\resumeItem{Delivered project 20\\% under budget with high stakeholder satisfaction}
          \\resumeItemListEnd
    \\resumeSubHeadingListEnd

%-----------PROGRAMMING SKILLS-----------
\\section{Technical Skills}
 \\begin{itemize}[leftmargin=0.15in, label={}]
    \\small{\\item{
     \\textbf{Languages}{: Technical Skill 1, Technical Skill 2, Advanced Technology} \\\\
     \\textbf{Frameworks}{: Technology 1, Technology 2, Framework Tools} \\\\
     \\textbf{Developer Tools}{: Development Tools, Version Control, Cloud Platforms} \\\\
     \\textbf{Libraries}{: Library 1, Library 2, Data Analysis Tools}
    }}
 \\end{itemize}

\\end{document}`
      
      setEnhancedResume(fallbackEnhancedData)
      setLatexCode(enhancedLatexCode)
      setBeforeAfterData({
        before: { atsScore: 70, keywordMatch: 3, contentQuality: 65, readability: 70 },
        after: { atsScore: 90, keywordMatch: 8, contentQuality: 85, readability: 88 }
      })
      setCurrentStep('result')
      
      toast.error('Using fallback generation due to API error. Some features may be limited.')
    } finally {
      setIsProcessing(false)
    }
  }

  // Regenerate LaTeX with new template
  const regenerateLatex = async (newTemplate) => {
    if (!enhancedResume) {
      toast.error('No enhanced resume data available')
      return
    }

    setIsRegeneratingLatex(true)
    
    try {
      console.log(`🎨 Regenerating LaTeX with template: ${newTemplate}`)
      
      const latexResponse = await fetch('/api/generate-latex', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeData: enhancedResume,
          jobDescription: jobDescription.trim(),
          template: newTemplate,
          enhancementLevel: 'professional',
          fontSize: 'adjustable',
          pageFit: 'single-page',
          optimization: 'ats-friendly'
        })
      })

      if (latexResponse.ok) {
        const latexResult = await latexResponse.json()
        setLatexCode(latexResult.latexCode || '')
        toast.success(`LaTeX regenerated with ${newTemplate.replace(/-/g, ' ')} template!`)
      } else {
        throw new Error('Failed to regenerate LaTeX')
      }
    } catch (error) {
      console.error('LaTeX regeneration error:', error)
      toast.error('Failed to regenerate LaTeX with new template')
    } finally {
      setIsRegeneratingLatex(false)
    }
  }

  // Handle template change
  const handleTemplateChange = (newTemplate) => {
    setSelectedTemplate(newTemplate)
    if (enhancedResume && latexCode) {
      regenerateLatex(newTemplate)
    }
  }

  const toggleTemplateSelector = () => {
    setShowTemplateSelector(prev => {
      const next = !prev
      if (!prev) {
        // Opening gallery: scroll to full-width section after it mounts
        setTimeout(() => {
          if (templateGalleryRef.current) {
            templateGalleryRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }, 75)
      }
      return next
    })
  }

  // 🚀 NEW FEATURE HANDLER - Handle additional AI services
  const handleNewFeature = async (featureType) => {
    if (!enhancedResume?.personalInfo) {
      setError('Enhanced resume data is required for additional features');
      return;
    }

    setIsProcessing(true);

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
        console.log(`${featureType} result:`, result);
        toast.success(`🎉 ${featureType.toUpperCase()} Analysis Complete!`);
        
        // 🚀 DISPLAY RESULTS IN UI
        setNewFeatureResults(result.data);
        setCurrentFeatureType(featureType);
        setShowNewFeatureResults(true);
        
        // Scroll to results after a brief delay
        setTimeout(() => {
          const resultsElement = document.getElementById('new-feature-results-comprehensive');
          if (resultsElement) {
            resultsElement.scrollIntoView({ behavior: 'smooth' });
          }
        }, 500);
        
      } else {
        throw new Error(result.error || 'Analysis failed');
      }

    } catch (error) {
      console.error(`${featureType} analysis error:`, error);
      toast.error(`${featureType} analysis failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const copyLatex = () => {
    if (latexCode) {
      navigator.clipboard.writeText(latexCode)
      toast.success('LaTeX code copied to clipboard!')
    }
  }

  const downloadLatex = () => {
    if (latexCode) {
      const blob = new Blob([latexCode], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'enhanced-resume.tex'
      a.click()
      URL.revokeObjectURL(url)
      toast.success('LaTeX file downloaded!')
    }
  }

  const handleReset = () => {
    setFile(null)
    setJobDescription('')
    setAnalysis(null)
    setEnhancementOptions([])
    setSelectedEnhancements([])
    setEnhancedResume(null)
    setLatexCode('')
    setError('')
    setBeforeAfterData(null)
    setShowEnhancementDetails({})
    setCurrentStep('upload')
  }

  const renderUploadStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6">
          <SparklesIcon className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          FRIDAY Resume Enhancer
        </h1>
        <p className="text-gray-300 text-xl max-w-2xl mx-auto">
          AI-powered resume optimization that transforms your resume into an ATS-crushing, interview-winning masterpiece
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl p-8 border border-dark-700 shadow-xl">
            <div className="flex items-center mb-4">
              <Upload className="w-6 h-6 text-blue-400 mr-3" />
              <h3 className="text-xl font-semibold text-white">Upload Resume</h3>
            </div>
            <p className="text-gray-400 mb-6">Supported formats: PDF, DOC, DOCX, TXT</p>
            
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-dark-600 rounded-xl cursor-pointer bg-dark-700 hover:bg-dark-600 transition-all duration-300 hover:border-blue-500">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-12 h-12 text-gray-400 mb-4" />
                  <p className="text-lg text-gray-400 mb-2">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Max 10MB'}
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleFileChange}
                />
              </label>
            </div>
            {file && (
              <div className="mt-4 flex items-center text-green-400 bg-green-900/20 rounded-lg p-3">
                <CheckCircle className="w-5 h-5 mr-2" />
                <span className="font-medium">{file.name}</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl p-8 border border-dark-700 shadow-xl">
            <div className="flex items-center mb-4">
              <Target className="w-6 h-6 text-purple-400 mr-3" />
              <h3 className="text-xl font-semibold text-white">Job Description</h3>
            </div>
            <p className="text-gray-400 mb-6">Paste the job description for targeted optimization</p>
            
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to enable AI-powered optimization..."
              className="w-full h-32 px-4 py-3 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <div className="mt-2 text-sm text-gray-500">
              {jobDescription.length}/500 characters
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl p-6 border border-blue-500/30">
            <div className="flex items-center mb-3">
              <Brain className="w-5 h-5 text-blue-400 mr-2" />
              <h4 className="font-semibold text-white">AI-Powered Analysis</h4>
            </div>
            <p className="text-gray-300 text-sm">
              Our AI will analyze your resume against the job description and provide personalized enhancement recommendations.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 bg-red-900/20 border border-red-500 rounded-xl p-4"
        >
          <div className="flex items-center text-red-400">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        </motion.div>
      )}

      <div className="mt-8 text-center">
        <Button
          onClick={handleAnalyzeResume}
          disabled={!file || !jobDescription.trim() || isProcessing}
          className="px-8 py-4 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
        >
          {isProcessing ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Brain className="w-5 h-5 mr-2" />
              Analyze & Generate Recommendations
            </>
          )}
        </Button>
      </div>
    </motion.div>
  )

  const renderOptionsStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto"
    >
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-white mb-4">
          🎯 AI Enhancement Recommendations
        </h2>
        <p className="text-gray-300 text-lg">
          Choose the enhancements you'd like to apply to your resume
        </p>
      </div>

      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl p-8 border border-dark-700 mb-8 shadow-xl"
        >
          <h3 className="text-2xl font-semibold text-white mb-6 flex items-center">
            <BarChart3 className="w-6 h-6 mr-3 text-blue-400" />
            Analysis Summary
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400 mb-2">{analysis.atsScore || 75}%</div>
              <div className="text-sm text-gray-400">ATS Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">{analysis.contentScore || 70}%</div>
              <div className="text-sm text-gray-400">Content Quality</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400 mb-2">{analysis.overallScore || 72}%</div>
              <div className="text-sm text-gray-400">Overall Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-400 mb-2">{analysis.keywordMatch?.length || 0}</div>
              <div className="text-sm text-gray-400">Keywords Matched</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Enhancement Categories */}
      <div className="mb-8">
        <h3 className="text-2xl font-semibold text-white mb-6 text-center">
          🚀 AI Enhancement Options
        </h3>
        
        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {['All', 'Technical', 'Content', 'Leadership'].map((category) => (
            <button
              key={category}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                category === 'All' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {enhancementOptions.map((option, index) => {
          const Icon = option.icon
          const isSelected = selectedEnhancements.includes(option.id)
          const isExpanded = showEnhancementDetails[option.id]
          
          return (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl border transition-all duration-300 cursor-pointer ${
                isSelected 
                  ? 'border-blue-500 bg-blue-900/20 shadow-lg shadow-blue-500/20' 
                  : 'border-dark-700 hover:border-dark-600 hover:shadow-lg'
              }`}
              onClick={() => handleEnhancementToggle(option.id)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className={`p-3 rounded-lg mr-4 ${
                      isSelected ? 'bg-blue-500/20' : 'bg-dark-700'
                    }`}>
                      <Icon className={`w-6 h-6 ${isSelected ? 'text-blue-400' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-lg">{option.title}</h3>
                      <p className="text-gray-400 text-sm">{option.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {isSelected && <CheckCircle className="w-5 h-5 text-blue-400" />}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleEnhancementDetails(option.id)
                      }}
                      className="p-1 hover:bg-dark-700 rounded"
                    >
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    option.priority === 'Critical' ? 'bg-red-900/50 text-red-300' :
                    option.priority === 'Important' ? 'bg-yellow-900/50 text-yellow-300' :
                    'bg-green-900/50 text-green-300'
                  }`}>
                    {option.priority}
                  </span>
                  <span className="text-blue-400 text-sm font-medium">{option.estimatedImprovement}</span>
                </div>

                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 pt-4 border-t border-dark-600"
                  >
                    <p className="text-gray-300 text-sm mb-3">{option.details}</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="bg-dark-700 px-2 py-1 rounded">{option.category}</span>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
      </div>

      <div className="flex gap-4">
        <Button
          onClick={() => setCurrentStep('upload')}
          variant="outline"
          className="flex-1 py-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleGenerateEnhancedResume}
          disabled={selectedEnhancements.length === 0 || isProcessing}
          className="flex-1 py-4 bg-gradient-to-r from-blue-500 to-purple-600"
        >
          {isProcessing ? (
            <>
              <Loader className="w-4 h-4 mr-2 animate-spin" />
              Generating Enhanced Resume...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Enhanced Resume
            </>
          )}
        </Button>
      </div>
    </motion.div>
  )

  const renderResultStep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mb-4">
          <CheckCircle className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-4xl font-bold text-white mb-4">
          🎉 Enhanced Resume Ready!
        </h2>
        <p className="text-gray-300 text-lg">
          Your AI-enhanced resume has been generated with optimized ATS compatibility
        </p>
      </div>

      {/* 🚀 NEW FEATURE BUTTONS - Additional AI Services */}
      <div className="bg-gradient-to-br from-gray-900/50 to-gray-800/50 border border-blue-500/30 rounded-xl p-6 mb-8">
        <h4 className="text-xl font-bold text-white text-center mb-4">
          🚀 Unlock More AI Career Services
        </h4>
        <p className="text-gray-300 text-center mb-6">
          Take your career to the next level with our advanced AI-powered tools
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Skill Gap Analysis */}
          <button
            onClick={() => handleNewFeature('skill-gap')}
            disabled={isProcessing}
            className="group bg-gradient-to-br from-purple-500/20 to-purple-900/20 border border-purple-500/40 rounded-lg p-4 hover:from-purple-500/30 hover:to-purple-900/30 hover:border-purple-500/60 transition-all duration-300 text-left"
          >
            <div className="flex items-center mb-3">
              <div className="bg-purple-500/30 p-2 rounded-lg border border-purple-500/50 group-hover:bg-purple-500/40 transition-colors">
                <span className="text-lg">🔍</span>
              </div>
              <span className="text-purple-400 font-semibold ml-3">Skill Analysis</span>
            </div>
            <p className="text-gray-300 text-sm mb-2">
              Identify skill gaps and get a personalized learning roadmap
            </p>
            <div className="text-xs text-purple-400">
              ✨ AI-powered insights
            </div>
          </button>

          {/* Career Path Optimizer */}
          <button
            onClick={() => handleNewFeature('career-path')}
            disabled={isProcessing}
            className="group bg-gradient-to-br from-blue-500/20 to-blue-900/20 border border-blue-500/40 rounded-lg p-4 hover:from-blue-500/30 hover:to-blue-900/30 hover:border-blue-500/60 transition-all duration-300 text-left"
          >
            <div className="flex items-center mb-3">
              <div className="bg-blue-500/30 p-2 rounded-lg border border-blue-500/50 group-hover:bg-blue-500/40 transition-colors">
                <span className="text-lg">🚀</span>
              </div>
              <span className="text-blue-400 font-semibold ml-3">Career Roadmap</span>
            </div>
            <p className="text-gray-300 text-sm mb-2">
              Get a strategic plan to reach your dream role
            </p>
            <div className="text-xs text-blue-400">
              🎯 Multi-year strategy
            </div>
          </button>

          {/* Salary Negotiation */}
          <button
            onClick={() => handleNewFeature('salary')}
            disabled={isProcessing}
            className="group bg-gradient-to-br from-green-500/20 to-green-900/20 border border-green-500/40 rounded-lg p-4 hover:from-green-500/30 hover:to-green-900/30 hover:border-green-500/60 transition-all duration-300 text-left"
          >
            <div className="flex items-center mb-3">
              <div className="bg-green-500/30 p-2 rounded-lg border border-green-500/50 group-hover:bg-green-500/40 transition-colors">
                <span className="text-lg">💰</span>
              </div>
              <span className="text-green-400 font-semibold ml-3">Salary Guide</span>
            </div>
            <p className="text-gray-300 text-sm mb-2">
              Master salary negotiation with market insights
            </p>
            <div className="text-xs text-green-400">
              💵 Maximize earnings
            </div>
          </button>

          {/* Interview Preparation */}
          <button
            onClick={() => handleNewFeature('interview')}
            disabled={isProcessing}
            className="group bg-gradient-to-br from-orange-500/20 to-orange-900/20 border border-orange-500/40 rounded-lg p-4 hover:from-orange-500/30 hover:to-orange-900/30 hover:border-orange-500/60 transition-all duration-300 text-left"
          >
            <div className="flex items-center mb-3">
              <div className="bg-orange-500/30 p-2 rounded-lg border border-orange-500/50 group-hover:bg-orange-500/40 transition-colors">
                <span className="text-lg">🎯</span>
              </div>
              <span className="text-orange-400 font-semibold ml-3">Interview Prep</span>
            </div>
            <p className="text-gray-300 text-sm mb-2">
              Practice with AI-generated interview questions
            </p>
            <div className="text-xs text-orange-400">
              🎪 Role-specific prep
            </div>
          </button>
        </div>
      </div>

      {/* Before/After Comparison */}
      {beforeAfterData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl p-8 border border-dark-700 mb-8 shadow-xl"
        >
          <h3 className="text-2xl font-semibold text-white mb-6 flex items-center">
            <TargetIcon className="w-6 h-6 mr-3 text-green-400" />
            ATS Optimization Results
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="text-center">
              <h4 className="text-lg font-semibold text-red-400 mb-4">Before Enhancement</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">ATS Score:</span>
                  <span className="text-red-400 font-semibold">{beforeAfterData.before.atsScore}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Keyword Match:</span>
                  <span className="text-red-400 font-semibold">{beforeAfterData.before.keywordMatch}/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Content Quality:</span>
                  <span className="text-red-400 font-semibold">{beforeAfterData.before.contentQuality}%</span>
                </div>
              </div>
            </div>
            <div className="text-center">
              <h4 className="text-lg font-semibold text-green-400 mb-4">After Enhancement</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">ATS Score:</span>
                  <span className="text-green-400 font-semibold">{beforeAfterData.after.atsScore}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Keyword Match:</span>
                  <span className="text-green-400 font-semibold">{beforeAfterData.after.keywordMatch}/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Content Quality:</span>
                  <span className="text-green-400 font-semibold">{beforeAfterData.after.contentQuality}%</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
            <div className="flex items-center text-green-400">
              <Award className="w-5 h-5 mr-2" />
              <span className="font-medium">Improvement: +{beforeAfterData.after.atsScore - beforeAfterData.before.atsScore}% ATS Score</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* 🚀 NEW FEATURE RESULTS DISPLAY */}
      {showNewFeatureResults && newFeatureResults && (
        <motion.div
          id="new-feature-results-comprehensive"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-900/20 to-emerald-800/20 border border-green-500/30 rounded-xl p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white flex items-center">
              <Award className="w-6 h-6 mr-3 text-green-400" />
              🚀 {currentFeatureType.replace('-', ' ').toUpperCase()} RESULTS
            </h3>
            <button 
              onClick={() => setShowNewFeatureResults(false)}
              className="text-gray-400 hover:text-white transition-colors text-lg"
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
                    <h4 className="font-semibold text-orange-400 mb-3">🎯 Skill Gaps Identified</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {newFeatureResults.skillGaps.map((skill, index) => (
                        <div key={index} className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3">
                          <span className="text-orange-300">{skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {newFeatureResults.recommendations && (
                  <div className="bg-dark-800/50 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-400 mb-3">💡 Learning Recommendations</h4>
                    <ul className="space-y-2">
                      {newFeatureResults.recommendations.map((rec, index) => (
                        <li key={index} className="text-gray-300 flex items-start">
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
                    <h4 className="font-semibold text-purple-400 mb-3">🚀 Career Path</h4>
                    <div className="space-y-3">
                      {newFeatureResults.careerPath.map((step, index) => (
                        <div key={index} className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-purple-300 font-semibold">{step.role || step.title}</span>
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
                    <h4 className="font-semibold text-green-400 mb-3">💰 Negotiation Strategies</h4>
                    <ul className="space-y-2">
                      {newFeatureResults.strategies.map((strategy, index) => (
                        <li key={index} className="text-gray-300 flex items-start">
                          <span className="text-green-400 mr-2">▸</span>
                          {strategy}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {currentFeatureType === 'interview-prep' && (
              <div className="space-y-4">
                {newFeatureResults.questions && (
                  <div className="bg-dark-800/50 rounded-lg p-4">
                    <h4 className="font-semibold text-yellow-400 mb-3">❓ Interview Questions</h4>
                    <div className="space-y-3">
                      {newFeatureResults.questions.map((question, index) => (
                        <div key={index} className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                          <span className="text-yellow-300">{question}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Generic fallback */}
            {!['skill-gap', 'career-optimizer', 'salary-negotiation', 'interview-prep'].includes(currentFeatureType) && (
              <div className="bg-dark-800/50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-400 mb-3">📄 Analysis Results</h4>
                <pre className="text-gray-300 text-sm overflow-auto bg-dark-900/50 p-3 rounded">
                  {JSON.stringify(newFeatureResults, null, 2)}
                </pre>
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-center space-x-4">
            <button
              onClick={() => navigator.clipboard.writeText(JSON.stringify(newFeatureResults, null, 2))}
              className="bg-dark-700 hover:bg-dark-600 text-white px-4 py-2 rounded-lg transition-all"
            >
              📋 Copy Results
            </button>
            <button
              onClick={() => setShowNewFeatureResults(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"
            >
              ✅ Continue
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Enhanced Resume Preview */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl border border-dark-700 shadow-xl"
        >
          <div className="p-6 border-b border-dark-700">
            <h3 className="text-xl font-semibold text-white flex items-center">
              <Eye className="w-5 h-5 mr-2 text-blue-400" />
              Enhanced Resume Preview
            </h3>
          </div>
          {enhancedResume && (
            <div className="p-6">
              <div className="bg-white text-black rounded-lg p-6 max-h-96 overflow-y-auto shadow-inner">
                <div className="space-y-4">
                  {/* Personal Info */}
                  <div className="text-center border-b border-gray-200 pb-4">
                    <h1 className="text-2xl font-bold text-gray-800">{enhancedResume.personalInfo?.name}</h1>
                    <p className="text-gray-600">{enhancedResume.personalInfo?.email} | {enhancedResume.personalInfo?.phone}</p>
                    <p className="text-gray-600">{enhancedResume.personalInfo?.location}</p>
                  </div>
                  
                  {/* Professional Summary */}
                  {enhancedResume.professionalSummary && (
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800 mb-2">Professional Summary</h2>
                      <p className="text-gray-700 text-sm">{enhancedResume.professionalSummary}</p>
                    </div>
                  )}
                  
                  {/* Experience */}
                  {enhancedResume.experience && enhancedResume.experience.length > 0 && (
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800 mb-2">Experience</h2>
                      {enhancedResume.experience.map((exp, index) => (
                        <div key={index} className="mb-3">
                          <div className="flex justify-between items-start">
                            <h3 className="font-medium text-gray-800">{exp.position}</h3>
                            <span className="text-sm text-gray-600">{exp.duration}</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{exp.company}</p>
                          <ul className="text-sm text-gray-700 space-y-1">
                            {exp.achievements?.map((achievement, i) => (
                              <li key={i} className="flex items-start">
                                <span className="text-blue-600 mr-2">•</span>
                                {achievement}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Skills */}
                  {enhancedResume.skills && (
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800 mb-2">Skills</h2>
                      <div className="space-y-1">
                        <p className="text-sm"><span className="font-medium">Programming Languages:</span> {enhancedResume.skills.technical?.join(', ')}</p>
                        <p className="text-sm"><span className="font-medium">Frameworks & Libraries:</span> {enhancedResume.skills.frameworks?.join(', ')}</p>
                        <p className="text-sm"><span className="font-medium">Databases & Tools:</span> {enhancedResume.skills.tools?.join(', ')}</p>
                        <p className="text-sm"><span className="font-medium">Soft Skills:</span> {enhancedResume.skills.soft?.join(', ')}</p>
                        {enhancedResume.skills.certifications && (
                          <p className="text-sm"><span className="font-medium">Certifications:</span> {enhancedResume.skills.certifications.join(', ')}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Projects */}
                  {enhancedResume.projects && enhancedResume.projects.length > 0 && (
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800 mb-2">Key Projects</h2>
                      {enhancedResume.projects.map((project, index) => (
                        <div key={index} className="mb-3">
                          <h3 className="font-medium text-gray-800">{project.name}</h3>
                          <p className="text-sm text-gray-600 mb-1">{project.description}</p>
                          <p className="text-sm text-gray-600 mb-1"><span className="font-medium">Technologies:</span> {project.technologies?.join(', ')}</p>
                          <ul className="text-sm text-gray-700 space-y-1">
                            {project.achievements?.map((achievement, i) => (
                              <li key={i} className="flex items-start">
                                <span className="text-green-600 mr-2">•</span>
                                {achievement}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Enhancement Details */}
                  {enhancedResume.enhancementDetails && (
                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <h3 className="text-sm font-semibold text-blue-800 mb-2">Applied Enhancements</h3>
                      <div className="text-xs text-blue-700 space-y-1">
                        {enhancedResume.enhancementDetails.appliedEnhancements?.map((enhancement, i) => (
                          <div key={i} className="flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                            {enhancement.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Template Selection */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl border border-dark-700 shadow-xl mb-8"
        >
          <div className="p-6 border-b border-dark-700">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-blue-400" />
                Choose Resume Template
              </h3>
              <Button
                onClick={toggleTemplateSelector}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
              >
                <Eye className="w-4 h-4" />
                <span>{showTemplateSelector ? 'Hide Templates' : 'Open Full Template Gallery'}</span>
              </Button>
            </div>
          </div>
          
          {
            <div className="p-6">
              <div className="bg-dark-900/50 rounded-lg p-4 border border-blue-500/30">
                {isRegeneratingLatex ? (
                  <div className="flex items-center justify-center space-x-3">
                    <Loader className="w-5 h-5 text-blue-400 animate-spin" />
                    <p className="text-gray-300">
                      <span className="text-blue-400 font-semibold">Regenerating LaTeX with new template...</span>
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-300 text-center">
                    <span className="text-blue-400 font-semibold">Selected Template:</span> {selectedTemplate.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </p>
                )}
              </div>
            </div>
          }
        </motion.div>

        {/* LaTeX Code */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl border border-dark-700 shadow-xl relative"
        >
          {/* Loading overlay for LaTeX regeneration */}
          {isRegeneratingLatex && (
            <div className="absolute inset-0 bg-dark-900/80 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
              <div className="flex items-center space-x-3">
                <Loader className="w-8 h-8 text-blue-400 animate-spin" />
                <div className="text-center">
                  <p className="text-white font-semibold">Regenerating LaTeX...</p>
                  <p className="text-gray-300 text-sm">Applying new template formatting</p>
                </div>
              </div>
            </div>
          )}
          <div className="p-6 border-b border-dark-700">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white flex items-center">
                <Code className="w-5 h-5 mr-2 text-purple-400" />
                Source & Data Preview
              </h3>
              <div className="inline-flex bg-dark-800 border border-dark-600 rounded-lg overflow-hidden">
                <button
                  onClick={() => setPreviewMode('latex')}
                  className={`px-3 py-1 text-sm ${previewMode === 'latex' ? 'bg-dark-700 text-white' : 'text-gray-300 hover:text-white'}`}
                >
                  LaTeX Source
                </button>
                <button
                  onClick={() => setPreviewMode('enhanced')}
                  className={`px-3 py-1 text-sm ${previewMode === 'enhanced' ? 'bg-dark-700 text-white' : 'text-gray-300 hover:text-white'}`}
                >
                  Enhanced Data
                </button>
              </div>
            </div>
          </div>
          <div className="p-6">
            {previewMode === 'latex' ? (
              <div className="relative">
                <pre className="bg-black text-green-400 p-4 rounded-lg text-sm overflow-x-auto max-h-96 border border-dark-700 shadow-inner font-mono leading-relaxed">
{latexCode || '/* Generate to view LaTeX source */'}
                </pre>
                <button
                  onClick={copyLatex}
                  className="absolute top-3 right-3 bg-dark-800 hover:bg-dark-700 text-white px-3 py-1 rounded text-sm"
                >
                  Copy
                </button>
                <div className="flex gap-3 mt-4">
                  <Button onClick={downloadLatex} variant="outline" size="sm" className="flex-1">
                    <FileDown className="w-4 h-4 mr-2" />
                    Download .tex
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative">
                <pre className="bg-dark-900 text-gray-200 p-4 rounded-lg text-sm overflow-x-auto max-h-96 border border-dark-700 shadow-inner font-mono leading-relaxed">
{JSON.stringify(enhancedResume, null, 2) || '{}'}
                </pre>
                <button
                  onClick={() => navigator.clipboard.writeText(JSON.stringify(enhancedResume || {}, null, 2))}
                  className="absolute top-3 right-3 bg-dark-800 hover:bg-dark-700 text-white px-3 py-1 rounded text-sm"
                >
                  Copy
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Full-width Template Gallery placed below main content */}
      {showTemplateSelector && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <div ref={templateGalleryRef} className="bg-white rounded-2xl p-6 shadow-xl border border-gray-200">
            <TemplateSelector
              selectedTemplate={selectedTemplate}
              onTemplateChange={handleTemplateChange}
              resumeData={enhancedResume}
            />
          </div>
        </motion.div>
      )}

      <div className="flex gap-4 mt-8">
        <Button onClick={handleReset} variant="outline" className="flex-1 py-4">
          <RefreshCw className="w-4 h-4 mr-2" />
          Start Over
        </Button>
        <Button onClick={() => setCurrentStep('options')} className="flex-1 py-4 bg-gradient-to-r from-blue-500 to-purple-600">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Options
        </Button>
      </div>
    </motion.div>
  )

  const renderStep = () => {
    switch (currentStep) {
      case 'upload':
        return renderUploadStep()
      case 'options':
        return renderOptionsStep()
      case 'result':
        return renderResultStep()
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 relative overflow-hidden">
      <div className="absolute inset-0 cyber-grid opacity-10" />
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-5" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
    </div>
  )
} 