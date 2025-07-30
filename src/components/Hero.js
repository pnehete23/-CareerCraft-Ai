'use client'

import { useState, useEffect, useRef } from 'react'
import { 
  ArrowRight, 
  Star, 
  Users, 
  Download, 
  CheckCircle, 
  Sparkles, 
  FileText,
  Crown,
  Zap,
  Target,
  TrendingUp,
  Award,
  Globe,
  Play,
  Shield,
  Clock,
  Eye,
  Heart,
  Rocket,
  BarChart3,
  Brain,
  Diamond,
  Layers,
  ChevronRight,
  Calendar,
  Building2,
  MapPin,
  Mail,
  Phone
} from 'lucide-react'
import Link from 'next/link'
import { motion, useInView, useMotionValue, useTransform, AnimatePresence } from 'framer-motion'
import Button from '../ui/Button'
import ResumeUpskillModal from './ResumeUpskillModal'

const stats = [
  { label: 'Resumes Created', value: '2.1M+', icon: FileText, color: 'from-cyan-500 to-blue-500', bgColor: 'bg-cyan-50' },
  { label: 'Job Placements', value: '650K+', icon: Users, color: 'from-blue-500 to-indigo-500', bgColor: 'bg-blue-50' },
  { label: 'Success Rate', value: '97.8%', icon: TrendingUp, color: 'from-amber-400 to-yellow-500', bgColor: 'bg-amber-50' },
  { label: 'Top Companies', value: '1200+', icon: Award, color: 'from-slate-500 to-gray-600', bgColor: 'bg-slate-50' }
]

const testimonials = [
  {
    name: 'Arjun Mehta',
    role: 'Senior Software Engineer',
    company: 'Google India',
    content: 'Landed my dream role at Google with 45 LPA! The AI suggestions were incredibly precise for tech roles.',
    rating: 5,
    avatar: '👨‍💻',
    package: '45 LPA',
    verified: true,
    location: 'Bangalore'
  },
  {
    name: 'Priya Sharma',
    role: 'Product Manager',
    company: 'Microsoft',
    content: 'Got 3 offers including Microsoft PM role. The ATS optimization really works!',
    rating: 5,
    avatar: '👩‍💼',
    package: '38 LPA',
    verified: true,
    location: 'Hyderabad'
  },
  {
    name: 'Vikram Singh',
    role: 'Data Scientist',
    company: 'Amazon',
    content: 'From 8 LPA to 32 LPA at Amazon. This platform transformed my career completely.',
    rating: 5,
    avatar: '👨‍🔬',
    package: '32 LPA',
    verified: true,
    location: 'Mumbai'
  }
]

const floatingElements = [
  { icon: Brain, delay: 0, x: '15%', y: '20%', color: 'text-cyan-500' },
  { icon: Diamond, delay: 0.8, x: '85%', y: '15%', color: 'text-blue-500' },
  { icon: Target, delay: 1.2, x: '10%', y: '75%', color: 'text-amber-500' },
  { icon: Rocket, delay: 1.8, x: '90%', y: '80%', color: 'text-slate-500' },
  { icon: Crown, delay: 2.2, x: '50%', y: '10%', color: 'text-yellow-500' },
  { icon: Layers, delay: 2.8, x: '25%', y: '85%', color: 'text-cyan-600' }
]

const companyLogos = [
  { name: 'Google', logo: '🔍', package: '25-50 LPA' },
  { name: 'Microsoft', logo: '💻', package: '20-45 LPA' },
  { name: 'Amazon', logo: '📦', package: '18-40 LPA' },
  { name: 'TCS', logo: '🏢', package: '4-15 LPA' },
  { name: 'Infosys', logo: '💼', package: '5-18 LPA' },
  { name: 'Flipkart', logo: '🛒', package: '12-35 LPA' }
]

export default function Hero() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [isUpskillModalOpen, setIsUpskillModalOpen] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [scrollY, setScrollY] = useState(0)
  const heroRef = useRef(null)
  const isInView = useInView(heroRef, { once: true, amount: 0.1 })

  // Smooth mouse tracking
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ 
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100
      })
    }
    const handleScroll = () => setScrollY(window.scrollY)
    
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Auto testimonial rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50"
    >
      {/* Advanced Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Mesh */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
        
        {/* Dynamic Gradient Orbs */}
        <motion.div 
          className="absolute -top-1/2 -right-1/2 w-96 h-96"
          animate={{ 
            rotate: [0, 360],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 25, 
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-cyan-400/15 via-blue-500/15 to-indigo-400/15 rounded-full blur-3xl"></div>
        </motion.div>

        <motion.div 
          className="absolute -bottom-1/2 -left-1/2 w-96 h-96"
          animate={{ 
            rotate: [360, 0],
            scale: [1.1, 1, 1.1]
          }}
          transition={{ 
            duration: 30, 
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-amber-400/15 via-yellow-500/15 to-cyan-400/15 rounded-full blur-3xl"></div>
        </motion.div>

        {/* Floating Interactive Elements */}
        {floatingElements.map((element, index) => (
          <motion.div
            key={index}
            className="absolute"
            style={{ 
              left: element.x, 
              top: element.y,
              transform: `translate(-50%, -50%)`
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0.4, 0.8, 0.4],
              scale: [1, 1.2, 1],
              rotate: [0, 360],
              y: [0, -20, 0]
            }}
            transition={{
              delay: element.delay,
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            whileHover={{ scale: 1.5, opacity: 1 }}
          >
            <div className="backdrop-blur-xl bg-white/80 border border-white/50 p-4 rounded-2xl shadow-2xl">
              <element.icon className={`w-6 h-6 ${element.color}`} />
            </div>
          </motion.div>
        ))}

        {/* Mouse Follower */}
        <motion.div
          className="absolute w-96 h-96 pointer-events-none"
          animate={{
            x: mousePosition.x + '%',
            y: mousePosition.y + '%'
          }}
          transition={{ type: "spring", stiffness: 50, damping: 20 }}
          style={{ transform: 'translate(-50%, -50%)' }}
        >
          <div className="w-full h-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full blur-3xl"></div>
        </motion.div>
      </div>

      <div className="container mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center min-h-screen py-20">
          {/* Left Column - Enhanced Content */}
          <motion.div 
            className="space-y-10"
            initial={{ opacity: 0, x: -60 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1 }}
          >
            {/* Premium Badge */}
            <motion.div 
              className="inline-flex items-center"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              whileHover={{ scale: 1.05 }}
            >
              <div className="flex items-center px-6 py-3 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 backdrop-blur-xl rounded-full border border-cyan-200/50 shadow-xl">
                <Crown className="w-5 h-5 text-cyan-600 mr-2" />
                <span className="text-sm font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                  India's #1 AI Resume Platform
                </span>
                <Sparkles className="w-4 h-4 text-amber-500 ml-2 animate-pulse" />
              </div>
            </motion.div>

            {/* Main Headline - Enhanced */}
            <div className="space-y-8">
              <motion.h1 
                className="text-5xl md:text-6xl lg:text-7xl font-black text-gray-900 leading-[1.1] tracking-tight"
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 0.3 }}
              >
                Land Your{' '}
                <motion.span 
                  className="relative inline-block"
                  whileHover={{ scale: 1.05 }}
                >
                  <span className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Dream Job
                  </span>
                  <motion.div
                    className="absolute -inset-2 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 rounded-2xl blur-xl"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      opacity: [0.5, 0.8, 0.5]
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </motion.span>{' '}
                at Google, Microsoft & 1200+ Top Companies
              </motion.h1>

              {/* Enhanced Subheadline */}
              <motion.div 
                className="space-y-6"
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 1, delay: 0.5 }}
              >
                <p className="text-xl md:text-2xl text-gray-600 leading-relaxed max-w-2xl font-medium">
                  Create <strong className="text-cyan-600">ATS-optimized resumes</strong> with AI that understands what Indian recruiters and global companies want to see.
                </p>
                
                {/* Key Benefits */}
                <div className="flex flex-wrap gap-4">
                  {[
                    { icon: Zap, text: 'AI-Powered Optimization' },
                    { icon: Shield, text: 'ATS-Compatible' },
                    { icon: Clock, text: '5-Minute Setup' }
                  ].map((benefit, index) => (
                    <motion.div
                      key={index}
                      className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-gray-100"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      whileHover={{ scale: 1.05, y: -2 }}
                    >
                      <benefit.icon className="w-4 h-4 text-indigo-600" />
                      <span className="text-sm font-semibold text-gray-700">{benefit.text}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Premium CTA Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-6 items-start"
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.7 }}
            >
              <Link href="/builder">
                <motion.div
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group"
                >
                  <div className="relative">
                    <Button className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-lg px-10 py-6 font-bold shadow-2xl transition-all duration-500 group relative overflow-hidden rounded-2xl">
                      <span className="relative z-10 flex items-center">
                        <Rocket className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform duration-300" />
                        Create AI Resume Now
                        <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500 rounded-2xl"></div>
                    </Button>
                    {/* Glow Effect */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-500"></div>
                  </div>
                </motion.div>
              </Link>
              
              <Button
                onClick={() => setIsUpskillModalOpen(true)}
                className="bg-white backdrop-blur-sm text-enhanced border-2 border-gray-300 hover:bg-gray-50 hover:border-indigo-300 text-lg px-10 py-6 font-bold shadow-xl transition-all duration-300 group rounded-2xl hover:shadow-2xl"
              >
                <Brain className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform text-amber-500" />
                <span className="text-enhanced font-bold">AI Skill Enhancement</span>
              </Button>
            </motion.div>

            {/* Enhanced Trust Indicators */}
            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ duration: 1, delay: 0.9 }}
            >
              {/* Ratings */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <div className="flex items-center space-x-3">
                  <div className="flex -space-x-1">
                    {[1,2,3,4,5].map(i => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0, rotate: 180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 1 + i * 0.1, type: "spring" }}
                      >
                        <Star className="w-6 h-6 text-yellow-400 fill-current drop-shadow-sm" />
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xl font-bold text-gray-900">4.9/5</span>
                    <span className="text-sm text-gray-500">50,000+ reviews</span>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="flex items-center space-x-6 text-sm">
                  {[
                    { icon: Shield, text: 'Bank-Grade Security', color: 'text-cyan-600' },
                    { icon: Download, text: 'Instant PDF Export', color: 'text-blue-600' },
                    { icon: Globe, text: 'Global Standards', color: 'text-slate-600' }
                  ].map((badge, index) => (
                    <motion.div
                      key={index}
                      className="flex items-center space-x-2"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.2 + index * 0.1 }}
                    >
                      <badge.icon className={`w-5 h-5 ${badge.color}`} />
                      <span className="font-medium text-gray-700">{badge.text}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Premium Interactive Section */}
          <motion.div 
            className="relative"
            initial={{ opacity: 0, x: 60 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.4 }}
          >
            {/* Stats Dashboard */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  className="relative group"
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                  transition={{ duration: 0.8, delay: 0.6 + index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.05 }}
                >
                  <div className={`${stat.bgColor} backdrop-blur-xl rounded-3xl p-6 text-center border border-white/50 shadow-2xl relative overflow-hidden`}>
                    <div className="relative z-10">
                      <div className="flex items-center justify-center mb-3">
                        <div className={`p-3 rounded-2xl bg-gradient-to-r ${stat.color}`}>
                          <stat.icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <motion.div 
                        className="text-3xl font-black text-gray-900 mb-2"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.8 + index * 0.1, type: "spring" }}
                      >
                        {stat.value}
                      </motion.div>
                      <div className="text-sm text-gray-600 font-semibold">{stat.label}</div>
                    </div>
                    
                    {/* Hover Glow */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-3xl`}></div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Enhanced Resume Preview */}
            <motion.div 
              className="relative group"
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 0.8 }}
              whileHover={{ y: -10, rotateY: 5 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50 overflow-hidden">
                {/* Glassmorphism Browser Header */}
                <div className="flex items-center space-x-3 mb-8 pb-4 border-b border-gray-100">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-red-400 rounded-full shadow-sm"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full shadow-sm"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full shadow-sm"></div>
                  </div>
                  <div className="flex-1 bg-gray-100/80 rounded-xl px-4 py-2 ml-4">
                    <span className="text-xs text-gray-500 font-medium">resume-ai.pro/builder</span>
                  </div>
                  <div className="flex space-x-1">
                    <div className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Star className="w-3 h-3 text-gray-400" />
                    </div>
                  </div>
                </div>
                
                {/* Resume Content Preview */}
                <div className="space-y-6">
                  {/* Header Section */}
                  <div className="text-center pb-6 border-b border-gray-100">
                    <motion.div 
                      className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center shadow-xl"
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    >
                      <span className="text-white font-bold text-2xl">🚀</span>
                    </motion.div>
                    <div className="space-y-2">
                      <div className="h-6 bg-gray-800 rounded-lg w-3/4 mx-auto"></div>
                      <div className="h-4 bg-gray-400 rounded-lg w-1/2 mx-auto"></div>
                      <div className="flex justify-center space-x-4 mt-3">
                        <div className="flex items-center space-x-1">
                          <Mail className="w-3 h-3 text-gray-400" />
                          <div className="h-3 bg-gray-300 rounded w-20"></div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <div className="h-3 bg-gray-300 rounded w-16"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Skills Section */}
                  <div>
                    <div className="flex items-center mb-4">
                      <Brain className="w-5 h-5 text-cyan-600 mr-2" />
                      <div className="h-5 bg-cyan-600 rounded-lg w-1/3"></div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {['React', 'Node.js', 'Python', 'AWS', 'Docker', 'MongoDB'].map((skill, index) => (
                        <motion.div
                          key={skill}
                          className="bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-700 px-3 py-2 rounded-xl text-xs font-semibold text-center border border-cyan-100"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 1.2 + index * 0.1 }}
                          whileHover={{ scale: 1.05 }}
                        >
                          {skill}
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Experience Section */}
                  <div>
                    <div className="flex items-center mb-4">
                      <Building2 className="w-5 h-5 text-slate-600 mr-2" />
                      <div className="h-5 bg-slate-600 rounded-lg w-2/5"></div>
                    </div>
                    <div className="space-y-4">
                      {[1, 2].map((item, index) => (
                        <motion.div 
                          key={item}
                          className="p-4 bg-gradient-to-r from-slate-50 to-cyan-50 rounded-2xl border border-slate-100"
                          initial={{ x: -30, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 1.5 + index * 0.2 }}
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3 text-gray-400" />
                              <div className="h-3 bg-gray-400 rounded w-16"></div>
                            </div>
                          </div>
                          <div className="h-3 bg-gray-500 rounded w-1/2 mb-2"></div>
                          <div className="space-y-1">
                            <div className="h-2 bg-gray-400 rounded w-full"></div>
                            <div className="h-2 bg-gray-400 rounded w-4/5"></div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Success Indicators */}
                <motion.div 
                  className="absolute -top-4 -right-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-2 rounded-2xl text-sm font-bold shadow-2xl border-2 border-white"
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 1.8, type: "spring" }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  <CheckCircle className="w-4 h-4 inline mr-1" />
                  97% ATS Score
                </motion.div>

                <motion.div 
                  className="absolute -bottom-4 -left-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-4 py-2 rounded-2xl text-sm font-bold shadow-2xl border-2 border-white"
                  initial={{ scale: 0, rotate: 45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 2, type: "spring" }}
                  whileHover={{ scale: 1.1, rotate: -5 }}
                >
                  <Zap className="w-4 h-4 inline mr-1" />
                  AI Optimized
                </motion.div>

                {/* Floating Enhancement Badge */}
                <motion.div 
                  className="absolute top-1/2 -right-8 bg-gradient-to-r from-slate-600 to-gray-700 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-xl transform -rotate-12"
                  initial={{ scale: 0, x: 50 }}
                  animate={{ scale: 1, x: 0 }}
                  transition={{ delay: 2.2, type: "spring" }}
                  whileHover={{ scale: 1.1, rotate: -8 }}
                >
                  +300% Callbacks
                </motion.div>
              </div>
            </motion.div>

            {/* Premium Testimonial Carousel */}
            <motion.div 
              className="mt-8 relative"
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, delay: 1.2 }}
            >
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/50 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTestimonial}
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.6 }}
                    className="text-center"
                  >
                    {/* User Avatar */}
                    <div className="relative inline-block mb-6">
                      <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center text-2xl mb-2 shadow-xl">
                        {testimonials[currentTestimonial].avatar}
                      </div>
                      <motion.div
                        className="absolute -inset-2 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full blur-lg opacity-30"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    </div>

                    {/* Rating Stars */}
                    <div className="flex justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, rotate: 180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: i * 0.1 }}
                        >
                          <Star className="w-5 h-5 text-yellow-400 fill-current mx-0.5" />
                        </motion.div>
                      ))}
                    </div>

                    {/* Testimonial Content */}
                    <blockquote className="text-gray-700 text-lg leading-relaxed mb-6 italic max-w-md mx-auto">
                      "{testimonials[currentTestimonial].content}"
                    </blockquote>

                    {/* User Info */}
                    <div className="space-y-3">
                      <div>
                        <div className="font-bold text-gray-900 text-lg">
                          {testimonials[currentTestimonial].name}
                        </div>
                        <div className="text-gray-600 font-medium">
                          {testimonials[currentTestimonial].role}
                        </div>
                      </div>

                      {/* Company & Package Info */}
                      <div className="flex items-center justify-center space-x-4 text-sm">
                        <div className="flex items-center space-x-2 px-3 py-2 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-full border border-cyan-200">
                          <Building2 className="w-4 h-4 text-cyan-600" />
                          <span className="font-semibold text-cyan-700">
                            {testimonials[currentTestimonial].company}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 px-3 py-2 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-full border border-amber-200">
                          <BarChart3 className="w-4 h-4 text-amber-600" />
                          <span className="font-bold text-amber-700">
                            ₹{testimonials[currentTestimonial].package}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 font-medium">
                            {testimonials[currentTestimonial].location}
                          </span>
                        </div>
                        {testimonials[currentTestimonial].verified && (
                          <CheckCircle className="w-5 h-5 text-cyan-500" />
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Testimonial Navigation */}
                <div className="flex justify-center space-x-3 mt-6">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentTestimonial(index)}
                      className={`transition-all duration-300 rounded-full ${
                        index === currentTestimonial 
                          ? 'w-8 h-3 bg-gradient-to-r from-cyan-500 to-blue-600' 
                          : 'w-3 h-3 bg-gray-300 hover:bg-gray-400'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Premium Company Logos Section */}
        <motion.div 
          className="mt-24 text-center"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 1.5 }}
        >
          <div className="mb-12">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
              Join professionals at world's leading companies
            </p>
            <motion.h3 
              className="text-2xl md:text-3xl font-bold text-gray-900"
              whileHover={{ scale: 1.02 }}
            >
              Trusted by <span className="bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">2.1M+ Professionals</span>
            </motion.h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
            {companyLogos.map((company, index) => (
              <motion.div
                key={company.name}
                className="group"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 1.8 + index * 0.1 }}
                whileHover={{ scale: 1.1, y: -8 }}
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50 text-center transition-all duration-300 group-hover:shadow-2xl group-hover:bg-white">
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                    {company.logo}
                  </div>
                  <div className="font-bold text-gray-800 mb-1 group-hover:text-cyan-600 transition-colors">
                    {company.name}
                  </div>
                  <div className="text-xs text-gray-500 font-medium">
                    {company.package}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Premium Bottom CTA Section */}
        <motion.div 
          className="mt-24"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 2 }}
        >
          <div className="relative bg-gradient-to-r from-slate-700 via-gray-800 to-slate-900 rounded-3xl p-12 text-center overflow-hidden shadow-2xl">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-black/20"></div>
            <motion.div 
              className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-400/20 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360]
              }}
              transition={{ 
                duration: 10, 
                repeat: Infinity,
                ease: "linear"
              }}
            />
            <motion.div 
              className="absolute -bottom-24 -left-24 w-48 h-48 bg-amber-400/20 rounded-full blur-3xl"
              animate={{ 
                scale: [1.2, 1, 1.2],
                rotate: [360, 180, 0]
              }}
              transition={{ 
                duration: 12, 
                repeat: Infinity,
                ease: "linear"
              }}
            />
            
            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 2.2, type: "spring" }}
                className="inline-flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full mb-6"
              >
                <Crown className="w-5 h-5 text-yellow-300 mr-2" />
                <span className="text-white font-bold text-sm">LIMITED TIME OFFER</span>
                <Sparkles className="w-4 h-4 text-yellow-300 ml-2" />
              </motion.div>

              <h3 className="text-3xl md:text-4xl font-black text-white mb-4">
                Transform Your Career in <span className="text-yellow-300">5 Minutes</span>
              </h3>
              <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
                Join the revolution. Create an AI-powered resume that guarantees interviews at top companies.
              </p>

              <div className="flex flex-col sm:flex-row gap-6 items-center justify-center">
                <Link href="/builder">
                  <motion.div
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button className="bg-white text-purple-600 hover:bg-gray-100 text-lg px-10 py-5 font-bold shadow-2xl transition-all duration-300 rounded-2xl">
                      <Rocket className="w-6 h-6 mr-3" />
                      Start Building Now - FREE
                      <ArrowRight className="ml-3 w-6 h-6" />
                    </Button>
                  </motion.div>
                </Link>
                
                <Link href="/examples">
                  <Button className="bg-white/20 backdrop-blur-sm text-white border-2 border-white/30 hover:bg-white/30 text-lg px-10 py-5 font-bold transition-all duration-300 rounded-2xl">
                    <Eye className="w-6 h-6 mr-3" />
                    View Success Stories
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center justify-center gap-8 mt-8 text-white/80">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">100% Secure</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span className="font-medium">5-Min Setup</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Heart className="w-5 h-5" />
                  <span className="font-medium">97% Success Rate</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Download className="w-5 h-5" />
                  <span className="font-medium">Instant Download</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* AI Upskill Modal */}
      <ResumeUpskillModal
        isOpen={isUpskillModalOpen}
        onClose={() => setIsUpskillModalOpen(false)}
        onSuccess={(enhancedData) => {
          setIsUpskillModalOpen(false)
          window.location.href = '/builder'
        }}
      />
    </section>
  )
}