'use client'

import { useState } from 'react'
import { User, Briefcase, GraduationCap, Code, Eye, FolderOpen, Award, Target, Palette } from 'lucide-react'
import Button from '../ui/Button'
import JobAnalysis from './JobAnalysis'
import TemplateSelector from './TemplateSelector'

export default function ResumeBuilder({ resumeData, updateResumeData, currentStep, setCurrentStep }) {
  const steps = [
    { id: 0, name: 'Personal', icon: User },
    { id: 1, name: 'Template', icon: Palette },
    { id: 2, name: 'Job Analysis', icon: Target },
    { id: 3, name: 'Experience', icon: Briefcase },
    { id: 4, name: 'Education', icon: GraduationCap },
    { id: 5, name: 'Skills', icon: Code },
    { id: 6, name: 'Projects', icon: FolderOpen },
    { id: 7, name: 'Achievements', icon: Award },
    { id: 8, name: 'Preview', icon: Eye }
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

  const updatePersonal = (field, value) => {
    updateResumeData('personal', {
      ...resumeData.personal,
      [field]: value
    })
  }

  const updateExperience = (index, field, value) => {
    const updatedExperience = [...(resumeData.experience || [])]
    if (!updatedExperience[index]) {
      updatedExperience[index] = {}
    }
    updatedExperience[index][field] = value
    updateResumeData('experience', updatedExperience)
  }

  const addExperience = () => {
    const newExperience = {
      company: '',
      position: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      achievements: ['']
    }
    updateResumeData('experience', [...(resumeData.experience || []), newExperience])
  }

  const removeExperience = (index) => {
    const updatedExperience = resumeData.experience.filter((_, i) => i !== index)
    updateResumeData('experience', updatedExperience)
  }

  const updateEducation = (index, field, value) => {
    const updatedEducation = [...(resumeData.education || [])]
    if (!updatedEducation[index]) {
      updatedEducation[index] = {}
    }
    updatedEducation[index][field] = value
    updateResumeData('education', updatedEducation)
  }

  const addEducation = () => {
    const newEducation = {
      institution: '',
      degree: '',
      field: '',
      location: '',
      startDate: '',
      endDate: '',
      gpa: '',
      achievements: ['']
    }
    updateResumeData('education', [...(resumeData.education || []), newEducation])
  }

  const removeEducation = (index) => {
    const updatedEducation = resumeData.education.filter((_, i) => i !== index)
    updateResumeData('education', updatedEducation)
  }

  const updateSkills = (category, skills) => {
    updateResumeData('skills', {
      ...resumeData.skills,
      [category]: skills
    })
  }

  const updateProjects = (index, field, value) => {
    const updatedProjects = [...(resumeData.projects || [])]
    if (!updatedProjects[index]) {
      updatedProjects[index] = {}
    }
    updatedProjects[index][field] = value
    updateResumeData('projects', updatedProjects)
  }

  const addProject = () => {
    const newProject = {
      name: '',
      description: '',
      technologies: '',
      link: '',
      startDate: '',
      endDate: '',
      highlights: ['']
    }
    updateResumeData('projects', [...(resumeData.projects || []), newProject])
  }

  const removeProject = (index) => {
    const updatedProjects = resumeData.projects.filter((_, i) => i !== index)
    updateResumeData('projects', updatedProjects)
  }

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Personal Information</h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={resumeData.personal?.name || ''}
                  onChange={(e) => updatePersonal('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter your full name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={resumeData.personal?.email || ''}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter your email"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={resumeData.personal?.phone || ''}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={resumeData.personal?.location || ''}
                  onChange={(e) => updatePersonal('location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="City, State"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn Profile
                </label>
                <input
                  type="url"
                  value={resumeData.personal?.linkedin || ''}
                  onChange={(e) => updatePersonal('linkedin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="https://linkedin.com/in/yourprofile"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GitHub Profile
                </label>
                <input
                  type="url"
                  value={resumeData.personal?.github || ''}
                  onChange={(e) => updatePersonal('github', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="https://github.com/yourusername"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Professional Summary
              </label>
              <textarea
                value={resumeData.personal?.summary || ''}
                onChange={(e) => updatePersonal('summary', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Brief professional summary highlighting your key strengths and career objectives..."
              />
            </div>
          </div>
        )
      
      case 1:
        return (
          <div className="space-y-6">
            <TemplateSelector
              selectedTemplate={resumeData.template || 'ats-optimized'}
              onTemplateChange={(template) => updateResumeData('template', template)}
              resumeData={resumeData}
            />
          </div>
        )
      
      case 2:
        return (
          <div className="space-y-6">
            <JobAnalysis 
              resumeData={resumeData}
              onAnalysisComplete={(analysis, suggestions) => {
                // Store analysis results in resume data for later use
                updateResumeData('jobAnalysis', { analysis, suggestions })
              }}
            />
          </div>
        )
      
      case 3:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Work Experience</h2>
              <Button onClick={addExperience} className="text-sm">
                Add Experience
              </Button>
            </div>
            
            {(resumeData.experience || []).map((exp, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-medium text-gray-900">Experience {index + 1}</h3>
                  <Button 
                    variant="outline" 
                    onClick={() => removeExperience(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove
                  </Button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={exp.company || ''}
                      onChange={(e) => updateExperience(index, 'company', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Company Name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Title *
                    </label>
                    <input
                      type="text"
                      value={exp.position || ''}
                      onChange={(e) => updateExperience(index, 'position', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Job Title"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      value={exp.location || ''}
                      onChange={(e) => updateExperience(index, 'location', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="City, State"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={exp.current || false}
                      onChange={(e) => updateExperience(index, 'current', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Currently working here
                    </label>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date *
                    </label>
                    <input
                      type="month"
                      value={exp.startDate || ''}
                      onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  
                  {!exp.current && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Date
                      </label>
                      <input
                        type="month"
                        value={exp.endDate || ''}
                        onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Description & Key Achievements
                  </label>
                  <textarea
                    value={exp.description || ''}
                    onChange={(e) => updateExperience(index, 'description', e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="• Describe your responsibilities and achievements&#10;• Use bullet points for better readability&#10;• Quantify your impact with numbers and metrics&#10;• Focus on results and contributions"
                  />
                </div>
              </div>
            ))}
            
            {(!resumeData.experience || resumeData.experience.length === 0) && (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-4">No work experience added yet</p>
                <Button onClick={addExperience}>Add Your First Experience</Button>
              </div>
            )}
          </div>
        )
      
      case 4:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Education</h2>
              <Button onClick={addEducation} className="text-sm">
                Add Education
              </Button>
            </div>
            
            {(resumeData.education || []).map((edu, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-medium text-gray-900">Education {index + 1}</h3>
                  <Button 
                    variant="outline" 
                    onClick={() => removeEducation(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove
                  </Button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Institution Name *
                    </label>
                    <input
                      type="text"
                      value={edu.institution || ''}
                      onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="University/College Name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Degree *
                    </label>
                    <input
                      type="text"
                      value={edu.degree || ''}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="B.Tech, M.Tech, MBA, etc."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Field of Study
                    </label>
                    <input
                      type="text"
                      value={edu.field || ''}
                      onChange={(e) => updateEducation(index, 'field', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Computer Science, Mechanical, etc."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      value={edu.location || ''}
                      onChange={(e) => updateEducation(index, 'location', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="City, State"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date
                    </label>
                    <input
                      type="month"
                      value={edu.startDate || ''}
                      onChange={(e) => updateEducation(index, 'startDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date (or Expected)
                    </label>
                    <input
                      type="month"
                      value={edu.endDate || ''}
                      onChange={(e) => updateEducation(index, 'endDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      GPA/Percentage (Optional)
                    </label>
                    <input
                      type="text"
                      value={edu.gpa || ''}
                      onChange={(e) => updateEducation(index, 'gpa', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="3.8/4.0 or 85%"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Relevant Coursework, Projects, or Achievements
                  </label>
                  <textarea
                    value={edu.achievements || ''}
                    onChange={(e) => updateEducation(index, 'achievements', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="• Relevant coursework, projects, honors, or achievements&#10;• Leadership roles, societies, or extracurricular activities&#10;• Academic projects or research work"
                  />
                </div>
              </div>
            ))}
            
            {(!resumeData.education || resumeData.education.length === 0) && (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-4">No education added yet</p>
                <Button onClick={addEducation}>Add Your Education</Button>
              </div>
            )}
          </div>
        )
      
      case 5:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Skills & Technologies</h2>
            
            <div className="grid gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Programming Languages
                </label>
                <input
                  type="text"
                  value={resumeData.skills?.programming || ''}
                  onChange={(e) => updateSkills('programming', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Java, Python, JavaScript, C++, etc."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frameworks & Libraries
                </label>
                <input
                  type="text"
                  value={resumeData.skills?.frameworks || ''}
                  onChange={(e) => updateSkills('frameworks', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="React, Node.js, Spring Boot, Django, etc."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Databases
                </label>
                <input
                  type="text"
                  value={resumeData.skills?.databases || ''}
                  onChange={(e) => updateSkills('databases', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="MySQL, PostgreSQL, MongoDB, Redis, etc."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tools & Technologies
                </label>
                <input
                  type="text"
                  value={resumeData.skills?.tools || ''}
                  onChange={(e) => updateSkills('tools', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Git, Docker, AWS, Jenkins, Kubernetes, etc."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Soft Skills
                </label>
                <input
                  type="text"
                  value={resumeData.skills?.soft || ''}
                  onChange={(e) => updateSkills('soft', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Leadership, Communication, Problem Solving, Team Work, etc."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Certifications
                </label>
                <input
                  type="text"
                  value={resumeData.skills?.certifications || ''}
                  onChange={(e) => updateSkills('certifications', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="AWS Certified, Oracle Certified, Google Cloud, etc."
                />
              </div>
            </div>
          </div>
        )
      
      case 6:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
              <Button onClick={addProject} className="text-sm">
                Add Project
              </Button>
            </div>
            
            {(resumeData.projects || []).map((project, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-medium text-gray-900">Project {index + 1}</h3>
                  <Button 
                    variant="outline" 
                    onClick={() => removeProject(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove
                  </Button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Project Name *
                    </label>
                    <input
                      type="text"
                      value={project.name || ''}
                      onChange={(e) => updateProjects(index, 'name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Project Name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Technologies Used
                    </label>
                    <input
                      type="text"
                      value={project.technologies || ''}
                      onChange={(e) => updateProjects(index, 'technologies', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="React, Node.js, MongoDB, etc."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Project Link (GitHub/Live Demo)
                    </label>
                    <input
                      type="url"
                      value={project.link || ''}
                      onChange={(e) => updateProjects(index, 'link', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="https://github.com/username/project"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={project.duration || ''}
                      onChange={(e) => updateProjects(index, 'duration', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Jan 2024 - Mar 2024"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Description & Key Features
                  </label>
                  <textarea
                    value={project.description || ''}
                    onChange={(e) => updateProjects(index, 'description', e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="• Brief description of the project and its purpose&#10;• Key features and functionalities&#10;• Your role and contributions&#10;• Impact or results achieved"
                  />
                </div>
              </div>
            ))}
            
            {(!resumeData.projects || resumeData.projects.length === 0) && (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-600 mb-4">No projects added yet</p>
                <Button onClick={addProject}>Add Your First Project</Button>
              </div>
            )}
          </div>
        )
      
      case 7:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Achievements & Additional Information</h2>
            
            <div className="grid gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Awards & Honors
                </label>
                <textarea
                  value={resumeData.achievements?.awards || ''}
                  onChange={(e) => updateResumeData('achievements', { ...resumeData.achievements, awards: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="• Dean's List (2022-2024)&#10;• Best Student Award&#10;• Scholarship recipient"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Publications & Research
                </label>
                <textarea
                  value={resumeData.achievements?.publications || ''}
                  onChange={(e) => updateResumeData('achievements', { ...resumeData.achievements, publications: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="• Research papers published&#10;• Conference presentations&#10;• Patents filed"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Volunteer Work & Leadership
                </label>
                <textarea
                  value={resumeData.achievements?.volunteer || ''}
                  onChange={(e) => updateResumeData('achievements', { ...resumeData.achievements, volunteer: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="• Community service activities&#10;• Leadership positions held&#10;• NGO work or social initiatives"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Languages
                </label>
                <input
                  type="text"
                  value={resumeData.achievements?.languages || ''}
                  onChange={(e) => updateResumeData('achievements', { ...resumeData.achievements, languages: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="English (Fluent), Hindi (Native), Tamil (Conversational)"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interests & Hobbies
                </label>
                <input
                  type="text"
                  value={resumeData.achievements?.interests || ''}
                  onChange={(e) => updateResumeData('achievements', { ...resumeData.achievements, interests: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Photography, Cricket, Reading, Traveling, Music"
                />
              </div>
            </div>
          </div>
        )
      
      default:
        return (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Step {currentStep + 1} - {steps[currentStep]?.name}
            </h3>
            <p className="text-gray-600">This section is under development</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Step Content */}
      {renderStep()}
      
      {/* Navigation */}
      <div className="flex justify-between pt-6 border-t">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 0}
        >
          Previous
        </Button>
        
        <Button
          onClick={handleNext}
          disabled={currentStep === steps.length - 1}
        >
          {currentStep === steps.length - 1 ? 'Complete Resume' : 'Next'}
        </Button>
      </div>
    </div>
  )
}
