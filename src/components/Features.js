'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
  Clock
} from 'lucide-react'

export default function Features() {
  const [isInView, setIsInView] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [particles, setParticles] = useState([])
  const featuresRef = useRef(null)

  // Set client-side flag after hydration
  useEffect(() => {
    setIsClient(true)
    
    // Generate particles only on client
    const newParticles = [...Array(15)].map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 6,
      duration: 6 + Math.random() * 3
    }))
    setParticles(newParticles)
  }, [])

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

  // Core features for MVP
  const mainFeatures = [
    {
      icon: Brain,
      title: 'AI-Powered Resume Creation',
      description: 'Claude AI generates professional resumes tailored for Indian job market with 95% ATS compatibility',
      color: 'cyber-blue',
      delay: 0.2,
      stats: '95% ATS Pass Rate'
    },
    {
      icon: Shield,
      title: 'ATS-Optimized Templates',
      description: 'Beat applicant tracking systems with our professionally designed templates used by Fortune 500 companies',
      color: 'cyber-cyan',
      delay: 0.4,
      stats: '15+ Premium Templates'
    },
    {
      icon: Rocket,
      title: 'LaTeX Professional Output',
      description: 'Generate publication-quality PDFs using advanced LaTeX formatting - same quality as Overleaf',
      color: 'cyber-purple',
      delay: 0.6,
      stats: 'Overleaf Quality'
    }
  ]

  // Additional premium features
  const additionalFeatures = [
    {
      icon: FileText,
      title: 'Smart Cover Letters',
      description: 'AI-generated cover letters that match job requirements perfectly',
      color: 'cyber-green'
    },
    {
      icon: TrendingUp,
      title: 'Resume Analysis',
      description: 'Get detailed feedback and suggestions to improve your resume',
      color: 'cyber-orange'
    },
    {
      icon: Users,
      title: 'Industry Expertise',
      description: 'Specialized templates for IT, Finance, Healthcare, and more',
      color: 'cyber-pink'
    },
    {
      icon: Globe,
      title: 'Indian Job Market',
      description: 'Optimized for TCS, Infosys, Wipro, and top Indian companies',
      color: 'cyber-yellow'
    },
    {
      icon: Clock,
      title: 'Instant Generation',
      description: 'Create professional resumes in under 2 minutes',
      color: 'cyber-red'
    },
    {
      icon: Award,
      title: 'Premium Quality',
      description: 'Executive-level formatting that impresses hiring managers',
      color: 'cyber-violet'
    }
  ]

  return (
    <section ref={featuresRef} className="relative py-24 bg-dark-900 overflow-hidden">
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

      {/* Cyber Grid Background */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      
      {/* Scanning Lines */}
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center px-6 py-3 rounded-full glass-morph glow-border mb-8"
          >
            <Sparkles className="w-5 h-5 text-cyber-blue mr-3 animate-pulse" />
            <span className="text-sm font-cyber text-cyber-blue uppercase tracking-wider">
              Premium AI Features
            </span>
          </motion.div>

          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold font-cyber mb-6">
            <span className="neon-text-cyan block">CORE FEATURES</span>
          </h2>
          
          <p className="text-xl md:text-2xl text-gray-300 font-display max-w-4xl mx-auto leading-relaxed">
            Powered by <span className="text-cyber-purple font-bold">Claude AI</span> and designed for the 
            <span className="text-cyber-cyan font-bold"> Indian job market</span>. 
            Create resumes that don't just apply—they <span className="text-cyber-green font-bold">win interviews</span>.
          </p>
        </motion.div>

        {/* Main Features Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-20">
          {mainFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: feature.delay }}
              className="group relative"
            >
              <div className="glass-morph border border-cyber-blue/30 p-6 rounded-xl hover:shadow-neon transition-all duration-300 h-full">
                {/* Feature Icon */}
                <div className={`inline-flex p-4 rounded-xl border border-${feature.color}/50 bg-dark-800/60 backdrop-blur-sm mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-8 h-8 text-${feature.color}`} />
                </div>

                {/* Feature Content */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-2xl font-bold font-cyber text-${feature.color}`}>
                      {feature.title}
                    </h3>
                    <span className={`px-3 py-1 bg-${feature.color}/20 border border-${feature.color}/30 rounded-full text-xs font-tech text-${feature.color}`}>
                      {feature.stats}
                    </span>
                  </div>
                  
                  <p className="text-gray-300 font-display leading-relaxed text-lg">
                    {feature.description}
                  </p>

                  <div className={`w-full h-1 bg-gradient-to-r from-${feature.color}/50 to-transparent rounded-full`} />
                </div>

                {/* Holographic overlay */}
                <div className="absolute inset-0 holographic opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Additional Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {additionalFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 1 + index * 0.1 }}
              className="group"
            >
              <div className="glass-morph rounded-xl p-6 border border-gray-700/30 hover:border-cyber-blue/50 group-hover:scale-105 transition-all duration-300">
                <div className="flex items-start space-x-4">
                  <div className={`p-2 rounded-lg bg-${feature.color}/20 border border-${feature.color}/30 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-5 h-5 text-${feature.color}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-bold font-cyber text-${feature.color} mb-2`}>
                      {feature.title}
                    </h4>
                    <p className="text-gray-400 font-tech text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="mt-20 text-center"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Success Rate', value: '95%', color: 'cyber-green' },
              { label: 'ATS Compatible', value: '100%', color: 'cyber-blue' },
              { label: 'Templates', value: '15+', color: 'cyber-purple' },
              { label: 'Companies', value: '500+', color: 'cyber-cyan' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: 1.4 + index * 0.1 }}
                className="glass-morph rounded-xl p-6 glow-border"
              >
                <div className={`text-3xl md:text-4xl font-bold font-cyber text-${stat.color} mb-2`}>
                  {stat.value}
                </div>
                <div className="text-gray-400 font-tech text-sm uppercase tracking-wider">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 1.6 }}
          className="mt-20 text-center"
        >
          <div className="glass-morph rounded-2xl p-8 glow-border max-w-2xl mx-auto">
            <h3 className="text-3xl font-bold font-cyber neon-text-purple mb-4">
              Ready to Build Your Future?
            </h3>
            <p className="text-gray-300 font-display mb-6">
              Join thousands of professionals who've landed their dream jobs
            </p>
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="cyber-button px-8 py-4 text-lg font-bold rounded-lg"
              suppressHydrationWarning
            >
              <Zap className="w-5 h-5 inline mr-2" />
              Start Building Now
              <ArrowRight className="w-5 h-5 inline ml-2" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}