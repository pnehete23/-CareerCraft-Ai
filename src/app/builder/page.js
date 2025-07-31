'use client'

import { useState } from 'react'
import ResumeBuilder from '@/components/ResumeBuilder'
import ResumePreview from '@/components/ResumePreview'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function BuilderPage() {
  const [resumeData, setResumeData] = useState({
    personal: {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: ''
    },
    summary: '',
    education: [],
    experience: [],
    skills: [],
    projects: [],
    achievements: [],
    template: 'modern'
  })

  const [currentStep, setCurrentStep] = useState(0)

  const updateResumeData = (section, data) => {
    setResumeData(prev => ({
      ...prev,
      [section]: data
    }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Home
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-semibold text-gray-900">Resume Builder</h1>
            </div>
            
            {/* Progress Indicator */}
            <div className="flex items-center space-x-2">
              {['Personal', 'Experience', 'Education', 'Skills', 'Preview'].map((step, index) => (
                <div key={step} className="flex items-center">
                  <div className={`step-indicator ${
                    index < currentStep ? 'completed' : 
                    index === currentStep ? 'active' : 'pending'
                  }`}>
                    {index + 1}
                  </div>
                  {index < 4 && <div className="w-8 h-px bg-gray-300 mx-2" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Side - Form */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <ResumeBuilder 
              resumeData={resumeData}
              updateResumeData={updateResumeData}
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
            />
          </div>

          {/* Right Side - Preview */}
          <div className="lg:sticky lg:top-8 lg:h-fit">
            <ResumePreview resumeData={resumeData} />
          </div>
        </div>
      </div>
    </div>
  )
}