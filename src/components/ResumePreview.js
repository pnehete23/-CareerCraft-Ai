'use client'

import React, { useState } from 'react'
import { Download, Share2, Edit } from 'lucide-react'
import Button from '../ui/Button'
import toast from 'react-hot-toast'
import { performanceMonitor } from '../lib/performance'

export default function ResumePreview({ resumeData, onEdit }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const MAX_RETRIES = 2

  const handleDownload = async (isRetry = false) => {
    // Prevent multiple simultaneous requests
    if (isGenerating) {
      toast.error('PDF generation already in progress. Please wait.', {
        duration: 3000,
        position: 'top-center'
      })
      return
    }
    
    setIsGenerating(true)
    
    // Show loading toast
    const loadingToast = toast.loading('Generating your resume PDF...', {
      position: 'top-center'
    })
    
    try {
      // Validate resume data before sending
      if (!resumeData || typeof resumeData !== 'object') {
        throw new Error('Invalid resume data')
      }

      // Check if minimum required data is present
      if (!resumeData.personal?.name || resumeData.personal.name.trim() === '') {
        throw new Error('Name is required to generate a resume')
      }

      // Ensure all required sections have valid structure
      const validatedData = {
        personal: {
          name: resumeData.personal?.name?.trim() || '',
          email: resumeData.personal?.email?.trim() || '',
          phone: resumeData.personal?.phone?.trim() || '',
          location: resumeData.personal?.location?.trim() || '',
          linkedin: resumeData.personal?.linkedin?.trim() || '',
          github: resumeData.personal?.github?.trim() || ''
        },
        experience: Array.isArray(resumeData.experience) ? resumeData.experience.filter(exp => 
          exp && typeof exp === 'object' && (exp.position || exp.company)
        ) : [],
        education: Array.isArray(resumeData.education) ? resumeData.education.filter(edu => 
          edu && typeof edu === 'object' && (edu.degree || edu.institution)
        ) : [],
        skills: (resumeData.skills && typeof resumeData.skills === 'object') ? 
          Object.fromEntries(
            Object.entries(resumeData.skills).map(([key, value]) => [
              key, 
              typeof value === 'string' ? 
                value.split(',').map(s => s.trim()).filter(s => s !== '') : 
                Array.isArray(value) ? value : []
            ])
          ) : {},
        projects: Array.isArray(resumeData.projects) ? resumeData.projects.filter(proj => 
          proj && typeof proj === 'object' && proj.name
        ) : [],
        achievements: Array.isArray(resumeData.achievements) ? resumeData.achievements.filter(ach => 
          ach && typeof ach === 'string' && ach.trim() !== ''
        ) : []
      }

      console.log('Validated resume data:', validatedData)

      // Prepare data in the format expected by the API
      const apiPayload = {
        personalInfo: {
          name: validatedData.personal.name,
          email: validatedData.personal.email,
          phone: validatedData.personal.phone,
          location: validatedData.personal.location,
          linkedin: validatedData.personal.linkedin,
          github: validatedData.personal.github
        },
        jobType: resumeData.jobType || 'General',
        experience: validatedData.experience.map(exp => ({
          position: exp.position || '',
          company: exp.company || '',
          location: exp.location || '',
          startDate: exp.startDate || '',
          endDate: exp.endDate || '',
          current: Boolean(exp.current),
          description: exp.description || '',
          achievements: Array.isArray(exp.achievements) ? exp.achievements : []
        })),
        education: validatedData.education.map(edu => ({
          degree: edu.degree || '',
          field: edu.field || '',
          institution: edu.institution || '',
          location: edu.location || '',
          startDate: edu.startDate || '',
          endDate: edu.endDate || '',
          gpa: edu.gpa || ''
        })),
        skills: validatedData.skills,
        projects: validatedData.projects.map(project => ({
          name: project.name || '',
          description: project.description || '',
          technologies: Array.isArray(project.technologies) ? project.technologies : [],
          link: project.link || ''
        })),
        achievements: validatedData.achievements,
        format: 'pdf'
      }

      // Save current resume data to localStorage for the PDF generation
      localStorage.setItem('current-resume-data', JSON.stringify(apiPayload))
      
      console.log('Sending resume data to API:', apiPayload)
      
      // Create abort controller for timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout
      
      // Start performance monitoring
      performanceMonitor.startMeasurement('resume-pdf-generation')
      
      const response = await fetch('/api/generate-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiPayload),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)

      console.log('API Response status:', response.status)
      console.log('API Response headers:', response.headers)

      if (response.ok) {
        const contentType = response.headers.get('Content-Type')
        console.log('Content-Type:', contentType)
        
        if (contentType && contentType.includes('application/pdf')) {
          // Handle PDF response
          const blob = await response.blob()
          console.log('PDF blob size:', blob.size)
          
          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.style.display = 'none'
          a.href = url
          a.download = `${apiPayload.personalInfo?.name || 'resume'}_resume.pdf`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          window.URL.revokeObjectURL(url)
          
          console.log('PDF download initiated successfully')
          toast.dismiss(loadingToast)
          
          // End performance monitoring
          const duration = performanceMonitor.endMeasurement('resume-pdf-generation')
          
          toast.success(`Resume PDF generated successfully! (${duration ? Math.round(duration/1000) + 's' : ''})`, {
            duration: 3000,
            position: 'top-center'
          })
        } else {
          // Handle JSON response (AI-generated content)
          const jsonResponse = await response.json()
          console.log('JSON response received:', jsonResponse)
          throw new Error('Expected PDF but received JSON response')
        }
      } else {
        const errorText = await response.text()
        console.error('API Error Response:', errorText)
        let errorMessage = `Failed to generate PDF: ${response.status} ${response.statusText}`
        
        try {
          const errorJson = JSON.parse(errorText)
          if (errorJson.error) {
            errorMessage = errorJson.error
          }
        } catch (e) {
          // Error text is not JSON, use as is
          if (errorText) {
            errorMessage = errorText
          }
        }
        
        throw new Error(errorMessage)
      }
    } catch (error) {
      console.error('Error downloading resume:', error)
      console.error('Resume data that caused error:', resumeData)
      
      // Dismiss loading toast
      toast.dismiss(loadingToast)
      
      // End performance monitoring on error
      performanceMonitor.endMeasurement('resume-pdf-generation')
      
      // Provide more specific error messages with toast notifications
      if (error.name === 'AbortError') {
        toast.error('Request timed out. Please check your internet connection and try again.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('Invalid resume data')) {
        toast.error('Resume data is invalid. Please check your resume information and try again.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('Name is required')) {
        toast.error('Name is required to generate a resume. Please add your name and try again.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('400')) {
        toast.error('Bad request: The resume data format is incorrect. Please refresh and try again.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('401')) {
        toast.error('Authentication error: Please refresh the page and try again.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('403')) {
        toast.error('Access denied: You do not have permission to generate PDFs.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('404')) {
        toast.error('API endpoint not found. Please contact support.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('500')) {
        toast.error('Server error: Please try again later.', {
          duration: 5000,
          position: 'top-center'
        })
      } else if (error.message.includes('Failed to fetch')) {
        // Offer retry for network errors
        if (!isRetry && retryCount < MAX_RETRIES) {
          setRetryCount(prev => prev + 1)
          toast.error(`Network error. Retrying... (${retryCount + 1}/${MAX_RETRIES})`, {
            duration: 3000,
            position: 'top-center'
          })
          setTimeout(() => handleDownload(true), 2000)
          return
        } else {
          toast.error('Network error: Please check your internet connection and try again.', {
            duration: 5000,
            position: 'top-center'
          })
        }
      } else {
        toast.error(`Error generating PDF: ${error.message}. Please try again.`, {
          duration: 5000,
          position: 'top-center'
        })
      }
    } finally {
      setIsGenerating(false)
      if (!isRetry) {
        setRetryCount(0) // Reset retry count on successful completion or final failure
      }
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${resumeData.personal?.name || 'My'} Resume`,
        text: 'Check out my resume!',
        url: window.location.href,
      }).then(() => {
        toast.success('Resume shared successfully!', {
          duration: 3000,
          position: 'top-center'
        })
      }).catch((error) => {
        console.error('Error sharing:', error)
        // Fallback to clipboard copy
        navigator.clipboard.writeText(window.location.href).then(() => {
          toast.success('Link copied to clipboard!', {
            duration: 3000,
            position: 'top-center'
          })
        }).catch(() => {
          toast.error('Unable to share or copy link', {
            duration: 3000,
            position: 'top-center'
          })
        })
      })
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(window.location.href).then(() => {
        toast.success('Link copied to clipboard!', {
          duration: 3000,
          position: 'top-center'
        })
      }).catch(() => {
        toast.error('Unable to copy link to clipboard', {
          duration: 3000,
          position: 'top-center'
        })
      })
    }
  }

  if (!resumeData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-gray-500 text-lg">No resume data available</div>
          <Button onClick={() => (window.location.href = '/builder')} className="mt-4">
            Start Building Resume
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white">
      {/* Preview Controls */}
      <div className="flex items-center justify-between p-6 border-b bg-gray-50">
        <h2 className="text-xl font-semibold text-gray-900">Resume Preview</h2>
        <div className="flex items-center space-x-3">
          {onEdit && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onEdit}
              className="flex items-center"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleShare}
            className="flex items-center"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button 
            size="sm" 
            onClick={handleDownload}
            disabled={isGenerating}
            className="flex items-center bg-primary-600 hover:bg-primary-700"
          >
            <Download className="w-4 h-4 mr-2" />
            {isGenerating ? 'Generating...' : 'Download PDF'}
          </Button>
        </div>
      </div>

      {/* Resume Content */}
      <div className="p-8 max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-8 space-y-6">
            {/* Personal Information */}
            <div className="text-center border-b pb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {resumeData.personal?.name || 'Your Name'}
              </h1>
              <div className="flex flex-wrap justify-center gap-4 text-gray-600">
                {resumeData.personal?.email && (
                  <span>{resumeData.personal.email}</span>
                )}
                {resumeData.personal?.phone && (
                  <span>{resumeData.personal.phone}</span>
                )}
                {resumeData.personal?.location && (
                  <span>{resumeData.personal.location}</span>
                )}
              </div>
              {(resumeData.personal?.linkedin || resumeData.personal?.github) && (
                <div className="flex justify-center gap-4 mt-2 text-sm text-primary-600">
                  {resumeData.personal?.linkedin && (
                    <span>LinkedIn: {resumeData.personal.linkedin}</span>
                  )}
                  {resumeData.personal?.github && (
                    <span>GitHub: {resumeData.personal.github}</span>
                  )}
                </div>
              )}
            </div>

            {/* Summary */}
            {resumeData.summary && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3 border-b-2 border-primary-200 pb-1">
                  Professional Summary
                </h2>
                <p className="text-gray-700 leading-relaxed">{resumeData.summary}</p>
              </div>
            )}

            {/* Experience */}
            {resumeData.experience && Array.isArray(resumeData.experience) && resumeData.experience.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3 border-b-2 border-primary-200 pb-1">
                  Work Experience
                </h2>
                <div className="space-y-4">
                  {resumeData.experience.map((exp, index) => (
                    <div key={index} className="border-l-2 border-primary-200 pl-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                          <p className="text-primary-600 font-medium">{exp.company}</p>
                        </div>
                        <div className="text-sm text-gray-500 text-right">
                          <p>{exp.location}</p>
                          <p>{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</p>
                        </div>
                      </div>
                      {exp.description && (
                        <p className="text-gray-700 text-sm mb-2">{exp.description}</p>
                      )}
                      {exp.achievements && Array.isArray(exp.achievements) && exp.achievements.length > 0 && (
                        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                          {exp.achievements.map((achievement, i) => (
                            <li key={i}>{achievement}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {resumeData.education && Array.isArray(resumeData.education) && resumeData.education.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3 border-b-2 border-primary-200 pb-1">
                  Education
                </h2>
                <div className="space-y-3">
                  {resumeData.education.map((edu, index) => (
                    <div key={index} className="border-l-2 border-primary-200 pl-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{edu.degree} {edu.field && `in ${edu.field}`}</h3>
                          <p className="text-primary-600">{edu.institution}</p>
                          {edu.gpa && <p className="text-sm text-gray-600">GPA: {edu.gpa}</p>}
                        </div>
                        <div className="text-sm text-gray-500 text-right">
                          <p>{edu.location}</p>
                          <p>{edu.startDate} - {edu.endDate}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {resumeData.skills && Object.keys(resumeData.skills).length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3 border-b-2 border-primary-200 pb-1">
                  Skills
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(resumeData.skills).map(([category, skills]) => (
                    <div key={category}>
                      <h3 className="font-medium text-gray-900 mb-2 capitalize">{category}</h3>
                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(skills) ? skills.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                            {skill}
                          </span>
                        )) : (
                          <span className="px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                            {skills}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {resumeData.projects && Array.isArray(resumeData.projects) && resumeData.projects.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3 border-b-2 border-primary-200 pb-1">
                  Projects
                </h2>
                <div className="space-y-4">
                  {resumeData.projects.map((project, index) => (
                    <div key={index} className="border-l-2 border-primary-200 pl-4">
                      <h3 className="font-semibold text-gray-900 mb-1">{project.name}</h3>
                      {project.description && (
                        <p className="text-gray-700 text-sm mb-2">{project.description}</p>
                      )}
                      {project.technologies && Array.isArray(project.technologies) && project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2">
                          {project.technologies.map((tech, i) => (
                            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                      {project.link && (
                        <a href={project.link} className="text-primary-600 text-sm hover:underline" target="_blank" rel="noopener noreferrer">
                          View Project
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            {resumeData.achievements && Array.isArray(resumeData.achievements) && resumeData.achievements.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3 border-b-2 border-primary-200 pb-1">
                  Achievements
                </h2>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  {resumeData.achievements.map((achievement, index) => (
                    <li key={index}>{achievement}</li>
                  ))}
                </ul>
              </div>
            )}
            {/* If no major sections are available, show a helpful message */}
            {!resumeData.summary && 
             (!resumeData.experience || !Array.isArray(resumeData.experience) || resumeData.experience.length === 0) &&
             (!resumeData.education || !Array.isArray(resumeData.education) || resumeData.education.length === 0) &&
             (!resumeData.skills || Object.keys(resumeData.skills).length === 0) &&
             (!resumeData.projects || !Array.isArray(resumeData.projects) || resumeData.projects.length === 0) &&
             (!resumeData.achievements || !Array.isArray(resumeData.achievements) || resumeData.achievements.length === 0) && (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <div className="text-gray-500 text-lg mb-4">Your resume preview will appear here</div>
                <div className="text-gray-400 text-sm">
                  Add your experience, education, skills, and other details to see your resume preview
                </div>
                {onEdit && (
                  <Button onClick={onEdit} className="mt-4">
                    Add Content
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
