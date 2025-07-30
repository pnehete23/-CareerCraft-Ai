'use client'

import React from 'react'
import { 
  Brain, 
  Target, 
  Zap, 
  Shield, 
  Award, 
  Users, 
  CheckCircle, 
  ArrowRight, 
  Sparkles, 
  FileText, 
  TrendingUp, 
  Clock,
  Globe,
  Star,
  Rocket,
  Eye,
  Download,
  RefreshCw,
  Heart,
  Trophy,
  Crown,
  Lightbulb,
  BarChart3,
  Search,
  Smartphone,
  Building
} from 'lucide-react'
import { motion, useInView } from 'framer-motion'
import { useState, useRef } from 'react'

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Content Generation',
    description: 'Smart AI understands Indian job market trends and creates compelling content that resonates with local recruiters and HR managers.',
    benefits: ['Industry-specific keywords', 'Local hiring preferences', 'Company-specific optimization'],
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-50',
    iconColor: 'text-blue-600',
    stats: '95% approval rate',
    demo: 'ai-generation'
  },
  {
    icon: Target,
    title: 'ATS Optimization System',
    description: 'Beat Applicant Tracking Systems used by TCS, Infosys, Wipro, and 150+ top Indian companies with our proven optimization.',
    benefits: ['95% ATS pass rate', 'Format compliance', 'Keyword optimization'],
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-50',
    iconColor: 'text-green-600',
    stats: '98% pass rate',
    demo: 'ats-scanner'
  },
  {
    icon: Zap,
    title: 'Lightning Fast Generation',
    description: 'Create professional resumes in under 5 minutes. Perfect for urgent applications and last-minute opportunities.',
    benefits: ['5-minute creation', 'Instant PDF download', 'Real-time preview'],
    color: 'from-yellow-500 to-orange-500',
    bgColor: 'bg-yellow-50',
    iconColor: 'text-yellow-600',
    stats: '< 5 minutes',
    demo: 'speed-test'
  },
  {
    icon: Shield,
    title: 'Privacy & Security First',
    description: 'Bank-level encryption protects your data. We never share your information with third parties or store personal details unnecessarily.',
    benefits: ['256-bit encryption', 'GDPR compliant', 'No data sharing'],
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-50',
    iconColor: 'text-purple-600',
    stats: '100% secure',
    demo: 'security'
  },
  {
    icon: Award,
    title: 'Industry-Specific Templates',
    description: 'Specialized resume formats for IT, Banking, Government, Healthcare, and other sectors dominating the Indian job market.',
    benefits: ['15+ industries covered', '50+ template variations', 'Government job formats'],
    color: 'from-orange-500 to-red-500',
    bgColor: 'bg-orange-50',
    iconColor: 'text-orange-600',
    stats: '50+ templates',
    demo: 'templates'
  },
  {
    icon: TrendingUp,
    title: 'Proven Success Track Record',
    description: 'Join 1,50,000+ successful professionals who landed jobs at top companies. 92% of our users get interview calls within 2 weeks.',
    benefits: ['92% success rate', '1,50,000+ users', '2-week average response'],
    color: 'from-indigo-500 to-purple-500',
    bgColor: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    stats: '92% success',
    demo: 'success-stories'
  }
]

const processSteps = [
  {
    step: '01',
    title: 'Smart Info Input',
    description: 'Fill in your details using our intelligent form that guides you through each section with AI-powered suggestions.',
    icon: FileText,
    time: '2 mins',
    color: 'from-blue-600 to-cyan-600'
  },
  {
    step: '02',
    title: 'AI Enhancement',
    description: 'Our advanced AI analyzes your profile and enhances content with industry keywords and ATS optimization.',
    icon: Sparkles,
    time: '1 min',
    color: 'from-purple-600 to-pink-600'
  },
  {
    step: '03',
    title: 'Download & Apply',
    description: 'Get your professional PDF resume instantly and start applying to your dream companies with confidence.',
    icon: CheckCircle,
    time: '30 secs',
    color: 'from-green-600 to-emerald-600'
  }
]

const companyLogos = [
  { name: 'TCS', logo: '🏢' },
  { name: 'Infosys', logo: '💼' },
  { name: 'Wipro', logo: '⚡' },
  { name: 'HCL', logo: '🚀' },
  { name: 'Tech Mahindra', logo: '💻' },
  { name: 'Cognizant', logo: '🔧' }
]

const successMetrics = [
  { number: '92%', label: 'Success Rate', description: 'Get interview calls', icon: Trophy },
  { number: '1,50,000+', label: 'Resumes Created', description: 'Professional resumes', icon: FileText },
  { number: '150+', label: 'Companies', description: 'Where users got hired', icon: Building },
  { number: '12hrs', label: 'Avg Response', description: 'From apply to interview', icon: Clock }
]

export default function Features() {
  const [activeFeature, setActiveFeature] = useState(0)
  const [activeDemo, setActiveDemo] = useState(null)
  const featuresRef = useRef(null)
  const isInView = useInView(featuresRef, { once: true, amount: 0.2 })

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  }

  const item = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  }

  const renderFeatureDemo = (demoType) => {
    switch (demoType) {
      case 'ai-generation':
        return (
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Brain className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-900">AI Content Generator</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="bg-white rounded p-2 text-gray-700">
                Input: "Software Engineer with 3 years experience"
              </div>
              <div className="text-center">
                <ArrowRight className="w-4 h-4 text-blue-600 mx-auto" />
              </div>
              <div className="bg-blue-100 rounded p-2 text-blue-900">
                Output: "Results-driven Software Engineer with 3+ years of experience developing scalable web applications..."
              </div>
            </div>
          </div>
        )
      case 'ats-scanner':
        return (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-900">ATS Scanner</span>
              </div>
              <span className="text-green-600 font-bold">98% PASS</span>
            </div>
            <div className="space-y-2">
              {['Keywords Match', 'Format Check', 'Section Headers', 'File Type'].map((check, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-800">{check}</span>
                </div>
              ))}
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <section className="py-20 md:py-32 bg-white relative overflow-hidden" ref={featuresRef}>
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-purple-50/30" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
      <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 px-6 py-3 rounded-full text-sm font-semibold mb-8">
            <Sparkles className="w-5 h-5 mr-2" />
            Powered by Advanced AI Technology
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-8">
            Why Choose{' '}
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              ResumeCraft India?
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Built specifically for the Indian job market with AI that understands local hiring preferences, 
            company requirements, and cultural nuances
          </p>
        </motion.div>

        {/* Trusted Companies Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-20"
        >
          <div className="text-center mb-8">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              Trusted by professionals at top companies
            </p>
          </div>
          <div className="flex justify-center items-center space-x-8 md:space-x-12 opacity-60">
            {companyLogos.map((company, index) => (
              <motion.div
                key={company.name}
                className="flex flex-col items-center space-y-2"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 0.4 + index * 0.1 }}
              >
                <div className="text-3xl">{company.logo}</div>
                <span className="text-xs font-medium text-gray-500">{company.name}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={item}
              className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-indigo-200 cursor-pointer overflow-hidden"
              onMouseEnter={() => {
                setActiveFeature(index)
                setActiveDemo(feature.demo)
              }}
              onMouseLeave={() => setActiveDemo(null)}
              whileHover={{ y: -8, scale: 1.02 }}
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-500`} />
              
              {/* Floating Badge */}
              <div className="absolute top-4 right-4 bg-white shadow-sm rounded-full px-3 py-1">
                <span className="text-xs font-bold text-gray-600">{feature.stats}</span>
              </div>

              {/* Icon */}
              <motion.div 
                className={`relative ${feature.bgColor} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
              </motion.div>

              {/* Content */}
              <div className="relative">
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {feature.description}
                </p>

                {/* Benefits List */}
                <div className="space-y-2 mb-6">
                  {feature.benefits.map((benefit, benefitIndex) => (
                    <motion.div 
                      key={benefitIndex} 
                      className="flex items-center text-sm text-gray-700"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: benefitIndex * 0.1 }}
                    >
                      <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span>{benefit}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Demo Preview */}
                {activeDemo === feature.demo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-4"
                  >
                    {renderFeatureDemo(feature.demo)}
                  </motion.div>
                )}

                {/* Hover Arrow */}
                <div className="flex items-center text-indigo-600 font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <span className="text-sm">Explore feature</span>
                  <motion.div
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Interactive Process Section */}
        <motion.div
          className="bg-gradient-to-br from-gray-50 to-indigo-50 rounded-3xl p-8 md:p-16 mb-24 relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 left-10 w-20 h-20 border-2 border-indigo-300 rounded-full" />
            <div className="absolute bottom-10 right-10 w-32 h-32 border-2 border-purple-300 rounded-full" />
            <div className="absolute top-1/2 left-1/4 w-16 h-16 border-2 border-pink-300 rounded-full" />
          </div>

          <motion.div
            className="text-center mb-16 relative z-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center bg-white text-gray-700 px-6 py-3 rounded-full text-sm font-semibold mb-8 shadow-sm">
              <Clock className="w-5 h-5 mr-2" />
              Total Time: Under 5 Minutes
            </div>
            <h3 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              How It Works
            </h3>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Get your professional resume in just 3 simple steps - no complex forms, no lengthy processes, 
              just AI-powered simplicity
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12 relative z-10">
            {processSteps.map((step, index) => (
              <motion.div
                key={index}
                className="relative text-center group"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                {/* Step Number */}
                <motion.div 
                  className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-r ${step.color} text-white font-bold text-2xl mb-8 shadow-lg`}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {step.step}
                </motion.div>

                {/* Icon & Time */}
                <div className="flex items-center justify-center mb-6">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="bg-white rounded-full p-3 shadow-md mr-3"
                  >
                    <step.icon className="w-6 h-6 text-indigo-600" />
                  </motion.div>
                  <span className="text-sm font-semibold text-gray-500 bg-white px-4 py-2 rounded-full shadow-sm">
                    {step.time}
                  </span>
                </div>

                <h4 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h4>
                <p className="text-gray-600 leading-relaxed max-w-sm mx-auto">{step.description}</p>

                {/* Connection Line */}
                {index < processSteps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-full w-full z-0">
                    <div className="flex items-center">
                      <motion.div 
                        className="flex-1 h-px bg-gradient-to-r from-indigo-300 to-purple-300 ml-8"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        transition={{ duration: 0.8, delay: 0.5 + index * 0.2 }}
                      />
                      <motion.div 
                        className="w-3 h-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full mx-4"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Success Metrics Section */}
        <motion.div
          className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 md:p-16 relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-48 translate-x-48" />
          
          <div className="relative z-10">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center bg-white/20 text-white px-6 py-3 rounded-full text-sm font-semibold mb-6 backdrop-blur-sm">
                <Heart className="w-5 h-5 mr-2" />
                Loved by Professionals Across India
              </div>
              <h3 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Trusted by Thousands
              </h3>
              <p className="text-indigo-100 text-xl max-w-3xl mx-auto">
                Join the community of successful professionals who've transformed their careers with ResumeCraft
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {successMetrics.map((stat, index) => (
                <motion.div
                  key={index}
                  className="text-center group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.div
                    className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-4"
                    whileHover={{ bg: "rgba(255,255,255,0.15)" }}
                  >
                    <stat.icon className="w-8 h-8 text-white mx-auto mb-4" />
                    <motion.div 
                      className="text-4xl md:text-5xl font-bold text-white mb-2"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.2 + index * 0.1, type: "spring" }}
                    >
                      {stat.number}
                    </motion.div>
                    <div className="text-indigo-100 font-semibold mb-1">{stat.label}</div>
                    <div className="text-indigo-200 text-sm">{stat.description}</div>
                  </motion.div>
                </motion.div>
              ))}
            </div>

            {/* CTA Section */}
            <motion.div 
              className="text-center mt-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              viewport={{ once: true }}
            >
              <motion.button
                className="bg-white text-indigo-600 px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 inline-flex items-center space-x-3"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Rocket className="w-6 h-6" />
                <span>Start Building Your Resume</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
              <p className="text-indigo-200 text-sm mt-4">
                ✨ No credit card required • 🚀 Ready in 5 minutes • 💼 Professional results guaranteed
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}