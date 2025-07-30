'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Download, Share2, Edit } from 'lucide-react'
import Button from '@/components/ui/Button'
import ResumePreview from '@/components/ResumePreview'

export default function PreviewPage() {
  const [resumeData, setResumeData] = useState(null)
  const [loading, setLoading] = useState(true)
  const searchParams = useSearchParams()
  const resumeId = searchParams.get('id')

  useEffect(() => {
    // Load resume data from localStorage or API
    const loadResumeData = () => {
      try {
        // First try to get from localStorage (for new resumes)
        const savedData = localStorage.getItem('current-resume-data')
        if (savedData) {
          setResumeData(JSON.parse(savedData))
          setLoading(false)
          return
        }

        // If resumeId provided, fetch from API
        if (resumeId) {
          // TODO: Implement API call to fetch resume by ID
          console.log('Fetching resume with ID:', resumeId)
        }

        // Fallback - redirect to builder if no data
        if (!savedData && !resumeId) {
          window.location.href = '/builder'
          return
        }
      } catch (error) {
        console.error('Error loading resume data:', error)
        window.location.href = '/builder'
      } finally {
        setLoading(false)
      }
    }

    loadResumeData()
  }, [resumeId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your resume...</p>
        </div>
      </div>
    )
  }

  if (!resumeData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Resume Not Found</h1>
          <p className="text-gray-600 mb-6">The resume you're looking for doesn't exist or has been deleted.</p>
          <Link href="/builder">
            <Button>Create New Resume</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/builder" className="flex items-center text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Editor
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-semibold text-gray-900">Resume Preview</h1>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <Button size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <ResumePreview resumeData={resumeData} />
          </div>
          
          {/* Action Cards */}
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="font-semibold text-gray-900 mb-2">Ready to Apply?</h3>
              <p className="text-gray-600 text-sm mb-4">
                Your resume is optimized and ready for job applications at top Indian companies.
              </p>
              <Button className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Download Resume (₹299)
              </Button>
            </div>
            
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="font-semibold text-gray-900 mb-2">Need a Cover Letter?</h3>
              <p className="text-gray-600 text-sm mb-4">
                Boost your application with a matching cover letter tailored to your target role.
              </p>
              <Button variant="outline" className="w-full">
                Add Cover Letter (₹99)
              </Button>
            </div>
          </div>

          {/* Tips Section */}
          <div className="bg-blue-50 rounded-lg p-6 mt-8">
            <h3 className="font-semibold text-gray-900 mb-4">Application Tips</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                Save your resume as "FirstName_LastName_Resume.pdf" for easy identification
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                Customize your resume for each job application by highlighting relevant skills
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                Follow up on applications within 1-2 weeks of submission
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                Keep your LinkedIn profile updated with the same information
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}