'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Trash2, Wand2, Loader2 } from 'lucide-react'
import Button from '/components/ui/Button'
import Input from '/components/ui/Input'
import TextArea from '/components/ui/TextArea'
import Select from '/components/ui/Select'
import { toast } from 'react-hot-toast'

const steps = [
  { id: 0, title: 'Personal Info', description: 'Basic details and contact' },
  { id: 1, title: 'Experience', description: 'Work history and internships' },
  { id: 2, title: 'Education', description: 'Academic background' },
  { id: 3, title: 'Skills & Projects', description: 'Technical skills and projects' },
  { id: 4, title: 'Preview & Generate', description: 'Review and create resume' }
]

const jobTypes = [
  { value: 'software-engineer', label: 'Software Engineer' },
  { value: 'data-scientist', label: 'Data Scientist' },
  { value: 'business-analyst', label: 'Business Analyst' },
  { value: 'government', label: 'Government Job' },
  { value: 'banking', label: 'Banking & Finance' },
  { value: 'marketing', label: 'Marketing & Sales' },
  { value: 'hr', label: 'Human Resources' }
]

export default function ResumeBuilder({ resumeData, updateResumeData, currentStep, setCurrentStep }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    defaultValues: resumeData
  })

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
    const formData = watch()
    
    if (!formData.personal?.name || !formData.jobType) {
      toast.error('Please fill in your name and select a job type first')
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

      toast.success('AI content generated successfully!')
      setCurrentStep(4) // Go to preview
      
    } catch (error) {
      console.error('AI generation error:', error)
      toast.error('Failed to generate AI content. Please try again.')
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

  const addProject = () => {
    const currentProjects = resumeData.projects || []
    updateResumeData('projects', [...currentProjects, {
      title: '',
      description: '',
      technologies: []
    }])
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
                {...register('personal.name', { required: 'Name is required' })}
                error={errors.personal?.name?.message}
                onChange={(e) => updateResumeData('personal', { ...resumeData.personal, name: e.target.value })}
              />
              
              <Input
                label="Email Address *"
                type="email"
                placeholder="your.email@gmail.com"
                {...register('personal.email', { required: 'Email is required' })}
                error={errors.personal?.email?.message}
                onChange={(e) => updateResumeData('personal', { ...resumeData.personal, email: e.target.value })}
              />
              
              <Input
                label="Phone Number *"
                placeholder="+91 98765 43210"
                {...register('personal.phone', { required: 'Phone is required' })}
                error={errors.personal?.phone?.message}
                onChange={(e) => updateResumeData('personal', { ...resumeData.personal, phone: e.target.value })}
              />
              
              <Input
                label="Location"
                placeholder="City, State"
                {...register('personal.location')}
                onChange={(e) => updateResumeData('personal', { ...resumeData.personal, location: e.target.value })}
              />
              
              <Input
                label="LinkedIn Profile"
                placeholder="linkedin.com/in/yourprofile"
                {...register('personal.linkedin')}
                onChange={(e) => updateResumeData('personal', { ...resumeData.personal, linkedin: e.target.value })}
              />
              
              <Input
                label="GitHub Profile"
                placeholder="github.com/yourusername"
                {...register('personal.github')}
                onChange={(e) => updateResumeData('personal', { ...resumeData.personal, github: e.target.value })}
              />
            </div>

            <Select
              label="Target Job Type *"
              options={jobTypes}
              {...register('jobType', { required: 'Job type is required' })}
              error={errors.jobType?.message}
              onChange={(e) => updateResumeData('jobType', e.target.value)}
            />
          </div>
        )

      case 1:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">Work Experience</h2>
                <p className="text-gray-600">Add your work history, internships, or projects</p>
              </div>
              <Button onClick={addExperience} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Add Experience
              </Button>
            </div>

            {(resumeData.experience || []).map((exp, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium text-gray-900">Experience {index + 1}</h3>
                  <Button 
                    onClick={() => removeExperience(index)} 
                    variant="ghost" 
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Job Title"
                    placeholder="Software Developer"
                    value={exp.title || ''}
                    onChange={(e) => {
                      const newExp = [...resumeData.experience]
                      newExp[index] = { ...newExp[index], title: e.target.value }
                      updateResumeData('experience', newExp)
                    }}
                  />
                  
                  <Input
                    label="Company Name"
                    placeholder="TCS, Infosys, etc."
                    value={exp.company || ''}
                    onChange={(e) => {
                      const newExp = [...resumeData.experience]
                      newExp[index] = { ...newExp[index], company: e.target.value }
                      updateResumeData('experience', newExp)
                    }}
                  />
                  
                  <Input
                    label="Duration"
                    placeholder="Jan 2022 - Present"
                    value={exp.duration || ''}
                    onChange={(e) => {
                      const newExp = [...resumeData.experience]
                      newExp[index] = { ...newExp[index], duration: e.target.value }
                      updateResumeData('experience', newExp)
                    }}
                  />
                </div>
                
                <TextArea
                  label="Job Description"
                  placeholder="• Developed web applications using React and Node.js&#10;• Collaborated with team of 5 developers&#10;• Improved application performance by 30%"
                  rows={4}
                  value={exp.description || ''}
                  onChange={(e) => {
                    const newExp = [...resumeData.experience]
                    newExp[index] = { ...newExp[index], description: e.target.value }
                    updateResumeData('experience', newExp)
                  }}
                />
              </div>
            ))}

            {(!resumeData.experience || resumeData.experience.length === 0) && (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <p className="text-gray-500 mb-4">No experience added yet</p>
                <Button onClick={addExperience}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Experience
                </Button>
              </div>
            )}
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">Education</h2>
                <p className="text-gray-600">Add your educational background</p>
              </div>
              <Button onClick={addEducation} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Add Education
              </Button>
            </div>

            {(resumeData.education || []).map((edu, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Degree/Course"
                    placeholder="B.Tech in Computer Science"
                    value={edu.degree || ''}
                    onChange={(e) => {
                      const newEdu = [...(resumeData.education || [])]
                      newEdu[index] = { ...newEdu[index], degree: e.target.value }
                      updateResumeData('education', newEdu)
                    }}
                  />
                  
                  <Input
                    label="Institution"
                    placeholder="IIT Delhi, VIT, etc."
                    value={edu.institution || ''}
                    onChange={(e) => {
                      const newEdu = [...(resumeData.education || [])]
                      newEdu[index] = { ...newEdu[index], institution: e.target.value }
                      updateResumeData('education', newEdu)
                    }}
                  />
                  
                  <Input
                    label="Year"
                    placeholder="2020-2024"
                    value={edu.year || ''}
                    onChange={(e) => {
                      const newEdu = [...(resumeData.education || [])]
                      newEdu[index] = { ...newEdu[index], year: e.target.value }
                      updateResumeData('education', newEdu)
                    }}
                  />
                  
                  <Input
                    label="Percentage/CGPA"
                    placeholder="85% or 8.5 CGPA"
                    value={edu.percentage || ''}
                    onChange={(e) => {
                      const newEdu = [...(resumeData.education || [])]
                      newEdu[index] = { ...newEdu[index], percentage: e.target.value }
                      updateResumeData('education', newEdu)
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Skills & Projects</h2>
              <p className="text-gray-600">Add your technical skills and key projects</p>
            </div>

            <div>
              <label className="form-label">Technical Skills</label>
              <TextArea
                placeholder="Java, Python, React, Node.js, MySQL, AWS, Git (separate with commas)"
                rows={3}
                value={Array.isArray(resumeData.skills) ? resumeData.skills.join(', ') : ''}
                onChange={(e) => {
                  const skillsArray = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill)
                  updateResumeData('skills', skillsArray)
                }}
              />
            </div>

            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Projects</h3>
              <Button onClick={addProject} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Project
              </Button>
            </div>

            {(resumeData.projects || []).map((project, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <Input
                  label="Project Title"
                  placeholder="E-commerce Website"
                  value={project.title || ''}
                  onChange={(e) => {
                    const newProjects = [...(resumeData.projects || [])]
                    newProjects[index] = { ...newProjects[index], title: e.target.value }
                    updateResumeData('projects', newProjects)
                  }}
                />
                
                <TextArea
                  label="Project Description"
                  placeholder="Built a full-stack e-commerce platform with user authentication, payment gateway integration, and admin dashboard"
                  rows={3}
                  value={project.description || ''}
                  onChange={(e) => {
                    const newProjects = [...(resumeData.projects || [])]
                    newProjects[index] = { ...newProjects[index], description: e.target.value }
                    updateResumeData('projects', newProjects)
                  }}
                />
              </div>
            ))}
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-900">Generate Your Resume</h2>
              <p className="text-gray-600">Review your information and generate your professional resume</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Wand2 className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-900">AI-Powered Enhancement</h3>
                  <p className="text-blue-700 text-sm mt-1">
                    Our AI will optimize your resume content for ATS systems and Indian job market preferences.
                  </p>
                </div>
              </div>
            </div>

            <Button 
              onClick={generateAIContent} 
              disabled={isGenerating}
              size="lg"
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating Resume...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5 mr-2" />
                  Generate AI-Optimized Resume
                </>
              )}
            </Button>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div className="text-center">
        <h1 className="text-lg font-medium text-gray-900">{steps[currentStep].title}</h1>
        <p className="text-sm text-gray-600">{steps[currentStep].description}</p>
      </div>

      {/* Form Content */}
      <div className="min-h-[400px]">
        {renderStep()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6 border-t border-gray-200">
        <Button 
          onClick={handlePrevious} 
          disabled={currentStep === 0}
          variant="outline"
        >
          Previous
        </Button>
        
        {currentStep < steps.length - 1 && (
          <Button onClick={handleNext}>
            Next Step
          </Button>
        )}
      </div>
    </div>
  )
}