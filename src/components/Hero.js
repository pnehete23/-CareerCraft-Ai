'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Zap, 
  Star, 
  Sparkles, 
  ArrowRight, 
  Check,
  Brain,
  Target,
  Award,
  Cpu,
  Shield,
  Rocket,
  Code,
  FileText,
  User,
  Settings,
  Upload,
  Building2,
  Users,
  Globe,
  Mail
} from 'lucide-react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import Button from '../ui/Button'
import ResumeUploader from './ResumeUploader'
import ResumeUpskillModal from './ResumeUpskillModal'
import CoverLetterModal from './CoverLetterModal'
import UserDashboard from './UserDashboard'

// Lazy load LaTeX component only when needed
const LaTeXResumeGenerator = dynamic(() => import('./LaTeXResumeGenerator'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl p-8 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="animate-spin w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full"></div>
          <span className="text-gray-700 font-medium">Loading Resume Builder...</span>
        </div>
      </div>
    </div>
  )
})

export default function Hero() {
  const [isInView, setIsInView] = useState(false)
  const [isUpskillModalOpen, setIsUpskillModalOpen] = useState(false)
  const [isCoverLetterModalOpen, setIsCoverLetterModalOpen] = useState(false)
  const [isLatexModalOpen, setIsLatexModalOpen] = useState(false)
  const [isDashboardOpen, setIsDashboardOpen] = useState(false)
  const [showUploader, setShowUploader] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [resumeData, setResumeData] = useState({})
  const heroRef = useRef(null)

  useEffect(() => {
    setIsClient(true)
    
    // Load resume data only on client
    try {
      const storedResumeData = localStorage.getItem('resumeData')
      if (storedResumeData) {
        setResumeData(JSON.parse(storedResumeData))
      }
    } catch (error) {
      console.error('Error loading resume data:', error)
    }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting)
      },
      { threshold: 0.1 }
    )

    if (heroRef.current) {
      observer.observe(heroRef.current)
    }

    return () => observer.disconnect()
  }, [])

  const handleResumeUploaded = (data) => {
    setResumeData(data)
    setShowUploader(false)
    setIsUpskillModalOpen(true)
  }

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered',
      description: 'Smart resume optimization'
    },
    {
      icon: Shield,
      title: 'ATS-Friendly',
      description: '98% pass rate'
    },
    {
      icon: Zap,
      title: 'Instant Results',
      description: 'Ready in seconds'
    }
  ]

  const stats = [
    { number: '500K+', label: 'Resumes Created' },
    { number: '95%', label: 'Success Rate' },
    { number: '50+', label: 'Templates' },
    { number: '24/7', label: 'AI Support' }
  ]

  return (
    <section ref={heroRef} className="relative min-h-screen flex items-center pt-20 pb-20 overflow-hidden bg-gradient-to-b from-gray-50 to-white">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(0, 0, 0) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
            transition={{ duration: 0.6 }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center space-x-2 bg-primary-50 border border-primary-200 rounded-full px-4 py-2 mb-6"
            >
              <Sparkles className="w-4 h-4 text-primary-600" />
              <span className="text-sm font-medium text-primary-700">AI-Powered Resume Builder</span>
            </motion.div>

            {/* Heading */}
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Build Your Perfect
              <span className="block text-primary-600">Resume in Minutes</span>
            </h1>

            {/* Description */}
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Create professional, ATS-optimized resumes with our AI-powered builder. 
              Stand out from the competition and land your dream job faster.
            </p>

            {/* Features */}
            <div className="flex flex-wrap gap-6 mb-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="flex items-center space-x-2"
                >
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{feature.title}</h3>
                    <p className="text-xs text-gray-500">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons - All MVP Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              {/* Primary CTAs */}
              <div className="flex flex-wrap gap-4">
                            <button
              onClick={() => window.location.href = '/interview-coach'}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 flex items-center space-x-2 shadow-lg"
            >
              <Brain className="w-5 h-5" />
              <span>AI Interview Coach</span>
              <ArrowRight className="w-4 h-4" />
            </button>

                <button
                  onClick={() => setIsUpskillModalOpen(true)}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 flex items-center space-x-2 shadow-lg"
                >
                  <Brain className="w-5 h-5" />
                  <span>AI Resume Enhancer</span>
                  <Sparkles className="w-4 h-4" />
                </button>
              </div>

              {/* Secondary CTAs */}
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => setIsLatexModalOpen(true)}
                  className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-all border border-gray-300 flex items-center space-x-2"
                >
                  <FileText className="w-5 h-5" />
                  <span>Resume Builder</span>
                </button>

                <button
                  onClick={() => setIsCoverLetterModalOpen(true)}
                  className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-all border border-gray-300 flex items-center space-x-2"
                >
                  <Mail className="w-5 h-5" />
                  <span>Cover Letter Generator</span>
                </button>

                <button
                  onClick={() => window.location.href = '/comprehensive-enhancer'}
                  className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-all border border-gray-300 flex items-center space-x-2"
                >
                  <Rocket className="w-5 h-5" />
                  <span>Comprehensive Enhancer</span>
                </button>

                <button
                  onClick={() => setShowUploader(true)}
                  className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-all border border-gray-300 flex items-center space-x-2"
                >
                  <Upload className="w-5 h-5" />
                  <span>Upload Resume</span>
                </button>
              </div>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-8 flex items-center space-x-6 text-sm text-gray-500"
            >
              <div className="flex items-center space-x-1">
                <Check className="w-4 h-4 text-green-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center space-x-1">
                <Check className="w-4 h-4 text-green-500" />
                <span>Free forever plan</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Content - Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: isInView ? 1 : 0, scale: isInView ? 1 : 0.9 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative">
              {/* Resume Preview Card */}
              <div className="bg-white rounded-lg shadow-2xl p-8 border border-gray-200">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="flex-1">
                      <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse mb-2"></div>
                      <div className="h-4 bg-gray-100 rounded w-1/2 animate-pulse"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-100 rounded animate-pulse"></div>
                    <div className="h-3 bg-gray-100 rounded animate-pulse w-5/6"></div>
                    <div className="h-3 bg-gray-100 rounded animate-pulse w-4/6"></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="space-y-2">
                      <div className="h-4 bg-primary-100 rounded w-3/4 animate-pulse"></div>
                      <div className="h-3 bg-gray-100 rounded animate-pulse"></div>
                      <div className="h-3 bg-gray-100 rounded animate-pulse w-5/6"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-primary-100 rounded w-3/4 animate-pulse"></div>
                      <div className="h-3 bg-gray-100 rounded animate-pulse"></div>
                      <div className="h-3 bg-gray-100 rounded animate-pulse w-5/6"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium"
              >
                <Check className="w-4 h-4 inline mr-1" />
                ATS Optimized
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-4 -left-4 bg-primary-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium"
              >
                <Brain className="w-4 h-4 inline mr-1" />
                AI Enhanced
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 40 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
        >
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl font-bold text-gray-900">{stat.number}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Trusted By Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isInView ? 1 : 0 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="mt-16 text-center"
        >
          <p className="text-sm text-gray-500 mb-4">Trusted by professionals at</p>
          <div className="flex justify-center items-center space-x-8 opacity-50">
            <Building2 className="w-8 h-8 text-gray-400" />
            <Globe className="w-8 h-8 text-gray-400" />
            <Users className="w-8 h-8 text-gray-400" />
            <Award className="w-8 h-8 text-gray-400" />
          </div>
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showUploader && (
          <ResumeUploader
            onClose={() => setShowUploader(false)}
            onResumeUploaded={handleResumeUploaded}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isUpskillModalOpen && (
          <ResumeUpskillModal
            isOpen={isUpskillModalOpen}
            onClose={() => setIsUpskillModalOpen(false)}
            onResumeUploaded={(data) => {
              setResumeData(data)
              localStorage.setItem('resumeData', JSON.stringify(data))
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCoverLetterModalOpen && (
          <CoverLetterModal
            isOpen={isCoverLetterModalOpen}
            onClose={() => setIsCoverLetterModalOpen(false)}
            resumeData={resumeData}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isLatexModalOpen && isClient && (
          <LaTeXResumeGenerator
            isOpen={isLatexModalOpen}
            onClose={() => setIsLatexModalOpen(false)}
            userData={resumeData}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isDashboardOpen && (
          <UserDashboard
            isOpen={isDashboardOpen}
            onClose={() => setIsDashboardOpen(false)}
            resumeData={resumeData}
          />
        )}
      </AnimatePresence>
    </section>
  )
}