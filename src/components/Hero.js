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
  Settings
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
      <div className="bg-dark-800 rounded-xl p-8 border border-cyber-blue/30">
        <div className="flex items-center space-x-3">
          <div className="animate-spin w-6 h-6 border-2 border-cyber-blue border-t-transparent rounded-full"></div>
          <span className="text-white font-cyber">Loading LaTeX Generator...</span>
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
  const [particles, setParticles] = useState([])
  const [resumeData, setResumeData] = useState({})
  const [isLatexLoading, setIsLatexLoading] = useState(false)
  const [isUpskillLoading, setIsUpskillLoading] = useState(false)
  const heroRef = useRef(null)

  // Set client-side flag after hydration
  useEffect(() => {
    setIsClient(true)
    
    // Generate particles only on client
    const newParticles = [...Array(20)].map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 8 + Math.random() * 4
    }))
    setParticles(newParticles)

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

  // Matrix rain effect - only on client
  useEffect(() => {
    if (!isClient) return

    const createMatrixChar = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()'
      return chars.charAt(Math.floor(Math.random() * chars.length))
    }

    const matrixContainer = document.querySelector('.matrix-bg')
    if (matrixContainer) {
      const columns = Math.floor(window.innerWidth / 20)
      for (let i = 0; i < columns; i++) {
        const column = document.createElement('div')
        column.className = 'matrix-column'
        column.style.left = i * 20 + 'px'
        column.style.animationDelay = Math.random() * 2 + 's'
        column.style.animationDuration = (Math.random() * 3 + 2) + 's'
        
        for (let j = 0; j < 20; j++) {
          const char = document.createElement('span')
          char.className = 'matrix-char'
          char.textContent = createMatrixChar()
          char.style.animationDelay = Math.random() * 2 + 's'
          column.appendChild(char)
        }
        
        matrixContainer.appendChild(column)
      }
    }
  }, [isClient])

  const handleUploadSuccess = (result) => {
    console.log('Upload successful:', result)
    setResumeData(result.data)
    setShowUploader(false)
  }

  const handleUploadError = (error) => {
    console.error('Upload failed:', error)
    alert('Upload failed: ' + error.message)
  }

  const handleCoverLetterSave = (coverLetterData) => {
    console.log('Cover letter saved:', coverLetterData)
    // Save to localStorage or send to backend
    try {
      localStorage.setItem('coverLetterData', JSON.stringify(coverLetterData))
      alert('Cover letter saved successfully!')
    } catch (error) {
      console.error('Error saving cover letter:', error)
      alert('Error saving cover letter')
    }
  }

  const getResumeData = () => {
    try {
      const stored = localStorage.getItem('resumeData')
      return stored ? JSON.parse(stored) : {}
    } catch (error) {
      console.error('Error getting resume data:', error)
      return {}
    }
  }

  const handleLatexModalOpen = () => {
    setIsLatexLoading(true)
    // Simulate component loading delay
    setTimeout(() => {
      setIsLatexModalOpen(true)
      setIsLatexLoading(false)
    }, 100)
  }

  const handleUpskillModalOpen = () => {
    setIsUpskillLoading(true)
    // Simulate component loading delay
    setTimeout(() => {
      setIsUpskillModalOpen(true)
      setIsUpskillLoading(false)
    }, 100)
  }

  // Three main features with cyberpunk styling
  const mainFeatures = [
    {
      icon: Brain,
      title: 'AI-Powered Resume Creation',
      description: 'Claude AI generates professional resumes tailored for Indian job market with 50 enhancement types',
      color: 'cyber-blue',
      delay: 0.2
    },
    {
      icon: Shield,
      title: 'ATS-Optimized Templates',
      description: 'Beat applicant tracking systems with our professionally designed templates and keyword optimization',
      color: 'cyber-cyan',
      delay: 0.4
    },
    {
      icon: Rocket,
      title: 'LaTeX Professional Output',
      description: 'Generate publication-quality PDFs using advanced LaTeX formatting for maximum impact',
      color: 'cyber-purple',
      delay: 0.6
    }
  ]

  return (
    <div ref={heroRef} className="relative min-h-screen bg-dark-900 overflow-hidden cyber-grid">
      {/* Matrix Background Effect */}
      <div className="matrix-bg"></div>

      {/* Animated Background Particles - Client Only */}
      {isClient && (
        <div className="absolute inset-0 overflow-hidden">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="floating-particle"
              style={{
                left: `${particle.left}%`,
                top: `${particle.top}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`
              }}
            />
          ))}
        </div>
      )}



      {/* Scanning Lines Effect */}
      <div className="absolute inset-0 scan-lines pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          
          {/* Left Column - Content */}
          <div className="space-y-8">
            {/* Cyberpunk Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center px-6 py-3 rounded-full glass-morph glow-border"
            >
              <Cpu className="w-5 h-5 text-cyber-blue mr-3 animate-pulse" />
              <span className="text-sm font-cyber text-cyber-blue uppercase tracking-wider">
                Next-Gen AI Resume Builder
              </span>
            </motion.div>

            {/* Main Headline */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="space-y-4"
            >
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold font-cyber leading-tight">
                <span className="neon-text block">CRAFT THE</span>
                <span className="neon-text-purple block">FUTURE</span>
                <span className="neon-text-cyan">RESUME</span>
              </h1>
              
              <div className="h-1 w-32 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full" />
            </motion.div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl md:text-2xl text-gray-300 font-display max-w-2xl leading-relaxed"
            >
              Harness the power of Claude AI to create stunning, ATS-optimized resumes. 
              <span className="text-cyber-cyan"> Designed for the Indian job market.</span>
              <span className="text-cyber-purple"> Professional LaTeX output.</span>
            </motion.p>

            {/* CTA Buttons - Only Working Features */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4"
            >
              {/* Resume Builder Button - WORKING */}
              <Link href="/builder">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="cyber-button px-6 py-4 text-base font-bold rounded-lg w-full relative group"
                  suppressHydrationWarning
                >
                  <Zap className="w-5 h-5 inline mr-2 group-hover:rotate-12 transition-transform" />
                  Resume Builder
                  <ArrowRight className="w-5 h-5 inline ml-2 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </Link>

              {/* Cover Letter Button - WORKING */}
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsCoverLetterModalOpen(true)}
                className="cyber-button px-6 py-4 text-base font-bold rounded-lg w-full relative group border-cyber-purple text-cyber-purple"
                style={{ borderColor: 'var(--cyber-purple)', color: 'var(--cyber-purple)' }}
                suppressHydrationWarning
              >
                <FileText className="w-5 h-5 inline mr-2 group-hover:rotate-12 transition-transform" />
                Cover Letter
                <Sparkles className="w-4 h-4 inline ml-2" />
              </motion.button>

              {/* LaTeX Generator Button - WORKING */}
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLatexModalOpen}
                disabled={isLatexLoading}
                className="cyber-button px-6 py-4 text-base font-bold rounded-lg w-full relative group border-cyber-cyan text-cyber-cyan disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ borderColor: 'var(--cyber-cyan)', color: 'var(--cyber-cyan)' }}
                suppressHydrationWarning
              >
                {isLatexLoading ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-cyber-cyan border-t-transparent rounded-full inline mr-2"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    <Code className="w-5 h-5 inline mr-2 group-hover:rotate-12 transition-transform" />
                    LaTeX Generator
                    <Sparkles className="w-4 h-4 inline ml-2" />
                  </>
                )}
              </motion.button>

              {/* Comprehensive Enhancer Button - NEW */}
              <Link href="/comprehensive-enhancer">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="cyber-button px-6 py-4 text-base font-bold rounded-lg w-full relative group border-cyber-green text-cyber-green"
                  style={{ borderColor: '#10b981', color: '#10b981' }}
                  suppressHydrationWarning
                >
                  <Brain className="w-5 h-5 inline mr-2 group-hover:rotate-12 transition-transform" />
                  AI Enhancer
                  <Rocket className="w-4 h-4 inline ml-2" />
                </motion.button>
              </Link>

              {/* Resume Upskill Modal Button - WORKING */}
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleUpskillModalOpen}
                disabled={isUpskillLoading}
                className="cyber-button px-6 py-4 text-base font-bold rounded-lg w-full relative group border-cyber-green text-cyber-green disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ borderColor: 'var(--cyber-green)', color: 'var(--cyber-green)' }}
                suppressHydrationWarning
              >
                {isUpskillLoading ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-cyber-green border-t-transparent rounded-full inline mr-2"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    <Target className="w-5 h-5 inline mr-2 group-hover:rotate-12 transition-transform" />
                    AI Resume Upskill
                    <Sparkles className="w-4 h-4 inline ml-2" />
                  </>
                )}
              </motion.button>

              {/* Upload Resume Button - WORKING */}
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowUploader(!showUploader)}
                className="cyber-button px-6 py-4 text-base font-bold rounded-lg w-full relative group border-cyber-green text-cyber-green"
                style={{ borderColor: 'var(--cyber-green)', color: 'var(--cyber-green)' }}
                suppressHydrationWarning
              >
                <Star className="w-5 h-5 inline mr-2 group-hover:rotate-12 transition-transform" />
                Upload Resume
              </motion.button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-wrap gap-8 pt-8"
            >
              {[
                { icon: Target, label: 'Success Rate', value: '95%', color: 'cyber-blue' },
                { icon: Brain, label: 'AI Powered', value: 'Claude', color: 'cyber-purple' },
                { icon: Award, label: 'Templates', value: '15+', color: 'cyber-cyan' }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={isInView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                  className="flex items-center space-x-3 glass-morph rounded-full px-6 py-3 glow-border"
                >
                  <stat.icon className={`w-6 h-6 text-${stat.color}`} />
                  <div>
                    <div className="text-sm text-gray-400 font-tech">{stat.label}</div>
                    <div className={`text-lg font-bold text-${stat.color} font-cyber`}>
                      {stat.value}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Right Column - Features */}
          <div className="space-y-8">
            <motion.h2
              initial={{ opacity: 0, x: 30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-4xl font-bold font-cyber text-center mb-12"
            >
              <span className="neon-text-cyan">CORE FEATURES</span>
            </motion.h2>

            {/* Three Main Features */}
            <div className="space-y-6">
              {mainFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 50 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.8, delay: feature.delay }}
                  className="feature-card p-6 rounded-xl group hover:scale-105 transition-all duration-300"
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br from-${feature.color}/20 to-transparent border border-${feature.color}/30`}>
                      <feature.icon className={`w-8 h-8 text-${feature.color}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className={`text-xl font-bold font-cyber text-${feature.color} mb-2`}>
                        {feature.title}
                      </h3>
                      <p className="text-gray-300 font-display leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                  
                  {/* Holographic overlay */}
                  <div className="absolute inset-0 holographic opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                </motion.div>
              ))}
            </div>

            {/* Additional Features */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="grid grid-cols-2 gap-4 pt-8"
            >
              {[
                'Real-time Preview',
                'Indian Job Market',
                'ATS Compatible',
                'Export Options'
              ].map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-2 glass-morph rounded-lg px-4 py-3"
                >
                  <Check className="w-5 h-5 text-cyber-green" />
                  <span className="text-gray-300 font-tech text-sm">{feature}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Upload Section */}
        <AnimatePresence>
          {showUploader && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -20 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="mt-16"
            >
              <div className="max-w-4xl mx-auto glass-morph rounded-2xl p-8 glow-border">
                <div className="text-center mb-8">
                  <h3 className="text-3xl font-bold font-cyber neon-text-purple mb-4">
                    UPLOAD YOUR RESUME
                  </h3>
                  <p className="text-gray-300 font-display text-lg">
                    Our AI will scan and enhance your existing resume with advanced algorithms
                  </p>
                </div>
                
                <ResumeUploader
                  onUploadSuccess={handleUploadSuccess}
                  onUploadError={handleUploadError}
                  showPreview={true}
                  acceptedTypes=".pdf,.doc,.docx,.txt"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals - Only render when needed */}
      <ResumeUpskillModal
        isOpen={isUpskillModalOpen}
        onClose={() => {
          setIsUpskillModalOpen(false)
          setIsUpskillLoading(false)
        }}
        onResumeUploaded={(data) => {
          console.log('Resume data from upskill modal:', data)
          setIsUpskillModalOpen(false)
          setIsUpskillLoading(false)
        }}
      />

      <CoverLetterModal
        isOpen={isCoverLetterModalOpen}
        onClose={() => setIsCoverLetterModalOpen(false)}
        resumeData={resumeData}
        onSave={handleCoverLetterSave}
        userProfile={{
          id: 'demo-user',
          email: 'user@example.com',
          name: 'Demo User'
        }}
      />

      {/* LaTeX Modal - Only rendered when needed and lazy loaded */}
      {isLatexModalOpen && (
        <LaTeXResumeGenerator
          userData={resumeData}
          onClose={() => {
            setIsLatexModalOpen(false)
            setIsLatexLoading(false)
          }}
          isOpen={isLatexModalOpen}
        />
      )}

      {/* Loading Overlays */}
      {isLatexLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-dark-800 rounded-xl p-8 border border-cyber-cyan/30">
            <div className="flex items-center space-x-3">
              <div className="animate-spin w-6 h-6 border-2 border-cyber-cyan border-t-transparent rounded-full"></div>
              <span className="text-white font-cyber">Loading LaTeX Generator...</span>
            </div>
          </div>
        </div>
      )}

      {isUpskillLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-dark-800 rounded-xl p-8 border border-cyber-green/30">
            <div className="flex items-center space-x-3">
              <div className="animate-spin w-6 h-6 border-2 border-cyber-green border-t-transparent rounded-full"></div>
              <span className="text-white font-cyber">Loading Resume Upskill...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}