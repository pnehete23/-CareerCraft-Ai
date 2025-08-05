'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText,
  Download,
  Copy,
  CheckCircle,
  Sparkles,
  Code,
  Eye,
  X,
  Loader
} from 'lucide-react'

const LaTeXPreview = ({ 
  latexCode, 
  resumeData,
  isOpen,
  onClose,
  onDownload
}) => {
  const [copiedToClipboard, setCopiedToClipboard] = useState(false)
  const [previewMode, setPreviewMode] = useState('visual') // 'visual' or 'code'
  const [isGenerating, setIsGenerating] = useState(true)

  useEffect(() => {
    // Simulate LaTeX generation
    if (isOpen) {
      setIsGenerating(true)
      setTimeout(() => {
        setIsGenerating(false)
      }, 2000)
    }
  }, [isOpen])

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(latexCode)
      setCopiedToClipboard(true)
      setTimeout(() => setCopiedToClipboard(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const sampleLatexCode = latexCode || `\\documentclass[letterpaper,11pt]{article}
\\usepackage[margin=0.75in]{geometry}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{xcolor}

\\definecolor{headercolor}{RGB}{147, 51, 234}
\\definecolor{linkcolor}{RGB}{147, 51, 234}

\\hypersetup{
    colorlinks=true,
    linkcolor=linkcolor,
    urlcolor=linkcolor
}

\\begin{document}

% Header
\\begin{center}
    {\\LARGE \\textbf{\\color{headercolor}${resumeData?.name || 'Your Name'}}} \\\\[0.5em]
    ${resumeData?.email || 'email@example.com'} \\quad | \\quad ${resumeData?.phone || '+1 234 567 8900'} \\\\
    \\href{https://linkedin.com/in/yourprofile}{LinkedIn} \\quad | \\quad \\href{https://github.com/yourusername}{GitHub}
\\end{center}

\\vspace{0.5em}

% Professional Summary
\\section*{\\color{headercolor}Professional Summary}
${resumeData?.summary || 'Experienced professional with a proven track record in delivering high-quality results. Skilled in modern technologies and passionate about continuous learning and innovation.'}

% Experience
\\section*{\\color{headercolor}Experience}
\\begin{itemize}[leftmargin=0pt, labelsep=0pt, itemsep=0.5em]
    \\item[] \\textbf{Senior Software Engineer} \\hfill \\textit{Jan 2022 - Present} \\\\
    \\textit{Tech Company Inc.} \\\\
    • Led development of microservices architecture improving system performance by 40\\% \\\\
    • Mentored team of 5 junior developers and conducted code reviews \\\\
    • Implemented CI/CD pipelines reducing deployment time by 60\\%
\\end{itemize}

% Skills
\\section*{\\color{headercolor}Skills}
\\textbf{Programming:} JavaScript, Python, Java, TypeScript \\\\
\\textbf{Frameworks:} React, Node.js, Spring Boot, Next.js \\\\
\\textbf{Tools:} Docker, Kubernetes, AWS, Git, Jenkins

\\end{document}`

  const visualPreview = (
    <div className="bg-white p-8 rounded-xl shadow-inner font-serif text-gray-800">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-purple-600 mb-2">
          {resumeData?.name || 'Your Name'}
        </h1>
        <p className="text-gray-600">
          {resumeData?.email || 'email@example.com'} | {resumeData?.phone || '+1 234 567 8900'}
        </p>
        <p className="text-purple-600">
          <span className="underline cursor-pointer">LinkedIn</span> | <span className="underline cursor-pointer">GitHub</span>
        </p>
      </div>

      {/* Professional Summary */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-purple-600 mb-2 border-b-2 border-purple-200 pb-1">
          Professional Summary
        </h2>
        <p className="text-gray-700 leading-relaxed">
          {resumeData?.summary || 'Experienced professional with a proven track record in delivering high-quality results. Skilled in modern technologies and passionate about continuous learning and innovation.'}
        </p>
      </div>

      {/* Experience */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-purple-600 mb-2 border-b-2 border-purple-200 pb-1">
          Experience
        </h2>
        <div className="mb-4">
          <div className="flex justify-between items-baseline mb-1">
            <h3 className="font-bold text-gray-800">Senior Software Engineer</h3>
            <span className="text-gray-600 italic text-sm">Jan 2022 - Present</span>
          </div>
          <p className="text-gray-600 italic mb-2">Tech Company Inc.</p>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            <li>Led development of microservices architecture improving system performance by 40%</li>
            <li>Mentored team of 5 junior developers and conducted code reviews</li>
            <li>Implemented CI/CD pipelines reducing deployment time by 60%</li>
          </ul>
        </div>
      </div>

      {/* Skills */}
      <div>
        <h2 className="text-xl font-bold text-purple-600 mb-2 border-b-2 border-purple-200 pb-1">
          Skills
        </h2>
        <div className="space-y-1 text-gray-700">
          <p><span className="font-semibold">Programming:</span> JavaScript, Python, Java, TypeScript</p>
          <p><span className="font-semibold">Frameworks:</span> React, Node.js, Spring Boot, Next.js</p>
          <p><span className="font-semibold">Tools:</span> Docker, Kubernetes, AWS, Git, Jenkins</p>
        </div>
      </div>
    </div>
  )

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25 }}
          className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black mb-2 flex items-center gap-2">
                  <FileText className="w-8 h-8" />
                  LaTeX Resume Preview
                </h2>
                <p className="text-purple-100">
                  Your AI-enhanced resume is ready! Preview and download below.
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="bg-gray-50 px-6 py-3 border-b">
            <div className="flex gap-4">
              <button
                onClick={() => setPreviewMode('visual')}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  previewMode === 'visual'
                    ? 'bg-white text-purple-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Eye className="w-4 h-4" />
                Visual Preview
              </button>
              <button
                onClick={() => setPreviewMode('code')}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  previewMode === 'code'
                    ? 'bg-white text-purple-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Code className="w-4 h-4" />
                LaTeX Code
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-20">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 p-1 mb-4"
                >
                  <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-purple-600" />
                  </div>
                </motion.div>
                <p className="text-lg font-bold text-gray-800">Generating LaTeX Resume...</p>
                <p className="text-gray-600 mt-2">AI is crafting your professional document</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {previewMode === 'visual' ? (
                  <motion.div
                    key="visual"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    {visualPreview}
                  </motion.div>
                ) : (
                  <motion.div
                    key="code"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <pre className="bg-gray-900 text-gray-100 p-6 rounded-xl overflow-x-auto font-mono text-sm">
                      <code>{sampleLatexCode}</code>
                    </pre>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>

          {/* Actions */}
          {!isGenerating && (
            <div className="bg-gray-50 px-6 py-4 border-t">
              <div className="flex justify-between items-center">
                <div className="flex gap-3">
                  <button
                    onClick={handleCopyToClipboard}
                    className="px-4 py-2 bg-white hover:bg-gray-100 text-gray-700 font-medium rounded-lg transition-all flex items-center gap-2 shadow-sm"
                  >
                    {copiedToClipboard ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy LaTeX
                      </>
                    )}
                  </button>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const blob = new Blob([sampleLatexCode], { type: 'text/plain' })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = 'resume.tex'
                      a.click()
                      URL.revokeObjectURL(url)
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download .tex
                  </button>
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  💡 <span className="font-medium">Pro tip:</span> Use Overleaf or any LaTeX editor to compile this into a PDF
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default LaTeXPreview