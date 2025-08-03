'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, FileText, Loader, CheckCircle, Copy, Download, 
  AlertCircle, Target, Brain, Zap, Shield, Star, TrendingUp,
  Users, Clock, Cpu, BarChart3, Globe, Search, Award,
  ArrowRight, ChevronRight, Eye
} from 'lucide-react'
import Button from '../ui/Button'

// Production-ready enhancement options
const ENHANCEMENT_OPTIONS = [
  {
    id: 'ats-optimization',
    name: 'ATS Optimization',
    description: 'Optimize for Applicant Tracking Systems with job-relevant keywords',
    icon: Shield,
    color: 'cyber-blue',
    popular: true,
    examples: ['Add missing keywords', 'Improve parsing format', 'Match job requirements']
  },
  {
    id: 'impact-quantification',
    name: 'Impact Quantification',
    description: 'Add specific numbers, percentages, and measurable achievements',
    icon: BarChart3,
    color: 'cyber-green',
    popular: true,
    examples: ['25% efficiency improvement', 'Led team of 12', 'Managed ₹50L budget']
  },
  {
    id: 'keyword-enhancement',
    name: 'Keyword Enhancement',
    description: 'Strategically integrate job-specific technical keywords',
    icon: Search,
    color: 'cyber-purple',
    popular: true,
    examples: ['React, Node.js, AWS', 'Machine Learning', 'DevOps, Kubernetes']
  },
  {
    id: 'action-verb-optimization',
    name: 'Action Verb Enhancement',
    description: 'Replace weak verbs with powerful, impactful action words',
    icon: Zap,
    color: 'yellow-500',
    popular: false,
    examples: ['Helped → Spearheaded', 'Worked on → Architected', 'Did → Executed']
  },
  {
    id: 'skills-optimization',
    name: 'Skills Optimization',
    description: 'Add relevant skills based on job requirements and industry trends',
    icon: Cpu,
    color: 'cyber-green',
    popular: true,
    examples: ['Technical skills alignment', 'Soft skills enhancement', 'Industry certifications']
  },
  {
    id: 'experience-enhancement',
    name: 'Experience Enhancement',
    description: 'Improve job descriptions with better formatting and impact',
    icon: TrendingUp,
    color: 'cyber-blue',
    popular: false,
    examples: ['Enhanced descriptions', 'Achievement focus', 'Responsibility clarity']
  },
  {
    id: 'indian-market-focus',
    name: 'Indian Market Focus',
    description: 'Optimize for Indian companies with local terminology and formats',
    icon: Globe,
    color: 'orange-500',
    popular: false,
    examples: ['₹ currency format', 'Indian company terms', 'Local market keywords']
  },
  {
    id: 'leadership-highlight',
    name: 'Leadership Highlight',
    description: 'Emphasize leadership experiences and management capabilities',
    icon: Users,
    color: 'cyber-purple',
    popular: false,
    examples: ['Team leadership', 'Project management', 'Stakeholder coordination']
  }
]

export default function ProductionResumeEnhancer() {
  const [step, setStep] = useState(1) // 1: Upload, 2: Select Enhancements, 3: Results
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [selectedEnhancements, setSelectedEnhancements] = useState(['ats-optimization', 'impact-quantification', 'keyword-enhancement'])
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    setFile(selectedFile)
    setError('')
  }

  const toggleEnhancement = (enhancementId) => {
    setSelectedEnhancements(prev => 
      prev.includes(enhancementId)
        ? prev.filter(id => id !== enhancementId)
        : [...prev, enhancementId]
    )
  }

  const handleNextStep = () => {
    if (step === 1) {
      if (!file) {
        setError('Please upload a resume file')
        return
      }
      if (!jobDescription.trim() || jobDescription.trim().length < 20) {
        setError('Please enter a detailed job description (at least 20 characters)')
        return
      }
      setError('')
      setStep(2)
    }
  }

  const handleEnhance = async () => {
    if (selectedEnhancements.length === 0) {
      setError('Please select at least one enhancement option')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('jobDescription', jobDescription.trim())
      formData.append('selectedEnhancements', JSON.stringify(selectedEnhancements))

      console.log('🚀 Starting production enhancement with options:', selectedEnhancements)

      const response = await fetch('/api/production-enhance', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setResult(data)
        setStep(3)
        console.log(`✅ Enhancement completed in ${data.processingTime}ms!`)
      } else {
        let errorMsg = data.error || 'Enhancement failed'
        if (data.step) {
          errorMsg += ` (Error in ${data.step} step)`
        }
        throw new Error(errorMsg)
      }

    } catch (error) {
      console.error('❌ Enhancement error:', error)
      setError(error.message || 'Network error - please try again')
    } finally {
      setIsProcessing(false)
    }
  }

  const copyLatex = () => {
    if (result?.latexCode) {
      navigator.clipboard.writeText(result.latexCode)
      alert('LaTeX code copied to clipboard!')
    }
  }

  const downloadLatex = () => {
    if (result?.latexCode) {
      const blob = new Blob([result.latexCode], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'enhanced-resume.tex'
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const resetProcess = () => {
    setStep(1)
    setFile(null)
    setJobDescription('')
    setSelectedEnhancements(['ats-optimization', 'impact-quantification', 'keyword-enhancement'])
    setResult(null)
    setError('')
  }

  // Step 3: Results View
  if (step === 3 && result) {
    return (
      <div className="min-h-screen bg-dark-900 relative overflow-hidden">
        <div className="absolute inset-0 cyber-grid opacity-20" />
        <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 bg-cyber-green/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-cyber-green" />
            </div>
            <h1 className="text-4xl font-bold text-white font-cyber mb-4">
              🎯 Resume Enhanced Successfully!
            </h1>
            <p className="text-xl text-gray-300 font-tech mb-4">
              Applied {selectedEnhancements.length} enhancements based on your job requirements
            </p>
            <div className="text-sm text-gray-400">
              Processing time: {result.processingTime}ms | Changes: {result.changesCount || 0}
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Changes Summary */}
            <div className="glass-morph rounded-2xl p-6 border border-cyber-blue/30">
              <h3 className="text-xl font-bold text-white font-cyber mb-4 flex items-center">
                <Eye className="w-5 h-5 mr-2 text-cyber-blue" />
                Changes Made
              </h3>
              
              {result.appliedEnhancements?.map((enhancement, index) => (
                <div key={index} className="mb-4 p-3 bg-dark-800 rounded-lg border border-cyber-blue/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-cyber-blue font-bold text-sm">{enhancement.name}</span>
                    <span className="text-green-400 text-xs">{enhancement.changesCount} changes</span>
                  </div>
                  <div className="space-y-1">
                    {enhancement.changes?.slice(0, 3).map((change, idx) => (
                      <div key={idx} className="text-xs text-gray-300 flex items-center">
                        <ChevronRight className="w-3 h-3 mr-1 text-cyber-green" />
                        {change}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              <Button
                onClick={resetProcess}
                variant="outline"
                className="w-full mt-4 border-cyber-blue text-cyber-blue"
              >
                ← Process Another Resume
              </Button>
            </div>

            {/* Enhanced Resume Preview */}
            <div className="glass-morph rounded-2xl p-6 border border-cyber-purple/30">
              <h3 className="text-xl font-bold text-white font-cyber mb-4">📊 Enhanced Resume Data</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Name:</span>
                  <span className="text-white">{result.enhancedData?.personalInfo?.name || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Experience Entries:</span>
                  <span className="text-white">{result.enhancedData?.experience?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Skills Count:</span>
                  <span className="text-white">{result.enhancedData?.skills?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Keywords Added:</span>
                  <span className="text-cyber-green">{result.keywordsAdded || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Achievements Quantified:</span>
                  <span className="text-cyber-green">{result.achievementsQuantified || 0}</span>
                </div>
              </div>

              {/* Before/After Comparison */}
              {result.beforeAfter && (
                <div className="mt-6 p-4 bg-dark-800 rounded-lg border border-gray-600">
                  <h4 className="text-cyber-purple font-bold mb-2 text-sm">Sample Improvement:</h4>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-red-400">Before:</span>
                      <div className="text-gray-400 italic">{result.beforeAfter.before}</div>
                    </div>
                    <div>
                      <span className="text-green-400">After:</span>
                      <div className="text-gray-300">{result.beforeAfter.after}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* LaTeX Code Output */}
            <div className="glass-morph rounded-2xl p-6 border border-cyber-green/30">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white font-cyber">📝 LaTeX Code</h3>
                <div className="flex space-x-2">
                  <Button
                    onClick={copyLatex}
                    variant="outline"
                    size="sm"
                    className="border-cyber-green text-cyber-green"
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </Button>
                  <Button
                    onClick={downloadLatex}
                    variant="primary"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
              
              <div className="bg-black/30 rounded-lg p-4 border border-cyber-green/20 max-h-96 overflow-auto">
                <pre className="text-green-400 text-xs font-mono whitespace-pre-wrap">
                  {result.latexCode ? result.latexCode.substring(0, 1000) + '...' : 'No LaTeX code generated'}
                </pre>
              </div>

              <div className="mt-4 p-4 bg-cyber-green/10 rounded-lg border border-cyber-green/20">
                <h4 className="text-cyber-green font-bold mb-2">🚀 Next Steps:</h4>
                <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
                  <li>Copy the LaTeX code above</li>
                  <li>Go to <a href="https://overleaf.com" target="_blank" className="text-cyber-blue hover:underline">overleaf.com</a></li>
                  <li>Create a new project and paste the code</li>
                  <li>Compile and download your enhanced PDF</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 relative overflow-hidden">
      <div className="absolute inset-0 cyber-grid opacity-20" />
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />
      
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white font-cyber mb-4">
            🎯 Production Resume Enhancement
          </h1>
          <p className="text-xl text-gray-300 font-tech">
            Professional AI-powered resume optimization with selective enhancements
          </p>
          
          {/* Progress Indicator */}
          <div className="flex justify-center items-center mt-8 space-x-4">
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${step >= 1 ? 'bg-cyber-blue/20 text-cyber-blue' : 'bg-gray-600 text-gray-400'}`}>
              <div className="w-8 h-8 rounded-full bg-current/20 flex items-center justify-center text-sm font-bold">1</div>
              <span>Upload & Job Description</span>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-500" />
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${step >= 2 ? 'bg-cyber-purple/20 text-cyber-purple' : 'bg-gray-600 text-gray-400'}`}>
              <div className="w-8 h-8 rounded-full bg-current/20 flex items-center justify-center text-sm font-bold">2</div>
              <span>Select Enhancements</span>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-500" />
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${step >= 3 ? 'bg-cyber-green/20 text-cyber-green' : 'bg-gray-600 text-gray-400'}`}>
              <div className="w-8 h-8 rounded-full bg-current/20 flex items-center justify-center text-sm font-bold">3</div>
              <span>Enhanced Results</span>
            </div>
          </div>
        </motion.div>

        {/* Step 1: Upload & Job Description */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-3xl mx-auto"
          >
            <div className="grid md:grid-cols-2 gap-6">
              {/* File Upload */}
              <div className="glass-morph rounded-2xl p-6 border border-cyber-blue/30">
                <h3 className="text-xl font-bold text-white font-cyber mb-4 flex items-center">
                  <Upload className="w-5 h-5 mr-2 text-cyber-blue" />
                  Upload Resume
                </h3>
                
                <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center mb-4">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                    id="resume-upload"
                  />
                  <label htmlFor="resume-upload" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-300 font-tech">
                      {file ? file.name : 'PDF, DOC, DOCX, or TXT files'}
                    </p>
                    <p className="text-gray-500 text-sm mt-1">Max 10MB</p>
                  </label>
                </div>
                
                {file && (
                  <div className="text-center">
                    <div className="inline-flex items-center space-x-2 text-cyber-green">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">File ready for processing</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Job Description */}
              <div className="glass-morph rounded-2xl p-6 border border-cyber-purple/30">
                <h3 className="text-xl font-bold text-white font-cyber mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-cyber-purple" />
                  Job Description
                </h3>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the complete job description here...

Example: We're looking for a Senior Software Engineer with expertise in React, Node.js, and AWS. The ideal candidate should have 3+ years of experience in full-stack development..."
                  className="w-full h-48 p-4 bg-dark-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 resize-none focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple text-sm"
                  rows={6}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-gray-500 text-xs">
                    {jobDescription.length} characters (minimum 20)
                  </span>
                  {jobDescription.length >= 20 && (
                    <div className="flex items-center space-x-1 text-cyber-green">
                      <CheckCircle className="w-3 h-3" />
                      <span className="text-xs">Ready</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mt-6 p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-400">{error}</span>
              </div>
            )}

            {/* Next Button */}
            <div className="text-center mt-8">
              <Button
                onClick={handleNextStep}
                disabled={!file || !jobDescription.trim() || jobDescription.trim().length < 20}
                variant="primary"
                className="px-8 py-3 text-lg"
              >
                Continue to Enhancement Selection
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Enhancement Selection */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-5xl mx-auto"
          >
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold text-white font-cyber mb-4">
                Select Enhancement Options
              </h2>
              <p className="text-gray-300 font-tech">
                Choose the AI enhancements you want to apply to your resume
              </p>
              <div className="mt-4 text-sm text-gray-400">
                Selected: {selectedEnhancements.length} enhancements | 
                Estimated processing time: {selectedEnhancements.length * 2}s
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ENHANCEMENT_OPTIONS.map((option) => {
                const isSelected = selectedEnhancements.includes(option.id)
                const IconComponent = option.icon
                
                return (
                  <motion.div
                    key={option.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`glass-morph rounded-2xl p-6 border cursor-pointer transition-all ${
                      isSelected 
                        ? `border-${option.color} bg-${option.color}/10` 
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                    onClick={() => toggleEnhancement(option.id)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-lg bg-${option.color}/20 flex items-center justify-center`}>
                        <IconComponent className={`w-6 h-6 text-${option.color}`} />
                      </div>
                      <div className="flex items-center space-x-2">
                        {option.popular && (
                          <span className="px-2 py-1 bg-cyber-blue/20 text-cyber-blue text-xs rounded-full">
                            Popular
                          </span>
                        )}
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          isSelected 
                            ? `border-${option.color} bg-${option.color}` 
                            : 'border-gray-500'
                        }`}>
                          {isSelected && <CheckCircle className="w-3 h-3 text-white" />}
                        </div>
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-bold text-white font-cyber mb-2">
                      {option.name}
                    </h3>
                    <p className="text-gray-400 text-sm mb-4">
                      {option.description}
                    </p>
                    
                    <div className="space-y-1">
                      <span className="text-xs text-gray-500">Examples:</span>
                      {option.examples.slice(0, 2).map((example, idx) => (
                        <div key={idx} className="text-xs text-gray-400 flex items-center">
                          <div className="w-1 h-1 bg-gray-500 rounded-full mr-2"></div>
                          {example}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Error Display */}
            {error && (
              <div className="mt-6 p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-400">{error}</span>
              </div>
            )}

            {/* Processing Status */}
            {isProcessing && (
              <div className="mt-8 p-6 glass-morph rounded-xl border border-cyber-blue/30">
                <div className="text-center">
                  <div className="w-16 h-16 bg-cyber-blue/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Loader className="w-8 h-8 text-cyber-blue animate-spin" />
                  </div>
                  <h3 className="text-lg font-bold text-white font-cyber mb-2">
                    AI Enhancement in Progress
                  </h3>
                  <p className="text-gray-300 text-sm mb-4">
                    Applying {selectedEnhancements.length} selected enhancements...
                  </p>
                  <div className="bg-dark-800 rounded-full h-2">
                    <div className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-between items-center mt-8">
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                className="border-gray-600 text-gray-400"
              >
                ← Back to Upload
              </Button>
              
              <Button
                onClick={handleEnhance}
                disabled={isProcessing || selectedEnhancements.length === 0}
                variant="primary"
                className="px-8 py-3 text-lg"
              >
                {isProcessing ? (
                  <>
                    <Loader className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5 mr-2" />
                    Apply {selectedEnhancements.length} Enhancements
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}