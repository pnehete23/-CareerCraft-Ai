'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { 
  Brain, 
  Shield, 
  Rocket, 
  Zap, 
  Star, 
  Award, 
  Target, 
  CheckCircle,
  ArrowRight,
  Sparkles,
  Code,
  FileText,
  Users,
  TrendingUp,
  Globe,
  Clock,
  Download,
  Edit3,
  Layout
} from 'lucide-react'

// Dynamically import CoverLetterModal to avoid SSR issues
const CoverLetterModal = dynamic(() => import('./CoverLetterModal'), {
  ssr: false,
  loading: () => null
})

export default function Features() {
  const router = useRouter()
  const [isInView, setIsInView] = useState(false)
  const [isCoverLetterModalOpen, setIsCoverLetterModalOpen] = useState(false)
  const featuresRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting)
      },
      { threshold: 0.1 }
    )

    if (featuresRef.current) {
      observer.observe(featuresRef.current)
    }

    return () => observer.disconnect()
  }, [])

  // Core MVP features
  const mainFeatures = [
    {
      icon: Brain,
      title: 'AI Interview Coach',
      description: 'Practice with AI-powered questions and get instant feedback on your answers',
      stats: 'Interview Ready',
      link: '/interview-coach',
      highlight: true
    },
    {
      icon: FileText,
      title: 'Resume Builder',
      description: 'Professional LaTeX resume builder with multiple templates and real-time preview',
      stats: 'LaTeX Quality',
      link: '/builder'
    },
    {
      icon: Sparkles,
      title: 'Cover Letter Generator',
      description: 'AI-generated cover letters tailored to specific job descriptions',
      stats: 'Personalized',
      isModal: true // Flag to indicate this opens a modal
    },
    {
      icon: Rocket,
      title: 'Comprehensive Enhancer',
      description: 'Advanced AI analysis and enhancement for complete resume transformation',
      stats: 'Full Analysis',
      link: '/comprehensive-enhancer'
    }
  ]

  // Feature grid items
  const featureGrid = [
    {
      icon: FileText,
      title: 'Multiple Formats',
      description: 'Export to PDF, DOCX, or LaTeX'
    },
    {
      icon: Layout,
      title: 'Professional Templates',
      description: '50+ industry-specific designs'
    },
    {
      icon: Edit3,
      title: 'Easy Editing',
      description: 'Intuitive drag-and-drop editor'
    },
    {
      icon: Download,
      title: 'Unlimited Downloads',
      description: 'Download and revise anytime'
    },
    {
      icon: Globe,
      title: 'Multi-Language',
      description: 'Support for 10+ languages'
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Share and get feedback'
    }
  ]

  return (
    <section ref={featuresRef} className="py-20 bg-black">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-pink-200 mb-4">
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Everything"
            >
              Everything
            </span>
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="You"
            >
              You
            </span>
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Need"
            >
              Need
            </span>
            to
            <span className="bg-gradient-to-r from-pink-400 to-pink-600 bg-clip-text text-transparent"> Land Your Dream Job</span>
          </h2>
          <p className="text-xl text-pink-100 max-w-3xl mx-auto">
            Our AI-powered platform provides all the tools and features you need to create a winning resume
          </p>
        </motion.div>

        {/* Main Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {mainFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ 
                scale: 1.05,
                y: -8,
                transition: { duration: 0.3 }
              }}
              className="relative group"
            >
              <div 
                className={`relative overflow-hidden h-full cursor-pointer rounded-2xl p-6 transition-all duration-500 ${
                  feature.highlight 
                    ? 'bg-gradient-to-br from-black to-gray-900 border-2 border-pink-500/50 shadow-lg shadow-pink-500/20 hover:shadow-xl hover:shadow-pink-500/30' 
                    : 'bg-gradient-to-br from-black to-gray-900 border-2 border-pink-400/30 shadow-md shadow-pink-400/10 hover:shadow-lg hover:shadow-pink-400/20'
                }`}
                onClick={() => {
                  if (feature.isModal) {
                    setIsCoverLetterModalOpen(true)
                  } else if (feature.link) {
                    router.push(feature.link)
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (feature.isModal) {
                      setIsCoverLetterModalOpen(true)
                    } else if (feature.link) {
                      router.push(feature.link)
                    }
                  }
                }}
              >
                {/* Clean gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-pink-600/10 opacity-50"></div>

                {/* Highlight Badge */}
                {feature.highlight && (
                  <div className="absolute -top-3 -right-3 bg-gradient-to-r from-pink-600 to-pink-500 text-white text-xs px-3 py-1 rounded-full font-medium shadow-lg">
                    <span className="relative inline-flex">
                      Most Popular
                      <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                      </span>
                    </span>
                  </div>
                )}

                {/* Modern Icon Container */}
                <div className={`relative w-16 h-16 rounded-xl flex items-center justify-center mb-6 transition-all duration-300 ${
                  feature.highlight 
                    ? 'bg-gradient-to-br from-pink-600/20 to-pink-500/20 border border-pink-400/40' 
                    : 'bg-gradient-to-br from-pink-500/15 to-pink-400/15 border border-pink-300/30'
                } group-hover:scale-105`}>
                  <feature.icon className={`w-8 h-8 ${
                    feature.highlight ? 'text-pink-300' : 'text-pink-400'
                  } transition-transform duration-300`} />
                </div>

                {/* Content */}
                <h3 className={`text-lg font-bold mb-3 ${
                  feature.highlight ? 'text-pink-100' : 'text-pink-200'
                }`}>
                  {feature.title}
                </h3>
                <p className={`text-sm mb-4 leading-relaxed ${
                  feature.highlight ? 'text-pink-200/80' : 'text-pink-300/80'
                }`}>
                  {feature.description}
                </p>

                {/* Stats Badge */}
                <div className={`inline-flex items-center space-x-2 text-sm px-3 py-1 rounded-full ${
                  feature.highlight 
                    ? 'bg-pink-500/20 text-pink-200 border border-pink-400/30' 
                    : 'bg-pink-400/20 text-pink-300 border border-pink-300/30'
                }`}>
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">{feature.stats}</span>
                </div>

                {/* Arrow for clickable items */}
                {(feature.link || feature.isModal) && (
                  <ArrowRight className={`w-5 h-5 absolute bottom-6 right-6 transition-all duration-300 ${
                    feature.highlight 
                      ? 'text-purple-400 group-hover:text-purple-600 group-hover:translate-x-1' 
                      : 'text-gray-400 group-hover:text-pink-600 group-hover:translate-x-1'
                  }`} />
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Feature Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 40 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-12">
            More Powerful Features
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            {featureGrid.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: isInView ? 1 : 0, scale: isInView ? 1 : 0.9 }}
                transition={{ duration: 0.4, delay: 0.4 + index * 0.05 }}
                className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg p-6 hover:from-pink-100 hover:to-purple-100 transition-all border border-pink-200"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                    <feature.icon className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">
                      {feature.title}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isInView ? 1 : 0, y: isInView ? 0 : 20 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-20 text-center bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-12 border-2 border-pink-200"
        >
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Build Your Perfect Resume?
          </h3>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who've successfully landed their dream jobs with our AI-powered resume builder
          </p>
          <div className="flex justify-center gap-4">
            <button 
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-lg font-bold transition-all transform hover:scale-105 shadow-lg flex items-center space-x-2"
              suppressHydrationWarning
              onClick={() => {
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }
            }}
            >
              <span>Start Building Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              className="bg-white hover:bg-pink-50 text-gray-700 px-8 py-3 rounded-lg font-medium transition-all border-2 border-pink-300 hover:border-pink-400"
              suppressHydrationWarning
              onClick={() => router.push('/builder')}
            >
              View Examples
            </button>
          </div>
        </motion.div>
      </div>

      {/* Cover Letter Modal */}
      {isCoverLetterModalOpen && (
        <CoverLetterModal
          isOpen={isCoverLetterModalOpen}
          onClose={() => setIsCoverLetterModalOpen(false)}
        />
      )}
    </section>
  )
}