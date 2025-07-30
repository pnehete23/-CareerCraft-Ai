import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Trash2, Wand2, Loader2 } from 'lucide-react'

// Import your UI components (you'll need to create these)
import { Input, TextArea, Select, Button } from '@/components/ui'

export const ResumeFormSteps = ({ 
  resumeData, 
  updateResumeData, 
  currentStep, 
  setCurrentStep 
}) => {
  const [isGenerating, setIsGenerating] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const steps = [
    { title: 'Personal Information', description: 'Basic details and contact info' },
    { title: 'Work Experience', description: 'Your professional background' },
    { title: 'Education', description: 'Academic qualifications' },
    { title: 'Skills & Projects', description: 'Technical skills and key projects' },
    { title: 'Generate Resume', description: 'AI-powered optimization' }
  ]

  const jobTypes = [
    { value: 'software-developer', label: 'Software Developer' },
    { value: 'data-analyst', label: 'Data Analyst' },
    { value: 'digital-marketing', label: 'Digital Marketing' },
    { value: 'product-manager', label: 'Product Manager' },
    { value: 'designer', label: 'UI/UX Designer' },
    { value: 'business-analyst', label: 'Business Analyst' },
    { value: 'devops-engineer', label: 'DevOps Engineer' },
    { value: 'mobile-developer', label: 'Mobile Developer' },
    { value: 'qa-engineer', label: 'QA Engineer' },
    { value: 'content-writer', label: 'Content Writer' }
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const generateAIContent = async () => {
    const formData = resumeData

    if (!formData.personal?.name || !formData.jobType) {
      // You'll need to import a toast library
      console.error('Please fill in your name and select a job type first')
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch('/api/generate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalInfo: formData.personal,
          jobType: formData.jobType,
          experience: formData.experience || [],
          skills: formData.skills || []
        })
      })

      if (!response.ok) throw new Error('Failed to generate content')

      const { resumeData: aiData } = await response.json()
      
      // Update resume data with AI-generated content
      updateResumeData('summary', aiData.summary)
      updateResumeData('experience', aiData.experience)
      updateResumeData('skills', aiData.skills)
      updateResumeData('projects', aiData.projects)
      updateResumeData('achievements', aiData.achievements)

      console.log('AI content generated successfully!')
      // You might want to navigate to preview or next step here
      
    } catch (error) {
      console.error('AI generation error:', error)
      console.error('Failed to generate AI content. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const addExperience = () => {
    const currentExp = resumeData.experience || []
    updateResumeData('experience', [...currentExp, {
      title: '',
      company: '',
      duration: '',
      description: ''
    }])
  }

  const removeExperience = (index) => {
    const currentExp = resumeData.experience || []
    updateResumeData('experience', currentExp.filter((_, i) => i !== index))
  }

  const addEducation = () => {
    const currentEdu = resumeData.education || []
    updateResumeData('education', [...currentEdu, {
      degree: '',
      institution: '',
      year: '',
      percentage: ''
    }])
  }

  const removeEducation = (index) => {
    const currentEdu = resumeData.education || []
    updateResumeData('education', currentEdu.filter((_, i) => i !== index))
  }

  const addProject = () => {
    const currentProjects = resumeData.projects || []
    updateResumeData('projects', [...currentProjects, {
      title: '',
      description: '',
      technologies: []
    }])
  }

  const removeProject = (index) => {
    const currentProjects = resumeData.projects || []
    updateResumeData('projects', currentProjects.filter((_, i) => i !== index))
  }

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">Personal Information</h2>
              <p className="text-gray-600">Let's start with your basic details</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Full Name *"
                placeholder="Enter your full name"
                value={resumeData.personal?.name || ''}
                onChange={(e) => updateResumeData('personal', { 
                  ...resumeData.personal, 
                  name: e.target.value 
                })}
                error={errors.personal?.name?.message}
              />
              
              <Input
                label="Email Address *"
                type="email"
                placeholder="your.email@gmail.com"
                value={resumeData.personal?.email || ''}
                onChange={(e) => updateResumeData('personal', { 
                  ...resumeData.personal, 
                  email: e.target.value 
                })}
                error={errors.personal?.email?.message}
              />
              
              <Input
                label="Phone Number *"
                placeholder="+91 98765 43210"
                value={resumeData.personal?.phone || ''}
                onChange={(e) => updateResumeData('personal', { 
                  ...resumeData.personal, 
                  phone: e.target.value 
                })}
                error={errors.personal?.phone?.message}
              />
              
              <Input
                label="Location"
                placeholder="City, State"
                value={resumeData.personal?.location || ''}
                onChange={(e) => updateResumeData('personal', { 
                  ...resumeData.personal, 
                  location: e.target.value 
                })}
              />
              
              <Input
                label="LinkedIn Profile"
                placeholder="linkedin.com/in/yourprofile"
                value={resumeData.personal?.linkedin || ''}
                onChange={(e) => updateResumeData('personal', { 
                  ...resumeData.personal, 
                  linkedin: e.target.value 
                })}
              />
              
              <Input
                label="GitHub Profile"
                placeholder="github.com/yourusername"
                value={resumeData.personal?.github || ''}
                onChange={(e) => updateResumeData('personal', { 
                  ...resumeData.personal, 
                  github: e.target.value 
                })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Professional Summary
              </label>
              <TextArea
                placeholder="Brief summary of your professional background and career objectives..."
                rows={3}
                value={resumeData.personal?.summary || ''}
                onChange={(e) => updateResumeData('personal', { 
                  ...resumeData.personal, 
                  summary: e.target.value 
                })}
              />
            </div>

            <Select
              label="Target Job Type *"
              options={jobTypes}
              value={resumeData.jobType || ''}
              onChange={(e) => updateResumeData('jobType', e.target.value)}
              error={errors.jobType?.message}
            />
          </div>
        )

      case 1:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">Work Experience</h2>
                <p className="text-gray-600">Add your professional experience</p>
              </div>
              <Button onClick={addExperience} className="flex items-center gap-2">
                <Plus size={16} />
                Add Experience
              </Button>
                    </div>
        
                    {(resumeData.experience || []).map((exp, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-4">
                        <div className="flex justify-between items-start">
                          <h3 className="font-medium">Experience #{index + 1}</h3>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeExperience(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                          <Input
                            label="Job Title"
                            placeholder="Software Developer"
                            value={exp.title || ''}
                            onChange={(e) => {
                              const newExp = [...(resumeData.experience || [])]
                              newExp[index] = { ...newExp[index], title: e.target.value }
                              updateResumeData('experience', newExp)
                            }}
                          />
                          
                          <Input
                            label="Company"
                            placeholder="Company Name"
                            value={exp.company || ''}
                            onChange={(e) => {
                              const newExp = [...(resumeData.experience || [])]
                              newExp[index] = { ...newExp[index], company: e.target.value }
                              updateResumeData('experience', newExp)
                            }}
                          />
                        </div>
                        
                        <Input
                          label="Duration"
                          placeholder="Jan 2020 - Present"
                          value={exp.duration || ''}
                          onChange={(e) => {
                            const newExp = [...(resumeData.experience || [])]
                            newExp[index] = { ...newExp[index], duration: e.target.value }
                            updateResumeData('experience', newExp)
                          }}
                        />
                        
                        <TextArea
                          label="Description"
                          placeholder="Describe your responsibilities and achievements..."
                          rows={3}
                          value={exp.description || ''}
                          onChange={(e) => {
                            const newExp = [...(resumeData.experience || [])]
                            newExp[index] = { ...newExp[index], description: e.target.value }
                            updateResumeData('experience', newExp)
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )
        
              default:
                return null
            }
          }
        
          return (
            <div className="max-w-4xl mx-auto p-6">
              {/* Step indicator */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  {steps.map((step, index) => (
                    <div key={index} className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        index <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {index + 1}
                      </div>
                      {index < steps.length - 1 && (
                        <div className={`w-16 h-0.5 ${
                          index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <h1 className="text-xl font-semibold">{steps[currentStep].title}</h1>
                  <p className="text-gray-600">{steps[currentStep].description}</p>
                </div>
              </div>
        
              {/* Form content */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                {renderStep()}
                
                {/* Navigation buttons */}
                <div className="flex justify-between mt-8">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentStep === 0}
                  >
                    Previous
                  </Button>
                  
                  <div className="flex gap-2">
                    {currentStep === steps.length - 1 ? (
                      <Button
                        onClick={generateAIContent}
                        disabled={isGenerating}
                        className="flex items-center gap-2"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Wand2 size={16} />
                            Generate Resume
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button onClick={handleNext}>
                        Next
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        }