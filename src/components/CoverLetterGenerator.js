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
      const response = await fetch('/api/cover-letter-enhanced', {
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
          className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-start justify-center z-50 p-2 sm:p-4 md:p-6 overflow-y-auto"
          style={{ paddingTop: '1rem', paddingBottom: '1rem' }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-slate-900 border border-slate-600/50 rounded-lg sm:rounded-xl shadow-2xl w-full max-w-xs sm:max-w-2xl lg:max-w-4xl xl:max-w-5xl my-auto"
            style={{ 
              maxHeight: 'calc(100vh - 2rem)',
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)'
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 sm:p-4 lg:p-6 border-b border-slate-600/30">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-white font-display">Cover Letter Generator</h2>
              </div>
              <button
                onClick={onClose}
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all duration-200"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
              {/* Job Details Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-200 mb-1.5 sm:mb-2">
                    Company Name *
                  </label>
                  <Input
                    value={jobDetails.companyName}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, companyName: e.target.value }))}
                    placeholder="Enter company name"
                    className="w-full bg-slate-800/50 border-slate-600/50 text-white placeholder-slate-400 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50 rounded-lg text-sm sm:text-base"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-200 mb-1.5 sm:mb-2">
                    Job Title *
                  </label>
                  <Input
                    value={jobDetails.jobTitle}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, jobTitle: e.target.value }))}
                    placeholder="Enter job title"
                    className="w-full bg-slate-800/50 border-slate-600/50 text-white placeholder-slate-400 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50 rounded-lg text-sm sm:text-base"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-200 mb-1.5 sm:mb-2">
                    Hiring Manager (Optional)
                  </label>
                  <Input
                    value={jobDetails.hiringManager}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, hiringManager: e.target.value }))}
                    placeholder="Enter hiring manager name"
                    className="w-full bg-slate-800/50 border-slate-600/50 text-white placeholder-slate-400 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50 rounded-lg text-sm sm:text-base"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-200 mb-1.5 sm:mb-2">
                    Position Type
                  </label>
                  <Input
                    value={jobDetails.position}
                    onChange={(e) => setJobDetails(prev => ({ ...prev, position: e.target.value }))}
                    placeholder="Full-time, Part-time, etc."
                    className="w-full bg-slate-800/50 border-slate-600/50 text-white placeholder-slate-400 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50 rounded-lg text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs sm:text-sm font-medium text-slate-200 mb-1.5 sm:mb-2">
                  Job Description (Optional)
                </label>
                <TextArea
                  value={jobDetails.jobDescription}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, jobDescription: e.target.value }))}
                  placeholder="Paste job description for better customization..."
                  rows={3}
                  className="w-full bg-slate-800/50 border-slate-600/50 text-white placeholder-slate-400 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50 rounded-lg text-sm sm:text-base resize-none"
                />
              </div>

              {/* Generate Button */}
              <div className="flex justify-center pt-2">
                <Button
                  onClick={generateCoverLetter}
                  disabled={isGenerating || !jobDetails.companyName || !jobDetails.jobTitle}
                  loading={isGenerating}
                  variant="gradient"
                  size="lg"
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  {!isGenerating && <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />}
                  {isGenerating ? 'Generating...' : 'Generate Cover Letter'}
                </Button>
              </div>

              {/* Error Display */}
              {error && (
                <div className="flex items-start space-x-3 p-3 sm:p-4 bg-red-900/20 border border-red-500/30 rounded-lg backdrop-blur-sm">
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 mt-0.5 flex-shrink-0" />
                  <span className="text-red-200 text-xs sm:text-sm leading-relaxed">{error}</span>
                </div>
              )}

              {/* Generated Cover Letter */}
              {coverLetter && (
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-base sm:text-lg font-semibold text-white font-display">Generated Cover Letter</h3>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={copyToClipboard}
                        variant="glass"
                        size="sm"
                        className="flex-1 sm:flex-none"
                      >
                        <Copy className="w-3 h-3 sm:w-4 sm:h-4" />
                        Copy
                      </Button>
                      <Button
                        onClick={downloadLetter}
                        variant="glass"
                        size="sm"
                        className="flex-1 sm:flex-none"
                      >
                        <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                        Download
                      </Button>
                      <Button
                        onClick={saveCoverLetter}
                        variant="glass"
                        size="sm"
                        className="flex-1 sm:flex-none"
                      >
                        <Save className="w-3 h-3 sm:w-4 sm:h-4" />
                        Save
                      </Button>
                    </div>
                  </div>
                  
                  <div className="bg-slate-800/30 border border-slate-600/30 p-3 sm:p-4 rounded-lg backdrop-blur-sm">
                    <pre className="whitespace-pre-wrap text-xs sm:text-sm text-slate-100 font-sans leading-relaxed overflow-x-auto">
                      {coverLetter}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 sm:p-4 lg:p-6 border-t border-slate-600/30">
              <div className="text-xs sm:text-sm text-slate-400 text-center sm:text-left">
                AI-powered cover letter generation tailored to your resume
              </div>
              <Button onClick={onClose} variant="ghost" size="sm" className="w-full sm:w-auto">
                Close
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
} 