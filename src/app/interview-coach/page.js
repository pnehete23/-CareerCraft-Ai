'use client'

import { useState } from 'react'
import InterviewCoachEnhanced from '@/components/InterviewCoachEnhanced'
import { Upload, FileText, Loader2, ChevronRight, Brain, Sparkles, Target } from 'lucide-react'
import { toast, Toaster } from 'react-hot-toast'

export default function InterviewCoachPage() {
  const [resumeContent, setResumeContent] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [isExtracting, setIsExtracting] = useState(false)
  const [showCoach, setShowCoach] = useState(false)

  const extractPDFContent = async (file) => {
    setIsExtracting(true)
    try {
      // Try client-side extraction first
      const arrayBuffer = await file.arrayBuffer()
      
      try {
        const pdfjs = await import('pdfjs-dist')
        const pdfjsLib = pdfjs.default || pdfjs
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
        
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
          return fullText.trim()
        }
      } catch (pdfError) {
        console.error('PDF.js extraction failed:', pdfError)
      }
      
      // Fallback to basic text extraction
      const uint8Array = new Uint8Array(arrayBuffer)
      const decoder = new TextDecoder('utf-8', { fatal: false, ignoreBOM: true })
      const rawText = decoder.decode(uint8Array)
      
      const textPatterns = rawText.match(/[\w\s.,;:!?'"()-]{15,}/g) || []
      const extractedText = textPatterns
        .filter(text => {
          const trimmed = text.trim()
          return trimmed.length > 15 && 
                 !/^\d+$/.test(trimmed) && 
                 /[a-zA-Z]/.test(trimmed)
        })
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
      
      return extractedText
    } catch (error) {
      console.error('PDF extraction error:', error)
      throw new Error('Failed to extract PDF content')
    } finally {
      setIsExtracting(false)
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setResumeFile(file)
    
    if (file.type === 'application/pdf') {
      try {
        const content = await extractPDFContent(file)
        setResumeContent(content)
        toast.success('Resume uploaded successfully!')
      } catch (error) {
        toast.error('Failed to extract PDF content. Please try a different file.')
      }
    } else if (file.type === 'text/plain') {
      const text = await file.text()
      setResumeContent(text)
      toast.success('Resume uploaded successfully!')
    } else {
      toast.error('Please upload a PDF or TXT file')
    }
  }

  const startCoaching = () => {
    if (!resumeContent || resumeContent.length < 50) {
      toast.error('Please upload your resume first')
      return
    }
    
    if (!jobDescription || jobDescription.length < 20) {
      toast.error('Please enter a job description')
      return
    }
    
    setShowCoach(true)
  }

  if (showCoach) {
    return (
      <>
        <Toaster position="top-right" />
        <InterviewCoachEnhanced 
          resumeContent={resumeContent}
          jobDescription={jobDescription}
          onClose={() => setShowCoach(false)}
        />
      </>
    )
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-full mb-6">
              <Brain className="w-10 h-10 text-primary-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              AI Interview Coach
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Practice with personalized interview questions based on your resume and target job. 
              Get AI-powered feedback to ace your next interview.
            </p>
          </div>

          {/* Main Content */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Step 1: Upload Resume */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4 flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-primary-600 text-white rounded-full text-sm font-bold mr-3">
                  1
                </span>
                Upload Your Resume
              </h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-400 transition-colors">
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="resume-upload"
                  className="cursor-pointer"
                >
                  {resumeFile ? (
                    <div className="space-y-2">
                      <FileText className="w-12 h-12 text-primary-600 mx-auto" />
                      <p className="text-lg font-medium text-gray-900">{resumeFile.name}</p>
                      <p className="text-sm text-gray-500">Click to change file</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                      <p className="text-lg font-medium text-gray-700">
                        Drop your resume here or click to upload
                      </p>
                      <p className="text-sm text-gray-500">PDF or TXT files only</p>
                    </div>
                  )}
                </label>
              </div>

              {isExtracting && (
                <div className="mt-4 flex items-center justify-center text-primary-600">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  <span>Extracting resume content...</span>
                </div>
              )}
            </div>

            {/* Step 2: Job Description */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4 flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-primary-600 text-white rounded-full text-sm font-bold mr-3">
                  2
                </span>
                Enter Job Description
              </h2>
              
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              />
              <p className="text-sm text-gray-500 mt-2">
                The more detailed the job description, the more tailored your interview questions will be.
              </p>
            </div>

            {/* Start Button */}
            <div className="text-center">
              <button
                onClick={startCoaching}
                disabled={!resumeContent || !jobDescription || isExtracting}
                className="inline-flex items-center px-8 py-4 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start Interview Practice
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            </div>

            {/* Features */}
            <div className="mt-12 grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Brain className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">AI-Powered Questions</h3>
                <p className="text-sm text-gray-600">
                  Get questions tailored to your experience and the job requirements
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Target className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Instant Feedback</h3>
                <p className="text-sm text-gray-600">
                  Receive detailed evaluation and suggestions for improvement
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-2">STAR Method</h3>
                <p className="text-sm text-gray-600">
                  Learn to structure your answers using the proven STAR technique
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}