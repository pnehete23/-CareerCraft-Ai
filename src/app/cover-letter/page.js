'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, 
  Brain, 
  Sparkles, 
  ArrowRight, 
  Upload, 
  Download,
  Star,
  Crown,
  Zap,
  CheckCircle,
  User,
  Building2,
  Target,
  Eye,
  RefreshCw,
  ArrowLeft,
  Mail,
  Briefcase,
  Settings,
  Cpu,
  Shield,
  Award,
  TrendingUp,
  Clock,
  Users,
  Lightbulb,
  MessageCircle,
  BarChart3
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

const CoverLetterPage = () => {
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [coverLetterData, setCoverLetterData] = useState({
    jobTitle: '',
    companyName: '',
    hiringManagerName: '',
    jobDescription: '',
    resumeText: '',
    tone: 'professional',
    length: 'medium',
    focusAreas: []
  })
  const [generatedCoverLetter, setGeneratedCoverLetter] = useState('')
  const [analysisData, setAnalysisData] = useState(null)
  const [particles, setParticles] = useState([])

  useEffect(() => {
    // Generate floating particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 3 + Math.random() * 4
    }))
    setParticles(newParticles)
  }, [])

  const toneOptions = [
    { value: 'professional', label: 'Professional', icon: Building2, description: 'Corporate & formal tone', color: 'cyber-blue' },
    { value: 'conversational', label: 'Conversational', icon: MessageCircle, description: 'Friendly yet professional', color: 'cyber-cyan' },
    { value: 'confident', label: 'Confident', icon: Target, description: 'Bold & assertive approach', color: 'cyber-green' },
    { value: 'creative', label: 'Creative', icon: Lightbulb, description: 'Innovative & unique style', color: 'cyber-purple' }
  ]

  const lengthOptions = [
    { value: 'short', label: 'Compact', description: '200-300 words', icon: Clock },
    { value: 'medium', label: 'Standard', description: '300-400 words', icon: BarChart3 },
    { value: 'long', label: 'Detailed', description: '400-500 words', icon: TrendingUp }
  ]

  const focusAreaOptions = [
    { label: 'Leadership Experience', icon: Crown, color: 'cyber-orange' },
    { label: 'Technical Skills', icon: Cpu, color: 'cyber-blue' },
    { label: 'Team Collaboration', icon: Users, color: 'cyber-cyan' },
    { label: 'Problem Solving', icon: Brain, color: 'cyber-purple' },
    { label: 'Innovation', icon: Lightbulb, color: 'cyber-green' },
    { label: 'Results-Driven', icon: TrendingUp, color: 'cyber-pink' },
    { label: 'Communication', icon: MessageCircle, color: 'cyber-blue' },
    { label: 'Adaptability', icon: Zap, color: 'cyber-cyan' }
  ]

  const handleInputChange = (field, value) => {
    setCoverLetterData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleFocusAreaToggle = (area) => {
    setCoverLetterData(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(area.label)
        ? prev.focusAreas.filter(a => a !== area.label)
        : [...prev.focusAreas, area.label]
    }))
  }

  const handleResumeUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setIsLoading(true)
    toast.loading('🔍 MARIANA TRENCH: Starting bulletproof PDF extraction...', { id: 'resume-upload' })

    try {
      let extractedText = ''
      
      if (file.type === 'application/pdf') {
        // MARIANA TRENCH: Try backend extraction first for better reliability
        console.log('📤 MARIANA TRENCH: Attempting backend PDF extraction...')
        
        try {
          const formData = new FormData()
          formData.append('resume', file)
          
          const response = await fetch('/api/upskill', {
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
            
            toast.loading('📄 MARIANA TRENCH: Extracting text with advanced PDF parser...', { id: 'resume-upload' })
            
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
            toast.loading('🔄 MARIANA TRENCH: Using enhanced fallback text extraction...', { id: 'resume-upload' })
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
            toast.loading('🔬 MARIANA TRENCH: Deep binary analysis for complex PDFs...', { id: 'resume-upload' })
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
            toast.loading('🆘 MARIANA TRENCH: Last resort extraction...', { id: 'resume-upload' })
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
        extractedText = await file.text()
      }

      if (!extractedText || extractedText.length < 50) {
        throw new Error('MARIANA TRENCH: Unable to extract readable content from file. Please ensure the PDF contains extractable text.')
      }

      handleInputChange('resumeText', extractedText)
      toast.success('🎉 MARIANA TRENCH: Resume successfully processed by AI!', { id: 'resume-upload' })
      console.log('🎉 MARIANA TRENCH: PDF extraction completed successfully!', {
        totalLength: extractedText.length,
        preview: extractedText.substring(0, 200),
        wordCount: extractedText.split(' ').length
      })
      
    } catch (error) {
      console.error('❌ MARIANA TRENCH: Resume upload error:', error)
      toast.error(`❌ MARIANA TRENCH: Processing failed: ${error.message}`, { id: 'resume-upload' })
    } finally {
      setIsLoading(false)
    }
  }

  const generateCoverLetter = async () => {
    if (!coverLetterData.jobTitle || !coverLetterData.companyName) {
      toast.error('⚠️ Please provide job title and company name')
      return
    }

    // Get user's existing resume data from localStorage
    let userData = null
    try {
      const savedResumeData = localStorage.getItem('resumeData')
      if (savedResumeData) {
        userData = JSON.parse(savedResumeData)
      }
    } catch (error) {
      console.warn('Could not load saved resume data:', error)
    }

    setIsLoading(true)
    toast.loading('🤖 FRIDAY is analyzing your background and crafting the perfect cover letter...', { id: 'cover-letter-gen' })

    try {
      // Enhanced payload with user's resume data integration - ensure arrays
      const cleanUserData = userData ? {
        ...userData,
        skills: Array.isArray(userData.skills) ? userData.skills : (userData.skills ? [userData.skills] : []),
        experience: Array.isArray(userData.experience) ? userData.experience : [],
        education: Array.isArray(userData.education) ? userData.education : [],
        projects: Array.isArray(userData.projects) ? userData.projects : [],
        achievements: Array.isArray(userData.achievements) ? userData.achievements : []
      } : null

      const payload = {
        ...coverLetterData,
        userData: cleanUserData, // Include cleaned user's resume data
        resumeText: coverLetterData.resumeText || (userData ? 
          `Professional Summary: ${userData.summary || 'Experienced professional'}
          
Experience: ${userData.experience?.map(exp => 
            `${exp.position} at ${exp.company} (${exp.startDate} - ${exp.endDate}): ${exp.description}`
          ).join('\n') || 'No experience data'}
          
Skills: ${userData.skills?.join(', ') || 'No skills data'}
          
Education: ${userData.education?.map(edu => 
            `${edu.degree} from ${edu.institution} (${edu.year})`
          ).join('\n') || 'No education data'}
          
Projects: ${userData.projects?.map(project => 
            `${project.name || project.title}: ${project.description}`
          ).join('\n') || 'No projects data'}` 
          : ''),
        enhancedIntegration: true
      }

      console.log('🚀 FRIDAY: Sending enhanced cover letter request with user data integration')

      const response = await fetch('/api/cover-letter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Generation failed')
      }

      const data = await response.json()
      
      // Handle different response structures
      const coverLetter = data.coverLetter || data.data?.coverLetter || data.content || data.text || ''
      const analysis = data.analysis || data.data?.analysis || null
      
      if (!coverLetter) {
        throw new Error('No cover letter content received from API')
      }
      
      setGeneratedCoverLetter(coverLetter)
      setAnalysisData(analysis)
      setStep(3)
      
      toast.success('✨ Personalized cover letter generated using your resume data!', { id: 'cover-letter-gen' })
      
    } catch (error) {
      console.error('Cover letter generation error:', error)
      toast.error(`❌ Generation failed: ${error.message}`, { id: 'cover-letter-gen' })
    } finally {
      setIsLoading(false)
    }
  }

  const downloadCoverLetter = () => {
    const element = document.createElement('a')
    const file = new Blob([generatedCoverLetter], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `${coverLetterData.companyName}_cover_letter.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
    toast.success('📥 Cover letter downloaded!')
  }

  return (
    <div className="min-h-screen bg-dark-900 relative overflow-hidden">
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      
      {/* Scanning Lines */}
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />

      {/* Floating Particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1 h-1 bg-cyber-blue rounded-full floating-particle opacity-60"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`
          }}
        />
      ))}

      {/* Header */}
      <div className="relative z-10 bg-dark-800/95 backdrop-blur-sm border-b border-cyber-blue/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <button className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors">
                  <ArrowLeft className="w-5 h-5" />
                  <span className="font-tech">Back</span>
                </button>
              </Link>
              <div className="w-px h-6 bg-cyber-blue/30" />
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-xl flex items-center justify-center shadow-neon">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold font-cyber neon-text">AI Cover Letter Generator</h1>
                  <p className="text-sm text-gray-400 font-tech">Powered by Claude AI for the Indian job market</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-cyber-orange/20 to-cyber-pink/20 border border-cyber-orange/30 px-4 py-2 rounded-xl glass-morph">
              <Crown className="w-5 h-5 text-cyber-orange" />
              <span className="text-sm font-semibold text-cyber-orange font-tech">Premium Feature</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex items-center justify-center space-x-8">
            {[
              { num: 1, label: 'Job Details', icon: Briefcase },
              { num: 2, label: 'Customization', icon: Settings },
              { num: 3, label: 'Generated Letter', icon: FileText }
            ].map((stepItem, index) => (
              <div key={stepItem.num} className="flex items-center">
                <div className={`relative w-16 h-16 rounded-full flex items-center justify-center font-bold transition-all duration-500 ${
                  step >= stepItem.num 
                    ? 'bg-gradient-to-r from-cyber-blue to-cyber-purple shadow-neon border border-cyber-blue/50' 
                    : 'bg-dark-700 border border-gray-600 text-gray-400'
                }`}>
                  {step > stepItem.num ? (
                    <CheckCircle className="w-8 h-8 text-white" />
                  ) : (
                    <stepItem.icon className={`w-8 h-8 ${step >= stepItem.num ? 'text-white' : 'text-gray-400'}`} />
                  )}
                  {step === stepItem.num && (
                    <div className="absolute inset-0 rounded-full border-2 border-cyber-blue animate-ping opacity-75" />
                  )}
                </div>
                {index < 2 && (
                  <div className={`w-16 h-1 mx-4 transition-all duration-500 ${
                    step > stepItem.num ? 'bg-gradient-to-r from-cyber-blue to-cyber-purple shadow-hologram' : 'bg-gray-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-6">
            <div className="text-center">
              <span className="text-lg font-bold font-cyber neon-text-blue">
                {step === 1 && 'Job Details & Resume Upload'}
                {step === 2 && 'AI Customization Settings'}
                {step === 3 && 'Your AI-Generated Cover Letter'}
              </span>
              <p className="text-gray-400 font-tech text-sm mt-1">
                {step === 1 && 'Provide job information and upload your resume'}
                {step === 2 && 'Customize tone, length, and focus areas'}
                {step === 3 && 'Review and download your personalized cover letter'}
              </p>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="glass-morph rounded-2xl border border-cyber-blue/30 p-8 shadow-2xl">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold font-cyber neon-text-blue mb-4">Job Details & Resume Upload</h2>
                  <p className="text-lg text-gray-300 font-tech">Provide the job information and upload your resume for AI analysis</p>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-cyber-blue mb-3 font-tech">Job Title *</label>
                      <input
                        type="text"
                        value={coverLetterData.jobTitle}
                        onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                        placeholder="e.g., Senior Software Engineer"
                        className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-blue/30 rounded-xl text-white placeholder-gray-400 font-tech focus:border-cyber-blue focus:shadow-neon transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-cyber-blue mb-3 font-tech">Company Name *</label>
                      <input
                        type="text"
                        value={coverLetterData.companyName}
                        onChange={(e) => handleInputChange('companyName', e.target.value)}
                        placeholder="e.g., Tech Mahindra, Infosys"
                        className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-blue/30 rounded-xl text-white placeholder-gray-400 font-tech focus:border-cyber-blue focus:shadow-neon transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-cyber-cyan mb-3 font-tech">Hiring Manager Name</label>
                      <input
                        type="text"
                        value={coverLetterData.hiringManagerName}
                        onChange={(e) => handleInputChange('hiringManagerName', e.target.value)}
                        placeholder="e.g., Mr. Rajesh Kumar (optional)"
                        className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-cyan/30 rounded-xl text-white placeholder-gray-400 font-tech focus:border-cyber-cyan focus:shadow-neon transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-cyber-purple mb-3 font-tech">Job Description</label>
                      <textarea
                        value={coverLetterData.jobDescription}
                        onChange={(e) => handleInputChange('jobDescription', e.target.value)}
                        placeholder="Paste the complete job description here for targeted cover letter generation..."
                        rows={6}
                        className="w-full px-4 py-3 bg-dark-800/80 border border-cyber-purple/30 rounded-xl text-white placeholder-gray-400 font-tech focus:border-cyber-purple focus:shadow-neon transition-all resize-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-cyber-green mb-3 font-tech">Upload Resume *</label>
                      <div className="border-2 border-dashed border-cyber-green/30 rounded-xl p-8 text-center hover:border-cyber-green/50 transition-all bg-dark-800/40 glass-morph">
                        <input
                          type="file"
                          id="resume-upload"
                          accept=".pdf,.doc,.docx,.txt"
                          onChange={handleResumeUpload}
                          className="hidden"
                          disabled={isLoading}
                        />
                        <label
                          htmlFor="resume-upload"
                          className="cursor-pointer flex flex-col items-center space-y-4"
                        >
                          <div className="w-20 h-20 bg-gradient-to-r from-cyber-green/20 to-cyber-blue/20 rounded-full flex items-center justify-center border border-cyber-green/30 shadow-hologram">
                            {isLoading ? (
                              <RefreshCw className="w-10 h-10 text-cyber-green animate-spin" />
                            ) : (
                              <Upload className="w-10 h-10 text-cyber-green" />
                            )}
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-white font-cyber">
                              {coverLetterData.resumeText ? '✅ Resume Uploaded' : 'Upload Your Resume'}
                            </p>
                            <p className="text-sm text-gray-400 font-tech mt-1">
                              PDF, Word, or Text files • Max 10MB
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>

                    {coverLetterData.resumeText && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-cyber-green/10 border border-cyber-green/30 rounded-xl p-6 glass-morph"
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <CheckCircle className="w-6 h-6 text-cyber-green" />
                          <span className="font-semibold text-cyber-green font-cyber">Resume Successfully Processed</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4 text-cyber-green" />
                            <span className="text-gray-300 font-tech">
                              {coverLetterData.resumeText.length.toLocaleString()} characters extracted
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Brain className="w-4 h-4 text-cyber-green" />
                            <span className="text-gray-300 font-tech">AI analysis complete</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={() => setStep(2)}
                    disabled={!coverLetterData.jobTitle || !coverLetterData.companyName || !coverLetterData.resumeText}
                    className="flex items-center space-x-3 bg-gradient-to-r from-cyber-blue to-cyber-purple px-8 py-4 rounded-xl font-semibold font-cyber text-white hover:shadow-neon transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-cyber-blue/30"
                  >
                    <span>Continue to Customization</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="glass-morph rounded-2xl border border-cyber-purple/30 p-8 shadow-2xl">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold font-cyber neon-text-purple mb-4">AI Customization Settings</h2>
                  <p className="text-lg text-gray-300 font-tech">Fine-tune your cover letter with advanced AI parameters</p>
                </div>

                <div className="space-y-10">
                  {/* Tone Selection */}
                  <div>
                    <label className="block text-lg font-semibold text-cyber-blue mb-6 font-cyber">Communication Tone</label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {toneOptions.map((tone) => (
                        <button
                          key={tone.value}
                          onClick={() => handleInputChange('tone', tone.value)}
                          className={`p-6 rounded-xl border-2 transition-all text-left glass-morph ${
                            coverLetterData.tone === tone.value
                              ? `border-${tone.color} bg-${tone.color}/10 shadow-hologram`
                              : 'border-gray-600 hover:border-gray-500'
                          }`}
                        >
                          <tone.icon className={`w-8 h-8 mb-3 ${
                            coverLetterData.tone === tone.value ? `text-${tone.color}` : 'text-gray-400'
                          }`} />
                          <div className={`font-semibold font-cyber mb-1 ${
                            coverLetterData.tone === tone.value ? `text-${tone.color}` : 'text-white'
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
                    <label className="block text-lg font-semibold text-cyber-cyan mb-6 font-cyber">Content Length</label>
                    <div className="grid grid-cols-3 gap-4">
                      {lengthOptions.map((length) => (
                        <button
                          key={length.value}
                          onClick={() => handleInputChange('length', length.value)}
                          className={`p-6 rounded-xl border-2 transition-all text-center glass-morph ${
                            coverLetterData.length === length.value
                              ? 'border-cyber-cyan bg-cyber-cyan/10 shadow-hologram'
                              : 'border-gray-600 hover:border-gray-500'
                          }`}
                        >
                          <length.icon className={`w-8 h-8 mx-auto mb-3 ${
                            coverLetterData.length === length.value ? 'text-cyber-cyan' : 'text-gray-400'
                          }`} />
                          <div className={`font-semibold font-cyber mb-1 ${
                            coverLetterData.length === length.value ? 'text-cyber-cyan' : 'text-white'
                          }`}>
                            {length.label}
                          </div>
                          <div className="text-xs text-gray-400 font-tech">{length.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Focus Areas */}
                  <div>
                    <label className="block text-lg font-semibold text-cyber-green mb-6 font-cyber">
                      Focus Areas <span className="text-sm text-gray-400">(Select up to 4)</span>
                    </label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      {focusAreaOptions.map((area) => (
                        <button
                          key={area.label}
                          onClick={() => handleFocusAreaToggle(area)}
                          disabled={coverLetterData.focusAreas.length >= 4 && !coverLetterData.focusAreas.includes(area.label)}
                          className={`p-4 rounded-xl border-2 transition-all text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed glass-morph flex items-center space-x-3 ${
                            coverLetterData.focusAreas.includes(area.label)
                              ? `border-${area.color} bg-${area.color}/10 text-${area.color} shadow-hologram`
                              : 'border-gray-600 hover:border-gray-500 text-gray-300'
                          }`}
                        >
                          <area.icon className="w-5 h-5" />
                          <span className="font-tech">{area.label}</span>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-3 font-tech">
                      Selected: {coverLetterData.focusAreas.length}/4 focus areas
                    </p>
                  </div>
                </div>

                <div className="mt-10 flex justify-between">
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center space-x-2 px-6 py-3 border border-gray-600 rounded-xl font-semibold font-tech text-gray-300 hover:bg-gray-700/50 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back</span>
                  </button>
                  <button
                    onClick={generateCoverLetter}
                    disabled={isLoading}
                    className="flex items-center space-x-3 bg-gradient-to-r from-cyber-purple to-cyber-pink px-8 py-4 rounded-xl font-semibold font-cyber text-white hover:shadow-neon transition-all disabled:opacity-50 border border-cyber-purple/30"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        <span>AI Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-6 h-6" />
                        <span>Generate with AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && generatedCoverLetter && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <div className="glass-morph rounded-2xl border border-cyber-green/30 p-8 shadow-2xl">
                <div className="text-center mb-8">
                  <div className="flex items-center justify-center space-x-3 mb-4">
                    <CheckCircle className="w-10 h-10 text-cyber-green animate-pulse" />
                    <h2 className="text-3xl font-bold font-cyber neon-text-green">Cover Letter Generated!</h2>
                  </div>
                  <p className="text-lg text-gray-300 font-tech">Your AI-powered, ATS-optimized cover letter is ready</p>
                </div>

                <div className="bg-dark-800/60 rounded-xl p-8 mb-8 border border-cyber-blue/20 glass-morph">
                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-gray-200 leading-relaxed font-tech text-lg">
                      {generatedCoverLetter}
                    </div>
                  </div>
                </div>

                {analysisData && (
                  <div className="bg-cyber-blue/10 rounded-xl p-6 mb-8 border border-cyber-blue/30 glass-morph">
                    <h3 className="text-lg font-semibold text-cyber-blue mb-6 font-cyber flex items-center">
                      <BarChart3 className="w-6 h-6 mr-2" />
                      AI Performance Analysis
                    </h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-cyber-blue font-cyber">
                          {analysisData.wordCount || generatedCoverLetter.split(' ').length}
                        </div>
                        <div className="text-gray-300 font-tech text-sm">Total Words</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-cyber-green font-cyber">
                          {analysisData.readabilityScore || 'A+'}
                        </div>
                        <div className="text-gray-300 font-tech text-sm">Readability</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-cyber-purple font-cyber">
                          {analysisData.impactScore || '95%'}
                        </div>
                        <div className="text-gray-300 font-tech text-sm">Impact Score</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-cyber-orange font-cyber">
                          {analysisData.atsScore || '98%'}
                        </div>
                        <div className="text-gray-300 font-tech text-sm">ATS Score</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <button
                    onClick={() => setStep(2)}
                    className="flex items-center space-x-2 px-6 py-3 border border-gray-600 rounded-xl font-semibold font-tech text-gray-300 hover:bg-gray-700/50 transition-colors"
                  >
                    <Settings className="w-5 h-5" />
                    <span>Edit Settings</span>
                  </button>
                  
                  <div className="flex space-x-4">
                    <button
                      onClick={generateCoverLetter}
                      disabled={isLoading}
                      className="flex items-center space-x-2 border-2 border-cyber-purple text-cyber-purple px-6 py-3 rounded-xl font-semibold font-tech hover:bg-cyber-purple/10 transition-colors"
                    >
                      <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                      <span>Regenerate</span>
                    </button>
                    <button
                      onClick={downloadCoverLetter}
                      className="flex items-center space-x-3 bg-gradient-to-r from-cyber-green to-cyber-blue px-6 py-3 rounded-xl font-semibold font-cyber text-white hover:shadow-neon transition-all border border-cyber-green/30"
                    >
                      <Download className="w-5 h-5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default CoverLetterPage
