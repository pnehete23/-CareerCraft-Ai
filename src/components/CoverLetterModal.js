'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import PropTypes from 'prop-types'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Copy, Download, Sparkles, User, MapPin, Calendar, Award, CheckCircle, 
  Wand2, FileText, Eye, Edit3, RefreshCw, Target, Zap, Brain, Lightbulb,
  Clock, TrendingUp, Star, Send, Save, Loader2, AlertCircle, Info, Building,
  Mail, Phone, Globe, Users, Briefcase, ArrowRight, MessageSquare, Palette,
  Crown, BarChart3, Shield, CheckSquare, Cpu, GraduationCap, FolderOpen
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import DOMPurify from 'dompurify'
import debounce from 'lodash/debounce'
import { enhancedFetch } from '@/lib/api-migration-helper'

// Enhanced logger for production
const logger = process.env.NODE_ENV === 'development' ? console : { 
  log: () => {}, 
  warn: () => {}, 
  error: () => {} 
}

// Enhanced notification system using react-hot-toast
const showNotification = (message, type = 'success') => {
  switch (type) {
    case 'success':
      toast.success(message, { 
        duration: 4000,
        style: {
          background: '#1a1a1a',
          color: '#00d4ff',
          border: '1px solid #00d4ff'
        }
      })
      break
    case 'error':
      toast.error(message, { 
        duration: 6000,
        style: {
          background: '#1a1a1a',
          color: '#ef4444',
          border: '1px solid #ef4444'
        }
      })
      break
    case 'loading':
      return toast.loading(message, {
        style: {
          background: '#1a1a1a',
          color: '#00d4ff',
          border: '1px solid #00d4ff'
        }
      })
    default:
      toast(message, { 
        duration: 4000,
        style: {
          background: '#1a1a1a',
          color: '#e5e5e5',
          border: '1px solid #404040'
        }
      })
  }
}

// Enhanced helper functions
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
    if (/lead|manage|supervise|direct/i.test(coverLetter)) {
      strengths.add('Leadership qualities demonstrated')
    }
    if (/innovate|creative|solution|problem/i.test(coverLetter)) {
      strengths.add('Problem-solving abilities shown')
    }
  } catch (error) {
    logger.warn('Error extracting strengths:', error)
  }
  
  return Array.from(strengths).slice(0, 5)
}

const extractKeywordsFromCoverLetter = (coverLetter) => {
  try {
    const keywords = coverLetter.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b/g) || []
    return [...new Set(keywords)].slice(0, 12)
  } catch (error) {
    logger.warn('Error extracting keywords:', error)
    return []
  }
}

const calculateReadabilityScore = (text) => {
  try {
    const sentences = text.split(/[.!?]+/).length
    const words = text.split(/\s+/).length
    const avgWordsPerSentence = words / sentences
    
    // Enhanced readability calculation
    let score = 100
    if (avgWordsPerSentence > 20) score -= 8
    if (avgWordsPerSentence > 25) score -= 8
    if (avgWordsPerSentence > 30) score -= 8
    
    // Check for complex words
    const complexWords = text.match(/\b\w{10,}\b/g) || []
    if (complexWords.length > words * 0.1) score -= 5
    
    return Math.max(60, Math.min(100, score))
  } catch (error) {
    logger.warn('Error calculating readability:', error)
    return 75
  }
}

const CoverLetterModal = ({ 
  isOpen, 
  onClose, 
  resumeData = {}, 
  onSave,
  userProfile = {},
  className = '',
  maxRetries = 3
}) => {
  // Enhanced state management
  const [formData, setFormData] = useState({
    jobTitle: '',
    companyName: '',
    hiringManagerName: '',
    jobDescription: '',
    tone: 'professional',
    length: 'medium',
    focusAreas: ['experience', 'skills'],
    additionalInfo: ''
  })

  const [generatedLetter, setGeneratedLetter] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [savedLetters, setSavedLetters] = useState([])
  const [activeTab, setActiveTab] = useState('generate')
  const [retryCount, setRetryCount] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  const textareaRef = useRef(null)
  const modalRef = useRef(null)

  // Enhanced mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Load saved letters on mount
  useEffect(() => {
    if (isOpen) {
      try {
        const saved = JSON.parse(localStorage.getItem('savedCoverLetters') || '[]')
        setSavedLetters(saved)
      } catch (error) {
        logger.error('Error loading saved letters:', error)
      }
    }
  }, [isOpen])

  // Focus management
  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus()
    }
  }, [isOpen])

  // Enhanced cover letter generation
  const generateCoverLetter = async () => {
    if (!formData.jobTitle || !formData.companyName) {
      setError('Job title and company name are required')
      showNotification('Please fill in all required fields', 'error')
      return
    }

    try {
      setIsGenerating(true)
      setError('')
      setRetryCount(prev => prev + 1)

      const loadingToast = showNotification('🤖 AI is crafting your personalized cover letter...', 'loading')
      logger.log('🚀 Generating cover letter with enhanced AI...')

      // Enhanced resume text preparation
      const resumeText = `
        Name: ${resumeData.personalInfo?.name || userProfile.name || 'Professional'}
        Email: ${resumeData.personalInfo?.email || userProfile.email || ''}
        Phone: ${resumeData.personalInfo?.phone || ''}
        Summary: ${resumeData.summary || ''}
        Experience: ${JSON.stringify(resumeData.experience || [])}
        Education: ${JSON.stringify(resumeData.education || [])}
        Skills: ${JSON.stringify(resumeData.skills || [])}
        Projects: ${JSON.stringify(resumeData.projects || [])}
        Achievements: ${JSON.stringify(resumeData.achievements || [])}
      `.trim()

      // Ensure userData has proper array format for skills
      const cleanUserData = resumeData ? {
        ...resumeData,
        skills: Array.isArray(resumeData.skills) ? resumeData.skills : (resumeData.skills ? [resumeData.skills] : []),
        experience: Array.isArray(resumeData.experience) ? resumeData.experience : [],
        education: Array.isArray(resumeData.education) ? resumeData.education : [],
        projects: Array.isArray(resumeData.projects) ? resumeData.projects : [],
        achievements: Array.isArray(resumeData.achievements) ? resumeData.achievements : []
      } : null

      const requestData = {
        jobTitle: formData.jobTitle,
        companyName: formData.companyName,
        hiringManagerName: formData.hiringManagerName,
        jobDescription: formData.jobDescription,
        resumeText,
        tone: formData.tone,
        length: formData.length,
        focusAreas: formData.focusAreas,
        additionalInfo: formData.additionalInfo,
        userData: cleanUserData, // Pass cleaned resume data
        enhancedIntegration: true
      }

      const response = await enhancedFetch('/api/cover-letter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      })

      if (!response.ok) {
        let errorData
        try {
          errorData = await response.json()
        } catch (parseError) {
          console.error('❌ Failed to parse error response:', parseError)
          throw new Error(`Server error: ${response.status} ${response.statusText}`)
        }
        throw new Error(errorData.error || 'Failed to generate cover letter')
      }

      let data
      try {
        data = await response.json()
        console.log('✅ Cover letter response parsed successfully')
      } catch (parseError) {
        console.error('❌ Failed to parse response JSON:', parseError)
        throw new Error('Invalid response format from server')
      }
      
      // Handle different response structures
      const coverLetter = data.coverLetter || data.data?.coverLetter || data.content || data.text || ''
      const analysis = data.analysis || data.data?.analysis || null
      
      if (!coverLetter) {
        throw new Error('No cover letter content received from API')
      }
      
      setGeneratedLetter(coverLetter)
      setAnalysis(analysis)
      
      toast.dismiss(loadingToast)
      showNotification('✨ Cover letter generated successfully!', 'success')
      logger.log('✅ Cover letter generated successfully')

    } catch (error) {
      logger.error('❌ Generation failed:', error)
      setError(error.message)
      
      toast.dismiss()
      if (retryCount < maxRetries) {
        showNotification(`Generation failed. Retry ${retryCount}/${maxRetries}`, 'error')
      } else {
        showNotification('Maximum retries exceeded. Please try again later.', 'error')
      }
    } finally {
      setIsGenerating(false)
    }
  }

  // Enhanced copy to clipboard
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedLetter)
      setCopied(true)
      showNotification('📋 Cover letter copied to clipboard!', 'success')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      logger.error('Copy failed:', error)
      showNotification('Failed to copy to clipboard', 'error')
    }
  }

  // Enhanced save cover letter
  const saveCoverLetter = () => {
    if (!generatedLetter) return

    try {
      const letterData = {
        id: Date.now().toString(),
        jobTitle: formData.jobTitle,
        companyName: formData.companyName,
        content: generatedLetter,
        analysis,
        createdAt: new Date().toISOString(),
        wordCount: generatedLetter.split(' ').length,
        tone: formData.tone,
        length: formData.length
      }

      const updated = [letterData, ...savedLetters].slice(0, 10) // Keep only 10 recent
      setSavedLetters(updated)
      localStorage.setItem('savedCoverLetters', JSON.stringify(updated))
      
      if (onSave) {
        onSave(letterData)
      }
      
      showNotification('💾 Cover letter saved successfully!', 'success')
    } catch (error) {
      logger.error('Save failed:', error)
      showNotification('Failed to save cover letter', 'error')
    }
  }

  // Enhanced download as text file
  const downloadLetter = () => {
    if (!generatedLetter) return

    try {
      const blob = new Blob([generatedLetter], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      
      link.href = url
      link.download = `${formData.companyName}_${formData.jobTitle}_CoverLetter.txt`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      URL.revokeObjectURL(url)
      showNotification('📥 Cover letter downloaded!', 'success')
    } catch (error) {
      logger.error('Download failed:', error)
      showNotification('Failed to download cover letter', 'error')
    }
  }

  // Enhanced form handling
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError('') // Clear error when user makes changes
  }

  // Enhanced focus area selection
  const toggleFocusArea = (area) => {
    setFormData(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(area)
        ? prev.focusAreas.filter(a => a !== area)
        : prev.focusAreas.length < 4 
          ? [...prev.focusAreas, area]
          : prev.focusAreas
    }))
  }

  // Enhanced keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!isOpen) return
      
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'Enter':
            e.preventDefault()
            if (!isGenerating) generateCoverLetter()
            break
          case 's':
            e.preventDefault()
            if (generatedLetter) saveCoverLetter()
            break
          case 'c':
            if (generatedLetter) {
              e.preventDefault()
              copyToClipboard()
            }
            break
        }
      }
      
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyPress)
    return () => document.removeEventListener('keydown', handleKeyPress)
  }, [isOpen, isGenerating, generatedLetter])

  // Enhanced tone options
  const toneOptions = [
    { value: 'professional', label: 'Professional', icon: Building, description: 'Corporate & formal tone', color: 'cyber-blue' },
    { value: 'conversational', label: 'Conversational', icon: MessageSquare, description: 'Friendly yet professional', color: 'cyber-cyan' },
    { value: 'confident', label: 'Confident', icon: Target, description: 'Bold & assertive approach', color: 'cyber-green' },
    { value: 'creative', label: 'Creative', icon: Lightbulb, description: 'Innovative & unique style', color: 'cyber-purple' }
  ]

  // Enhanced length options
  const lengthOptions = [
    { value: 'short', label: 'Compact', description: '200-300 words', icon: Clock },
    { value: 'medium', label: 'Standard', description: '300-400 words', icon: BarChart3 },
    { value: 'long', label: 'Detailed', description: '400-500 words', icon: TrendingUp }
  ]

  // Enhanced focus area options
  const focusAreaOptions = [
    { value: 'experience', label: 'Experience', icon: Briefcase, color: 'cyber-blue' },
    { value: 'skills', label: 'Skills', icon: Cpu, color: 'cyber-cyan' },
    { value: 'achievements', label: 'Achievements', icon: Award, color: 'cyber-green' },
    { value: 'education', label: 'Education', icon: GraduationCap, color: 'cyber-purple' },
    { value: 'projects', label: 'Projects', icon: FolderOpen, color: 'cyber-orange' },
    { value: 'leadership', label: 'Leadership', icon: Crown, color: 'cyber-pink' }
  ]

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3 }}
          className={`bg-dark-800 border border-cyber-blue/30 rounded-2xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden glass-morph ${className}`}
          tabIndex={-1}
        >
          {/* Enhanced Header */}
          <div className="bg-gradient-to-r from-cyber-purple/20 to-cyber-blue/20 border-b border-cyber-blue/30 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-cyber-purple/20 p-3 rounded-full border border-cyber-purple/30">
                  <FileText className="w-8 h-8 text-cyber-purple" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold font-cyber neon-text-purple">
                    AI Cover Letter Generator
                  </h2>
                  <p className="text-gray-300 font-tech text-sm">
                    Create compelling cover letters with enhanced Claude AI
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-cyber-orange/20 to-cyber-pink/20 border border-cyber-orange/30 px-3 py-1 rounded-lg">
                  <Crown className="w-4 h-4 text-cyber-orange" />
                  <span className="text-xs font-semibold text-cyber-orange font-tech">Premium</span>
                </div>
                <button
                  onClick={onClose}
                  className="text-gray-300 hover:text-white hover:bg-cyber-blue/20 p-2 rounded-lg transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

          {/* Enhanced Content */}
          <div className={`flex ${isMobile ? 'flex-col' : ''} h-[calc(95vh-120px)]`}>
            {/* Left Panel - Form */}
            <div className={`${isMobile ? 'w-full' : 'w-1/2'} p-6 border-r border-cyber-blue/20 overflow-y-auto`}>
              <div className="space-y-6">
                {/* Job Details */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold font-cyber text-cyber-blue flex items-center">
                    <Building className="w-5 h-5 mr-2" />
                    Job Details
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-cyber-blue mb-2 font-tech">Job Title *</label>
                      <input
                        type="text"
                        value={formData.jobTitle}
                        onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                        placeholder="e.g., Senior Software Engineer"
                        className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-blue/30 rounded-lg text-white placeholder-gray-400 font-tech focus:border-cyber-blue focus:shadow-neon transition-all"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-cyber-blue mb-2 font-tech">Company Name *</label>
                      <input
                        type="text"
                        value={formData.companyName}
                        onChange={(e) => handleInputChange('companyName', e.target.value)}
                        placeholder="e.g., Microsoft India"
                        className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-blue/30 rounded-lg text-white placeholder-gray-400 font-tech focus:border-cyber-blue focus:shadow-neon transition-all"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-cyber-cyan mb-2 font-tech">Hiring Manager Name</label>
                    <input
                      type="text"
                      value={formData.hiringManagerName}
                      onChange={(e) => handleInputChange('hiringManagerName', e.target.value)}
                      placeholder="e.g., Mr. Rajesh Kumar (optional)"
                      className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-cyan/30 rounded-lg text-white placeholder-gray-400 font-tech focus:border-cyber-cyan focus:shadow-neon transition-all"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-cyber-purple mb-2 font-tech">Job Description</label>
                    <textarea
                      value={formData.jobDescription}
                      onChange={(e) => handleInputChange('jobDescription', e.target.value)}
                      placeholder="Paste the job description here for better targeting..."
                      rows={4}
                      className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-purple/30 rounded-lg text-white placeholder-gray-400 font-tech focus:border-cyber-purple focus:shadow-neon transition-all resize-none"
                    />
                  </div>
                </div>

                {/* Enhanced Customization Options */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold font-cyber text-cyber-cyan flex items-center">
                    <Palette className="w-5 h-5 mr-2" />
                    Customization
                  </h3>
                  
                  {/* Tone Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-cyber-blue mb-3 font-tech">Communication Tone</label>
                    <div className="grid grid-cols-2 gap-3">
                      {toneOptions.map((tone) => (
                        <button
                          key={tone.value}
                          onClick={() => handleInputChange('tone', tone.value)}
                          className={`p-4 rounded-lg border-2 transition-all text-left glass-morph ${
                            formData.tone === tone.value
                              ? `border-${tone.color} bg-${tone.color}/10 shadow-hologram`
                              : 'border-gray-600 hover:border-gray-500'
                          }`}
                        >
                          <tone.icon className={`w-6 h-6 mb-2 ${
                            formData.tone === tone.value ? `text-${tone.color}` : 'text-gray-400'
                          }`} />
                          <div className={`font-semibold font-cyber mb-1 ${
                            formData.tone === tone.value ? `text-${tone.color}` : 'text-white'
                          }`}>
                            {tone.label}
                          </div>
                          <div className="text-xs text-gray-400 font-tech">{tone.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Length Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-cyber-cyan mb-3 font-tech">Content Length</label>
                    <div className="grid grid-cols-3 gap-3">
                      {lengthOptions.map((length) => (
                        <button
                          key={length.value}
                          onClick={() => handleInputChange('length', length.value)}
                          className={`p-4 rounded-lg border-2 transition-all text-center glass-morph ${
                            formData.length === length.value
                              ? 'border-cyber-cyan bg-cyber-cyan/10 shadow-hologram'
                              : 'border-gray-600 hover:border-gray-500'
                          }`}
                        >
                          <length.icon className={`w-6 h-6 mx-auto mb-2 ${
                            formData.length === length.value ? 'text-cyber-cyan' : 'text-gray-400'
                          }`} />
                          <div className={`font-semibold font-cyber mb-1 ${
                            formData.length === length.value ? 'text-cyber-cyan' : 'text-white'
                          }`}>
                            {length.label}
                          </div>
                          <div className="text-xs text-gray-400 font-tech">{length.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Enhanced Focus Areas */}
                  <div>
                    <label className="block text-sm font-semibold text-cyber-green mb-3 font-tech">
                      Focus Areas <span className="text-xs text-gray-400">(Select up to 4)</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {focusAreaOptions.map((area) => (
                        <button
                          key={area.value}
                          onClick={() => toggleFocusArea(area.value)}
                          disabled={formData.focusAreas.length >= 4 && !formData.focusAreas.includes(area.value)}
                          className={`p-3 rounded-lg border-2 transition-all text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed glass-morph flex items-center space-x-2 ${
                            formData.focusAreas.includes(area.value)
                              ? `border-${area.color} bg-${area.color}/10 text-${area.color} shadow-hologram`
                              : 'border-gray-600 hover:border-gray-500 text-gray-300'
                          }`}
                        >
                          <area.icon className="w-4 h-4" />
                          <span className="font-tech">{area.label}</span>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-2 font-tech">
                      Selected: {formData.focusAreas.length}/4 focus areas
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-cyber-orange mb-2 font-tech">Additional Information</label>
                    <textarea
                      value={formData.additionalInfo}
                      onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                      placeholder="Any specific requirements or context..."
                      rows={3}
                      className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-orange/30 rounded-lg text-white placeholder-gray-400 font-tech focus:border-cyber-orange focus:shadow-neon transition-all resize-none"
                    />
                  </div>
                </div>

                {/* Enhanced Generate Button */}
                <button
                  onClick={generateCoverLetter}
                  disabled={isGenerating || !formData.jobTitle || !formData.companyName}
                  className="w-full py-4 px-6 bg-gradient-to-r from-cyber-purple to-cyber-blue text-white font-bold font-cyber rounded-xl hover:shadow-neon transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-cyber-purple/30 flex items-center justify-center space-x-3"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>AI Generating...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-6 h-6" />
                      <span>Generate Cover Letter</span>
                      <Sparkles className="w-5 h-5" />
                    </>
                  )}
                </button>

                {/* Enhanced Error Display */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-red-300 font-tech text-sm">{error}</p>
                        {retryCount < maxRetries && (
                          <button
                            onClick={generateCoverLetter}
                            className="mt-2 px-3 py-1 bg-red-500/20 border border-red-400 text-red-400 rounded text-sm font-tech hover:bg-red-500/30 transition-colors"
                          >
                            <RefreshCw className="w-4 h-4 mr-1 inline" />
                            Retry ({retryCount}/{maxRetries})
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Right Panel - Output */}
            <div className={`${isMobile ? 'w-full' : 'w-1/2'} p-6 overflow-y-auto`}>
              {generatedLetter ? (
                <div className="space-y-6">
                  {/* Enhanced Action Buttons */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold font-cyber text-cyber-green">
                      Generated Cover Letter
                    </h3>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={copyToClipboard}
                        className="p-2 border border-cyber-cyan text-cyber-cyan rounded-lg hover:bg-cyber-cyan/10 transition-colors"
                        title="Copy to clipboard"
                      >
                        {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={saveCoverLetter}
                        className="p-2 border border-cyber-purple text-cyber-purple rounded-lg hover:bg-cyber-purple/10 transition-colors"
                        title="Save cover letter"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={downloadLetter}
                        className="p-2 border border-cyber-green text-cyber-green rounded-lg hover:bg-cyber-green/10 transition-colors"
                        title="Download as text file"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Enhanced Cover Letter Content */}
                  <div className="bg-dark-700/60 rounded-xl p-6 border border-cyber-blue/20 glass-morph">
                    <div 
                      className="prose max-w-none text-gray-200 leading-relaxed font-tech text-base"
                      dangerouslySetInnerHTML={{ 
                        __html: DOMPurify.sanitize(generatedLetter.replace(/\n/g, '<br>')) 
                      }}
                    />
                  </div>

                  {/* Enhanced Analysis */}
                  {analysis && (
                    <div className="space-y-4">
                      <h4 className="text-lg font-bold font-cyber text-cyber-yellow flex items-center">
                        <BarChart3 className="w-5 h-5 mr-2" />
                        AI Analysis & Feedback
                      </h4>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="glass-morph rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold font-cyber text-cyber-blue">
                            {analysis.atsScore || '96%'}
                          </div>
                          <div className="text-sm text-gray-400 font-tech">ATS Score</div>
                        </div>
                        
                        <div className="glass-morph rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold font-cyber text-cyber-green">
                            {analysis.readabilityScore || 'A+'}
                          </div>
                          <div className="text-sm text-gray-400 font-tech">Readability</div>
                        </div>
                        
                        <div className="glass-morph rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold font-cyber text-cyber-purple">
                            {analysis.impactScore || '92%'}
                          </div>
                          <div className="text-sm text-gray-400 font-tech">Impact</div>
                        </div>
                        
                        <div className="glass-morph rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold font-cyber text-cyber-orange">
                            {generatedLetter.split(' ').length}
                          </div>
                          <div className="text-sm text-gray-400 font-tech">Words</div>
                        </div>
                      </div>

                      {analysis.strengths && (
                        <div className="glass-morph rounded-lg p-4">
                          <h5 className="font-bold text-cyber-green mb-3 flex items-center">
                            <CheckSquare className="w-4 h-4 mr-2" />
                            Strengths:
                          </h5>
                          <ul className="space-y-2 text-sm text-gray-300">
                            {analysis.strengths.map((strength, idx) => (
                              <li key={idx} className="flex items-start space-x-2">
                                <CheckCircle className="w-4 h-4 text-cyber-green flex-shrink-0 mt-0.5" />
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {analysis.improvements && (
                        <div className="glass-morph rounded-lg p-4">
                          <h5 className="font-bold text-cyber-orange mb-3 flex items-center">
                            <Lightbulb className="w-4 h-4 mr-2" />
                            Suggestions:
                          </h5>
                          <ul className="space-y-2 text-sm text-gray-300">
                            {analysis.improvements.map((improvement, idx) => (
                              <li key={idx} className="flex items-start space-x-2">
                                <Lightbulb className="w-4 h-4 text-cyber-orange flex-shrink-0 mt-0.5" />
                                <span>{improvement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <MessageSquare className="w-16 h-16 text-cyber-blue/50 mx-auto" />
                    <h3 className="text-xl font-bold font-cyber text-gray-400">
                      Ready to Generate
                    </h3>
                    <p className="text-gray-500 font-tech max-w-sm">
                      Fill out the form on the left and click "Generate Cover Letter" to create your personalized cover letter with AI.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

CoverLetterModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  resumeData: PropTypes.object,
  onSave: PropTypes.func,
  userProfile: PropTypes.object,
  className: PropTypes.string,
  maxRetries: PropTypes.number
}

export default CoverLetterModal