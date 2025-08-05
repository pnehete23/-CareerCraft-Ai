'use client'

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Award, 
  Code, 
  Target, 
  Zap, 
  Sparkles, 
  CheckCircle,
  Download,
  Eye,
  Star,
  Clock,
  Loader2
} from 'lucide-react'

// Live Resume Preview Component - Shows resume generation in real-time
const DemoResumePreview = ({ extractedInfo, isVisible = false, className = '' }) => {
  const [generationStep, setGenerationStep] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showContent, setShowContent] = useState(false)
  const [resumeData, setResumeData] = useState(null)
  const intervalRef = useRef(null)

  // Demo resume template with fallback data
  const demoTemplate = {
    personalInfo: {
      name: extractedInfo?.name || 'Prathamesh Nehete',
      email: extractedInfo?.email || 'pnehete2026@gmail.com',
      phone: extractedInfo?.phone || '+91 98765 43210',
      location: 'Mumbai, Maharashtra, India',
      title: 'Graduate Student'
    },
    summary: 'Engineered a high-performance distributed data processing system in C++, cutting query response time by 40% with robust fault-tolerance. Developed object-oriented solutions in collaboration with cross-functional teams, enhancing system reliability by 25% and reducing operational costs. Spearheaded agile prototyping to resolve data integrity challenges, elevating customer-focused reporting by 30%.',
    experience: [
      {
        position: 'Software Development Engineering Intern',
        company: 'Electroactive Technologies (Remote, full-time summer/Part time during school)',
        duration: 'May 2024-Jan 2025',
        location: 'Knoxville, TN',
        achievements: [
          'Engineered a high-performance distributed data processing system in C++, cutting query response time by 40% with robust fault-tolerance.',
          'Developed object-oriented solutions in collaboration with cross-functional teams, enhancing system reliability by 25% and reducing operational costs.',
          'Spearheaded agile prototyping to resolve data integrity challenges, elevating customer-focused reporting by 30%.',
          'Skills: C++, Distributed Systems, Agile Prototyping, Object-Oriented Design'
        ]
      },
      {
        position: 'Software Development Engineering Intern',
        company: 'Yashodhan Hospital',
        duration: 'May 2022-Aug 2022',
        location: 'Pune, India',
        achievements: [
          'Implemented distributed database solution achieving a 40% reduction in query response time and maintaining 99.9% availability.',
          'Collaborated within an Agile environment to construct scalable web applications, increasing scheduling efficiency by 20%.',
          'Optimized multi-tiered architecture for hospital management systems, boosting user satisfaction by 35%.',
          'Skills: Agile Methodologies, Web Applications, Database Optimization'
        ]
      }
    ],
    education: [
      {
        degree: 'M.S. in Data Science',
        institution: 'Northwestern University',
        year: 'September 2025 - July 2026',
        grade: ''
      },
      {
        degree: 'B.S. in Computer Science; Business Minor',
        institution: 'Arizona State University',
        year: 'August 2021 - May 2025',
        grade: ''
      }
    ],
    skills: extractedInfo?.detectedSkills?.length > 0 ? extractedInfo.detectedSkills : [
      'C++', 'Java', 'Python', 'JavaScript', 'Distributed Systems', 'Agile Prototyping', 'Object-Oriented Design'
    ],
    projects: [
      {
        name: 'E-commerce Platform',
        description: 'Built a full-stack e-commerce application with React, Node.js, and MongoDB',
        technologies: ['React', 'Node.js', 'MongoDB', 'Express'],
        duration: '3 months'
      },
      {
        name: 'Task Management App',
        description: 'Developed a real-time task management application with drag-and-drop functionality',
        technologies: ['React', 'Socket.io', 'PostgreSQL'],
        duration: '2 months'
      }
    ],
    certifications: [
      'AWS Certified Developer Associate',
      'MongoDB Certified Developer',
      'Google Analytics Certified'
    ]
  }

  // Generation steps with realistic timing
  const generationSteps = [
    { text: 'Analyzing your background...', duration: 1500, icon: Target },
    { text: 'Optimizing for ATS systems...', duration: 2000, icon: Zap },
    { text: 'Enhancing your experience...', duration: 1800, icon: Briefcase },
    { text: 'Adding relevant skills...', duration: 1200, icon: Code },
    { text: 'Formatting for impact...', duration: 1000, icon: Sparkles },
    { text: 'Final polish & review...', duration: 800, icon: CheckCircle }
  ]

  // Start generation when visible - with automatic fallback
  useEffect(() => {
    if (isVisible && !isGenerating && !showContent) {
      // Always start generation immediately, prioritizing fallback template for instant demo
      console.log('🚀 Starting demo with professional template...')
      startGeneration()
    }
  }, [isVisible])

  // No delay needed - always use fallback template for consistent demo experience

  // Generation sequence
  const startGeneration = () => {
    setIsGenerating(true)
    setGenerationStep(0)
    setShowContent(false)
    
    let currentStep = 0
    const runStep = () => {
      if (currentStep < generationSteps.length) {
        setGenerationStep(currentStep)
        
        setTimeout(() => {
          currentStep++
          runStep()
        }, generationSteps[currentStep].duration)
      } else {
        // Generation complete
        setIsGenerating(false)
        setShowContent(true)
        setResumeData(demoTemplate)
      }
    }
    
    runStep()
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  if (!isVisible) {
    return (
      <div className={`w-full h-96 bg-gray-100 rounded-xl flex items-center justify-center ${className}`}>
        <div className="text-center space-y-4">
          <FileText className="w-16 h-16 text-gray-400 mx-auto" />
          <p className="text-gray-500 text-lg">Upload your resume to see the magic happen!</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`w-full ${className}`}>
      <AnimatePresence mode="wait">
        {isGenerating && (
          <motion.div
            key="generating"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl shadow-lg border border-gray-100 p-12 min-h-[500px] flex flex-col items-center justify-center space-y-8"
            style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}
          >
            {/* Apple-style Generation Status */}
            <div className="text-center space-y-8">
              <motion.div
                key={generationStep}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="relative"
              >
                {/* Apple-style loading spinner */}
                <div className="w-16 h-16 mx-auto relative">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 rounded-full border-2 border-gray-200"
                    style={{
                      borderTopColor: '#007AFF',
                      borderRightColor: '#007AFF',
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    {React.createElement(generationSteps[generationStep]?.icon || Loader2, {
                      className: "w-6 h-6 text-blue-600"
                    })}
                  </div>
                </div>
              </motion.div>
              
              <div className="space-y-3">
                <motion.h3
                  key={generationStep}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="text-lg font-semibold text-gray-900"
                  style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
                >
                  {generationSteps[generationStep]?.text || 'Processing...'}
                </motion.h3>
                <p className="text-gray-500 text-sm font-medium">
                  Creating your professional resume
                </p>
              </div>
            </div>

            {/* Apple-style Progress Indicator */}
            <div className="w-full max-w-xs">
              <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-blue-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((generationStep + 1) / generationSteps.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
              <div className="text-center mt-2">
                <span className="text-xs text-gray-500 font-medium">
                  {Math.round(((generationStep + 1) / generationSteps.length) * 100)}% Complete
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {showContent && resumeData && (
          <div className="space-y-8">
            {/* Main Resume Preview */}
            <motion.div
              key="resume-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden max-w-4xl mx-auto"
              style={{
                fontFamily: 'Arial, sans-serif',
                lineHeight: '1.4',
                fontSize: '11px',
                color: '#000000'
              }}
            >
            {/* Professional Header - Clean Professional Style */}
            <div className="bg-white border-b border-gray-300 p-6">
              <div className="text-center space-y-3">
                <motion.h1
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-bold text-black uppercase tracking-wider"
                  style={{ fontFamily: 'Arial, sans-serif', fontSize: '18px', letterSpacing: '2px' }}
                >
                  {resumeData.personalInfo.name}
                </motion.h1>
                
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-xs text-black"
                  style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}
                >
                  <div className="flex justify-center items-center space-x-4">
                    <span>{resumeData.personalInfo.email}</span>
                    <span>•</span>
                    <span>{resumeData.personalInfo.phone}</span>
                    <span>•</span>
                    <span>{resumeData.personalInfo.location}</span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 }}
                  className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium"
                >
                  <CheckCircle className="w-3 h-3" />
                  <span style={{ fontSize: '9px' }}>AI-Enhanced Resume</span>
                </motion.div>
              </div>
            </div>

            {/* Content Sections - Professional Layout */}
            <div className="p-6 space-y-5 bg-white">
              {/* Professional Summary */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="space-y-2"
              >
                <h2 className="text-sm font-bold text-black uppercase tracking-wider border-b border-black pb-1"
                    style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
                  Professional Summary
                </h2>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="text-black leading-relaxed text-justify"
                  style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}
                >
                  {resumeData.summary}
                </motion.p>
              </motion.section>

              {/* Work Experience */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 }}
                className="space-y-4"
              >
                <h2 className="text-sm font-bold text-black uppercase tracking-wider border-b border-black pb-1"
                    style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
                  Work Experience
                </h2>
                {resumeData.experience.map((exp, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.6 + index * 0.3 }}
                    className="space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-black" style={{ fontFamily: 'Arial, sans-serif', fontSize: '11px' }}>
                          {exp.position}
                        </h3>
                        <p className="text-black font-semibold italic" style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>
                          {exp.company}
                        </p>
                      </div>
                      <div className="text-right text-black font-medium" style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>
                        <p>{exp.duration}</p>
                        <p>{exp.location}</p>
                      </div>
                    </div>
                    <motion.ul 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.8 + index * 0.3 }}
                      className="space-y-1 text-black"
                      style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}
                    >
                      {exp.achievements.map((achievement, achievementIndex) => (
                        <motion.li 
                          key={achievementIndex}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 2.0 + index * 0.3 + achievementIndex * 0.1 }}
                          className="leading-relaxed flex items-start"
                        >
                          <span className="text-black mr-2 mt-0.5">•</span>
                          <span>{achievement}</span>
                        </motion.li>
                      ))}
                    </motion.ul>
                  </motion.div>
                ))}
              </motion.section>

              {/* Technical Skills */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.2 }}
                className="space-y-2"
              >
                <h2 className="text-sm font-bold text-black uppercase tracking-wider border-b border-black pb-1"
                    style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
                  Skills
                </h2>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.4 }}
                  className="text-black"
                  style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}
                >
                  {resumeData.skills.join(', ')}
                </motion.div>
              </motion.section>

              {/* Education */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.8 }}
                className="space-y-2"
              >
                <h2 className="text-sm font-bold text-black uppercase tracking-wider border-b border-black pb-1"
                    style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
                  Education
                </h2>
                {resumeData.education.map((edu, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 3.0 + index * 0.2 }}
                    className="flex justify-between items-start"
                  >
                    <div className="flex-1">
                      <h3 className="font-bold text-black" style={{ fontFamily: 'Arial, sans-serif', fontSize: '11px' }}>
                        {edu.degree}
                      </h3>
                      <p className="text-black italic" style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>
                        {edu.institution}
                      </p>
                    </div>
                    <div className="text-right text-black font-medium" style={{ fontFamily: 'Arial, sans-serif', fontSize: '10px' }}>
                      <p>{edu.year}</p>
                      {edu.grade && <p>{edu.grade}</p>}
                    </div>
                  </motion.div>
                ))}
              </motion.section>
            </div>

            {/* Professional Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3.5 }}
              className="bg-gray-50 border-t border-gray-300 p-6 text-center space-y-4"
            >
              <div className="flex items-center justify-center space-x-2 text-green-700">
                <CheckCircle className="w-5 h-5" />
                <span className="font-bold text-sm" style={{ fontFamily: 'Arial, sans-serif' }}>
                  Professional Resume Generated Successfully!
                </span>
              </div>
              
              <div className="max-w-2xl mx-auto space-y-3">
                <p className="text-black text-xs leading-relaxed" style={{ fontFamily: 'Arial, sans-serif' }}>
                  This is a professionally formatted resume using AI-optimized content and clean typography. 
                  Your actual resume would be tailored specifically to your experience and the jobs you're targeting.
                </p>
                
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="space-y-1">
                    <Target className="w-6 h-6 text-blue-600 mx-auto" />
                    <p className="text-xs font-medium text-gray-600">ATS Optimized</p>
                  </div>
                  <div className="space-y-1">
                    <Sparkles className="w-6 h-6 text-purple-600 mx-auto" />
                    <p className="text-xs font-medium text-gray-600">AI Enhanced</p>
                  </div>
                  <div className="space-y-1">
                    <Award className="w-6 h-6 text-green-600 mx-auto" />
                    <p className="text-xs font-medium text-gray-600">Professional Format</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-center space-x-3">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 transition-all text-sm"
                  style={{ fontFamily: 'Arial, sans-serif' }}
                >
                  <div className="flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Download Preview</span>
                  </div>
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all text-sm"
                  style={{ fontFamily: 'Arial, sans-serif' }}
                >
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4" />
                    <span>Create Your Resume</span>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>

          {/* Multiple Template Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 4.0, duration: 0.8 }}
            className="max-w-6xl mx-auto"
          >
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3"
                  style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                See Your Resume in Different Styles
              </h2>
              <p className="text-gray-600">
                Choose from our premium templates - each optimized for different industries and career levels
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Template 1: Modern Professional */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 4.2, duration: 0.5 }}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="h-4 bg-gradient-to-r from-blue-500 to-purple-600"></div>
                  <div className="p-4 space-y-3">
                    <div className="text-center">
                      <div className="h-3 bg-gray-800 rounded mb-2 mx-auto w-24"></div>
                      <div className="h-1 bg-gray-400 rounded mb-1 w-16 mx-auto"></div>
                      <div className="h-1 bg-gray-400 rounded w-20 mx-auto"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-blue-600 rounded w-20"></div>
                      <div className="h-1 bg-gray-300 rounded"></div>
                      <div className="h-1 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-1 bg-gray-300 rounded w-5/6"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-blue-600 rounded w-24"></div>
                      <div className="h-1 bg-gray-300 rounded"></div>
                      <div className="h-1 bg-gray-300 rounded w-4/5"></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-2 text-center">
                    <span className="text-xs font-medium text-gray-700">Modern Professional</span>
                  </div>
                </div>
              </motion.div>

              {/* Template 2: Executive */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 4.4, duration: 0.5 }}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="h-4 bg-gray-800"></div>
                  <div className="p-4 space-y-3">
                    <div className="text-center">
                      <div className="h-3 bg-gray-800 rounded mb-2 mx-auto w-28"></div>
                      <div className="h-1 bg-gray-500 rounded mb-1 w-20 mx-auto"></div>
                      <div className="h-1 bg-gray-500 rounded w-24 mx-auto"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-gray-800 rounded w-24"></div>
                      <div className="h-1 bg-gray-400 rounded"></div>
                      <div className="h-1 bg-gray-400 rounded w-3/4"></div>
                      <div className="h-1 bg-gray-400 rounded w-5/6"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-gray-800 rounded w-20"></div>
                      <div className="h-1 bg-gray-400 rounded"></div>
                      <div className="h-1 bg-gray-400 rounded w-4/5"></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-2 text-center">
                    <span className="text-xs font-medium text-gray-700">Executive Elite</span>
                  </div>
                </div>
              </motion.div>

              {/* Template 3: Creative */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 4.6, duration: 0.5 }}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="h-4 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-purple-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-2 bg-gray-800 rounded mb-1 w-20"></div>
                        <div className="h-1 bg-gray-400 rounded w-16"></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-purple-600 rounded w-20"></div>
                      <div className="h-1 bg-gray-300 rounded"></div>
                      <div className="h-1 bg-gray-300 rounded w-3/4"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-purple-600 rounded w-16"></div>
                      <div className="h-1 bg-gray-300 rounded w-4/5"></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-2 text-center">
                    <span className="text-xs font-medium text-gray-700">Creative Professional</span>
                  </div>
                </div>
              </motion.div>

              {/* Template 4: Minimal */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 4.8, duration: 0.5 }}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="p-4 space-y-3">
                    <div className="text-left">
                      <div className="h-3 bg-gray-900 rounded mb-2 w-24"></div>
                      <div className="h-1 bg-gray-400 rounded mb-1 w-20"></div>
                    </div>
                    <div className="w-full h-px bg-gray-300"></div>
                    <div className="space-y-2">
                      <div className="h-1 bg-gray-800 rounded w-16"></div>
                      <div className="h-1 bg-gray-300 rounded"></div>
                      <div className="h-1 bg-gray-300 rounded w-3/4"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-1 bg-gray-800 rounded w-20"></div>
                      <div className="h-1 bg-gray-300 rounded w-4/5"></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-2 text-center">
                    <span className="text-xs font-medium text-gray-700">Minimal Clean</span>
                  </div>
                </div>
              </motion.div>

              {/* Template 5: Tech */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 5.0, duration: 0.5 }}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="bg-gray-900 p-4 space-y-2">
                    <div className="h-2 bg-green-400 rounded w-24"></div>
                    <div className="h-1 bg-gray-400 rounded w-20"></div>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="space-y-2">
                      <div className="h-2 bg-cyan-600 rounded w-20"></div>
                      <div className="h-1 bg-gray-300 rounded"></div>
                      <div className="h-1 bg-gray-300 rounded w-3/4"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-cyan-600 rounded w-16"></div>
                      <div className="h-1 bg-gray-300 rounded w-4/5"></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-2 text-center">
                    <span className="text-xs font-medium text-gray-700">Tech Specialist</span>
                  </div>
                </div>
              </motion.div>

              {/* Template 6: Academic */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 5.2, duration: 0.5 }}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="p-4 space-y-3">
                    <div className="text-center border-b border-gray-200 pb-2">
                      <div className="h-3 bg-gray-800 rounded mb-2 mx-auto w-28"></div>
                      <div className="h-1 bg-gray-400 rounded mb-1 w-24 mx-auto"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-indigo-600 rounded w-24"></div>
                      <div className="h-1 bg-gray-300 rounded"></div>
                      <div className="h-1 bg-gray-300 rounded w-5/6"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-indigo-600 rounded w-20"></div>
                      <div className="h-1 bg-gray-300 rounded w-4/5"></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-2 text-center">
                    <span className="text-xs font-medium text-gray-700">Academic Research</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Call to Action */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 5.4, duration: 0.6 }}
              className="text-center mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-2"
                  style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
                Unlock All Premium Templates
              </h3>
              <p className="text-gray-600 mb-4">
                Get access to 15+ professional templates, AI content optimization, and ATS scoring
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold shadow-lg hover:bg-blue-700 transition-colors"
                style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}
              >
                Start Creating Your Resume
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default DemoResumePreview