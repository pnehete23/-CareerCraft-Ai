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
  RefreshCw
} from 'lucide-react'
import { toast } from 'react-hot-toast'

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

  const toneOptions = [
    { value: 'professional', label: 'Professional', icon: Building2, description: 'Formal and business-focused' },
    { value: 'conversational', label: 'Conversational', icon: User, description: 'Friendly yet professional' },
    { value: 'confident', label: 'Confident', icon: Target, description: 'Bold and assertive' },
    { value: 'creative', label: 'Creative', icon: Sparkles, description: 'Innovative and unique' }
  ]

  const lengthOptions = [
    { value: 'short', label: 'Short', description: '200-300 words' },
    { value: 'medium', label: 'Medium', description: '300-400 words' },
    { value: 'long', label: 'Long', description: '400-500 words' }
  ]

  const focusAreaOptions = [
    'Leadership Experience',
    'Technical Skills',
    'Team Collaboration',
    'Problem Solving',
    'Innovation',
    'Results-Driven',
    'Communication',
    'Adaptability'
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
      focusAreas: prev.focusAreas.includes(area)
        ? prev.focusAreas.filter(a => a !== area)
        : [...prev.focusAreas, area]
    }))
  }

  const handleResumeUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setIsLoading(true)
    toast.loading('Extracting resume content...', { id: 'resume-upload' })

    try {
      let extractedText = ''
      
      if (file.type === 'application/pdf') {
        // PDF processing with enhanced extraction
        try {
          const pdfjs = await import('pdfjs-dist')
          const pdfjsLib = pdfjs.default || pdfjs
          
          // Set worker for pdfjs-dist v4.x
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js'
          
          const arrayBuffer = await file.arrayBuffer()
          const pdf = await pdfjsLib.getDocument(arrayBuffer).promise
          
          const textParts = []
          for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
            const page = await pdf.getPage(i)
            const textContent = await page.getTextContent()
            const pageText = textContent.items.map(item => item.str).join(' ')
            if (pageText.trim()) {
              textParts.push(pageText)
            }
          }
          
          extractedText = textParts.join('\n\n').trim()
        } catch (pdfError) {
          console.error('PDF processing error:', pdfError)
          throw new Error('Failed to process PDF. Please ensure it contains readable text.')
        }
      } else {
        extractedText = await file.text()
      }

      if (!extractedText || extractedText.length < 50) {
        throw new Error('Unable to extract readable text from the file')
      }

      handleInputChange('resumeText', extractedText)
      toast.success('Resume uploaded and processed successfully!', { id: 'resume-upload' })
      
    } catch (error) {
      console.error('Resume upload error:', error)
      toast.error(`Failed to process resume: ${error.message}`, { id: 'resume-upload' })
    } finally {
      setIsLoading(false)
    }
  }

  const generateCoverLetter = async () => {
    console.log('🔥 FRONTEND: Starting cover letter generation...')
    console.log('📝 FRONTEND: Cover letter data:', coverLetterData)
    
    if (!coverLetterData.jobTitle || !coverLetterData.companyName || !coverLetterData.resumeText) {
      console.error('❌ FRONTEND: Missing required fields')
      toast.error('Please fill in all required fields and upload your resume')
      return
    }

    setIsLoading(true)
    toast.loading('Generating your AI-powered cover letter...', { id: 'cover-letter-gen' })

    try {
      console.log('📤 FRONTEND: Sending request to /api/cover-letter...')
      const response = await fetch('/api/cover-letter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(coverLetterData)
      })

      console.log('📥 FRONTEND: Response status:', response.status)
      console.log('📥 FRONTEND: Response OK:', response.ok)

      if (!response.ok) {
        console.error('❌ FRONTEND: Response not OK, parsing error...')
        const errorData = await response.json()
        console.error('❌ FRONTEND: Error data:', errorData)
        throw new Error(errorData.error || 'Failed to generate cover letter')
      }

      console.log('✅ FRONTEND: Response OK, parsing data...')
      const data = await response.json()
      console.log('📄 FRONTEND: Received data:', data)
      
      setGeneratedCoverLetter(data.coverLetter)
      setAnalysisData(data.analysis)
      setStep(3)
      
      toast.success('Cover letter generated successfully!', { id: 'cover-letter-gen' })
      
    } catch (error) {
      console.error('❌ FRONTEND: Cover letter generation error:', error)
      console.error('❌ FRONTEND: Error message:', error.message)
      toast.error(`Generation failed: ${error.message}`, { id: 'cover-letter-gen' })
    } finally {
      setIsLoading(false)
    }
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
    toast.success('Cover letter downloaded!')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">AI Cover Letter Generator</h1>
                <p className="text-sm text-gray-600">Create compelling cover letters powered by GPT-4</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-amber-100 to-orange-100 px-4 py-2 rounded-full">
              <Crown className="w-5 h-5 text-amber-600" />
              <span className="text-sm font-semibold text-amber-700">Premium Feature</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex items-center justify-center space-x-8">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                  step >= stepNum 
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                    : 'bg-gray-200 text-gray-500'
                }`}>
                  {stepNum}
                </div>
                {stepNum < 3 && (
                  <div className={`w-16 h-1 mx-4 transition-all duration-300 ${
                    step > stepNum ? 'bg-gradient-to-r from-indigo-600 to-purple-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4">
            <span className="text-sm font-medium text-gray-600">
              {step === 1 && 'Job Details & Resume Upload'}
              {step === 2 && 'Customization & Preferences'}
              {step === 3 && 'Generated Cover Letter'}
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Job Details & Resume Upload</h2>
                  <p className="text-lg text-gray-600">Tell us about the position and upload your resume</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Job Title *</label>
                      <input
                        type="text"
                        value={coverLetterData.jobTitle}
                        onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                        placeholder="e.g., Senior Software Engineer"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name *</label>
                      <input
                        type="text"
                        value={coverLetterData.companyName}
                        onChange={(e) => handleInputChange('companyName', e.target.value)}
                        placeholder="e.g., Google India"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Hiring Manager Name</label>
                      <input
                        type="text"
                        value={coverLetterData.hiringManagerName}
                        onChange={(e) => handleInputChange('hiringManagerName', e.target.value)}
                        placeholder="e.g., Mr. Rajesh Kumar (optional)"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Job Description</label>
                      <textarea
                        value={coverLetterData.jobDescription}
                        onChange={(e) => handleInputChange('jobDescription', e.target.value)}
                        placeholder="Paste the job description here to create a targeted cover letter..."
                        rows={6}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Upload Resume *</label>
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-400 transition-colors">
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
                          <div className="w-16 h-16 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
                            {isLoading ? (
                              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                            ) : (
                              <Upload className="w-8 h-8 text-indigo-600" />
                            )}
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-gray-700">
                              {coverLetterData.resumeText ? '✅ Resume Uploaded' : 'Upload Your Resume'}
                            </p>
                            <p className="text-sm text-gray-500">
                              PDF, Word, or Text files supported
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>

                    {coverLetterData.resumeText && (
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-semibold text-green-800">Resume Processed Successfully</span>
                        </div>
                        <p className="text-sm text-green-700">
                          Extracted {coverLetterData.resumeText.length} characters from your resume
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={() => setStep(2)}
                    disabled={!coverLetterData.jobTitle || !coverLetterData.companyName || !coverLetterData.resumeText}
                    className="flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Continue</span>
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
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Customize Your Cover Letter</h2>
                  <p className="text-lg text-gray-600">Choose tone, length, and focus areas</p>
                </div>

                <div className="space-y-8">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4">Tone</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {toneOptions.map((tone) => (
                        <button
                          key={tone.value}
                          onClick={() => handleInputChange('tone', tone.value)}
                          className={`p-4 rounded-xl border-2 transition-all text-left ${
                            coverLetterData.tone === tone.value
                              ? 'border-indigo-500 bg-indigo-50'
                              : 'border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <tone.icon className={`w-6 h-6 mb-2 ${
                            coverLetterData.tone === tone.value ? 'text-indigo-600' : 'text-gray-500'
                          }`} />
                          <div className="font-semibold text-gray-900">{tone.label}</div>
                          <div className="text-xs text-gray-600">{tone.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4">Length</label>
                    <div className="grid grid-cols-3 gap-4">
                      {lengthOptions.map((length) => (
                        <button
                          key={length.value}
                          onClick={() => handleInputChange('length', length.value)}
                          className={`p-4 rounded-xl border-2 transition-all text-center ${
                            coverLetterData.length === length.value
                              ? 'border-indigo-500 bg-indigo-50'
                              : 'border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className="font-semibold text-gray-900">{length.label}</div>
                          <div className="text-xs text-gray-600">{length.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4">Focus Areas (Select up to 4)</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {focusAreaOptions.map((area) => (
                        <button
                          key={area}
                          onClick={() => handleFocusAreaToggle(area)}
                          disabled={coverLetterData.focusAreas.length >= 4 && !coverLetterData.focusAreas.includes(area)}
                          className={`p-3 rounded-xl border-2 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed ${
                            coverLetterData.focusAreas.includes(area)
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                              : 'border-gray-200 hover:border-indigo-300 text-gray-700'
                          }`}
                        >
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-between">
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center space-x-2 px-6 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    <span>Back</span>
                  </button>
                  <button
                    onClick={generateCoverLetter}
                    disabled={isLoading}
                    className="flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {isLoading ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    <span>{isLoading ? 'Generating...' : 'Generate Cover Letter'}</span>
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
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <div className="text-center mb-8">
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                    <h2 className="text-3xl font-bold text-gray-900">Cover Letter Generated!</h2>
                  </div>
                  <p className="text-lg text-gray-600">Your AI-powered cover letter is ready</p>
                </div>

                <div className="bg-gray-50 rounded-2xl p-8 mb-8">
                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                      {generatedCoverLetter}
                    </div>
                  </div>
                </div>

                {analysisData && (
                  <div className="bg-indigo-50 rounded-2xl p-6 mb-8">
                    <h3 className="text-lg font-semibold text-indigo-900 mb-4">AI Analysis</h3>
                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">{analysisData.wordCount}</div>
                        <div className="text-indigo-800">Words</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">{analysisData.readabilityScore || 'A+'}</div>
                        <div className="text-indigo-800">Readability</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">{analysisData.impactScore || '95%'}</div>
                        <div className="text-indigo-800">Impact Score</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between">
                  <button
                    onClick={() => setStep(2)}
                    className="flex items-center space-x-2 px-6 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    <span>Edit Settings</span>
                  </button>
                  <div className="flex space-x-4">
                    <button
                      onClick={generateCoverLetter}
                      disabled={isLoading}
                      className="flex items-center space-x-2 border-2 border-indigo-600 text-indigo-600 px-6 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition-colors"
                    >
                      <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                      <span>Regenerate</span>
                    </button>
                    <button
                      onClick={downloadCoverLetter}
                      className="flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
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
