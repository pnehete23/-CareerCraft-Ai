'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import PropTypes from 'prop-types'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Copy, Download, Sparkles, User, MapPin, Calendar, Award, CheckCircle, 
  Wand2, FileText, Eye, Edit3, RefreshCw, Target, Zap, Brain, Lightbulb,
  Clock, TrendingUp, Star, Send, Save, Loader2, AlertCircle, Info, Building,
  Mail, Phone, Globe, Users, Briefcase, ArrowRight, MessageSquare, Palette
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { aiResumeServices } from '@/lib/ai-services'
import { authManager } from '@/lib/auth'
import { performanceMonitor } from '@/lib/performance'
import Button from '@/ui/Button'
import DOMPurify from 'dompurify'
import debounce from 'lodash/debounce'

// Import jsPDF for PDF generation
let jsPDF
if (typeof window !== 'undefined') {
  import('jspdf').then(module => {
    jsPDF = module.default
  }).catch(err => console.warn('jsPDF import failed:', err))
}

// Safe logger for production (no-op in prod, console in dev)
const logger = process.env.NODE_ENV === 'development' ? console : { log: () => {}, warn: () => {}, error: () => {} }

// Helper functions (unchanged but memoized where possible)
const extractStrengthsFromCoverLetter = (coverLetter, resumeData) => {
  const strengths = new Set()
  
  try {
    if (/experience|years|role|position/i.test(coverLetter)) {
      strengths.add('Professional experience highlighted')
    }
    if (/skill|expertise|proficiency|ability/i.test(coverLetter)) {
      strengths.add('Technical skills emphasized')
    }
    if (/achieve|accomplish|success|result/i.test(coverLetter)) {
      strengths.add('Achievements showcased')
    }
    if (/team|collaborate|group|partner/i.test(coverLetter)) {
      strengths.add('Teamwork capabilities mentioned')
    }
    if (resumeData?.experience?.length > 0) {
      strengths.add('Career progression emphasized')
    }
  } catch (error) {
    logger.warn('Error extracting strengths:', error)
  }
  
  return Array.from(strengths).slice(0, 4)
}

const extractKeywordsFromCoverLetter = (coverLetter) => {
  const commonKeywords = [
    'experience', 'skills', 'leadership', 'team', 'project', 'develop', 
    'manage', 'create', 'implement', 'achieve', 'responsible', 'successful',
    'innovation', 'optimization', 'strategy', 'analysis', 'communication'
  ]
  
  try {
    const words = coverLetter.toLowerCase().split(/\W+/)
    const foundKeywords = new Set(commonKeywords.filter(keyword => words.includes(keyword)))
    
    return Array.from(foundKeywords).slice(0, 8)
  } catch (error) {
    logger.warn('Error extracting keywords:', error)
    return []
  }
}

const analyzeTone = (coverLetter, selectedTone) => {
  const toneIndicators = {
    professional: ['pleased', 'opportunity', 'experience', 'qualifications', 'respectfully'],
    enthusiastic: ['excited', 'thrilled', 'passionate', 'eager', 'motivated'],
    confident: ['confident', 'proven', 'strong', 'expertise', 'capable'],
    warm: ['delighted', 'would love', 'appreciate', 'grateful', 'look forward']
  }

  try {
    const indicators = toneIndicators[selectedTone] || []
    const foundIndicators = indicators.filter(indicator => 
      coverLetter.toLowerCase().includes(indicator)
    )

    return {
      targetTone: selectedTone,
      achieved: foundIndicators.length >= Math.ceil(indicators.length / 2),
      indicators: foundIndicators,
      confidence: Math.min(100, (foundIndicators.length / indicators.length) * 100)
    }
  } catch (error) {
    logger.warn('Error analyzing tone:', error)
    return {
      targetTone: selectedTone,
      achieved: false,
      indicators: [],
      confidence: 0
    }
  }
}

const generateImprovementSuggestions = (coverLetter, jobDescription, companyName, focusAreas) => {
  const suggestions = []
  
  try {
    if (coverLetter.split(/\s+/).length < 200) {
      suggestions.push('Consider adding more specific examples of your achievements with quantifiable results')
    }
    
    if (companyName && !coverLetter.toLowerCase().includes(companyName.toLowerCase())) {
      suggestions.push('Incorporate more company-specific details to demonstrate thorough research')
    }
    
    if (jobDescription && !/requirement|responsibility|need/i.test(coverLetter)) {
      suggestions.push('Explicitly reference key job requirements to better show skill alignment')
    }

    if (focusAreas.includes('achievements') && !/achieve|accomplish|result/i.test(coverLetter)) {
      suggestions.push('Add measurable achievements to strengthen impact')
    }
  } catch (error) {
    logger.warn('Error generating suggestions:', error)
  }
  
  return suggestions.slice(0, 3)
}

const CoverLetterModal = React.memo(({ 
  isOpen, 
  onClose, 
  resumeData = {},
  onSave,
  userProfile = null
}) => {
  const [mounted, setMounted] = useState(false)
  const [hasError, setHasError] = useState(false)
  
  const [step, setStep] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [originalCoverLetter, setOriginalCoverLetter] = useState('')
  const [currentStep, setCurrentStep] = useState('')
  
  const [jobDetails, setJobDetails] = useState({
    title: '',
    company: '',
    description: '',
    info: '',
    hiringManager: '',
    deadline: '',
    location: '',
    salaryRange: ''
  })
  
  const [selectedTone, setSelectedTone] = useState('professional')
  const [selectedLength, setSelectedLength] = useState('medium')
  const [focusAreas, setFocusAreas] = useState([])
  const [culturalContext, setCulturalContext] = useState('indian-corporate')
  const [industryFocus, setIndustryFocus] = useState('technology')
  
  const [generationResult, setGenerationResult] = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const [previewMode, setPreviewMode] = useState('edit') // 'edit' or 'preview'
  
  const [wordCount, setWordCount] = useState(0)
  
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  
  const textareaRef = useRef(null)

  const toneOptions = useMemo(() => [
    {
      id: 'professional',
      name: 'Professional',
      description: 'Formal and business-appropriate tone',
      icon: Briefcase,
      sample: 'I am writing to express my strong interest in the position...'
    },
    {
      id: 'enthusiastic',
      name: 'Enthusiastic',
      description: 'Energetic and passionate approach',
      icon: Star,
      sample: 'I am thrilled to apply for this exciting opportunity...'
    },
    {
      id: 'confident',
      name: 'Confident',
      description: 'Assertive and self-assured communication',
      icon: Award,
      sample: 'My extensive experience and proven track record make me...'
    },
    {
      id: 'warm',
      name: 'Warm & Personal',
      description: 'Friendly yet professional approach',
      icon: User,
      sample: 'I would be delighted to contribute to your team...'
    }
  ], [])

  const lengthOptions = useMemo(() => [
    {
      id: 'short',
      name: 'Concise',
      description: '200-300 words',
      wordRange: '200-300 words',
      icon: MessageSquare
    },
    {
      id: 'medium',
      name: 'Standard',
      description: '300-450 words',
      wordRange: '300-450 words',
      icon: FileText
    },
    {
      id: 'long',
      name: 'Detailed',
      description: '450-600 words',
      wordRange: '450-600 words',
      icon: Edit3
    }
  ], [])

  const culturalContextOptions = useMemo(() => [
    {
      id: 'indian-corporate',
      name: 'Indian Corporate',
      description: 'Traditional corporate culture in India'
    },
    {
      id: 'startup-india',
      name: 'Indian Startup',
      description: 'Modern startup culture in India'
    },
    {
      id: 'multinational',
      name: 'Multinational',
      description: 'Global companies in India'
    },
    {
      id: 'government',
      name: 'Government/PSU',
      description: 'Public sector organizations'
    }
  ], [])

  const industryOptions = useMemo(() => [
    { id: 'technology', name: 'Technology' },
    { id: 'finance', name: 'Finance' },
    { id: 'healthcare', name: 'Healthcare' },
    { id: 'education', name: 'Education' },
    { id: 'manufacturing', name: 'Manufacturing' },
    { id: 'retail', name: 'Retail' },
    { id: 'government', name: 'Government' },
    { id: 'other', name: 'Other' }
  ], [])

  const focusAreaOptions = useMemo(() => [
    { id: 'technical-skills', label: 'Technical Expertise', icon: Zap },
    { id: 'leadership', label: 'Leadership Experience', icon: Users },
    { id: 'innovation', label: 'Innovation & Problem Solving', icon: Lightbulb },
    { id: 'teamwork', label: 'Team Collaboration', icon: Users },
    { id: 'achievements', label: 'Key Achievements', icon: Award },
    { id: 'growth', label: 'Career Growth', icon: TrendingUp },
    { id: 'cultural-fit', label: 'Cultural Alignment', icon: Globe },
    { id: 'passion', label: 'Industry Passion', icon: Star }
  ], [])

  useEffect(() => {
    if (isOpen) {
      resetForm()
    }
  }, [isOpen])

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false) // Cleanup on unmount
  }, [])

  useEffect(() => {
    if (coverLetter && coverLetter !== originalCoverLetter) {
      setHasUnsavedChanges(true)
    } else {
      setHasUnsavedChanges(false)
    }
  }, [coverLetter, originalCoverLetter])

  const aiInsights = useMemo(() => {
    if (!coverLetter) return null
    return {
      strengthsHighlighted: extractStrengthsFromCoverLetter(coverLetter, resumeData),
      keywordsUsed: extractKeywordsFromCoverLetter(coverLetter),
      toneAnalysis: analyzeTone(coverLetter, selectedTone),
      improvementSuggestions: generateImprovementSuggestions(coverLetter, jobDetails.description, jobDetails.company, focusAreas)
    }
  }, [coverLetter, selectedTone, resumeData, jobDetails.description, jobDetails.company, focusAreas])

  const resetForm = useCallback(() => {
    try {
      setStep(1)
      setCoverLetter('')
      setOriginalCoverLetter('')
      setCurrentStep('')
      setIsGenerating(false)
      setIsSaving(false)
      setGenerationResult(null)
      setHasUnsavedChanges(false)
      setHasError(false)
      setJobDetails({
        title: '',
        company: '',
        description: '',
        info: '',
        hiringManager: '',
        deadline: '',
        location: '',
        salaryRange: ''
      })
      setSelectedTone('professional')
      setSelectedLength('medium')
      setFocusAreas([])
      setCulturalContext('indian-corporate')
      setIndustryFocus('technology')
      setWordCount(0)
    } catch (error) {
      logger.error('Error resetting form:', error)
      setHasError(true)
    }
  }, [])

  const generateCoverLetter = useCallback(async (retryCount = 0) => {
    console.log('🚀 Starting cover letter generation...', { retryCount }) // Debug log
    const MAX_RETRIES = 3
    if (retryCount > MAX_RETRIES) {
      toast.error('Max retries exceeded. Using fallback.')
      generateFallbackCoverLetter()
      return
    }

    setIsGenerating(true)
    setCurrentStep('Initializing AI cover letter generation...')

    try {
      const canAccess = authManager?.canAccessFeature ? 
        authManager.canAccessFeature('cover_letter_generation') : 
        true
      
      if (!canAccess) {
        toast.error('🚀 AI Cover Letter Generation is a premium feature. Upgrade to access GPT-4 powered cover letters!')
        return
      }
      
      setCurrentStep('🤖 AI is analyzing job requirements...')
      
      const jobInfo = {
        title: jobDetails.title,
        company: jobDetails.company,
        description: DOMPurify.sanitize(jobDetails.description),
        location: jobDetails.location,
        salaryRange: jobDetails.salaryRange,
        hiringManager: jobDetails.hiringManager,
        deadline: jobDetails.deadline
      }

      const companyData = {
        name: jobDetails.company,
        description: DOMPurify.sanitize(jobDetails.info),
        industry: industryFocus,
        location: jobDetails.location
      }

      setCurrentStep('✍️ Crafting personalized cover letter...')

      let result
      
      try {
        // Call the API route instead of the AI service directly
        const response = await fetch('/api/cover-letter', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            // Job details
            jobTitle: jobInfo.title,
            companyName: jobInfo.company,
            jobDescription: jobInfo.description || `Position: ${jobInfo.title} at ${jobInfo.company}`,
            jobLocation: jobDetails.location,
            hiringManagerName: jobDetails.hiringManager,
            companyInfo: DOMPurify.sanitize(jobDetails.info),
            
            // Resume data
            resumeData: resumeData || {},
            userProfile: userProfile || {},
            
            // AI preferences
            tone: selectedTone,
            length: selectedLength,
            focusAreas: focusAreas,
            culturalContext: culturalContext
          })
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.message || 'Failed to generate cover letter')
        }

        result = await response.json()
      } catch (aiError) {
        logger.warn('AI service failed, retrying:', aiError)
        setTimeout(() => generateCoverLetter(retryCount + 1), 2000) // Delay retry
        return
      }

      if (!result?.success) {
        throw new Error('Cover letter generation failed. Please try again.')
      }

      setCurrentStep('🎨 Finalizing your cover letter...')

      const enhancedResult = {
        ...result,
        source: 'ai',
        metadata: {
          jobTitle: jobInfo.title,
          companyName: jobInfo.company,
          tone: selectedTone,
          length: selectedLength,
          focusAreas,
          culturalContext,
          generatedAt: new Date().toISOString(),
          processingTime: performanceMonitor?.endMeasurement ? 
            performanceMonitor.endMeasurement('ai-cover-letter-generation') : 2000
        }
      }

      setCoverLetter(result.coverLetter)
      setOriginalCoverLetter(result.coverLetter)
      setWordCount(result.wordCount || result.coverLetter.split(' ').length)
      setGenerationResult(enhancedResult)
      
      setStep(2)

      if (authManager?.trackUsage) {
        await authManager.trackUsage('ai_cover_letter_generation', {
          jobTitle: jobInfo.title,
          companyName: jobInfo.company,
          tone: selectedTone,
          length: selectedLength,
          wordCount: result.wordCount,
          aiModel: result.model,
          processingTime: enhancedResult.metadata.processingTime,
          success: true
        }).catch(trackError => logger.warn('Usage tracking failed:', trackError))
      }

      toast.success(`🎉 Cover letter generated! ${result.wordCount || 'Professional'} words of personalized content.`)

    } catch (error) {
      logger.error('Cover Letter Generation Error:', error)
      toast.error(`🚨 ${error.message || 'Failed to generate cover letter. Retrying...'}`)
      setTimeout(() => generateCoverLetter(retryCount + 1), 2000)
    } finally {
      setIsGenerating(false)
      setCurrentStep('')
    }
  }, [jobDetails, selectedTone, selectedLength, focusAreas, culturalContext, industryFocus, resumeData])

  const copyToClipboard = async () => {
    try {
      if (!coverLetter?.trim()) {
        toast.error('No content to copy')
        return
      }
      
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(coverLetter)
        toast.success('📋 Cover letter copied to clipboard!')
      } else {
        // Fallback for older browsers or non-secure contexts
        const textArea = document.createElement('textarea')
        textArea.value = coverLetter
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        textArea.style.top = '-999999px'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        try {
          document.execCommand('copy')
          toast.success('📋 Cover letter copied to clipboard!')
        } catch (fallbackError) {
          throw new Error('Copy operation not supported')
        } finally {
          document.body.removeChild(textArea)
        }
      }
    } catch (error) {
      logger.error('Copy failed:', error)
      toast.error('Failed to copy to clipboard. Please select and copy manually.')
    }
  }

  const downloadCoverLetter = () => {
    try {
      if (!coverLetter?.trim()) {
        toast.error('No content to download')
        return
      }
      
      const sanitizedTitle = (jobDetails.title || 'Cover_Letter').replace(/[^a-zA-Z0-9\-_]/g, '_')
      const sanitizedCompany = (jobDetails.company || 'Company').replace(/[^a-zA-Z0-9\-_]/g, '_')
      const filename = `Cover_Letter_${sanitizedTitle}_${sanitizedCompany}_${new Date().toISOString().split('T')[0]}.txt`
      
      const element = document.createElement('a')
      const file = new Blob([coverLetter], { type: 'text/plain;charset=utf-8' })
      
      if (window.navigator && window.navigator.msSaveOrOpenBlob) {
        // IE/Edge support
        window.navigator.msSaveOrOpenBlob(file, filename)
      } else {
        element.href = URL.createObjectURL(file)
        element.download = filename
        element.style.display = 'none'
        document.body.appendChild(element)
        element.click()
        document.body.removeChild(element)
        setTimeout(() => URL.revokeObjectURL(element.href), 1000) // Cleanup
      }
      
      toast.success('📥 Cover letter downloaded!')
    } catch (error) {
      logger.error('Download failed:', error)
      toast.error('Failed to download cover letter. Please copy and save manually.')
    }
  }

  const downloadCoverLetterAsPDF = async () => {
    try {
      if (!coverLetter?.trim()) {
        toast.error('No content to download as PDF')
        return
      }

      if (!jsPDF) {
        // Dynamic import if not already loaded
        const module = await import('jspdf')
        jsPDF = module.default
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        putOnlyUsedFonts: true,
        compress: true
      })

      // Page dimensions
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 20
      const maxWidth = pageWidth - (2 * margin)
      
      // Colors
      const primaryColor = [41, 98, 255]
      const textColor = [31, 41, 55]
      const accentColor = [75, 85, 99]

      let currentY = margin

      // Header with gradient background
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2])
      pdf.rect(0, 0, pageWidth, 40, 'F')

      // Title
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(24)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Cover Letter', margin, 25)

      // Subtitle with job details
      if (jobDetails.title && jobDetails.company) {
        pdf.setFontSize(12)
        pdf.setFont('helvetica', 'normal')
        pdf.text(`${jobDetails.title} at ${jobDetails.company}`, margin, 35)
      }

      currentY = 55

      // Date
      pdf.setTextColor(accentColor[0], accentColor[1], accentColor[2])
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
      pdf.text(`Generated on ${currentDate}`, margin, currentY)
      currentY += 15

      // Main content
      pdf.setTextColor(textColor[0], textColor[1], textColor[2])
      pdf.setFontSize(11)
      pdf.setFont('helvetica', 'normal')

      // Split text into paragraphs and format properly
      const paragraphs = coverLetter.split('\n\n').filter(p => p.trim())
      
      for (let i = 0; i < paragraphs.length; i++) {
        const paragraph = paragraphs[i].trim()
        if (!paragraph) continue

        // Word wrap for each paragraph
        const lines = pdf.splitTextToSize(paragraph, maxWidth)
        
        // Check if we need a new page
        if (currentY + (lines.length * 6) > pageHeight - margin) {
          pdf.addPage()
          currentY = margin
        }

        // Add paragraph
        for (let j = 0; j < lines.length; j++) {
          pdf.text(lines[j], margin, currentY)
          currentY += 6
        }
        
        // Add space between paragraphs
        currentY += 4
      }

      // Footer
      const footerY = pageHeight - 15
      pdf.setTextColor(accentColor[0], accentColor[1], accentColor[2])
      pdf.setFontSize(8)
      pdf.setFont('helvetica', 'italic')
      pdf.text('Generated by AI Cover Letter Generator - Resume Builder India', margin, footerY)

      // Add metadata
      pdf.setProperties({
        title: `Cover Letter - ${jobDetails.title} at ${jobDetails.company}`,
        subject: 'AI Generated Cover Letter',
        author: resumeData?.personal?.name || userProfile?.full_name || 'Professional',
        creator: 'Resume Builder India',
        producer: 'jsPDF'
      })

      // Generate filename
      const sanitizedTitle = (jobDetails.title || 'Cover_Letter').replace(/[^a-zA-Z0-9\-_]/g, '_')
      const sanitizedCompany = (jobDetails.company || 'Company').replace(/[^a-zA-Z0-9\-_]/g, '_')
      const filename = `Cover_Letter_${sanitizedTitle}_${sanitizedCompany}_${new Date().toISOString().split('T')[0]}.pdf`

      // Save the PDF
      pdf.save(filename)
      
      toast.success('📄 Professional PDF cover letter downloaded!')

    } catch (error) {
      logger.error('PDF generation failed:', error)
      toast.error('Failed to generate PDF. Please try downloading as text instead.')
    }
  }

  const saveCoverLetter = async () => {
    if (!coverLetter.trim()) {
      toast.error('No cover letter to save')
      return
    }

    setIsSaving(true)

    try {
      const coverLetterData = {
        content: coverLetter,
        jobTitle: jobDetails.title,
        companyName: jobDetails.company,
        metadata: generationResult?.metadata,
        aiInsights,
        createdAt: new Date().toISOString()
      }

      if (onSave) {
        await onSave(coverLetterData)
      } else {
        const savedLetters = JSON.parse(localStorage.getItem('savedCoverLetters') || '[]')
        savedLetters.push(coverLetterData)
        localStorage.setItem('savedCoverLetters', JSON.stringify(savedLetters))
      }

      setHasUnsavedChanges(false)
      toast.success('💾 Cover letter saved successfully!')

    } catch (error) {
      logger.error('Save error:', error)
      toast.error('Failed to save cover letter')
    } finally {
      setIsSaving(false)
    }
  }

  const toggleFocusArea = useCallback((areaId) => {
    setFocusAreas(prev => 
      prev.includes(areaId) 
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId]
    )
  }, [])

  const debouncedHandleCoverLetterChange = useMemo(() => debounce((value) => {
    try {
      setCoverLetter(value)
      const newWordCount = value.split(' ').filter(word => word.trim()).length
      setWordCount(newWordCount)
      setHasUnsavedChanges(true)
    } catch (error) {
      logger.warn('Error updating cover letter:', error)
      setHasError(true)
    }
  }, 300), []) // 300ms debounce

  const generateFallbackCoverLetter = useCallback(() => {
    try {
      const personalName = resumeData?.personal?.name || userProfile?.full_name || userProfile?.name || 'Your Name'
      const managerName = jobDetails.hiringManager || 'Hiring Manager'
      
      const fallbackTemplate = `Dear ${managerName},

I am writing to express my strong interest in the ${jobDetails.title} position at ${jobDetails.company}. With my background in ${resumeData?.personal?.summary ? resumeData.personal.summary.split('.')[0] : 'relevant experience'}, I am excited about the opportunity to contribute to your team.

${resumeData?.experience?.length > 0 ? 
  `In my previous role at ${resumeData.experience[0].company || 'my previous company'}, I ${resumeData.experience[0].description?.split('.')[0] || 'gained valuable experience'}.` : 
  'My experience has prepared me well for this role.'
} This experience has equipped me with the skills necessary to excel in the ${jobDetails.title} position.

I am particularly drawn to ${jobDetails.company} because of ${jobDetails.info || 'your company\'s reputation and values'}. I believe my skills in ${resumeData?.skills?.programming?.join(', ') || resumeData?.skills?.technical?.join(', ') || 'relevant technologies'} align well with your requirements.

Thank you for considering my application. I look forward to discussing how I can contribute to ${jobDetails.company}'s continued success.

Sincerely,
${personalName}`

      setCoverLetter(fallbackTemplate)
      setOriginalCoverLetter(fallbackTemplate)
      setWordCount(fallbackTemplate.split(/\s+/).length)
      setGenerationResult({
        source: 'fallback',
        metadata: {
          generatedAt: new Date().toISOString()
        }
      })
      setStep(2)
      toast.success('Basic cover letter template generated as fallback')
    } catch (error) {
      logger.error('Fallback generation failed:', error)
      toast.error('Failed to generate cover letter template')
    }
  }, [jobDetails, resumeData, userProfile])

  const handleClose = useCallback(() => {
    if (hasUnsavedChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to close?')) {
        onClose()
      }
    } else {
      onClose()
    }
  }, [hasUnsavedChanges, onClose])

  const validateInputs = useCallback(() => {
    const errors = []
    
    try {
      if (!jobDetails.title?.trim()) errors.push('Job title is required')
      if (!jobDetails.company?.trim()) errors.push('Company name is required')
      if (jobDetails.title?.length > 200) errors.push('Job title too long (max 200 characters)')
      if (jobDetails.company?.length > 200) errors.push('Company name too long (max 200 characters)')
      if (jobDetails.description?.length > 10000) errors.push('Job description too long (max 10,000 characters)')
      
      // Sanitization check
      if (jobDetails.title && jobDetails.title !== DOMPurify.sanitize(jobDetails.title)) {
        errors.push('Job title contains invalid characters')
      }
      if (jobDetails.company && jobDetails.company !== DOMPurify.sanitize(jobDetails.company)) {
        errors.push('Company name contains invalid characters')
      }
    } catch (error) {
      logger.error('Validation error:', error)
      errors.push('Validation failed due to system error')
    }
    
    return errors
  }, [jobDetails])

  const handleGenerateWithRetry = useCallback(() => {
    const validationErrors = validateInputs()
    if (validationErrors.length > 0) {
      toast.error(`Validation failed: ${validationErrors.join(', ')}`)
      return
    }
    
    generateCoverLetter()
  }, [validateInputs, generateCoverLetter])

  if (!mounted) return null
  if (!isOpen) return null

  if (hasError) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="error-title">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" aria-hidden="true" />
            <h3 id="error-title" className="text-lg font-semibold text-gray-900 mb-2">
              Something went wrong
            </h3>
            <p className="text-gray-600 mb-4">
              The cover letter generator encountered an error. Please try again.
            </p>
            <div className="flex gap-2 justify-center">
              <Button
                onClick={() => {
                  setHasError(false)
                  resetForm()
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                aria-label="Try again"
                suppressHydrationWarning={true}
              >
                Try Again
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                className="px-4 py-2"
                aria-label="Close error modal"
                suppressHydrationWarning={true}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[95vh] flex flex-col"
          >
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-xl backdrop-blur-sm">
                    <Wand2 className="w-8 h-8 text-white" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 id="modal-title" className="text-3xl font-bold text-white">AI Cover Letter Generator</h2>
                    <p className="text-indigo-100 flex items-center space-x-2">
                      <Brain className="w-4 h-4" aria-hidden="true" />
                      <span>Powered by GPT-4 for Indian job market</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="text-white hover:text-gray-200 p-2 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {step === 1 && (
                <div className="p-8 space-y-8">
                  <div className="text-center space-y-3">
                    <h3 className="text-2xl font-bold text-gray-800">Create Your Perfect Cover Letter</h3>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                      Provide job details and preferences to generate a personalized, ATS-optimized cover letter
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                          <Briefcase className="w-5 h-5 mr-2 text-blue-600" aria-hidden="true" />
                          Job Details
                        </h4>
                        
                        <div className="space-y-4">
                          {/* Critical missing fields - Job Title and Company Name */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="job-title" className="block text-sm font-medium text-gray-700 mb-2">
                                <span className="text-red-500">*</span> Job Title
                              </label>
                              <input
                                id="job-title"
                                type="text"
                                value={jobDetails.title || ''}
                                onChange={(e) => {
                                  const sanitized = DOMPurify.sanitize(e.target.value.slice(0, 200))
                                  setJobDetails(prev => ({ ...prev, title: sanitized }))
                                }}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Software Engineer, Data Scientist"
                                aria-required="true"
                                maxLength={200}
                              />
                            </div>
                            <div>
                              <label htmlFor="company-name" className="block text-sm font-medium text-gray-700 mb-2">
                                <span className="text-red-500">*</span> Company Name
                              </label>
                              <input
                                id="company-name"
                                type="text"
                                value={jobDetails.company || ''}
                                onChange={(e) => {
                                  const sanitized = DOMPurify.sanitize(e.target.value.slice(0, 200))
                                  setJobDetails(prev => ({ ...prev, company: sanitized }))
                                }}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Microsoft, Google, TCS"
                                aria-required="true"
                                maxLength={200}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="job-location" className="block text-sm font-medium text-gray-700 mb-2">
                                Location
                              </label>
                              <input
                                id="job-location"
                                type="text"
                                value={jobDetails.location}
                                onChange={(e) => {
                                  const sanitized = DOMPurify.sanitize(e.target.value.slice(0, 100)) // Limit length
                                  setJobDetails(prev => ({ ...prev, location: sanitized }))
                                }}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Bangalore, Mumbai"
                                aria-required="false"
                                maxLength={100}
                              />
                            </div>
                            <div>
                              <label htmlFor="hiring-manager" className="block text-sm font-medium text-gray-700 mb-2">
                                Hiring Manager
                              </label>
                              <input
                                id="hiring-manager"
                                type="text"
                                value={jobDetails.hiringManager}
                                onChange={(e) => {
                                  const sanitized = DOMPurify.sanitize(e.target.value.slice(0, 100))
                                  setJobDetails(prev => ({ ...prev, hiringManager: sanitized }))
                                }}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Mr. Sharma"
                                aria-required="false"
                                maxLength={100}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="salary-range" className="block text-sm font-medium text-gray-700 mb-2">
                                Salary Range
                              </label>
                              <input
                                id="salary-range"
                                type="text"
                                value={jobDetails.salaryRange}
                                onChange={(e) => setJobDetails(prev => ({ ...prev, salaryRange: DOMPurify.sanitize(e.target.value) }))}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., 10-15 LPA"
                                aria-required="false"
                              />
                            </div>
                            <div>
                              <label htmlFor="application-deadline" className="block text-sm font-medium text-gray-700 mb-2">
                                Application Deadline
                              </label>
                              <input
                                id="application-deadline"
                                type="date"
                                value={jobDetails.deadline}
                                onChange={(e) => setJobDetails(prev => ({ ...prev, deadline: e.target.value }))}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                aria-required="false"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="job-description" className="block text-sm font-medium text-gray-700 mb-2">
                              Job Description
                            </label>
                            <textarea
                              id="job-description"
                              value={jobDetails.description}
                              onChange={(e) => setJobDetails(prev => ({ ...prev, description: DOMPurify.sanitize(e.target.value) }))}
                              rows={4}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                              placeholder="Paste key requirements and responsibilities..."
                              aria-required="false"
                            />
                          </div>

                          <div>
                            <label htmlFor="company-info" className="block text-sm font-medium text-gray-700 mb-2">
                              Company Information
                            </label>
                            <textarea
                              id="company-info"
                              value={jobDetails.info}
                              onChange={(e) => setJobDetails(prev => ({ ...prev, info: DOMPurify.sanitize(e.target.value) }))}
                              rows={3}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                              placeholder="What do you know about this company? Their values, mission, recent news..."
                              aria-required="false"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                          <Palette className="w-5 h-5 mr-2 text-purple-600" aria-hidden="true" />
                          Writing Style
                        </h4>
                        
                        <div className="space-y-4">
                          <div>
                            <label htmlFor="tone-select" className="block text-sm font-medium text-gray-700 mb-3">
                              Select Tone
                            </label>
                            <select
                              id="tone-select"
                              value={selectedTone}
                              onChange={(e) => setSelectedTone(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              aria-required="true"
                            >
                              {toneOptions.map((tone) => (
                                <option key={tone.id} value={tone.id}>
                                  {tone.name} - {tone.description}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Length Preference
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                              {lengthOptions.map((length) => {
                                const IconComponent = length.icon
                                return (
                                  <div
                                    key={length.id}
                                    className={`p-3 border-2 rounded-lg cursor-pointer transition-all text-center shadow-sm ${
                                      selectedLength === length.id
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-blue-300'
                                    }`}
                                    onClick={() => setSelectedLength(length.id)}
                                    onKeyDown={(e) => e.key === 'Enter' && setSelectedLength(length.id)}
                                    tabIndex={0}
                                    role="button"
                                    aria-label={`Select ${length.name} length`}
                                  >
                                    <IconComponent className={`w-6 h-6 mx-auto mb-2 ${
                                      selectedLength === length.id ? 'text-blue-600' : 'text-gray-500'
                                    }`} aria-hidden="true" />
                                    <h5 className="font-medium text-gray-800 text-sm">{length.name}</h5>
                                    <p className="text-xs text-gray-500 mt-1">{length.wordRange}</p>
                                  </div>
                                )
                              })}
                            </div>
                          </div>

                          <div>
                            <label htmlFor="cultural-context" className="block text-sm font-medium text-gray-700 mb-3">
                              Cultural Context
                            </label>
                            <select
                              id="cultural-context"
                              value={culturalContext}
                              onChange={(e) => setCulturalContext(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              aria-required="true"
                            >
                              {culturalContextOptions.map((context) => (
                                <option key={context.id} value={context.id}>
                                  {context.name} - {context.description}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label htmlFor="industry-focus" className="block text-sm font-medium text-gray-700 mb-3">
                              Industry Focus
                            </label>
                            <select
                              id="industry-focus"
                              value={industryFocus}
                              onChange={(e) => setIndustryFocus(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              aria-required="true"
                            >
                              {industryOptions.map((industry) => (
                                <option key={industry.id} value={industry.id}>
                                  {industry.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                          <Target className="w-5 h-5 mr-2 text-green-600" aria-hidden="true" />
                          Focus Areas <span className="text-sm font-normal text-gray-500">(Optional)</span>
                        </h4>
                        
                        <div className="grid grid-cols-2 gap-3">
                          {focusAreaOptions.map((area) => {
                            const IconComponent = area.icon
                            const isSelected = focusAreas.includes(area.id)
                            return (
                              <div
                                key={area.id}
                                className={`p-3 border rounded-lg cursor-pointer transition-all shadow-sm ${
                                  isSelected
                                    ? 'border-green-500 bg-green-50 text-green-800'
                                    : 'border-gray-200 hover:border-green-300'
                                }`}
                                onClick={() => toggleFocusArea(area.id)}
                                onKeyDown={(e) => e.key === 'Enter' && toggleFocusArea(area.id)}
                                tabIndex={0}
                                role="button"
                                aria-label={`Toggle ${area.label} focus area`}
                                aria-pressed={isSelected}
                              >
                                <div className="flex items-center space-x-2">
                                  <IconComponent className={`w-4 h-4 ${
                                    isSelected ? 'text-green-600' : 'text-gray-500'
                                  }`} aria-hidden="true" />
                                  <span className="text-sm font-medium">{area.label}</span>
                                  {isSelected && <CheckCircle className="w-4 h-4 text-green-600 ml-auto" aria-hidden="true" />}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                        <p className="text-xs text-gray-500 mt-3">
                          Select areas you want to emphasize in your cover letter
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center pt-6">
                    {/* Status indicator */}
                    {(!jobDetails.title?.trim() || !jobDetails.company?.trim()) && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 text-center">
                        <p className="text-yellow-800 text-sm">
                          <span className="font-medium">⚠️ Please fill in the required fields:</span>
                          {!jobDetails.title?.trim() && <span className="block">• Job Title</span>}
                          {!jobDetails.company?.trim() && <span className="block">• Company Name</span>}
                        </p>
                      </div>
                    )}
                    
                    <Button
                      onClick={handleGenerateWithRetry}
                      disabled={!jobDetails.title?.trim() || !jobDetails.company?.trim() || isGenerating}
                      className={`px-12 py-4 text-lg font-semibold rounded-xl transition-all duration-300 flex items-center space-x-3 ${
                        jobDetails.title?.trim() && jobDetails.company?.trim() && !isGenerating
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                      aria-label="Generate cover letter"
                      suppressHydrationWarning={true}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                          <span>{currentStep || 'Generating with AI...'}</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-6 h-6" aria-hidden="true" />
                          <span>Generate Cover Letter</span>
                          <Sparkles className="w-6 h-6" aria-hidden="true" />
                        </>
                      )}
                    </Button>
                  </div>

                  {isGenerating && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6 max-w-md mx-auto shadow-sm">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                        <div className="flex-1">
                          <p className="font-medium text-indigo-800">AI Generation in Progress</p>
                          <p className="text-sm text-indigo-600 mt-1">{currentStep}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="p-8 space-y-8">
                  <div className="text-center space-y-3">
                    <div className="flex items-center justify-center space-x-2">
                      <CheckCircle className="w-8 h-8 text-green-600" aria-hidden="true" />
                      <h3 className="text-2xl font-bold text-gray-800">Cover Letter Generated!</h3>
                    </div>
                    <p className="text-gray-600">
                      Review and customize your AI-generated cover letter
                    </p>
                  </div>

                  {generationResult && (
                    <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-200 shadow-sm">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">{wordCount}</div>
                          <div className="text-sm text-gray-600">Words</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {generationResult.source === 'ai' ? 'GPT-4' : 'Template'}
                          </div>
                          <div className="text-sm text-gray-600">Source</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {Math.round((generationResult.metadata?.processingTime || 2000) / 1000)}s
                          </div>
                          <div className="text-sm text-gray-600">Generation Time</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">ATS</div>
                          <div className="text-sm text-gray-600">Optimized</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-semibold text-gray-800">Your Cover Letter</h4>
                        <div className="flex items-center space-x-3">
                          {/* Preview Toggle */}
                          <div className="flex items-center bg-gray-100 rounded-lg p-1">
                            <button
                              onClick={() => setPreviewMode('edit')}
                              className={`px-3 py-1 text-sm rounded-md transition-all ${
                                previewMode === 'edit'
                                  ? 'bg-white text-blue-600 shadow-sm'
                                  : 'text-gray-600 hover:text-gray-800'
                              }`}
                            >
                              <Edit3 className="w-4 h-4 inline mr-1" />
                              Edit
                            </button>
                            <button
                              onClick={() => setPreviewMode('preview')}
                              className={`px-3 py-1 text-sm rounded-md transition-all ${
                                previewMode === 'preview'
                                  ? 'bg-white text-blue-600 shadow-sm'
                                  : 'text-gray-600 hover:text-gray-800'
                              }`}
                            >
                              <Eye className="w-4 h-4 inline mr-1" />
                              Preview
                            </button>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex space-x-2">
                            <Button
                              onClick={copyToClipboard}
                              variant="outline"
                              className="flex items-center space-x-2 text-sm"
                              size="sm"
                              aria-label="Copy cover letter"
                              suppressHydrationWarning={true}
                            >
                              <Copy className="w-4 h-4" aria-hidden="true" />
                              <span>Copy</span>
                            </Button>
                            <Button
                              onClick={downloadCoverLetter}
                              variant="outline"
                              className="flex items-center space-x-2 text-sm"
                              size="sm"
                              aria-label="Download as text"
                              suppressHydrationWarning={true}
                            >
                              <Download className="w-4 h-4" aria-hidden="true" />
                              <span>TXT</span>
                            </Button>
                            <Button
                              onClick={downloadCoverLetterAsPDF}
                              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white text-sm"
                              size="sm"
                              aria-label="Download as PDF"
                              suppressHydrationWarning={true}
                            >
                              <FileText className="w-4 h-4" aria-hidden="true" />
                              <span>PDF</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="relative">
                        {previewMode === 'edit' ? (
                          <>
                            <textarea
                              ref={textareaRef}
                              value={coverLetter}
                              onChange={(e) => debouncedHandleCoverLetterChange(e.target.value)}
                              className="w-full h-96 px-4 py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none font-serif text-base leading-relaxed shadow-inner bg-white"
                              placeholder="Your AI-generated cover letter will appear here..."
                              aria-label="Edit cover letter"
                            />
                            <div className="absolute bottom-3 right-3 bg-white bg-opacity-90 px-3 py-1 rounded-full text-xs text-gray-500 shadow-md">
                              {wordCount} words
                            </div>
                          </>
                        ) : (
                          <div className="h-96 border-2 border-gray-300 rounded-xl bg-white shadow-inner overflow-y-auto">
                            <div className="p-6 font-serif text-base leading-relaxed">
                              {/* PDF-style preview */}
                              <div className="max-w-2xl mx-auto bg-white">
                                {/* Header */}
                                <div className="text-center mb-8">
                                  <h1 className="text-2xl font-bold text-gray-800 mb-2">Cover Letter</h1>
                                  {jobDetails.title && jobDetails.company && (
                                    <p className="text-lg text-gray-600">
                                      {jobDetails.title} at {jobDetails.company}
                                    </p>
                                  )}
                                  <p className="text-sm text-gray-500 mt-2">
                                    {new Date().toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })}
                                  </p>
                                </div>
                                
                                {/* Content */}
                                <div className="space-y-4 text-gray-800">
                                  {coverLetter.split('\n\n').filter(p => p.trim()).map((paragraph, index) => (
                                    <p key={index} className="text-justify leading-relaxed">
                                      {paragraph.trim()}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="absolute bottom-3 right-3 bg-white bg-opacity-90 px-3 py-1 rounded-full text-xs text-gray-500 shadow-md">
                              PDF Preview • {wordCount} words
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Enhanced Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                      {/* Quick Stats */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 shadow-sm">
                        <h5 className="font-semibold text-gray-800 mb-3 flex items-center">
                          <TrendingUp className="w-4 h-4 mr-2 text-blue-600" aria-hidden="true" />
                          Quick Stats
                        </h5>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Word Count:</span>
                            <span className="font-medium text-gray-800">{wordCount}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Characters:</span>
                            <span className="font-medium text-gray-800">{coverLetter.length}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Paragraphs:</span>
                            <span className="font-medium text-gray-800">
                              {coverLetter.split('\n\n').filter(p => p.trim()).length}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Reading Time:</span>
                            <span className="font-medium text-gray-800">
                              {Math.ceil(wordCount / 200)} min
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Cover Letter Settings */}
                      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                        <h5 className="font-semibold text-gray-800 mb-3 flex items-center">
                          <Palette className="w-4 h-4 mr-2 text-indigo-600" aria-hidden="true" />
                          Settings
                        </h5>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                              Tone: {selectedTone}
                            </label>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {['professional', 'enthusiastic', 'confident', 'friendly'].map((tone) => (
                                <span
                                  key={tone}
                                  className={`px-2 py-1 text-xs rounded-full ${
                                    selectedTone === tone
                                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                      : 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {tone}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                              Length: {selectedLength}
                            </label>
                            <div className="mt-1 flex gap-1">
                              {['short', 'medium', 'long'].map((length) => (
                                <span
                                  key={length}
                                  className={`px-2 py-1 text-xs rounded-full ${
                                    selectedLength === length
                                      ? 'bg-green-100 text-green-800 border border-green-200'
                                      : 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {length}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Job Details Summary */}
                      {(jobDetails.title || jobDetails.company) && (
                        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                          <h5 className="font-semibold text-gray-800 mb-3 flex items-center">
                            <Briefcase className="w-4 h-4 mr-2 text-purple-600" aria-hidden="true" />
                            Target Position
                          </h5>
                          <div className="space-y-2">
                            {jobDetails.title && (
                              <div className="flex items-center space-x-2">
                                <span className="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
                                  Role
                                </span>
                                <span className="text-sm font-medium text-gray-800">{jobDetails.title}</span>
                              </div>
                            )}
                            {jobDetails.company && (
                              <div className="flex items-center space-x-2">
                                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                                  Company
                                </span>
                                <span className="text-sm font-medium text-gray-800">{jobDetails.company}</span>
                              </div>
                            )}
                            {jobDetails.requirements && (
                              <div className="mt-2">
                                <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                  Key Requirements
                                </span>
                                <p className="text-xs text-gray-600 mt-1 line-clamp-3">
                                  {jobDetails.requirements.substring(0, 120)}...
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {aiInsights && (
                        <>
                          {aiInsights.strengthsHighlighted?.length > 0 && (
                            <div className="bg-white border-2 border-green-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-green-800 mb-3 flex items-center">
                                <Star className="w-4 h-4 mr-2" aria-hidden="true" />
                                Strengths Highlighted
                              </h5>
                              <ul className="space-y-1">
                                {aiInsights.strengthsHighlighted.slice(0, 3).map((strength, index) => (
                                  <li key={index} className="flex items-start space-x-2 text-sm">
                                    <CheckCircle className="w-3 h-3 text-green-500 mt-1 flex-shrink-0" aria-hidden="true" />
                                    <span className="text-gray-700">{strength}</span>
                                  </li>
                                ))}
                                {aiInsights.strengthsHighlighted.length > 3 && (
                                  <li className="text-xs text-gray-500 mt-2">
                                    +{aiInsights.strengthsHighlighted.length - 3} more strengths
                                  </li>
                                )}
                              </ul>
                            </div>
                          )}

                          {aiInsights.keywordsUsed?.length > 0 && (
                            <div className="bg-white border-2 border-blue-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-blue-800 mb-3 flex items-center">
                                <Target className="w-4 h-4 mr-2" aria-hidden="true" />
                                Keywords Included
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {aiInsights.keywordsUsed.slice(0, 6).map((keyword, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium"
                                  >
                                    {keyword}
                                  </span>
                                ))}
                                {aiInsights.keywordsUsed.length > 6 && (
                                  <span className="text-xs text-gray-500">
                                    +{aiInsights.keywordsUsed.length - 6} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {aiInsights.toneAnalysis && (
                            <div className="bg-white border-2 border-purple-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-purple-800 mb-3 flex items-center">
                                <Palette className="w-4 h-4 mr-2" aria-hidden="true" />
                                Tone Analysis
                              </h5>
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-600">Target Tone:</span>
                                  <span className="text-sm font-medium capitalize">{aiInsights.toneAnalysis.targetTone}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-600">Achievement:</span>
                                  <span className={`text-sm font-medium ${
                                    aiInsights.toneAnalysis.achieved ? 'text-green-600' : 'text-orange-600'
                                  }`}>
                                    {aiInsights.toneAnalysis.achieved ? 'Achieved' : 'Partial'}
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `${aiInsights.toneAnalysis.confidence || 0}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {aiInsights.improvementSuggestions?.length > 0 && (
                            <div className="bg-white border-2 border-yellow-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <Lightbulb className="w-4 h-4 mr-2" aria-hidden="true" />
                                Suggestions
                              </h5>
                              <ul className="space-y-2">
                                {aiInsights.improvementSuggestions.slice(0, 2).map((suggestion, index) => (
                                  <li key={index} className="flex items-start space-x-2 text-sm">
                                    <Info className="w-3 h-3 text-yellow-500 mt-1 flex-shrink-0" aria-hidden="true" />
                                    <span className="text-gray-700">{suggestion}</span>
                                  </li>
                                ))}
                                {aiInsights.improvementSuggestions.length > 2 && (
                                  <li className="text-xs text-gray-500 mt-2">
                                    +{aiInsights.improvementSuggestions.length - 2} more suggestions
                                  </li>
                                )}
                              </ul>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 pt-6">
                    <Button
                      onClick={saveCoverLetter}
                      disabled={isSaving}
                      className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 rounded-xl flex items-center space-x-2 shadow-md hover:shadow-lg"
                      aria-label="Save cover letter"
                      suppressHydrationWarning={true}
                    >
                      {isSaving ? (
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="w-5 h-5" aria-hidden="true" />
                      )}
                      <span>Save Cover Letter</span>
                    </Button>
                    
                    <div className="flex space-x-3">
                      <Button
                        onClick={() => setStep(1)}
                        variant="outline"
                        className="border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:border-blue-400 hover:text-blue-600 shadow-sm"
                        aria-label="Generate new letter"
                        suppressHydrationWarning={true}
                      >
                        <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
                        New Letter
                      </Button>
                      
                      <Button
                        onClick={handleClose}
                        variant="outline"
                        className="border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:border-gray-400 shadow-sm"
                        aria-label="Close modal"
                        suppressHydrationWarning={true}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
})

CoverLetterModal.displayName = 'CoverLetterModal'

CoverLetterModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  resumeData: PropTypes.object,
  onSave: PropTypes.func,
  userProfile: PropTypes.object
}

CoverLetterModal.defaultProps = {
  resumeData: {},
  userProfile: null
}

export default CoverLetterModal

// Testing Stubs (for Jest):
// - Test rendering: expect(<CoverLetterModal isOpen={true} onClose={jest.fn()} />).toMatchSnapshot()
// - Test generation: Mock aiResumeServices and check state updates
// - Test edge: Open with empty props, ensure no crash