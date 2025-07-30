'use client'

import React from 'react'
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

const testimonials = [
  {
    id: 1,
    name: 'Priya Sharma',
    role: 'Software Engineer',
    company: 'TCS',
    image: '/images/testimonials/priya.jpg',
    content: 'Got placed in TCS with 6.5 LPA package! The ATS optimization really worked. I received interview calls from 8 out of 10 companies I applied to.',
    rating: 5,
    location: 'Mumbai, Maharashtra'
  },
  {
    id: 2,
    name: 'Rahul Kumar',
    role: 'Data Analyst',
    company: 'Infosys',
    image: '/images/testimonials/rahul.jpg',
    content: 'Perfect resume templates for Indian IT companies. The AI suggestions were spot-on for highlighting my technical skills and projects.',
    rating: 5,
    location: 'Bangalore, Karnataka'
  },
  {
    id: 3,
    name: 'Sneha Patel',
    role: 'Business Analyst',
    company: 'Wipro',
    image: '/images/testimonials/sneha.jpg',
    content: 'The government job template helped me clear UPSC interviews! The format was exactly what they expected. Highly recommended for govt job aspirants.',
    rating: 5,
    location: 'Delhi, NCR'
  },
  {
    id: 4,
    name: 'Amit Singh',
    role: 'Frontend Developer',
    company: 'HCL Technologies',
    image: '/images/testimonials/amit.jpg',
    content: 'From college student to HCL employee in 3 months! The cover letter generator was a game-changer. Got my dream job with 5.2 LPA starting salary.',
    rating: 5,
    location: 'Noida, UP'
  },
  {
    id: 5,
    name: 'Kavya Nair',
    role: 'HR Specialist',
    company: 'Cognizant',
    image: '/images/testimonials/kavya.jpg',
    content: 'As an HR professional, I can confirm these resumes are perfectly formatted for ATS systems. Recommended to all my friends and colleagues.',
    rating: 5,
    location: 'Chennai, Tamil Nadu'
  },
  {
    id: 6,
    name: 'Ravi Gupta',
    role: 'Marketing Manager',
    company: 'Accenture',
    image: '/images/testimonials/ravi.jpg',
    content: 'Switched from technical to marketing role seamlessly. The industry-specific templates made all the difference. Worth every rupee!',
    rating: 5,
    location: 'Pune, Maharashtra'
  }
]

export default function Testimonials() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  // Auto-slide functionality
  useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % testimonials.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % testimonials.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const goToSlide = (index) => {
    setCurrentSlide(index)
  }

  return (
    <section className="py-20 md:py-28 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Star className="w-4 h-4 mr-2 fill-current" />
              1,50,000+ Happy Users
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Success Stories from
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                Real Job Seekers
              </span>
            </h2>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Join thousands of professionals who landed their dream jobs using our AI-powered resume builder
            </p>
          </motion.div>
        </div>

        {/* Main Testimonial Display */}
        <div 
          className="relative max-w-4xl mx-auto mb-12"
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
        >
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl shadow-2xl p-8 md:p-12"
          >
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl md:text-3xl font-bold shadow-lg">
                  {testimonials[currentSlide].name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-2">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start mb-4">
                  {[...Array(testimonials[currentSlide].rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>

                <Quote className="w-8 h-8 text-indigo-200 mb-4 mx-auto md:mx-0" />
                
                <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-6">
                  "{testimonials[currentSlide].content}"
                </p>

                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-1">
                    {testimonials[currentSlide].name}
                  </h4>
                  <p className="text-indigo-600 font-semibold mb-1">
                    {testimonials[currentSlide].role} at {testimonials[currentSlide].company}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {testimonials[currentSlide].location}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Navigation Arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Dot Indicators */}
        <div className="flex justify-center space-x-3 mb-16">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'bg-indigo-600 scale-125' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { number: '1,50,000+', label: 'Resumes Created', color: 'from-blue-500 to-cyan-500' },
            { number: '92%', label: 'Success Rate', color: 'from-green-500 to-emerald-500' },
            { number: '4.9/5', label: 'User Rating', color: 'from-yellow-500 to-orange-500' },
            { number: '150+', label: 'Partner Companies', color: 'from-purple-500 to-pink-500' }
          ].map((stat, index) => (
            <motion.div
              key={index}
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <div className={`bg-gradient-to-r ${stat.color} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300`}>
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-white/90 font-medium">
                  {stat.label}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile Swipe Hint */}
        <div className="block md:hidden text-center mt-8">
          <p className="text-gray-500 text-sm">
            <span className="inline-block mr-1">👈</span>
            Swipe left or right to see more reviews
            <span className="inline-block ml-1">👉</span>
          </p>
        </div>
      </div>
    </section>
  )
}
