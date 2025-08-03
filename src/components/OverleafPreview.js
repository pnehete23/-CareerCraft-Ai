// PRODUCTION-GRADE OVERLEAF-STYLE LATEX PREVIEW COMPONENT
'use client'
import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Download, 
  Eye, 
  FileText, 
  Loader, 
  AlertCircle, 
  CheckCircle, 
  RefreshCw,
  Maximize,
  Minimize,
  Copy,
  Share,
  Settings,
  Zap
} from 'lucide-react'
import Button from '../ui/Button'

export default function OverleafPreview({ 
  resumeData, 
  template = 'modern', 
  onDataChange,
  className = '' 
}) {
  const [latexCode, setLatexCode] = useState('')
  const [htmlPreview, setHtmlPreview] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [error, setError] = useState(null)
  const [lastGenerated, setLastGenerated] = useState(null)
  const [isClient, setIsClient] = useState(false)
  const [previewMode, setPreviewMode] = useState('visual') // 'visual', 'latex', 'split'
  
  const previewRef = useRef(null)
  const debounceRef = useRef(null)

  useEffect(() => {
    setIsClient(true)
  }, [])

  // Debounced generation function
  const debouncedGenerate = useCallback((data) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    
    debounceRef.current = setTimeout(() => {
      generatePreview(data)
    }, 100) // Reduced to 100ms for faster response
  }, [])

  // Generate preview when resume data changes
  useEffect(() => {
    if (resumeData && isClient) {
      const dataString = JSON.stringify(resumeData)
      if (dataString !== lastGenerated) {
        debouncedGenerate(resumeData)
        setLastGenerated(dataString)
      }
    }
  }, [resumeData, isClient, lastGenerated, debouncedGenerate])

  // Generate LaTeX and preview
  const generatePreview = async (data) => {
    if (!data?.personalInfo?.name) {
      setHtmlPreview(generateEmptyPreview())
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      console.log('🔄 OVERLEAF PREVIEW: Generating LaTeX...')
      
      const response = await fetch('/api/generate-latex', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeData: data,
          template,
          enhancementLevel: 'professional',
          targetRole: data.personalInfo?.title || 'Professional',
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate LaTeX')
      }

      const result = await response.json()
      
      if (result.success && result.latexCode) {
        setLatexCode(result.latexCode)
        setHtmlPreview(convertLatexToHTML(result.latexCode, data))
        console.log('✅ OVERLEAF PREVIEW: LaTeX generated successfully')
      } else {
        throw new Error('Invalid response from LaTeX generator')
      }

    } catch (error) {
      console.error('❌ OVERLEAF PREVIEW: Generation error:', error)
      setError(error.message)
      setHtmlPreview(generateErrorPreview(error.message))
    } finally {
      setIsGenerating(false)
    }
  }

  // Generate empty state preview
  const generateEmptyPreview = () => `
    <div class="empty-preview">
      <div class="empty-icon">📄</div>
      <h3>Start Building Your Resume</h3>
      <p>Enter your personal information to see a live preview of your professional resume.</p>
    </div>
  `

  // Generate error state preview
  const generateErrorPreview = (errorMessage) => `
    <div class="error-preview">
      <div class="error-icon">⚠️</div>
      <h3>Preview Generation Error</h3>
      <p>${errorMessage}</p>
      <p>Please check your information and try again.</p>
    </div>
  `

  // Convert LaTeX to HTML preview (simplified for speed)
  const convertLatexToHTML = (latex, data) => {
    try {
      // Fast, optimized LaTeX to HTML conversion
      const personalInfo = data.personalInfo || {}
      const experience = data.experience || []
      const education = data.education || []
      const skills = Array.isArray(data.skills) ? data.skills : []
      const projects = data.projects || []
      const achievements = data.achievements || []

      return `
        <div class="resume-preview">
          <!-- Header -->
          <div class="resume-header">
            <h1 class="name">${personalInfo.name || 'Your Name'}</h1>
            <h2 class="title">${personalInfo.title || 'Professional Title'}</h2>
            <div class="contact-info">
              ${personalInfo.email ? `<span class="contact-item">📧 ${personalInfo.email}</span>` : ''}
              ${personalInfo.phone ? `<span class="contact-item">📱 ${personalInfo.phone}</span>` : ''}
              ${personalInfo.address ? `<span class="contact-item">📍 ${personalInfo.address}</span>` : ''}
              ${personalInfo.linkedin ? `<span class="contact-item">💼 LinkedIn</span>` : ''}
            </div>
          </div>

          <!-- Professional Summary -->
          ${data.summary ? `
            <div class="resume-section">
              <h3 class="section-title">Professional Summary</h3>
              <p class="summary">${data.summary}</p>
            </div>
          ` : ''}

          <!-- Experience -->
          ${experience.length > 0 ? `
            <div class="resume-section">
              <h3 class="section-title">Work Experience</h3>
              ${experience.map(exp => `
                <div class="experience-item">
                  <div class="job-header">
                    <h4 class="job-title">${exp.position || 'Position'}</h4>
                    <span class="company">${exp.company || 'Company'}</span>
                    <span class="duration">${exp.startDate || ''} - ${exp.current ? 'Present' : exp.endDate || ''}</span>
                  </div>
                  ${exp.description ? `<p class="job-description">${exp.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Education -->
          ${education.length > 0 ? `
            <div class="resume-section">
              <h3 class="section-title">Education</h3>
              ${education.map(edu => `
                <div class="education-item">
                  <h4 class="degree">${edu.degree || 'Degree'}</h4>
                  <span class="institution">${edu.institution || 'Institution'}</span>
                  <span class="year">${edu.year || ''}</span>
                  ${edu.grade ? `<span class="grade">${edu.grade}</span>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Skills -->
          ${skills.length > 0 ? `
            <div class="resume-section">
              <h3 class="section-title">Skills</h3>
              <div class="skills-list">
                ${skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Projects -->
          ${projects.length > 0 ? `
            <div class="resume-section">
              <h3 class="section-title">Projects</h3>
              ${projects.map(project => `
                <div class="project-item">
                  <h4 class="project-name">${project.name || project.title || 'Project'}</h4>
                  ${project.technologies ? `<span class="technologies">${project.technologies}</span>` : ''}
                  ${project.description ? `<p class="project-description">${project.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Achievements -->
          ${achievements.length > 0 ? `
            <div class="resume-section">
              <h3 class="section-title">Achievements</h3>
              <ul class="achievements-list">
                ${achievements.map(achievement => `
                  <li class="achievement-item">${achievement}</li>
                `).join('')}
              </ul>
            </div>
          ` : ''}
        </div>
      `
    } catch (error) {
      console.error('HTML conversion error:', error)
      return generateErrorPreview('Failed to convert LaTeX to preview')
    }
  }

  // Download PDF function - Fixed and bulletproof
  const downloadPDF = async () => {
    if (!latexCode) {
      alert('Please generate a preview first')
      return
    }

    try {
      setIsGenerating(true)
      console.log('📥 OVERLEAF PREVIEW: Starting bulletproof PDF download...')

      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latexCode,
          userData: resumeData,
          template,
          quality: 'high',
          fileName: `${resumeData?.personalInfo?.name || 'resume'}_${Date.now()}`
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate PDF')
      }

      const result = await response.json()
      
      if (result.success) {
        if (result.pdf) {
          // Handle actual PDF download
          try {
            // Convert base64 to binary data
            const binaryString = atob(result.pdf)
            const bytes = new Uint8Array(binaryString.length)
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i)
            }
            
            const pdfBlob = new Blob([bytes], { type: 'application/pdf' })
            const url = URL.createObjectURL(pdfBlob)
            const link = document.createElement('a')
            link.href = url
            link.download = result.fileName || 'resume.pdf'
            link.style.display = 'none'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
            
            console.log('✅ OVERLEAF PREVIEW: PDF downloaded successfully')
            alert('PDF downloaded successfully!')
          } catch (downloadError) {
            console.error('PDF download error:', downloadError)
            throw new Error('Failed to process PDF download')
          }
        } else if (result.fallback) {
          // Handle fallback scenarios
          if (result.htmlPreview) {
            // Download HTML version
            const htmlBlob = new Blob([result.htmlPreview], { type: 'text/html' })
            const url = URL.createObjectURL(htmlBlob)
            const link = document.createElement('a')
            link.href = url
            link.download = result.fileName || 'resume.html'
            link.style.display = 'none'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
            
            alert('PDF service unavailable. HTML version downloaded. You can print it as PDF from your browser.')
          }
          
          if (result.latexCode) {
            // Also offer LaTeX download
            const latexBlob = new Blob([result.latexCode], { type: 'text/plain' })
            const url = URL.createObjectURL(latexBlob)
            const link = document.createElement('a')
            link.href = url
            link.download = `${resumeData?.personalInfo?.name || 'resume'}.tex`
            link.style.display = 'none'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
            
            console.log('✅ OVERLEAF PREVIEW: LaTeX file also downloaded for manual compilation')
          }
          
          if (result.overleafInstructions) {
            console.log('📋 Overleaf Instructions:', result.overleafInstructions)
          }
        } else {
          throw new Error('No PDF or fallback content received')
        }
      } else {
        throw new Error(result.error || 'PDF generation failed')
      }

    } catch (error) {
      console.error('❌ OVERLEAF PREVIEW: PDF download error:', error)
      
      // Enhanced error handling with specific messages
      let errorMessage = 'PDF generation failed. '
      
      if (error.message.includes('network') || error.message.includes('fetch')) {
        errorMessage += 'Please check your internet connection and try again.'
      } else if (error.message.includes('LaTeX')) {
        errorMessage += 'There was an issue with the resume format. Please check your information and try again.'
      } else {
        errorMessage += error.message
      }
      
      alert(errorMessage)
      
      // Fallback: offer LaTeX download if available
      if (latexCode) {
        const shouldDownloadLatex = confirm(
          'PDF generation failed. Would you like to download the LaTeX code to compile manually on Overleaf?'
        )
        
        if (shouldDownloadLatex) {
          const latexBlob = new Blob([latexCode], { type: 'text/plain' })
          const url = URL.createObjectURL(latexBlob)
          const link = document.createElement('a')
          link.href = url
          link.download = `${resumeData?.personalInfo?.name || 'resume'}.tex`
          link.style.display = 'none'
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          URL.revokeObjectURL(url)
          
          alert('LaTeX file downloaded! Visit overleaf.com, create a new project, and paste this code to generate your PDF.')
        }
      }
    } finally {
      setIsGenerating(false)
    }
  }

  // Copy LaTeX to clipboard
  const copyLatex = async () => {
    if (!latexCode) return
    
    try {
      await navigator.clipboard.writeText(latexCode)
      alert('LaTeX code copied to clipboard!')
    } catch (error) {
      console.error('Copy error:', error)
    }
  }

  // Toggle fullscreen
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  // Memoized preview content
  const previewContent = useMemo(() => {
    if (!isClient) {
      return '<div class="loading-preview">Loading preview...</div>'
    }
    
    if (isGenerating) {
      return '<div class="loading-preview"><div class="spinner"></div><p>Generating professional preview...</p></div>'
    }
    
    return htmlPreview || generateEmptyPreview()
  }, [htmlPreview, isGenerating, isClient])

  if (!isClient) {
    return (
      <div className="flex items-center justify-center h-64 bg-dark-800 rounded-lg border border-cyber-blue/20">
        <div className="animate-spin w-8 h-8 border-2 border-cyber-blue border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <motion.div
      className={`relative h-full bg-dark-800 border border-cyber-blue/20 rounded-lg overflow-hidden ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-cyber-blue/20 bg-dark-700">
        <div className="flex items-center space-x-3">
          <FileText className="w-5 h-5 text-cyber-blue" />
          <h3 className="text-white font-bold font-cyber">Live Preview</h3>
          {isGenerating && (
            <div className="flex items-center space-x-2 text-cyber-blue">
              <Loader className="w-4 h-4 animate-spin" />
              <span className="text-sm font-tech">Generating...</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Preview Mode Toggle */}
          <div className="flex bg-dark-600 rounded-lg p-1">
            <button
              onClick={() => setPreviewMode('visual')}
              className={`px-3 py-1 rounded text-sm font-tech transition-colors ${
                previewMode === 'visual' 
                  ? 'bg-cyber-blue text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Visual
            </button>
            <button
              onClick={() => setPreviewMode('latex')}
              className={`px-3 py-1 rounded text-sm font-tech transition-colors ${
                previewMode === 'latex' 
                  ? 'bg-cyber-blue text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              LaTeX
            </button>
            <button
              onClick={() => setPreviewMode('overleaf')}
              className={`px-3 py-1 rounded text-sm font-tech transition-colors ${
                previewMode === 'overleaf' 
                  ? 'bg-cyber-green text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Overleaf
            </button>
          </div>

          {/* Action Buttons */}
          {latexCode && (
            <>
              <Button
                onClick={copyLatex}
                variant="outline"
                size="sm"
                className="border-gray-600"
              >
                <Copy className="w-4 h-4" />
              </Button>
              
              <Button
                onClick={downloadPDF}
                variant="primary"
                size="sm"
                disabled={isGenerating}
                className="flex items-center space-x-1"
              >
                {isGenerating ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>PDF</span>
              </Button>
            </>
          )}
          
          <Button
            onClick={toggleFullscreen}
            variant="outline"
            size="sm"
            className="border-gray-600"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Preview Content */}
      <div 
        className={`relative ${isFullscreen ? 'fixed inset-0 z-50 bg-dark-900' : 'h-[calc(100%-80px)]'}`}
      >
        <div className="h-full overflow-auto">
          {previewMode === 'visual' ? (
            <div 
              ref={previewRef}
              className="resume-preview-container p-6"
              dangerouslySetInnerHTML={{ __html: previewContent }}
            />
          ) : previewMode === 'latex' ? (
            <div className="h-full bg-dark-900 p-4">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-white font-tech">LaTeX Source Code</h4>
                {latexCode && (
                  <button
                    onClick={copyLatex}
                    className="text-cyber-blue hover:text-cyber-green transition-colors text-sm font-tech flex items-center space-x-1"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy Code</span>
                  </button>
                )}
              </div>
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap overflow-auto h-full bg-black/30 p-4 rounded border border-cyber-blue/20">
                {latexCode || '// LaTeX code will appear here after generation...'}
              </pre>
            </div>
          ) : (
            <div className="h-full bg-dark-900 p-4">
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <div className="w-20 h-20 bg-cyber-green/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FileText className="w-10 h-10 text-cyber-green" />
                  </div>
                  <h3 className="text-xl font-bold text-white font-cyber mb-4">
                    Ready for Overleaf!
                  </h3>
                  <p className="text-gray-300 font-tech mb-6">
                    Your enhanced LaTeX code is ready. Copy the code and paste it into Overleaf for professional PDF generation.
                  </p>
                  
                  {latexCode ? (
                    <div className="space-y-4">
                      <button
                        onClick={copyLatex}
                        className="cyber-button px-6 py-3 bg-cyber-green/20 border-cyber-green text-cyber-green hover:bg-cyber-green/30 transition-all flex items-center space-x-2 mx-auto"
                      >
                        <Copy className="w-5 h-5" />
                        <span>Copy LaTeX Code</span>
                      </button>
                      
                      <div className="text-left bg-dark-800 rounded-lg p-4 border border-cyber-green/20">
                        <h4 className="text-cyber-green font-bold mb-2">📋 Next Steps:</h4>
                        <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
                          <li>Copy the LaTeX code above</li>
                          <li>Go to <a href="https://overleaf.com" target="_blank" className="text-cyber-blue hover:underline">overleaf.com</a></li>
                          <li>Create a new project</li>
                          <li>Paste the code and compile</li>
                          <li>Download your professional PDF resume</li>
                        </ol>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm">Generate LaTeX code first to see Overleaf instructions</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute bottom-4 left-4 right-4 bg-red-500/20 border border-red-500 rounded-lg p-4"
            >
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-400 font-tech">{error}</span>
                <Button
                  onClick={() => setError(null)}
                  variant="outline"
                  size="sm"
                  className="ml-auto"
                >
                  ✕
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .resume-preview-container {
          font-family: 'Times New Roman', serif;
          line-height: 1.6;
          color: #333;
          background: white;
          margin: 0 auto;
          max-width: 8.5in;
          min-height: 11in;
          box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }

        .resume-preview {
          padding: 1in;
        }

        .resume-header {
          text-align: center;
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }

        .name {
          font-size: 28px;
          font-weight: bold;
          margin: 0 0 5px 0;
          color: #2563eb;
        }

        .title {
          font-size: 18px;
          margin: 0 0 15px 0;
          color: #666;
        }

        .contact-info {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 20px;
        }

        .contact-item {
          font-size: 14px;
          color: #555;
        }

        .resume-section {
          margin-bottom: 25px;
        }

        .section-title {
          font-size: 16px;
          font-weight: bold;
          color: #2563eb;
          border-bottom: 1px solid #ccc;
          padding-bottom: 5px;
          margin-bottom: 15px;
        }

        .summary {
          font-size: 14px;
          text-align: justify;
        }

        .experience-item, .education-item, .project-item {
          margin-bottom: 20px;
        }

        .job-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .job-title, .degree, .project-name {
          font-size: 14px;
          font-weight: bold;
          margin: 0;
        }

        .company, .institution {
          font-style: italic;
          color: #666;
        }

        .duration, .year, .grade {
          font-size: 13px;
          color: #888;
        }

        .job-description, .project-description {
          font-size: 13px;
          margin: 8px 0 0 0;
          text-align: justify;
        }

        .skills-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .skill-tag {
          background: #f0f0f0;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          color: #333;
        }

        .achievements-list {
          list-style: none;
          padding: 0;
        }

        .achievement-item {
          position: relative;
          padding-left: 20px;
          margin-bottom: 8px;
          font-size: 13px;
        }

        .achievement-item::before {
          content: "•";
          position: absolute;
          left: 0;
          color: #2563eb;
          font-weight: bold;
        }

        .empty-preview, .error-preview, .loading-preview {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 400px;
          text-align: center;
          color: #666;
          background: white;
        }

        .empty-icon, .error-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #2563eb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .technologies {
          font-size: 12px;
          color: #2563eb;
          font-style: italic;
        }
      `}</style>
    </motion.div>
  )
} 