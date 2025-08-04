'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Copy, Download, Sparkles, User, MapPin, Calendar, Award, CheckCircle, 
  Wand2, FileText, Eye, Edit3, RefreshCw, Target, Zap, Brain, Lightbulb,
  Clock, TrendingUp, Star, Send, Save, Loader2, AlertCircle, Info, Building,
  Mail, Phone, Globe, Users, Briefcase, ArrowRight, MessageSquare
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import Button from '@/ui/Button'
import TextArea from '@/ui/TextArea'
import Input from '@/ui/Input'

export default function CoverLetterGenerator({ 
  isOpen, 
  onClose, 
  resumeData = {}, 
  onSave,
  userProfile = {}
}) {
  const [coverLetter, setCoverLetter] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [jobDetails, setJobDetails] = useState({
    companyName: '',
    jobTitle: '',
    jobDescription: '',
    hiringManager: '',
    position: ''
  })

  useEffect(() => {
    if (isOpen) {
      setCoverLetter('')
      setError('')
      setJobDetails({
        companyName: '',
        jobTitle: '',
        jobDescription: '',
        hiringManager: '',
        position: ''
      })
    }
  }, [isOpen])

  const generateCoverLetter = async () => {
    if (!jobDetails.companyName || !jobDetails.jobTitle) {
      toast.error('Please provide company name and job title')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await fetch('/api/cover-letter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeData,
          jobDetails,
          userProfile,
          tone: 'professional',
          focusAreas: ['achievements', 'skills', 'experience']
        })
      })

      if (!response.ok) {
        throw new Error(`Generation failed: ${response.status}`)
      }

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Generation failed')
      }

      setCoverLetter(result.coverLetter)
      toast.success('Cover letter generated successfully!')

    } catch (error) {
      console.error('Cover letter generation error:', error)
      setError(error.message)
      toast.error('Failed to generate cover letter: ' + error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(coverLetter)
      toast.success('Cover letter copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy to clipboard')
    }
  }

  const downloadLetter = () => {
    const element = document.createElement('a')
    const file = new Blob([coverLetter], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `cover-letter-${jobDetails.companyName}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
    toast.success('Cover letter downloaded!')
  }

  const saveCoverLetter = () => {
    if (onSave) {
      onSave({
        coverLetter,
        jobDetails,
        timestamp: new Date().toISOString()
      })
      toast.success('Cover letter saved!')
    }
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
            className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex items-center space-x-3">
                <MessageSquare className="w-6 h-6 text-purple-600" />
                <h2 className="text-xl font-semibold text-gray-900">Cover Letter Generator</h2>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Job Details Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name *
                  </label>
                  <Input
                    value={jobDetails.companyName}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, companyName: e.target.value }))}
                    placeholder="Enter company name"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title *
                  </label>
                  <Input
                    value={jobDetails.jobTitle}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, jobTitle: e.target.value }))}
                    placeholder="Enter job title"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hiring Manager (Optional)
                  </label>
                  <Input
                    value={jobDetails.hiringManager}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, hiringManager: e.target.value }))}
                    placeholder="Enter hiring manager name"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Position Type
                  </label>
                  <Input
                    value={jobDetails.position}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, position: e.target.value }))}
                    placeholder="Full-time, Part-time, etc."
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Job Description (Optional)
                </label>
                <TextArea
                  value={jobDetails.jobDescription}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, jobDescription: e.target.value }))}
                  placeholder="Paste job description for better customization..."
                  rows={4}
                  className="w-full"
                />
              </div>

              {/* Generate Button */}
              <div className="flex justify-center">
                <Button
                  onClick={generateCoverLetter}
                  disabled={isGenerating || !jobDetails.companyName || !jobDetails.jobTitle}
                  className="flex items-center space-x-2 px-8 py-3"
                >
                  {isGenerating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  <span>Generate Cover Letter</span>
                </Button>
              </div>

              {/* Error Display */}
              {error && (
                <div className="flex items-center space-x-3 p-4 bg-red-50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span className="text-red-800">{error}</span>
                </div>
              )}

              {/* Generated Cover Letter */}
              {coverLetter && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Generated Cover Letter</h3>
                    <div className="flex space-x-2">
                      <Button
                        onClick={copyToClipboard}
                        variant="outline"
                        className="flex items-center space-x-2"
                      >
                        <Copy className="w-4 h-4" />
                        <span>Copy</span>
                      </Button>
                      <Button
                        onClick={downloadLetter}
                        variant="outline"
                        className="flex items-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </Button>
                      <Button
                        onClick={saveCoverLetter}
                        variant="outline"
                        className="flex items-center space-x-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save</span>
                      </Button>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg border">
                    <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">
                      {coverLetter}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t">
              <div className="text-sm text-gray-600">
                AI-powered cover letter generation tailored to your resume
              </div>
              <Button onClick={onClose} variant="outline">
                Close
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
} 