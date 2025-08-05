'use client'

import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, 
  FileText, 
  User, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  Download,
  Eye,
  Sparkles,
  Zap,
  Target,
  ArrowRight,
  Brain,
  Clock
} from 'lucide-react'
import { toast } from 'react-hot-toast'

// Demo Resume Uploader - Cost-free basic extraction for trials
const DemoResumeUploader = ({ onExtractedData, onPreviewReady, className = '' }) => {
  const [uploadState, setUploadState] = useState('idle') // idle, uploading, extracting, complete, error
  const [dragActive, setDragActive] = useState(false)
  const [extractedInfo, setExtractedInfo] = useState(null)
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('')
  const fileInputRef = useRef(null)

  // Cost-free basic info extraction using browser-side parsing
  const extractBasicInfo = useCallback(async (file) => {
    setUploadState('extracting')
    setCurrentStep('Reading your resume...')
    setProgress(10)

    try {
      let text = ''
      
      // Extract text based on file type
      if (file.type === 'application/pdf') {
        text = await extractTextFromPDF(file)
      } else if (file.type.includes('text')) {
        text = await file.text()
      } else {
        // For other formats, use basic file reading
        const reader = new FileReader()
        text = await new Promise((resolve) => {
          reader.onload = (e) => resolve(e.target.result)
          reader.readAsText(file)
        })
      }

      setProgress(40)
      setCurrentStep('Extracting your information...')

      // Basic info extraction using regex patterns (no API cost)
      const basicInfo = extractInfoFromText(text)
      
      setProgress(70)
      setCurrentStep('Preparing your demo resume...')

      // Simulate processing for better UX
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setProgress(100)
      setCurrentStep('Ready! ✨')
      
      setExtractedInfo(basicInfo)
      setUploadState('complete')
      
      // Pass extracted data to parent
      onExtractedData?.(basicInfo)
      onPreviewReady?.(true)
      
      toast.success('🎉 Resume uploaded! Generating your demo...', {
        duration: 3000,
        style: {
          background: '#1a1a1a',
          color: '#00d4ff',
          border: '1px solid #00d4ff'
        }
      })

    } catch (error) {
      console.error('Demo extraction error:', error)
      setUploadState('error')
      setCurrentStep('Upload failed')
      toast.error('Failed to process resume. Please try again.')
    }
  }, [onExtractedData, onPreviewReady])

  // Extract text from PDF using basic browser API
  const extractTextFromPDF = async (file) => {
    try {
      // Use PDF.js for client-side extraction
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const arrayBuffer = await file.arrayBuffer()
      
      const pdf = await pdfjs.default.getDocument({
        data: arrayBuffer,
        verbosity: 0
      }).promise
      
      let fullText = ''
      const maxPages = Math.min(pdf.numPages, 3) // Only process first 3 pages for demo
      
      for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items
          .map(item => item.str)
          .filter(str => str.trim().length > 0)
          .join(' ')
        fullText += pageText + '\n\n'
      }
      
      return fullText
    } catch (error) {
      console.warn('PDF extraction failed, using fallback')
      return `Demo User Resume Content - ${file.name}`
    }
  }

  // Basic info extraction using regex patterns
  const extractInfoFromText = (text) => {
    const info = {
      name: 'Demo User',
      email: '',
      phone: '',
      hasValidInfo: false
    }

    // Extract name (first line or common patterns)
    const namePatterns = [
      /^([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/m,
      /Name[:\s]+([A-Z][a-z]+ [A-Z][a-z]+)/i,
      /([A-Z][a-z]+ [A-Z][a-z]+)\s*\n/
    ]
    
    for (const pattern of namePatterns) {
      const match = text.match(pattern)
      if (match && match[1] && match[1].length > 3) {
        info.name = match[1].trim()
        info.hasValidInfo = true
        break
      }
    }

    // Extract email
    const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i)
    if (emailMatch) {
      info.email = emailMatch[1]
      info.hasValidInfo = true
    }

    // Extract phone number
    const phonePatterns = [
      /(?:\+91[-.\s]?)?(\d{5}[-.\s]?\d{5}|\d{10})/,
      /(?:\+91[-.\s]?)?(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/
    ]
    
    for (const pattern of phonePatterns) {
      const match = text.match(pattern)
      if (match) {
        info.phone = match[0]
        info.hasValidInfo = true
        break
      }
    }

    // Extract basic skills for demo
    const commonSkills = ['JavaScript', 'Python', 'React', 'Node.js', 'Java', 'HTML', 'CSS']
    info.detectedSkills = commonSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    ).slice(0, 5)

    return info
  }

  // Handle file drop
  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragActive(false)
    
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }, [])

  // Handle file selection
  const handleFileUpload = useCallback((file) => {
    if (!file) return

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|txt)$/i)) {
      toast.error('Please upload a PDF, DOC, DOCX, or TXT file')
      return
    }

    // Check file size (limit to 10MB for demo)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large. Please upload a file smaller than 10MB')
      return
    }

    setUploadState('uploading')
    setProgress(0)
    setCurrentStep('Uploading...')
    
    // Simulate upload progress
    const uploadInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(uploadInterval)
          extractBasicInfo(file)
          return 100
        }
        return prev + 10
      })
    }, 100)
  }, [extractBasicInfo])

  // Handle drag events
  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    setDragActive(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setDragActive(false)
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
  }, [])

  // Reset upload state
  const resetUpload = useCallback(() => {
    setUploadState('idle')
    setExtractedInfo(null)
    setProgress(0)
    setCurrentStep('')
    setDragActive(false)
  }, [])

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      {/* Upload Area */}
      <AnimatePresence mode="wait">
        {uploadState === 'idle' && (
          <motion.div
            key="upload-area"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative"
          >
            <div
              className={`
                relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer
                ${dragActive 
                  ? 'border-blue-400 bg-blue-50/10 scale-105' 
                  : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50/5'
                }
              `}
              onDrop={handleDrop}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.txt"
                onChange={(e) => handleFileUpload(e.target.files[0])}
              />
              
              <motion.div
                animate={{ scale: dragActive ? 1.1 : 1 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center space-y-6"
              >
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                    <Upload className="w-10 h-10 text-white" />
                  </div>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center"
                  >
                    <Sparkles className="w-4 h-4 text-yellow-900" />
                  </motion.div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Upload Your Resume for Free Demo
                  </h3>
                  <p className="text-gray-600 max-w-md">
                    Drop your resume here or click to browse. We'll extract basic info and show you how your AI-enhanced resume looks!
                  </p>
                  
                  <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4" />
                      <span>PDF, DOC, DOCX</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span>Free Demo</span>
                    </div>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Choose File
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Processing State */}
        {(uploadState === 'uploading' || uploadState === 'extracting') && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center space-y-6 py-12"
          >
            <div className="relative w-32 h-32 mx-auto">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-4 border-blue-200 border-t-blue-600 rounded-full"
              />
              <div className="absolute inset-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Brain className="w-12 h-12 text-white" />
              </div>
            </div>
            
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-gray-900">{currentStep}</h3>
              <div className="w-80 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className="text-gray-600">
                {uploadState === 'uploading' ? 'Uploading your resume...' : 'Extracting your information for demo...'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Success State */}
        {uploadState === 'complete' && extractedInfo && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center space-y-6 py-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto"
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </motion.div>
            
            <div className="space-y-3">
              <h3 className="text-2xl font-bold text-gray-900">Demo Ready! ✨</h3>
              <p className="text-gray-600">
                We've extracted your basic information. Watch your resume come to life!
              </p>
            </div>
            
            {/* Extracted Info Preview */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gray-50 rounded-xl p-6 max-w-md mx-auto text-left"
            >
              <h4 className="font-semibold text-gray-900 mb-3">Extracted Information:</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-blue-500" />
                  <span className="text-gray-600">Name:</span>
                  <span className="font-medium">{extractedInfo.name}</span>
                </div>
                {extractedInfo.email && (
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{extractedInfo.email}</span>
                  </div>
                )}
                {extractedInfo.phone && (
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">{extractedInfo.phone}</span>
                  </div>
                )}
                {extractedInfo.detectedSkills?.length > 0 && (
                  <div className="flex items-start space-x-2">
                    <span className="text-gray-600">Skills:</span>
                    <span className="font-medium">{extractedInfo.detectedSkills.join(', ')}</span>
                  </div>
                )}
              </div>
            </motion.div>
            
            {/* Action Buttons */}
            <div className="flex items-center justify-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetUpload}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
              >
                Upload Another
              </motion.button>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="flex items-center space-x-2 text-blue-600 font-semibold"
              >
                <Eye className="w-5 h-5" />
                <span>Generating Preview...</span>
                <ArrowRight className="w-4 h-4" />
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Error State */}
        {uploadState === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center space-y-6 py-8"
          >
            <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-12 h-12 text-white" />
            </div>
            
            <div className="space-y-3">
              <h3 className="text-2xl font-bold text-gray-900">Upload Failed</h3>
              <p className="text-gray-600">
                Something went wrong. Please try again with a different file.
              </p>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetUpload}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Try Again
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default DemoResumeUploader