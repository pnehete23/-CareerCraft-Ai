'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Loader, 
  X,
  File,
  FileImage,
  Eye,
  Download,
  Sparkles,
  ArrowRight,
  Zap,
  Target
} from 'lucide-react'
import Button from '../ui/Button'
import LaTeXPreview from './LaTeXPreview'

const EnhancedResumeUploader = ({ 
  onUploadSuccess, 
  onUploadError, 
  className = '',
  showPreview = true,
  acceptedTypes = '.pdf,.doc,.docx,.txt',
  requireJobDescription = true,
  onClose
}) => {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('idle') // idle, success, error
  const [uploadedFile, setUploadedFile] = useState(null)
  const [extractedData, setExtractedData] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [showJobDescriptionInput, setShowJobDescriptionInput] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [showLatexPreview, setShowLatexPreview] = useState(false)
  const [generatedLatex, setGeneratedLatex] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    // Simulate upload progress
    if (isUploading) {
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval)
            return 90
          }
          return prev + 10
        })
      }, 200)
      return () => clearInterval(interval)
    } else {
      setUploadProgress(0)
    }
  }, [isUploading])

  const handleFileSelect = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Generate preview for PDFs
    if (file.type === 'application/pdf') {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }

    if (requireJobDescription && !jobDescription.trim()) {
      setUploadedFile(file)
      setShowJobDescriptionInput(true)
      return
    }

    await processFile(file)
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (!file) return

    // Generate preview for PDFs
    if (file.type === 'application/pdf') {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }

    if (requireJobDescription && !jobDescription.trim()) {
      setUploadedFile(file)
      setShowJobDescriptionInput(true)
      return
    }

    await processFile(file)
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    setIsDragging(false)
  }

  const processFile = async (file) => {
    setIsUploading(true)
    setUploadStatus('idle')
    setErrorMessage('')
    setUploadedFile(file)

    try {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ]

      if (!allowedTypes.includes(file.type)) {
        throw new Error('Please upload a PDF, Word document, or text file')
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('File is too large. Please upload files smaller than 10MB')
      }

      console.log('📤 Uploading file:', file.name)

      // Create form data
      const formData = new FormData()
      formData.append('file', file)
      formData.append('jobDescription', jobDescription)

      // Upload to our processing API
      const response = await fetch('/api/process-resume', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed')
      }

      if (result.success) {
        console.log('✅ File processed successfully')
        setUploadProgress(100)
        setUploadStatus('success')
        setExtractedData(result)
        
        // Call success callback
        if (onUploadSuccess) {
          onUploadSuccess({
            file,
            extractedText: result.extractedText,
            structuredData: result.structuredData,
            fileName: result.fileName,
            fileSize: result.fileSize,
            jobDescription: jobDescription
          })
        }
      } else {
        throw new Error(result.error || 'Processing failed')
      }

    } catch (error) {
      console.error('❌ Upload error:', error)
      setUploadStatus('error')
      setErrorMessage(error.message)
      
      // Call error callback
      if (onUploadError) {
        onUploadError(error)
      }
    } finally {
      setIsUploading(false)
    }
  }

  const resetUpload = () => {
    setUploadStatus('idle')
    setUploadedFile(null)
    setExtractedData(null)
    setErrorMessage('')
    setJobDescription('')
    setShowJobDescriptionInput(false)
    setPreviewUrl(null)
    setUploadProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleJobDescriptionSubmit = async () => {
    if (!jobDescription.trim()) {
      alert('Please enter a job description')
      return
    }
    
    if (uploadedFile) {
      setShowJobDescriptionInput(false)
      await processFile(uploadedFile)
    }
  }

  const getFileIcon = (file) => {
    if (!file) return FileText
    
    if (file.type.includes('pdf')) return FileImage
    if (file.type.includes('word') || file.type.includes('document')) return File
    return FileText
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: "spring", damping: 25 }}
        className={`bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-black mb-2">Upload Your Resume 🚀</h2>
              <p className="text-purple-100">Let our AI transform your resume into an interview magnet</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Job Description Input */}
          {!showJobDescriptionInput && !jobDescription && requireJobDescription && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-200"
            >
              <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                Target Job Description (Required)
              </h4>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here to get AI-powered resume optimization..."
                className="w-full h-32 p-4 border-2 border-purple-300 rounded-xl resize-none focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all text-gray-700"
                rows={4}
              />
              <p className="text-sm text-purple-600 mt-2 font-medium">
                💡 Pro tip: Include the full job posting for best results
              </p>
            </motion.div>
          )}

          {/* Job Description Success */}
          {!showJobDescriptionInput && jobDescription && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-xl"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-green-800">Job Description Added ✅</h4>
                    <p className="text-sm text-green-600 mt-1">
                      {jobDescription.length > 100 
                        ? `${jobDescription.substring(0, 100)}...` 
                        : jobDescription}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setJobDescription('')}
                  className="text-green-600 hover:text-green-800 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* Upload Area */}
          <div
            className={`relative border-3 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
              isDragging
                ? 'border-purple-500 bg-purple-50 scale-105'
                : isUploading
                ? 'border-purple-400 bg-purple-50 cursor-wait'
                : uploadStatus === 'success'
                ? 'border-green-400 bg-green-50'
                : uploadStatus === 'error'
                ? 'border-red-400 bg-red-50'
                : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50 cursor-pointer'
            }`}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            role="button"
            tabIndex={0}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptedTypes}
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />

            <AnimatePresence mode="wait">
              {isUploading ? (
                <motion.div
                  key="uploading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center space-y-4"
                >
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center">
                      <Loader className="w-10 h-10 text-purple-600 animate-spin" />
                    </div>
                    <div className="absolute inset-0 rounded-full">
                      <svg className="w-20 h-20 transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-purple-200"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 36}`}
                          strokeDashoffset={`${2 * Math.PI * 36 * (1 - uploadProgress / 100)}`}
                          className="text-purple-600 transition-all duration-300"
                        />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-purple-700">
                      Processing Your Resume...
                    </p>
                    <p className="text-sm text-purple-600 mt-1">
                      {uploadProgress}% - AI is analyzing your content
                    </p>
                  </div>
                </motion.div>
              ) : uploadStatus === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center space-y-4"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 10 }}
                    className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center"
                  >
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </motion.div>
                  <div>
                    <p className="text-lg font-bold text-green-700">
                      Resume Uploaded Successfully! 🎉
                    </p>
                    <p className="text-sm text-green-600 mt-1">
                      Ready for AI enhancement
                    </p>
                  </div>
                </motion.div>
              ) : uploadStatus === 'error' ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center space-y-4"
                >
                  <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
                    <AlertCircle className="w-12 h-12 text-red-600" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-red-700">
                      Upload Failed 😕
                    </p>
                    <p className="text-sm text-red-600 mt-1">
                      {errorMessage}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center space-y-4"
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center"
                  >
                    <Upload className="w-10 h-10 text-purple-600" />
                  </motion.div>
                  <div>
                    <p className="text-xl font-bold text-gray-800">
                      Drop Your Resume Here
                    </p>
                    <p className="text-gray-600 mt-1">
                      or click to browse • PDF, Word, or Text
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Max file size: 10MB
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reset Button */}
            {(uploadStatus === 'success' || uploadStatus === 'error') && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  resetUpload()
                }}
                className="absolute top-4 right-4 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            )}
          </div>

          {/* File Preview */}
          <AnimatePresence>
            {showPreview && uploadedFile && uploadStatus === 'success' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6"
              >
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border-2 border-green-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {React.createElement(getFileIcon(uploadedFile), {
                        className: "w-10 h-10 text-green-600"
                      })}
                      <div>
                        <p className="font-bold text-green-800">{uploadedFile.name}</p>
                        <p className="text-sm text-green-600">
                          {formatFileSize(uploadedFile.size)} • Ready for enhancement
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {previewUrl && (
                        <button
                          onClick={() => window.open(previewUrl, '_blank')}
                          className="p-2 bg-white rounded-lg hover:bg-green-100 transition-colors"
                        >
                          <Eye className="w-5 h-5 text-green-600" />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          const link = document.createElement('a')
                          link.href = URL.createObjectURL(uploadedFile)
                          link.download = uploadedFile.name
                          link.click()
                        }}
                        className="p-2 bg-white rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <Download className="w-5 h-5 text-green-600" />
                      </button>
                    </div>
                  </div>

                  {/* AI Preview */}
                  <div className="bg-white rounded-xl p-4 shadow-inner">
                    <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      AI Enhancement Preview
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <span className="text-gray-600">ATS optimization will be applied</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <span className="text-gray-600">Keywords will be enhanced</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <span className="text-gray-600">Professional formatting will be added</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex justify-center gap-4">
                  <button
                    onClick={resetUpload}
                    className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all"
                  >
                    Upload Different File
                  </button>
                  <button
                    onClick={() => {
                      // Generate sample LaTeX for preview
                      setGeneratedLatex(`\\documentclass[letterpaper,11pt]{article}...`)
                      setShowLatexPreview(true)
                    }}
                    className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" />
                    Enhance with AI
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error State Actions */}
          {uploadStatus === 'error' && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={resetUpload}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Job Description Modal */}
          <AnimatePresence>
            {showJobDescriptionInput && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4"
                onClick={() => setShowJobDescriptionInput(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    📋 Add Job Description for Better Results
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Our AI will optimize your resume specifically for this position
                  </p>
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the complete job description here..."
                    className="w-full h-40 p-4 border-2 border-purple-300 rounded-xl resize-none focus:ring-4 focus:ring-purple-200 focus:border-purple-500 transition-all"
                    autoFocus
                  />
                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      onClick={() => setShowJobDescriptionInput(false)}
                      className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleJobDescriptionSubmit}
                      disabled={!jobDescription.trim()}
                      className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Process Resume
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      {/* LaTeX Preview Modal */}
      <LaTeXPreview
        isOpen={showLatexPreview}
        onClose={() => setShowLatexPreview(false)}
        latexCode={generatedLatex}
        resumeData={extractedData?.structuredData}
      />
    </motion.div>
  )
}

export default EnhancedResumeUploader