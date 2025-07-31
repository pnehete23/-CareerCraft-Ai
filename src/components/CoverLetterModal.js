'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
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

// Helper functions moved outside component to prevent re-creation on every render
const extractStrengthsFromCoverLetter = (coverLetter, resumeData) => {
  const strengths = new Set()
  
  try {
    // Check for experience-related phrases
    if (/experience|years|role|position/i.test(coverLetter)) {
      strengths.add('Professional experience highlighted')
    }
    // Check for skills
    if (/skill|expertise|proficiency|ability/i.test(coverLetter)) {
      strengths.add('Technical skills emphasized')
    }
    // Check for achievements
    if (/achieve|accomplish|success|result/i.test(coverLetter)) {
      strengths.add('Achievements showcased')
    }
    // Check for teamwork
    if (/team|collaborate|group|partner/i.test(coverLetter)) {
      strengths.add('Teamwork capabilities mentioned')
    }
    // Cross-reference with resume data if available
    if (resumeData?.experience?.length > 0) {
      strengths.add('Career progression emphasized')
    }
  } catch (error) {
    console.warn('Error extracting strengths:', error)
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
    console.warn('Error extracting keywords:', error)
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
    console.warn('Error analyzing tone:', error)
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
    console.warn('Error generating suggestions:', error)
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
  // Hydration fix - prevent SSR mismatch
  const [mounted, setMounted] = useState(false)
  const [hasError, setHasError] = useState(false)
  
  // Core state
  const [step, setStep] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [originalCoverLetter, setOriginalCoverLetter] = useState('')
  const [currentStep, setCurrentStep] = useState('')
  
  // Job details state - Enhanced for Indian market
  const [jobTitle, setJobTitle] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [companyInfo, setCompanyInfo] = useState('')
  const [hiringManagerName, setHiringManagerName] = useState('')
  const [applicationDeadline, setApplicationDeadline] = useState('')
  const [jobLocation, setJobLocation] = useState('')
  const [salaryRange, setSalaryRange] = useState('')
  
  // AI configuration state - Production-ready options
  const [selectedTone, setSelectedTone] = useState('professional')
  const [selectedLength, setSelectedLength] = useState('medium')
  const [focusAreas, setFocusAreas] = useState([])
  const [culturalContext, setCulturalContext] = useState('indian-corporate')
  const [industryFocus, setIndustryFocus] = useState('technology')
  
  // Analysis state
  const [generationResult, setGenerationResult] = useState(null)
  const [aiInsights, setAiInsights] = useState(null)
  const [wordCount, setWordCount] = useState(0)
  
  // UI state
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  
  const textareaRef = useRef(null)

  // Enhanced tone options for Indian job market
  const toneOptions = [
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
  ]

  // Length options with word counts
  const lengthOptions = [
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
  ]

  // Cultural context options for Indian market
  const culturalContextOptions = [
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
  ]

  // Industry focus options
  const industryOptions = [
    { id: 'technology', name: 'Technology' },
    { id: 'finance', name: 'Finance' },
    { id: 'healthcare', name: 'Healthcare' },
    { id: 'education', name: 'Education' },
    { id: 'manufacturing', name: 'Manufacturing' },
    { id: 'retail', name: 'Retail' },
    { id: 'government', name: 'Government' },
    { id: 'other', name: 'Other' }
  ]

  // Focus areas for cover letter emphasis
  const focusAreaOptions = [
    { id: 'technical-skills', label: 'Technical Expertise', icon: Zap },
    { id: 'leadership', label: 'Leadership Experience', icon: Users },
    { id: 'innovation', label: 'Innovation & Problem Solving', icon: Lightbulb },
    { id: 'teamwork', label: 'Team Collaboration', icon: Users },
    { id: 'achievements', label: 'Key Achievements', icon: Award },
    { id: 'growth', label: 'Career Growth', icon: TrendingUp },
    { id: 'cultural-fit', label: 'Cultural Alignment', icon: Globe },
    { id: 'passion', label: 'Industry Passion', icon: Star }
  ]

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      resetForm()
    }
  }, [isOpen])

  // Fix hydration issues by ensuring client-side rendering
  useEffect(() => {
    setMounted(true)
  }, [])

  // Track unsaved changes
  useEffect(() => {
    if (coverLetter && coverLetter !== originalCoverLetter) {
      setHasUnsavedChanges(true)
    } else {
      setHasUnsavedChanges(false)
    }
  }, [coverLetter, originalCoverLetter])

  const resetForm = useCallback(() => {
    try {
      setStep(1)
      setCoverLetter('')
      setOriginalCoverLetter('')
      setCurrentStep('')
      setIsGenerating(false)
      setIsSaving(false)
      setGenerationResult(null)
      setAiInsights(null)
      setHasUnsavedChanges(false)
      setHasError(false)
      setJobTitle('')
      setCompanyName('')
      setJobDescription('')
      setCompanyInfo('')
      setHiringManagerName('')
      setApplicationDeadline('')
      setJobLocation('')
      setSalaryRange('')
      setSelectedTone('professional')
      setSelectedLength('medium')
      setFocusAreas([])
      setCulturalContext('indian-corporate')
      setIndustryFocus('technology')
      setWordCount(0)
    } catch (error) {
      console.error('Error resetting form:', error)
      setHasError(true)
    }
  }, [])

  // Enhanced cover letter generation with AI services
  const generateCoverLetter = useCallback(async () => {
    // Validation
    if (!jobTitle.trim() || !companyName.trim()) {
      toast.error('📝 Please provide at least job title and company name for AI generation')
      return
    }

    // Check premium access - Allow for MVP testing
    try {
      const canAccess = authManager?.canAccessFeature ? 
        authManager.canAccessFeature('cover_letter_generation') : 
        true // MVP fallback
      
      if (!canAccess) {
        toast.error('🚀 AI Cover Letter Generation is a premium feature. Upgrade to access GPT-4 powered cover letters!')
        return
      }
    } catch (error) {
      console.warn('Auth check failed, proceeding with MVP mode:', error)
    }

    setIsGenerating(true)
    setCurrentStep('Initializing AI cover letter generation...')

    try {
      // Start performance monitoring if available
      if (performanceMonitor?.startMeasurement) {
        performanceMonitor.startMeasurement('ai-cover-letter-generation')
      }
      
      setCurrentStep('🤖 AI is analyzing job requirements...')
      
      // Prepare enhanced job information
      const jobInfo = {
        title: jobTitle,
        company: companyName,
        description: jobDescription,
        location: jobLocation,
        salaryRange: salaryRange,
        hiringManager: hiringManagerName,
        deadline: applicationDeadline
      }

      // Prepare company research data
      const companyData = {
        name: companyName,
        description: companyInfo,
        industry: industryFocus,
        location: jobLocation
      }

      setCurrentStep('✍️ Crafting personalized cover letter...')

      let result
      
      // Try AI service with fallback
      try {
        if (aiResumeServices?.generateCoverLetter) {
          result = await aiResumeServices.generateCoverLetter(
            resumeData,
            jobDescription || `Position: ${jobTitle} at ${companyName}`,
            companyData,
            jobTitle,
            {
              tone: selectedTone,
              length: selectedLength,
              focusAreas: focusAreas,
              culturalContext: culturalContext,
              includePersonalization: true,
              includeCompanyResearch: true,
              optimizeForATS: true
            }
          )
        } else {
          throw new Error('AI service not available')
        }
      } catch (aiError) {
        console.warn('AI service failed, using fallback:', aiError)
        // Generate fallback cover letter
        generateFallbackCoverLetter()
        return
      }

      if (!result?.success) {
        throw new Error('Cover letter generation failed. Please try again.')
      }

      setCurrentStep('🎨 Finalizing your cover letter...')

      // Enhanced result processing
      const enhancedResult = {
        ...result,
        source: 'ai',
        metadata: {
          jobTitle,
          companyName,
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
      
      // Generate AI insights
      setAiInsights({
        strengthsHighlighted: extractStrengthsFromCoverLetter(result.coverLetter, resumeData),
        keywordsUsed: extractKeywordsFromCoverLetter(result.coverLetter),
        toneAnalysis: analyzeTone(result.coverLetter, selectedTone),
        improvementSuggestions: generateImprovementSuggestions(result.coverLetter, jobDescription, companyName, focusAreas)
      })

      setStep(2) // Move to preview step

      // Track successful generation if possible
      try {
        if (authManager?.trackUsage) {
          await authManager.trackUsage('ai_cover_letter_generation', {
            jobTitle,
            companyName,
            tone: selectedTone,
            length: selectedLength,
            wordCount: result.wordCount,
            aiModel: result.model,
            processingTime: enhancedResult.metadata.processingTime,
            success: true
          })
        }
      } catch (trackError) {
        console.warn('Usage tracking failed:', trackError)
      }

      toast.success(`🎉 Cover letter generated! ${result.wordCount || 'Professional'} words of personalized content.`)

    } catch (error) {
      console.error('Cover Letter Generation Error:', error)
      toast.error(`🚨 ${error.message || 'Failed to generate cover letter. Falling back to basic template.'}`)
      generateFallbackCoverLetter()
      
      if (performanceMonitor?.endMeasurement) {
        performanceMonitor.endMeasurement('ai-cover-letter-generation')
      }
    } finally {
      setIsGenerating(false)
      setCurrentStep('')
    }
  }, [jobTitle, companyName, selectedTone, selectedLength, resumeData, jobDescription, companyInfo, hiringManagerName, focusAreas, culturalContext, industryFocus])

  // Copy to clipboard functionality
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(coverLetter)
      toast.success('📋 Cover letter copied to clipboard!')
    } catch (error) {
      console.error('Copy failed:', error)
      toast.error('Failed to copy to clipboard')
    }
  }

  // Download as text file
  const downloadCoverLetter = () => {
    try {
      const element = document.createElement('a')
      const file = new Blob([coverLetter], { type: 'text/plain' })
      element.href = URL.createObjectURL(file)
      element.download = `Cover_Letter_${jobTitle.replace(/\s+/g, '_')}_${companyName.replace(/\s+/g, '_')}.txt`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
      toast.success('📥 Cover letter downloaded!')
    } catch (error) {
      console.error('Download failed:', error)
      toast.error('Failed to download cover letter')
    }
  }

  // Save cover letter
  const saveCoverLetter = async () => {
    if (!coverLetter.trim()) {
      toast.error('No cover letter to save')
      return
    }

    setIsSaving(true)

    try {
      const coverLetterData = {
        content: coverLetter,
        jobTitle,
        companyName,
        metadata: generationResult?.metadata,
        aiInsights,
        createdAt: new Date().toISOString()
      }

      if (onSave) {
        await onSave(coverLetterData)
      } else {
        // Fallback - save to localStorage
        const savedLetters = JSON.parse(localStorage.getItem('savedCoverLetters') || '[]')
        savedLetters.push(coverLetterData)
        localStorage.setItem('savedCoverLetters', JSON.stringify(savedLetters))
      }

      setHasUnsavedChanges(false)
      toast.success('💾 Cover letter saved successfully!')

    } catch (error) {
      console.error('Save error:', error)
      toast.error('Failed to save cover letter')
    } finally {
      setIsSaving(false)
    }
  }

  // Toggle focus area selection
  const toggleFocusArea = useCallback((areaId) => {
    setFocusAreas(prev => 
      prev.includes(areaId) 
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId]
    )
  }, [])

  // Handle cover letter content changes with debouncing
  const handleCoverLetterChange = useCallback((value) => {
    setCoverLetter(value)
    const newWordCount = value.split(' ').filter(word => word.trim()).length
    setWordCount(newWordCount)
    setHasUnsavedChanges(true)
  }, [])

  // Fallback cover letter generation
  const generateFallbackCoverLetter = useCallback(() => {
    try {
      const personalName = resumeData?.personal?.name || userProfile?.full_name || userProfile?.name || 'Your Name'
      const managerName = hiringManagerName || 'Hiring Manager'
      
      const fallbackTemplate = `Dear ${managerName},

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With my background in ${resumeData?.personal?.summary ? resumeData.personal.summary.split('.')[0] : 'relevant experience'}, I am excited about the opportunity to contribute to your team.

${resumeData?.experience?.length > 0 ? 
  `In my previous role at ${resumeData.experience[0].company || 'my previous company'}, I ${resumeData.experience[0].description?.split('.')[0] || 'gained valuable experience'}.` : 
  'My experience has prepared me well for this role.'
} This experience has equipped me with the skills necessary to excel in the ${jobTitle} position.

I am particularly drawn to ${companyName} because of ${companyInfo || 'your company\'s reputation and values'}. I believe my skills in ${resumeData?.skills?.programming?.join(', ') || resumeData?.skills?.technical?.join(', ') || 'relevant technologies'} align well with your requirements.

Thank you for considering my application. I look forward to discussing how I can contribute to ${companyName}'s continued success.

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
      console.error('Fallback generation failed:', error)
      toast.error('Failed to generate cover letter template')
    }
  }, [jobTitle, companyName, hiringManagerName, companyInfo, resumeData, userProfile])

  // Handle close with unsaved changes warning
  const handleClose = useCallback(() => {
    if (hasUnsavedChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to close?')) {
        onClose()
      }
    } else {
      onClose()
    }
  }, [hasUnsavedChanges, onClose])

  // Production-ready validation
  const validateInputs = useCallback(() => {
    const errors = []
    
    if (!jobTitle?.trim()) errors.push('Job title is required')
    if (!companyName?.trim()) errors.push('Company name is required')
    
    return errors
  }, [jobTitle, companyName])

  // Enhanced error handling with retry logic
  const handleGenerateWithRetry = useCallback(async (retryCount = 0) => {
    const MAX_RETRIES = 2
    
    try {
      const validationErrors = validateInputs()
      if (validationErrors.length > 0) {
        toast.error(`Validation failed: ${validationErrors.join(', ')}`)
        return
      }
      
      await generateCoverLetter()
    } catch (error) {
      console.error(`Generation attempt ${retryCount + 1} failed:`, error)
      
      if (retryCount < MAX_RETRIES) {
        toast.error(`Generation failed, retrying... (${retryCount + 1}/${MAX_RETRIES})`)
        setTimeout(() => handleGenerateWithRetry(retryCount + 1), 1000)
      } else {
        toast.error('All generation attempts failed. Using fallback template.')
        generateFallbackCoverLetter()
      }
    }
  }, [validateInputs, generateCoverLetter, generateFallbackCoverLetter])

  // Early returns for error states
  if (!mounted) return null
  if (!isOpen) return null

  // Error boundary fallback
  if (hasError) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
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
              >
                Try Again
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                className="px-4 py-2"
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
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[95vh] flex flex-col"
          >
            {/* Enhanced Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-xl backdrop-blur-sm">
                    <Wand2 className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white">AI Cover Letter Generator</h2>
                    <p className="text-indigo-100 flex items-center space-x-2">
                      <Brain className="w-4 h-4" />
                      <span>Powered by GPT-4 for Indian job market</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="text-white hover:text-gray-200 p-2 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {/* Step 1: Input Form */}
              {step === 1 && (
                <div className="p-8 space-y-8">
                  <div className="text-center space-y-3">
                    <h3 className="text-2xl font-bold text-gray-800">Create Your Perfect Cover Letter</h3>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                      Provide job details and preferences to generate a personalized, ATS-optimized cover letter
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column - Job Details */}
                    <div className="space-y-6">
                      <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                          <Briefcase className="w-5 h-5 mr-2 text-blue-600" />
                          Job Details
                        </h4>
                        
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Location
                              </label>
                              <input
                                type="text"
                                value={jobLocation}
                                onChange={(e) => setJobLocation(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Bangalore, Mumbai"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Hiring Manager
                              </label>
                              <input
                                type="text"
                                value={hiringManagerName}
                                onChange={(e) => setHiringManagerName(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., Mr. Sharma"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Salary Range
                              </label>
                              <input
                                type="text"
                                value={salaryRange}
                                onChange={(e) => setSalaryRange(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., 10-15 LPA"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Application Deadline
                              </label>
                              <input
                                type="date"
                                value={applicationDeadline}
                                onChange={(e) => setApplicationDeadline(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Job Description
                            </label>
                            <textarea
                              value={jobDescription}
                              onChange={(e) => setJobDescription(e.target.value)}
                              rows={4}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                              placeholder="Paste key requirements and responsibilities..."
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Company Information
                            </label>
                            <textarea
                              value={companyInfo}
                              onChange={(e) => setCompanyInfo(e.target.value)}
                              rows={3}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                              placeholder="What do you know about this company? Their values, mission, recent news..."
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - AI Preferences */}
                    <div className="space-y-6">
                      {/* Tone Selection */}
                      <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                          <Palette className="w-5 h-5 mr-2 text-purple-600" />
                          Writing Style
                        </h4>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Select Tone
                            </label>
                            <div className="grid grid-cols-1 gap-3">
                              {toneOptions.map((tone) => {
                                const IconComponent = tone.icon
                                return (
                                  <div
                                    key={tone.id}
                                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all shadow-sm ${
                                      selectedTone === tone.id
                                        ? 'border-purple-500 bg-purple-50'
                                        : 'border-gray-200 hover:border-purple-300'
                                    }`}
                                    onClick={() => setSelectedTone(tone.id)}
                                  >
                                    <div className="flex items-start space-x-3">
                                      <IconComponent className={`w-5 h-5 mt-1 ${
                                        selectedTone === tone.id ? 'text-purple-600' : 'text-gray-500'
                                      }`} />
                                      <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                          <h5 className="font-medium text-gray-800">{tone.name}</h5>
                                          <input
                                            type="radio"
                                            checked={selectedTone === tone.id}
                                            onChange={() => setSelectedTone(tone.id)}
                                            className="text-purple-600 focus:ring-purple-500"
                                          />
                                        </div>
                                        <p className="text-sm text-gray-600 mt-1">{tone.description}</p>
                                        <p className="text-xs text-gray-500 mt-2 italic">"{tone.sample}"</p>
                                      </div>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>

                          {/* Length Selection */}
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
                                  >
                                    <IconComponent className={`w-6 h-6 mx-auto mb-2 ${
                                      selectedLength === length.id ? 'text-blue-600' : 'text-gray-500'
                                    }`} />
                                    <h5 className="font-medium text-gray-800 text-sm">{length.name}</h5>
                                    <p className="text-xs text-gray-500 mt-1">{length.wordRange}</p>
                                  </div>
                                )
                              })}
                            </div>
                          </div>

                          {/* Cultural Context */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Cultural Context
                            </label>
                            <select
                              value={culturalContext}
                              onChange={(e) => setCulturalContext(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              {culturalContextOptions.map((context) => (
                                <option key={context.id} value={context.id}>
                                  {context.name} - {context.description}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Industry Focus */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Industry Focus
                            </label>
                            <select
                              value={industryFocus}
                              onChange={(e) => setIndustryFocus(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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

                      {/* Focus Areas */}
                      <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                          <Target className="w-5 h-5 mr-2 text-green-600" />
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
                              >
                                <div className="flex items-center space-x-2">
                                  <IconComponent className={`w-4 h-4 ${
                                    isSelected ? 'text-green-600' : 'text-gray-500'
                                  }`} />
                                  <span className="text-sm font-medium">{area.label}</span>
                                  {isSelected && <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />}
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

                  {/* Generation Button */}
                  <div className="flex justify-center pt-6">
                    <Button
                      onClick={handleGenerateWithRetry}
                      disabled={!jobTitle.trim() || !companyName.trim() || isGenerating}
                      className={`px-12 py-4 text-lg font-semibold rounded-xl transition-all duration-300 flex items-center space-x-3 ${
                        jobTitle.trim() && companyName.trim() && !isGenerating
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span>{currentStep || 'Generating with AI...'}</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-6 h-6" />
                          <span>Generate Cover Letter</span>
                          <Sparkles className="w-6 h-6" />
                        </>
                      )}
                    </Button>
                  </div>

                  {/* AI Processing Status */}
                  {isGenerating && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6 max-w-md mx-auto shadow-sm">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        <div className="flex-1">
                          <p className="font-medium text-indigo-800">AI Generation in Progress</p>
                          <p className="text-sm text-indigo-600 mt-1">{currentStep}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 2: Cover Letter Preview & Edit */}
              {step === 2 && (
                <div className="p-8 space-y-8">
                  <div className="text-center space-y-3">
                    <div className="flex items-center justify-center space-x-2">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                      <h3 className="text-2xl font-bold text-gray-800">Cover Letter Generated!</h3>
                    </div>
                    <p className="text-gray-600">
                      Review and customize your AI-generated cover letter
                    </p>
                  </div>

                  {/* Generation Stats */}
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
                    {/* Cover Letter Editor */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-semibold text-gray-800">Your Cover Letter</h4>
                        <div className="flex space-x-2">
                          <Button
                            onClick={copyToClipboard}
                            variant="outline"
                            className="flex items-center space-x-2"
                            size="sm"
                          >
                            <Copy className="w-4 h-4" />
                            <span>Copy</span>
                          </Button>
                          <Button
                            onClick={downloadCoverLetter}
                            variant="outline"
                            className="flex items-center space-x-2"
                            size="sm"
                          >
                            <Download className="w-4 h-4" />
                            <span>Download</span>
                          </Button>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <textarea
                          ref={textareaRef}
                          value={coverLetter}
                          onChange={(e) => handleCoverLetterChange(e.target.value)}
                          className="w-full h-96 px-4 py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none font-serif text-base leading-relaxed shadow-inner"
                          placeholder="Your AI-generated cover letter will appear here..."
                        />
                        <div className="absolute bottom-3 right-3 bg-white bg-opacity-90 px-2 py-1 rounded text-xs text-gray-500 shadow">
                          {wordCount} words
                        </div>
                      </div>
                    </div>

                    {/* AI Insights Panel */}
                    <div className="space-y-6">
                      {aiInsights && (
                        <>
                          {/* Strengths Highlighted */}
                          {aiInsights.strengthsHighlighted && aiInsights.strengthsHighlighted.length > 0 && (
                            <div className="bg-white border-2 border-green-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-green-800 mb-3 flex items-center">
                                <Star className="w-4 h-4 mr-2" />
                                Strengths Highlighted
                              </h5>
                              <ul className="space-y-1">
                                {aiInsights.strengthsHighlighted.map((strength, index) => (
                                  <li key={index} className="flex items-start space-x-2 text-sm">
                                    <CheckCircle className="w-3 h-3 text-green-500 mt-1 flex-shrink-0" />
                                    <span className="text-gray-700">{strength}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Keywords Used */}
                          {aiInsights.keywordsUsed && aiInsights.keywordsUsed.length > 0 && (
                            <div className="bg-white border-2 border-blue-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-blue-800 mb-3 flex items-center">
                                <Target className="w-4 h-4 mr-2" />
                                Keywords Included
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {aiInsights.keywordsUsed.map((keyword, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium"
                                  >
                                    {keyword}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Tone Analysis */}
                          {aiInsights.toneAnalysis && (
                            <div className="bg-white border-2 border-purple-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-purple-800 mb-3 flex items-center">
                                <Palette className="w-4 h-4 mr-2" />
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

                          {/* Improvement Suggestions */}
                          {aiInsights.improvementSuggestions && aiInsights.improvementSuggestions.length > 0 && (
                            <div className="bg-white border-2 border-yellow-200 rounded-xl p-4 shadow-sm">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <Lightbulb className="w-4 h-4 mr-2" />
                                Suggestions
                              </h5>
                              <ul className="space-y-2">
                                {aiInsights.improvementSuggestions.map((suggestion, index) => (
                                  <li key={index} className="flex items-start space-x-2 text-sm">
                                    <Info className="w-3 h-3 text-yellow-500 mt-1 flex-shrink-0" />
                                    <span className="text-gray-700">{suggestion}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 pt-6">
                    <Button
                      onClick={saveCoverLetter}
                      disabled={isSaving}
                      className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 rounded-xl flex items-center space-x-2 shadow-md hover:shadow-lg"
                    >
                      {isSaving ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Save className="w-5 h-5" />
                      )}
                      <span>Save Cover Letter</span>
                    </Button>
                    
                    <div className="flex space-x-3">
                      <Button
                        onClick={() => setStep(1)}
                        variant="outline"
                        className="border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:border-blue-400 hover:text-blue-600 shadow-sm"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        New Letter
                      </Button>
                      
                      <Button
                        onClick={handleClose}
                        variant="outline"
                        className="border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:border-gray-400 shadow-sm"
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

export default CoverLetterModal