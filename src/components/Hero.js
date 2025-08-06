'use client'

import { useState, useRef, useEffect, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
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
import EnhancedResumeUploader from './EnhancedResumeUploader'
import ResumeUpskillModal from './ResumeUpskillModal'

// Lazy load components for better performance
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

const CoverLetterModal = dynamic(() => import('./CoverLetterModal'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl p-8 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="animate-spin w-6 h-6 border-2 border-pink-600 border-t-transparent rounded-full"></div>
          <span className="text-gray-700 font-medium">Loading Cover Letter Generator...</span>
        </div>
      </div>
    </div>
  )
})

const UserDashboard = dynamic(() => import('./UserDashboard'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl p-8 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="animate-spin w-6 h-6 border-2 border-pink-600 border-t-transparent rounded-full"></div>
          <span className="text-gray-700 font-medium">Loading Dashboard...</span>
        </div>
      </div>
    </div>
  )
})

const Hero = memo(function Hero() {
  const router = useRouter()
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
    { number: '500K+', label: 'Happy Users 🎉' },
    { number: '95%', label: 'Get Interviews 💼' },
    { number: '2M+', label: 'Jobs Landed 🚀' },
    { number: '60s', label: 'To Build ⚡' }
  ]

  return (
    <section ref={heroRef} className="relative min-h-screen flex items-center pt-24 pb-20 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(0, 0, 0) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 w-full">
        <div className="text-center">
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
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-300 rounded-full px-6 py-3 mb-8 mx-auto"
            >
              <Sparkles className="w-5 h-5 text-purple-600" />
              <span className="text-base font-bold text-purple-700">500K+ Got Their Dream Jobs 🎯</span>
            </motion.div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl mb-6 leading-tight">
              <span className="block mb-2 cursor-default">
                <span className="text-pink-200 font-black">Land Your Dream Job w/ Adv ATS Enhancer</span>
                <span className="block text-pink-200 font-black tracking-tight">
                  <span className="text-pink-200">#1</span> Best <span 
                    className="neon-logo inline-block cursor-default" 
                    data-text="AI"
                  >
                    AI
                  </span>Powered Resumes <span className="text-pink-200">⚡</span>
                </span>
              </span>
            </h1>

            {/* Description */}
            <p className="text-lg sm:text-xl lg:text-2xl text-pink-100 mb-10 leading-relaxed font-medium max-w-2xl mx-auto px-4">
              Stop getting ghosted by recruiters. Our AI builds resumes that actually get interviews. 
              <span className="text-pink-300 font-bold">No cap.</span>
            </p>

            {/* Features */}
            <div className="flex flex-wrap justify-center gap-8 mb-10 relative">
              {/* Subtle shine overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 shine-effect"></div>
              
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="flex items-center space-x-3 relative z-10"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-600/30 to-pink-400/30 rounded-xl flex items-center justify-center relative overflow-hidden group border border-pink-300/30">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-pink-300/30 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 transform -skew-x-12"></div>
                    <feature.icon className="w-6 h-6 text-pink-200 relative z-10" />
                  </div>
                  <div>
                    <h3 className="font-bold text-pink-200 text-base">{feature.title}</h3>
                    <p className="text-sm text-pink-100/80">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons - All MVP Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-6"
            >
              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
                <button
                  onClick={(e) => {
                    try {
                      e.preventDefault()
                      console.log('AI Resume Enhancer button clicked')
                      console.log('Current state:', { isUpskillModalOpen })
                      
                      if (!isUpskillModalOpen) {
                        setIsUpskillModalOpen(true)
                        console.log('Modal state updated to true')
                      } else {
                        console.log('Modal already open, preventing duplicate')
                      }
                    } catch (error) {
                      console.error('Button click error:', error)
                      // Fallback: Force state update
                      setIsUpskillModalOpen(true)
                    }
                  }}
                  disabled={isUpskillModalOpen}
                  className={`bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 text-white px-6 sm:px-8 lg:px-10 py-4 lg:py-5 rounded-2xl text-base sm:text-lg lg:text-xl transition-all transform hover:scale-105 flex items-center space-x-2 lg:space-x-3 white-glow-button ${isUpskillModalOpen ? 'opacity-75 cursor-not-allowed' : ''}`}
                >
                  <Sparkles className="w-5 h-5 lg:w-6 lg:h-6" />
                  <span className="hidden sm:inline">{isUpskillModalOpen ? 'Opening...' : 'Start Building Your Resume'}</span>
                  <span className="sm:hidden">{isUpskillModalOpen ? 'Opening...' : 'Get Started'}</span>
                  <ArrowRight className="w-4 h-4 lg:w-5 lg:h-5" />
                </button>

                <Link
                  href="/demo"
                  className="bg-white/90 backdrop-blur-sm hover:bg-white text-gray-800 px-6 sm:px-8 lg:px-10 py-4 lg:py-5 rounded-2xl text-base sm:text-lg lg:text-xl transition-all transform hover:scale-105 flex items-center space-x-2 lg:space-x-3 white-glow-button border-2 border-purple-200 hover:border-purple-400 group"
                >
                  <Upload className="w-5 h-5 lg:w-6 lg:h-6 text-purple-600 group-hover:scale-110 transition-transform" />
                  <span className="hidden sm:inline">Try Free Demo</span>
                  <span className="sm:hidden">Demo</span>
                  <Star className="w-4 h-4 lg:w-5 lg:h-5 text-yellow-500 fill-current" />
                </Link>
              </div>

              {/* Secondary CTAs Grid - Sleek Design */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3 max-w-5xl mx-auto px-4">
                <button
                  onClick={() => router.push('/interview-coach')}
                  className="bg-gradient-to-br from-pink-500/10 to-pink-600/10 backdrop-blur-sm hover:from-pink-500/20 hover:to-pink-600/20 text-pink-200 px-3 py-4 rounded-lg transition-all border border-pink-300/30 hover:border-pink-300/50 flex flex-col items-center space-y-1.5 group"
                >
                  <Brain className="w-5 h-5 text-pink-300 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium">Interview Coach</span>
                </button>

                <button
                  onClick={() => router.push('/builder')}
                  className="bg-gradient-to-br from-pink-500/10 to-pink-600/10 backdrop-blur-sm hover:from-pink-500/20 hover:to-pink-600/20 text-pink-200 px-3 py-4 rounded-lg transition-all border border-pink-300/30 hover:border-pink-300/50 flex flex-col items-center space-y-1.5 group"
                >
                  <FileText className="w-5 h-5 text-pink-300 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium">Resume Builder</span>
                </button>

                <button
                  onClick={() => setIsLatexModalOpen(true)}
                  className="bg-gradient-to-br from-pink-500/10 to-pink-600/10 backdrop-blur-sm hover:from-pink-500/20 hover:to-pink-600/20 text-pink-200 px-3 py-4 rounded-lg transition-all border border-pink-300/30 hover:border-pink-300/50 flex flex-col items-center space-y-1.5 group"
                >
                  <Code className="w-5 h-5 text-pink-300 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium">LaTeX Generator</span>
                </button>

                <button
                  onClick={() => setIsCoverLetterModalOpen(true)}
                  className="bg-gradient-to-br from-pink-500/10 to-pink-600/10 backdrop-blur-sm hover:from-pink-500/20 hover:to-pink-600/20 text-pink-200 px-3 py-4 rounded-lg transition-all border border-pink-300/30 hover:border-pink-300/50 flex flex-col items-center space-y-1.5 group"
                >
                  <Mail className="w-5 h-5 text-pink-300 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium">Cover Letters</span>
                </button>

                <button
                  onClick={() => setShowUploader(true)}
                  className="bg-gradient-to-br from-pink-500/10 to-pink-600/10 backdrop-blur-sm hover:from-pink-500/20 hover:to-pink-600/20 text-pink-200 px-3 py-4 rounded-lg transition-all border border-pink-300/30 hover:border-pink-300/50 flex flex-col items-center space-y-1.5 group"
                >
                  <Upload className="w-5 h-5 text-pink-300 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium">Upload Resume</span>
                </button>
              </div>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-10 flex flex-wrap justify-center items-center gap-6 text-base"
            >
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-green-500" />
                <span className="text-gray-700 font-medium">Free Trial Available</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="text-gray-700 font-medium">4.9/5 from 10K+ Reviews</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-purple-500" />
                <span className="text-gray-700 font-medium">Results in 60 Seconds</span>
              </div>
            </motion.div>
          </motion.div>


        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 40 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 sm:mt-20 lg:mt-24 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 max-w-3xl mx-auto px-4"
        >
          {stats.map((stat, index) => (
            <motion.div 
              key={index} 
              className="text-center p-4 sm:p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
              whileHover={{ scale: 1.05 }}
            >
              <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-pink-300">{stat.number}</div>
              <div className="text-sm sm:text-base font-medium text-gray-700 mt-1 sm:mt-2">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Social Proof Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isInView ? 1 : 0 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="mt-20 text-center"
        >
          <p className="text-lg font-bold mb-6">
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Join"
            >
              Join
            </span>
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="the"
            >
              the
            </span>
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Squad"
            >
              Squad
            </span>
            <span className="text-2xl">✨</span>
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8">
            <div className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-pink-300" />
              <span className="text-pink-200 font-medium">Google</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-6 h-6 text-pink-300" />
              <span className="text-pink-200 font-medium">Meta</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-6 h-6 text-pink-300" />
              <span className="text-pink-200 font-medium">Amazon</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-6 h-6 text-pink-300" />
              <span className="text-pink-200 font-medium">Microsoft</span>
            </div>
          </div>
          <p className="text-sm text-pink-100 mt-4 font-medium">
            Where our users landed their dream jobs 💼
          </p>
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showUploader && (
          <EnhancedResumeUploader
            onClose={() => setShowUploader(false)}
            onUploadSuccess={handleResumeUploaded}
            showPreview={true}
            requireJobDescription={true}
          />
        )}
      </AnimatePresence>

      {isUpskillModalOpen && (
        <ResumeUpskillModal
          isOpen={isUpskillModalOpen}
          onClose={() => {
            console.log('Closing ResumeUpskillModal')
            setIsUpskillModalOpen(false)
          }}
          onResumeUploaded={(data) => {
            setResumeData(data)
            localStorage.setItem('resumeData', JSON.stringify(data))
          }}
        />
      )}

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
            onOpenCoverLetter={() => {
              setIsDashboardOpen(false)
              setIsCoverLetterModalOpen(true)
            }}
          />
        )}
      </AnimatePresence>

      {/* ResumeUpskillModal - THE MISSING COMPONENT! */}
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
    </section>
  )
})

export default Hero