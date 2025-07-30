'use client'

import { useState } from 'react'
import ResumeBuilder from '../../components/ResumeBuilder'
import ResumePreview from '../../components/ResumePreview'
import ResumeUpskillModal from '../../components/ResumeUpskillModal'
import { ArrowLeft, Sparkles, FileText, Crown } from 'lucide-react'
import Link from 'next/link'
import Button from '../../ui/Button'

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
    skills: {
      programming: '',
      frameworks: '',
      databases: '',
      tools: '',
      soft: '',
      certifications: ''
    },
    projects: [],
    achievements: [],
    template: 'modern'
  })

  const [currentStep, setCurrentStep] = useState(0)
  const [isUpskillModalOpen, setIsUpskillModalOpen] = useState(false)

  const updateResumeData = (section, data) => {
    setResumeData(prev => ({
      ...prev,
      [section]: data
    }))
  }

  const handleUpskillSuccess = (enhancedData) => {
    // Update resume data with enhanced content
    if (enhancedData) {
      setResumeData(prev => ({
        ...prev,
        ...enhancedData
      }))
      alert('Resume enhanced successfully!')
    }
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
            
            {/* Premium Features */}
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsUpskillModalOpen(true)}
                className="flex items-center space-x-2 text-purple-600 border-purple-300 hover:bg-purple-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Upskill</span>
                <Crown className="w-3 h-3 text-yellow-500" />
              </Button>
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
            <ResumePreview 
              resumeData={resumeData} 
              onEdit={() => setCurrentStep(0)}
            />
          </div>
        </div>
      </div>

      {/* AI Upskill Modal */}
      <ResumeUpskillModal
        isOpen={isUpskillModalOpen}
        onClose={() => setIsUpskillModalOpen(false)}
        onSuccess={handleUpskillSuccess}
      />
    </div>
  )
}