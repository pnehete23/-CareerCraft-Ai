'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText, Loader, CheckCircle, Copy, Download, AlertCircle } from 'lucide-react'
import Button from '../ui/Button'

export default function OneClickEnhancer() {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    setFile(selectedFile)
    setError('')
  }

  const handleEnhance = async () => {
    // Validation
    if (!file) {
      setError('Please upload a resume file (PDF, DOC, or TXT)')
      return
    }
    
    if (!jobDescription.trim() || jobDescription.trim().length < 20) {
      setError('Please enter a job description (at least 20 characters)')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('jobDescription', jobDescription.trim())

      console.log('🚀 Starting optimized one-click enhancement...')

      const response = await fetch('/api/one-click-enhance', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setResult(data)
        console.log(`✅ Enhancement completed in ${data.processingTime}ms!`)
      } else {
        // Handle specific error types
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

  // Show result if we have one
  if (result) {
    return (
      <div className="min-h-screen bg-dark-900 relative overflow-hidden">
        <div className="absolute inset-0 cyber-grid opacity-20" />
        <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />
        
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 bg-cyber-green/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-cyber-green" />
            </div>
            <h1 className="text-4xl font-bold text-white font-cyber mb-4">
              ✅ Resume Enhanced Successfully!
            </h1>
            <p className="text-xl text-gray-300 font-tech mb-4">
              Your resume has been optimized with AI enhancements. Copy the LaTeX code to Overleaf.
            </p>
            <div className="text-sm text-gray-400">
              File: {result.fileName} | Processing time: {result.processingTime}ms
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Enhanced Data Preview */}
            <div className="glass-morph rounded-2xl p-6 border border-cyber-blue/30">
              <h3 className="text-xl font-bold text-white font-cyber mb-4">📊 Enhanced Resume Data</h3>
              <div className="space-y-4 text-sm">
                <div>
                  <span className="text-cyber-blue font-bold">Name:</span>
                  <span className="text-white ml-2">{result.enhancedData?.personalInfo?.name || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-cyber-blue font-bold">Experience:</span>
                  <span className="text-white ml-2">{result.enhancedData?.experience?.length || 0} positions</span>
                </div>
                <div>
                  <span className="text-cyber-blue font-bold">Skills:</span>
                  <span className="text-white ml-2">{result.enhancedData?.skills?.length || 0} skills</span>
                </div>
                <div>
                  <span className="text-cyber-blue font-bold">Education:</span>
                  <span className="text-white ml-2">{result.enhancedData?.education?.length || 0} entries</span>
                </div>
              </div>
              
              <Button
                onClick={() => setResult(null)}
                variant="outline"
                className="w-full mt-6 border-cyber-blue text-cyber-blue"
              >
                ← Process Another Resume
              </Button>
            </div>

            {/* LaTeX Code Output */}
            <div className="glass-morph rounded-2xl p-6 border border-cyber-green/30">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white font-cyber">📝 Enhanced LaTeX Code</h3>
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
                  {result.latexCode || 'No LaTeX code generated'}
                </pre>
              </div>

              <div className="mt-4 p-4 bg-cyber-green/10 rounded-lg border border-cyber-green/20">
                <h4 className="text-cyber-green font-bold mb-2">🚀 Next Steps:</h4>
                <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
                  <li>Copy the LaTeX code above</li>
                  <li>Go to <a href="https://overleaf.com" target="_blank" className="text-cyber-blue hover:underline">overleaf.com</a></li>
                  <li>Create a new project</li>
                  <li>Paste the code and compile</li>
                  <li>Download your professional PDF</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Main upload interface
  return (
    <div className="min-h-screen bg-dark-900 relative overflow-hidden">
      <div className="absolute inset-0 cyber-grid opacity-20" />
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white font-cyber mb-4">
            🚀 One-Click AI Resume Enhancement
          </h1>
          <p className="text-xl text-gray-300 font-tech">
            Upload your resume + job description → Get enhanced LaTeX code instantly
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          {/* File Upload */}
          <div className="glass-morph rounded-2xl p-8 border border-cyber-blue/30 mb-6">
            <h3 className="text-xl font-bold text-white font-cyber mb-4">📄 Upload Resume</h3>
            
            <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center mb-4">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
                id="resume-upload"
              />
              <label htmlFor="resume-upload" className="cursor-pointer">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-300 font-tech">
                  {file ? file.name : 'Click to upload PDF, DOC, or TXT file'}
                </p>
              </label>
            </div>
          </div>

          {/* Job Description */}
          <div className="glass-morph rounded-2xl p-8 border border-cyber-purple/30 mb-6">
            <h3 className="text-xl font-bold text-white font-cyber mb-4">📋 Job Description</h3>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description here..."
              className="w-full h-32 p-4 bg-dark-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 resize-none focus:border-cyber-purple focus:ring-1 focus:ring-cyber-purple"
              rows={4}
            />
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400">{error}</span>
            </div>
          )}

          {/* Processing Status */}
          {isProcessing && (
            <div className="mb-6 p-6 glass-morph rounded-xl border border-cyber-blue/30">
              <div className="text-center">
                <div className="w-16 h-16 bg-cyber-blue/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Loader className="w-8 h-8 text-cyber-blue animate-spin" />
                </div>
                <h3 className="text-lg font-bold text-white font-cyber mb-2">
                  AI Enhancement in Progress
                </h3>
                <p className="text-gray-300 text-sm">
                  Extracting text → Parsing data → Applying enhancements → Generating LaTeX
                </p>
                <div className="mt-4 bg-dark-800 rounded-full h-2">
                  <div className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full animate-pulse" style={{width: '70%'}}></div>
                </div>
              </div>
            </div>
          )}

          {/* Enhance Button */}
          <div className="text-center">
            <Button
              onClick={handleEnhance}
              disabled={isProcessing || !file || !jobDescription.trim()}
              variant="primary"
              className="px-12 py-4 text-lg"
            >
              {isProcessing ? (
                <>
                  <Loader className="w-6 h-6 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <FileText className="w-6 h-6 mr-2" />
                  🚀 Enhance Resume with AI
                </>
              )}
            </Button>
          </div>

          {/* Process Steps */}
          <div className="mt-8 p-6 glass-morph rounded-xl border border-cyber-green/20">
            <h3 className="text-lg font-bold text-white font-cyber mb-3">
              ⚡ What happens in one click:
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-300">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-cyber-blue/20 rounded-full flex items-center justify-center text-cyber-blue font-bold text-xs">1</div>
                <span>Extract resume data</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-cyber-purple/20 rounded-full flex items-center justify-center text-cyber-purple font-bold text-xs">2</div>
                <span>Parse with AI</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-cyber-green/20 rounded-full flex items-center justify-center text-cyber-green font-bold text-xs">3</div>
                <span>Apply all enhancements</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-yellow-500/20 rounded-full flex items-center justify-center text-yellow-500 font-bold text-xs">4</div>
                <span>Generate LaTeX code</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}