'use client'

import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Loader, 
  X,
  File,
  FileImage
} from 'lucide-react'
import Button from '../ui/Button'

const ResumeUploader = ({ 
  onUploadSuccess, 
  onUploadError, 
  className = '',
  showPreview = true,
  acceptedTypes = '.pdf,.doc,.docx,.txt',
  requireJobDescription = true
}) => {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('idle') // idle, success, error
  const [uploadedFile, setUploadedFile] = useState(null)
  const [extractedData, setExtractedData] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [showJobDescriptionInput, setShowJobDescriptionInput] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileSelect = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    if (requireJobDescription && !jobDescription.trim()) {
      setUploadedFile(file)
      setShowJobDescriptionInput(true)
      return
    }

    await processFile(file)
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (!file) return

    if (requireJobDescription && !jobDescription.trim()) {
      setUploadedFile(file)
      setShowJobDescriptionInput(true)
      return
    }

    await processFile(file)
  }

  const handleDragOver = (event) => {
    event.preventDefault()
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
    <div className={`w-full ${className}`}>
      {/* Job Description Input Modal */}
      {showJobDescriptionInput && (
        <div className="mb-6 p-6 bg-blue-50 border border-blue-200 rounded-xl">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">
            📋 Job Description Required
          </h3>
          <p className="text-blue-700 mb-4">
            To provide targeted resume enhancements, please paste the job description you're applying for:
          </p>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the complete job description here..."
            className="w-full h-32 p-3 border border-blue-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={4}
          />
          <div className="flex justify-end space-x-3 mt-4">
            <button
              onClick={() => setShowJobDescriptionInput(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <Button
              onClick={handleJobDescriptionSubmit}
              disabled={!jobDescription.trim()}
              variant="primary"
            >
              Process Resume
            </Button>
          </div>
        </div>
      )}

      {/* Job Description Preview (when entered) */}
      {!showJobDescriptionInput && jobDescription && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-sm font-medium text-green-800">Job Description Added ✅</h4>
              <p className="text-sm text-green-600 mt-1">
                {jobDescription.length > 100 
                  ? `${jobDescription.substring(0, 100)}...` 
                  : jobDescription}
              </p>
            </div>
            <button
              onClick={() => setJobDescription('')}
              className="text-green-600 hover:text-green-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Job Description Input Field (when not in modal) */}
      {!showJobDescriptionInput && !jobDescription && requireJobDescription && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">
            📋 Job Description (Required for AI Enhancement)
          </h4>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description to get targeted resume enhancements..."
            className="w-full h-24 p-3 border border-yellow-300 rounded-lg resize-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            rows={3}
          />
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          isUploading
            ? 'border-primary-400 bg-primary-50 cursor-wait'
            : uploadStatus === 'success'
            ? 'border-green-400 bg-green-50'
            : uploadStatus === 'error'
            ? 'border-red-400 bg-red-50'
            : 'border-neutral-300 hover:border-primary-400 hover:bg-primary-50 cursor-pointer'
        }`}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && !isUploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes}
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex flex-col items-center space-y-4">
          {/* Icon */}
          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
            isUploading
              ? 'bg-primary-100'
              : uploadStatus === 'success'
              ? 'bg-green-100'
              : uploadStatus === 'error'
              ? 'bg-red-100'
              : 'bg-neutral-100'
          }`}>
            {isUploading ? (
              <Loader className="w-8 h-8 text-primary-600 animate-spin" />
            ) : uploadStatus === 'success' ? (
              <CheckCircle className="w-8 h-8 text-green-600" />
            ) : uploadStatus === 'error' ? (
              <AlertCircle className="w-8 h-8 text-red-600" />
            ) : (
              <Upload className="w-8 h-8 text-neutral-600" />
            )}
          </div>

          {/* Status Text */}
          <div>
            {isUploading ? (
              <div>
                <p className="text-lg font-semibold text-primary-700">
                  Processing Resume...
                </p>
                <p className="text-sm text-primary-600">
                  AI is extracting and structuring your data
                </p>
              </div>
            ) : uploadStatus === 'success' ? (
              <div>
                <p className="text-lg font-semibold text-green-700">
                  ✅ Resume Processed Successfully!
                </p>
                <p className="text-sm text-green-600">
                  Data extracted and ready to use
                </p>
              </div>
            ) : uploadStatus === 'error' ? (
              <div>
                <p className="text-lg font-semibold text-red-700">
                  ❌ Upload Failed
                </p>
                <p className="text-sm text-red-600">
                  {errorMessage}
                </p>
              </div>
            ) : (
              <div>
                <p className="text-lg font-semibold text-neutral-700">
                  Upload Your Resume
                </p>
                <p className="text-sm text-neutral-500">
                  PDF, Word, or Text files • Max 10MB
                </p>
                <p className="text-xs text-neutral-400 mt-1">
                  Drag & drop or click to browse
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Reset Button */}
        {(uploadStatus === 'success' || uploadStatus === 'error') && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              resetUpload()
            }}
            className="absolute top-3 right-3 p-1 rounded-full bg-neutral-200 hover:bg-neutral-300 transition-colors"
          >
            <X className="w-4 h-4 text-neutral-600" />
          </button>
        )}
      </div>

      {/* File Info Preview */}
      <AnimatePresence>
        {showPreview && uploadedFile && uploadStatus === 'success' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg"
          >
            <div className="flex items-center space-x-3">
              {React.createElement(getFileIcon(uploadedFile), {
                className: "w-8 h-8 text-green-600"
              })}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-green-800 truncate">
                  {uploadedFile.name}
                </p>
                <p className="text-xs text-green-600">
                  {formatFileSize(uploadedFile.size)} • Processed successfully
                </p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>

            {/* Extracted Data Preview */}
            {extractedData?.structuredData && (
              <div className="mt-3 pt-3 border-t border-green-200">
                <p className="text-xs text-green-700 font-medium mb-2">
                  Extracted Information:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="font-medium">Name:</span>{' '}
                    {extractedData.structuredData.personalInfo?.name || 'Not found'}
                  </div>
                  <div>
                    <span className="font-medium">Email:</span>{' '}
                    {extractedData.structuredData.personalInfo?.email || 'Not found'}
                  </div>
                  <div>
                    <span className="font-medium">Experience:</span>{' '}
                    {extractedData.structuredData.experience?.length || 0} items
                  </div>
                  <div>
                    <span className="font-medium">Skills:</span>{' '}
                    {Object.keys(extractedData.structuredData.skills || {}).length} categories
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      {uploadStatus === 'success' && (
        <div className="mt-4 flex justify-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={resetUpload}
          >
            Upload Different File
          </Button>
        </div>
      )}

      {uploadStatus === 'error' && (
        <div className="mt-4 flex justify-center">
          <Button
            variant="primary"
            size="sm"
            onClick={resetUpload}
          >
            Try Again
          </Button>
        </div>
      )}
    </div>
  )
}

export default ResumeUploader 