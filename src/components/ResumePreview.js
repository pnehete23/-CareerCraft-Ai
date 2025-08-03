'use client'

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Download, 
  Eye, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Star,
  Sparkles,
  Zap,
  ArrowRight,
  RefreshCw
} from 'lucide-react'
import Button from '../ui/Button'

export default function ResumePreview({ resumeData, template = 'modern', onDataChange }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [previewHtml, setPreviewHtml] = useState('')
  const [generationError, setGenerationError] = useState('')
  const [downloadSuccess, setDownloadSuccess] = useState(false)
  const previewRef = useRef(null)

  // Generate HTML preview from resume data
  const generateHtmlPreview = (data) => {
    if (!data) return ''

    const personalInfo = data.personalInfo || {}
    const experience = data.experience || []
    const education = data.education || []
    const skills = data.skills || []
    const projects = data.projects || []
    const achievements = data.achievements || []

    return `
      <div class="resume-preview" style="
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 40px;
        background: white;
        color: #333;
        line-height: 1.6;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
      ">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #2563eb;">
          <h1 style="margin: 0; font-size: 2.5rem; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 1px;">
            ${personalInfo.name || 'Your Name'}
          </h1>
          <p style="margin: 10px 0 0 0; font-size: 1.25rem; color: #3b82f6; font-weight: 500;">
            ${personalInfo.title || 'Professional Title'}
          </p>
          <div style="margin-top: 15px; font-size: 0.95rem; color: #6b7280;">
            ${personalInfo.email ? `<span style="margin-right: 20px;">📧 ${personalInfo.email}</span>` : ''}
            ${personalInfo.phone ? `<span style="margin-right: 20px;">📱 ${personalInfo.phone}</span>` : ''}
            ${personalInfo.address ? `<span>📍 ${personalInfo.address}</span>` : ''}
          </div>
        </div>

        ${data.summary ? `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; font-size: 1.4rem; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            Professional Summary
          </h2>
          <p style="margin: 0; color: #374151; text-align: justify;">
            ${data.summary}
          </p>
        </div>
        ` : ''}

        ${experience.length > 0 ? `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; font-size: 1.4rem; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            Work Experience
          </h2>
          ${experience.map(exp => `
            <div style="margin-bottom: 20px; padding: 15px; background: #f8fafc; border-left: 4px solid #3b82f6; border-radius: 0 8px 8px 0;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <h3 style="margin: 0; color: #1e40af; font-size: 1.1rem; font-weight: 600;">
                  ${exp.position || 'Position Title'}
                </h3>
                <span style="color: #6b7280; font-size: 0.9rem; white-space: nowrap;">
                  ${exp.startDate || '2020'} - ${exp.endDate || 'Present'}
                </span>
              </div>
              <h4 style="margin: 0 0 10px 0; color: #374151; font-size: 1rem; font-weight: 500;">
                ${exp.company || 'Company Name'}
              </h4>
              <p style="margin: 0; color: #374151; text-align: justify;">
                ${exp.description || 'Key responsibilities and achievements in this role.'}
              </p>
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${education.length > 0 ? `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; font-size: 1.4rem; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            Education
          </h2>
          ${education.map(edu => `
            <div style="margin-bottom: 15px; padding: 12px; background: #f8fafc; border-radius: 8px;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                  <h3 style="margin: 0; color: #1e40af; font-size: 1.1rem; font-weight: 600;">
                    ${edu.degree || 'Degree'}
                  </h3>
                  <p style="margin: 5px 0 0 0; color: #374151; font-weight: 500;">
                    ${edu.institution || 'Institution'}
                  </p>
                </div>
                <span style="color: #6b7280; font-size: 0.9rem;">
                  ${edu.year || '2020'}
                </span>
              </div>
              ${edu.grade ? `<p style="margin: 5px 0 0 0; color: #6b7280; font-size: 0.9rem;">Grade: ${edu.grade}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${skills.length > 0 ? `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; font-size: 1.4rem; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            Skills
          </h2>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${skills.map(skill => {
              const skillName = typeof skill === 'string' ? skill : skill.name || skill.skill;
              return `<span style="
                background: linear-gradient(135deg, #3b82f6, #1e40af);
                color: white;
                padding: 6px 12px;
                border-radius: 20px;
                font-size: 0.85rem;
                font-weight: 500;
              ">${skillName}</span>`;
            }).join('')}
          </div>
        </div>
        ` : ''}

        ${projects.length > 0 ? `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; font-size: 1.4rem; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            Projects
          </h2>
          ${projects.map(project => `
            <div style="margin-bottom: 15px; padding: 12px; background: #f8fafc; border-radius: 8px;">
              <h3 style="margin: 0 0 8px 0; color: #1e40af; font-size: 1.1rem; font-weight: 600;">
                ${project.name || project.title || 'Project Name'}
              </h3>
              <p style="margin: 0 0 8px 0; color: #374151; text-align: justify;">
                ${project.description || 'Project description and key achievements.'}
              </p>
              ${(project.technologies || project.tech) ? `
                <p style="margin: 0; color: #6b7280; font-size: 0.9rem;">
                  <strong>Technologies:</strong> ${Array.isArray(project.technologies) ? project.technologies.join(', ') : (project.technologies || project.tech)}
                </p>
              ` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}

        ${achievements.length > 0 ? `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; font-size: 1.4rem; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px;">
            Achievements
          </h2>
          ${achievements.map(achievement => {
            const title = achievement.title || achievement.name || achievement;
            const description = achievement.description || '';
            return `
              <div style="margin-bottom: 10px; padding: 10px; background: #f8fafc; border-radius: 8px;">
                <h3 style="margin: 0; color: #1e40af; font-size: 1rem; font-weight: 600;">
                  ${title}
                </h3>
                ${description ? `<p style="margin: 5px 0 0 0; color: #374151; font-size: 0.9rem;">${description}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        ` : ''}
      </div>
    `
  }

  // Update preview when resume data changes
  useEffect(() => {
    if (resumeData) {
      const htmlContent = generateHtmlPreview(resumeData)
      setPreviewHtml(htmlContent)
    }
  }, [resumeData])

  // Handle PDF download
  const handleDownload = async () => {
    try {
      setIsDownloading(true)
      setGenerationError('')
      setDownloadSuccess(false)

      console.log('🚀 Starting PDF generation...')

      // Generate PDF using the new API
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userData: resumeData,
          template: template
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate PDF')
      }

      const data = await response.json()

      if (!data.success || !data.pdf) {
        throw new Error('Invalid response from PDF generator')
      }

      // Convert base64 to blob and download
      const binaryString = atob(data.pdf)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }

      const blob = new Blob([bytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)

      // Create download link
      const link = document.createElement('a')
      link.href = url
      link.download = `${resumeData?.personalInfo?.name || 'Resume'}_Professional.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // Cleanup
      URL.revokeObjectURL(url)

      setDownloadSuccess(true)
      console.log('✅ PDF downloaded successfully!')

      // Reset success message after 3 seconds
      setTimeout(() => setDownloadSuccess(false), 3000)

    } catch (error) {
      console.error('❌ Download failed:', error)
      setGenerationError(error.message)
    } finally {
      setIsDownloading(false)
    }
  }

  // Check if resume has sufficient data
  const hasMinimumData = resumeData && 
    resumeData.personalInfo?.name && 
    (resumeData.experience?.length > 0 || resumeData.education?.length > 0)

  return (
    <div className="w-full bg-dark-900 min-h-screen">
      {/* Header Controls */}
      <div className="sticky top-0 z-10 bg-dark-800/95 backdrop-blur-sm border-b border-cyber-blue/20 p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Eye className="w-5 h-5 text-cyber-blue" />
              <h2 className="text-xl font-cyber text-white">Resume Preview</h2>
            </div>
            {hasMinimumData && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-cyber-green/20 border border-cyber-green/30 rounded-full">
                <CheckCircle className="w-4 h-4 text-cyber-green" />
                <span className="text-sm text-cyber-green font-tech">Ready for Download</span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {generationError && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-full">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <span className="text-sm text-red-400 font-tech">Generation Failed</span>
              </div>
            )}

            {downloadSuccess && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center space-x-2 px-3 py-1 bg-cyber-green/20 border border-cyber-green/30 rounded-full"
              >
                <CheckCircle className="w-4 h-4 text-cyber-green" />
                <span className="text-sm text-cyber-green font-tech">Downloaded!</span>
              </motion.div>
            )}

            <Button
              onClick={handleDownload}
              disabled={!hasMinimumData || isDownloading}
              variant="primary"
              className="flex items-center space-x-2 px-6 py-3"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Download PDF</span>
                  <Zap className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Preview Content */}
      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          {!hasMinimumData ? (
            <div className="text-center py-20">
              <div className="glass-morph rounded-2xl p-12 max-w-2xl mx-auto glow-border">
                <FileText className="w-16 h-16 text-cyber-blue mx-auto mb-6" />
                <h3 className="text-2xl font-bold font-cyber text-cyber-blue mb-4">
                  Complete Your Resume
                </h3>
                <p className="text-gray-300 font-display text-lg mb-6">
                  Add your personal information and at least one experience or education entry to see the preview.
                </p>
                <div className="flex items-center justify-center space-x-4 text-sm text-gray-400 font-tech">
                  <span className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-cyber-green" />
                    <span>Personal Info</span>
                  </span>
                  <span className="flex items-center space-x-2">
                    {resumeData?.experience?.length > 0 || resumeData?.education?.length > 0 ? (
                      <CheckCircle className="w-4 h-4 text-cyber-green" />
                    ) : (
                      <div className="w-4 h-4 border-2 border-gray-500 rounded-full" />
                    )}
                    <span>Experience/Education</span>
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
              <div 
                ref={previewRef}
                dangerouslySetInnerHTML={{ __html: previewHtml }}
                className="resume-preview-container"
              />
            </div>
          )}

          {generationError && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 max-w-2xl mx-auto"
            >
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="text-red-400 font-bold font-cyber mb-2">PDF Generation Failed</h4>
                    <p className="text-red-300 font-tech text-sm mb-4">{generationError}</p>
                    <Button
                      onClick={handleDownload}
                      variant="outline"
                      className="text-red-400 border-red-400 hover:bg-red-400/10"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Try Again
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
