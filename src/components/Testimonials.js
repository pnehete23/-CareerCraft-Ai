'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Star, 
  Quote, 
  ChevronLeft, 
  ChevronRight,
  Award,
  Building2,
  MapPin,
  Briefcase,
  Users,
  TrendingUp
} from 'lucide-react'

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [particles, setParticles] = useState([])

  const testimonials = [
    {
      id: 1,
      name: 'Rajesh Kumar',
      role: 'Software Engineer',
      company: 'TCS',
      location: 'Bangalore',
      avatar: '👨‍💻',
      rating: 5,
      text: 'ResumeCraft helped me land my dream job at TCS! The AI-powered suggestions were spot-on for the Indian tech market. Got 3 interview calls within a week!',
      highlight: 'Got hired at TCS',
      industry: 'Technology',
      experience: '3 years'
    },
    {
      id: 2,
      name: 'Priya Sharma',
      role: 'Data Scientist',
      company: 'Infosys',
      location: 'Hyderabad',
      avatar: '👩‍💼',
      rating: 5,
      text: 'The LaTeX export feature is amazing! My resume looks incredibly professional. The ATS optimization really works - I passed every screening.',
      highlight: '100% ATS success rate',
      industry: 'Data Science',
      experience: '5 years'
    },
    {
      id: 3,
      name: 'Arjun Patel',
      role: 'Product Manager',
      company: 'Flipkart',
      location: 'Mumbai',
      avatar: '👨‍🎓',
      rating: 5,
      text: 'Switched from engineering to product management using ResumeCraft. The AI understood my transition and created a compelling narrative. Highly recommended!',
      highlight: 'Successful career switch',
      industry: 'E-commerce',
      experience: '4 years'
    },
    {
      id: 4,
      name: 'Sneha Reddy',
      role: 'DevOps Engineer',
      company: 'Wipro',
      location: 'Chennai',
      avatar: '👩‍🔬',
      rating: 5,
      text: 'The cover letter generator is phenomenal! Created personalized letters for each application. Saved hours of work and got better response rates.',
      highlight: '80% response rate',
      industry: 'DevOps',
      experience: '2 years'
    },
    {
      id: 5,
      name: 'Vikram Singh',
      role: 'Full Stack Developer',
      company: 'Paytm',
      location: 'Delhi',
      avatar: '👨‍💻',
      rating: 5,
      text: 'Best investment I made for my career! The Indian job market focus really shows. Got offers from 3 unicorn startups. The templates are world-class.',
      highlight: '3 unicorn offers',
      industry: 'FinTech',
      experience: '6 years'
    }
  ]

  const stats = [
    { icon: Users, label: 'Happy Users', value: '10,000+', color: 'cyber-blue' },
    { icon: Award, label: 'Success Rate', value: '95%', color: 'cyber-purple' },
    { icon: Building2, label: 'Companies', value: '500+', color: 'cyber-cyan' },
    { icon: TrendingUp, label: 'Avg. Salary Increase', value: '40%', color: 'cyber-green' }
  ]

  useEffect(() => {
    // Generate particles on client side only
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      animationDelay: Math.random() * 8,
      animationDuration: 8 + Math.random() * 4
    }))
    setParticles(newParticles)
  }, [])

  useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlaying, testimonials.length])

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
    setIsAutoPlaying(false)
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    setIsAutoPlaying(false)
  }

  const currentTestimonial = testimonials[currentIndex]

  return (
    <section className="relative py-24 bg-dark-900 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 cyber-grid opacity-10" />
      
      {/* Floating particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="floating-particle absolute"
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            animationDelay: `${particle.animationDelay}s`,
            animationDuration: `${particle.animationDuration}s`
          }}
        />
      ))}

      {/* Scanning lines */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-green to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center px-6 py-3 rounded-full glass-morph glow-border mb-6">
            <Star className="w-5 h-5 text-cyber-green mr-3 animate-pulse" />
            <span className="text-sm font-cyber text-cyber-green uppercase tracking-wider">
              Success Stories
            </span>
          </div>

          <h2 className="text-5xl md:text-6xl lg:text-7xl font-cyber font-bold mb-6">
            <span className="neon-text block">CAREER</span>
            <span className="neon-text-green">SUCCESS</span>
          </h2>

          <p className="text-xl text-gray-300 font-display max-w-3xl mx-auto leading-relaxed">
            Join thousands of professionals who've transformed their careers with ResumeCraft. 
            <span className="text-cyber-cyan"> Real stories, real results.</span>
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-20"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center glass-morph p-6 rounded-xl glow-border group hover:scale-105 transition-all"
            >
              <div className={`w-16 h-16 bg-${stat.color}/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-${stat.color}/30 transition-colors`}>
                <stat.icon className={`w-8 h-8 text-${stat.color}`} />
              </div>
              <div className={`text-3xl font-cyber font-bold text-${stat.color} mb-2`}>
                {stat.value}
              </div>
              <div className="text-gray-400 font-tech text-sm">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Main Testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-4xl mx-auto mb-12"
        >
          <div className="relative">
            <div className="glass-morph p-12 rounded-2xl glow-border relative overflow-hidden">
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-cyber-blue/5 via-cyber-purple/5 to-cyber-green/5" />
              
              {/* Quote icon */}
              <div className="absolute top-8 right-8 opacity-20">
                <Quote className="w-16 h-16 text-cyber-blue" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTestimonial.id}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.5 }}
                  className="relative z-10"
                >
                  {/* Stars */}
                  <div className="flex items-center justify-center mb-6">
                    {[...Array(currentTestimonial.rating)].map((_, i) => (
                      <Star 
                        key={i} 
                        className="w-6 h-6 text-cyber-green fill-current mr-1" 
                      />
                    ))}
                  </div>

                  {/* Testimonial Text */}
                  <blockquote className="text-2xl md:text-3xl font-display text-gray-200 text-center leading-relaxed mb-8">
                    "{currentTestimonial.text}"
                  </blockquote>

                  {/* User Info */}
                  <div className="flex items-center justify-center space-x-6">
                    <div className="text-center">
                      <div className="text-4xl mb-2">{currentTestimonial.avatar}</div>
                      <div className="font-cyber font-bold text-cyber-blue text-xl">
                        {currentTestimonial.name}
                      </div>
                      <div className="text-gray-400 font-tech text-sm">
                        {currentTestimonial.role} at {currentTestimonial.company}
                      </div>
                      <div className="flex items-center justify-center space-x-4 mt-2 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>{currentTestimonial.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Briefcase className="w-3 h-3" />
                          <span>{currentTestimonial.experience}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Highlight Badge */}
                  <div className="flex justify-center mt-6">
                    <div className="px-6 py-2 bg-gradient-to-r from-cyber-green/20 to-cyber-blue/20 border border-cyber-green/30 rounded-full">
                      <span className="text-cyber-green font-cyber text-sm font-bold">
                        ✨ {currentTestimonial.highlight}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation Buttons */}
            <div className="absolute top-1/2 -translate-y-1/2 -left-6">
              <motion.button
                onClick={handlePrevious}
                className="w-12 h-12 bg-dark-800/80 backdrop-blur-sm border border-cyber-blue/30 rounded-full flex items-center justify-center text-cyber-blue hover:bg-cyber-blue/10 hover:border-cyber-blue transition-all"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronLeft className="w-6 h-6" />
              </motion.button>
            </div>

            <div className="absolute top-1/2 -translate-y-1/2 -right-6">
              <motion.button
                onClick={handleNext}
                className="w-12 h-12 bg-dark-800/80 backdrop-blur-sm border border-cyber-blue/30 rounded-full flex items-center justify-center text-cyber-blue hover:bg-cyber-blue/10 hover:border-cyber-blue transition-all"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronRight className="w-6 h-6" />
              </motion.button>
            </div>
          </div>

          {/* Testimonial Indicators */}
          <div className="flex justify-center space-x-3 mt-8">
            {testimonials.map((_, index) => (
              <motion.button
                key={index}
                onClick={() => {
                  setCurrentIndex(index)
                  setIsAutoPlaying(false)
                }}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'bg-cyber-blue shadow-neon' 
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
              />
            ))}
          </div>
        </motion.div>

        {/* Testimonial Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {testimonials.slice(0, 3).map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-morph p-6 rounded-xl glow-border group hover:scale-105 transition-all"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="text-2xl">{testimonial.avatar}</div>
                <div>
                  <div className="font-cyber font-bold text-cyber-blue">
                    {testimonial.name}
                  </div>
                  <div className="text-gray-400 font-tech text-sm">
                    {testimonial.role}
                  </div>
                </div>
              </div>

              <div className="flex items-center mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star 
                    key={i} 
                    className="w-4 h-4 text-cyber-green fill-current mr-1" 
                  />
                ))}
              </div>

              <p className="text-gray-300 font-display text-sm leading-relaxed mb-4">
                "{testimonial.text.slice(0, 120)}..."
              </p>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{testimonial.company}</span>
                <span>{testimonial.location}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="text-center mt-20"
        >
          <div className="glass-morph p-12 rounded-2xl glow-border max-w-4xl mx-auto">
            <h3 className="text-4xl font-cyber font-bold mb-6">
              <span className="neon-text">Ready to Join</span>
              <br />
              <span className="neon-text-green">Success Stories?</span>
            </h3>
            
            <p className="text-xl text-gray-300 font-display mb-8 max-w-2xl mx-auto">
              Start your journey today and become our next success story
            </p>

            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="cyber-button px-8 py-4 text-lg font-bold rounded-lg min-w-[200px] relative group"
            >
              <Award className="w-6 h-6 inline mr-3 group-hover:rotate-12 transition-transform" />
              Start Your Success Story
            </motion.button>

            <p className="text-gray-400 font-tech text-sm mt-4">
              ✨ Join 10,000+ professionals • 🚀 95% success rate • 💼 Get hired faster
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
