'use client'

import Link from 'next/link'
import { 
  Mail, 
  Phone, 
  MapPin, 
  Twitter, 
  Linkedin, 
  Instagram, 
  Youtube,
  Crown,
  Sparkles,
  Heart,
  Shield,
  ArrowRight,
  Send,
  CheckCircle,
  Award,
  Users,
  Zap,
  Globe,
  Download,
  FileText,
  Target,
  TrendingUp,
  Clock,
  ExternalLink,
  Star
} from 'lucide-react'
import { motion, useInView } from 'framer-motion'
import { useState, useRef } from 'react'

const footerLinks = {
  product: [
    { name: 'Resume Builder', href: '/builder', icon: FileText, description: 'AI-powered resume creator' },
    { name: 'Templates', href: '/templates', icon: Star, description: '50+ professional designs' },
    { name: 'Cover Letter', href: '/cover-letter', icon: Mail, description: 'Personalized cover letters' },
    { name: 'LinkedIn Optimizer', href: '/linkedin', icon: Linkedin, description: 'Profile optimization' },
    { name: 'ATS Checker', href: '/ats-checker', icon: Target, description: 'Beat tracking systems' }
  ],
  resources: [
    { name: 'Career Guide', href: '/blog/career-guide', icon: TrendingUp, description: 'Expert career advice' },
    { name: 'Interview Tips', href: '/blog/interview-tips', icon: Users, description: 'Ace your interviews' },
    { name: 'Salary Guide', href: '/blog/salary-guide', icon: Award, description: '2025 salary insights' },
    { name: 'Job Search Tips', href: '/blog/job-search', icon: Globe, description: 'Find your dream job' },
    { name: 'Resume Examples', href: '/examples', icon: Download, description: 'Winning resume samples' }
  ],
  company: [
    { name: 'About Us', href: '/about', icon: Heart, description: 'Our mission & story' },
    { name: 'Contact', href: '/contact', icon: Phone, description: 'Get in touch' },
    { name: 'Privacy Policy', href: '/privacy', icon: Shield, description: 'Your data is safe' },
    { name: 'Terms of Service', href: '/terms', icon: CheckCircle, description: 'Service agreement' },
    { name: 'Refund Policy', href: '/refund', icon: ArrowRight, description: 'Money-back guarantee' }
  ],
  industries: [
    { name: 'IT & Software', href: '/industry/it', growth: '+15%', popular: true },
    { name: 'Banking & Finance', href: '/industry/banking', growth: '+12%' },
    { name: 'Government Jobs', href: '/industry/government', growth: '+8%' },
    { name: 'Healthcare', href: '/industry/healthcare', growth: '+18%', popular: true },
    { name: 'Engineering', href: '/industry/engineering', growth: '+10%' }
  ]
}

const socialLinks = [
  { 
    name: 'Twitter', 
    href: 'https://twitter.com/resumecraft', 
    icon: Twitter, 
    color: 'hover:bg-blue-500',
    followers: '12K+'
  },
  { 
    name: 'LinkedIn', 
    href: 'https://linkedin.com/company/resumecraft', 
    icon: Linkedin, 
    color: 'hover:bg-blue-700',
    followers: '25K+'
  },
  { 
    name: 'Instagram', 
    href: 'https://instagram.com/resumecraft', 
    icon: Instagram, 
    color: 'hover:bg-pink-500',
    followers: '8K+'
  },
  { 
    name: 'YouTube', 
    href: 'https://youtube.com/resumecraft', 
    icon: Youtube, 
    color: 'hover:bg-red-500',
    followers: '15K+'
  }
]

const successStories = [
  {
    name: "Rahul Kumar",
    company: "TCS",
    role: "Software Engineer",
    package: "6.5 LPA",
    testimonial: "Got placed with 6.5 LPA package in just 2 weeks!",
    avatar: "👨‍💻",
    verified: true
  },
  {
    name: "Priya Sharma",
    company: "Infosys",
    role: "Business Analyst",
    package: "7.2 LPA",
    testimonial: "The ATS optimization really works like magic!",
    avatar: "👩‍💼",
    verified: true
  },
  {
    name: "Amit Patel",
    company: "Wipro",
    role: "Data Scientist",
    package: "9.5 LPA",
    testimonial: "Professional resume in just 10 minutes!",
    avatar: "👨‍🔬",
    verified: true
  }
]

const quickStats = [
  { number: '150K+', label: 'Resumes Created', icon: FileText },
  { number: '92%', label: 'Success Rate', icon: TrendingUp },
  { number: '2 weeks', label: 'Avg Job Time', icon: Clock },
  { number: '500+', label: 'Companies', icon: Award }
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const footerRef = useRef(null)
  const isInView = useInView(footerRef, { once: true, amount: 0.1 })

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault()
    if (!email) return

    setIsSubscribing(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsSubscribed(true)
    setIsSubscribing(false)
    setEmail('')
  }

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.1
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

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-indigo-900 text-white relative overflow-hidden" ref={footerRef}>
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 to-purple-900/20" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full -translate-x-48 -translate-y-48 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full translate-x-48 translate-y-48 blur-3xl" />

      {/* Main Footer */}
      <div className="container-custom py-20 relative z-10">
        <motion.div
          variants={container}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid lg:grid-cols-6 gap-12"
        >
          {/* Brand Section */}
          <motion.div variants={item} className="lg:col-span-2">
            <div className="mb-8">
              <Link href="/" className="flex items-center space-x-3 group">
                <motion.div 
                  className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Crown className="w-7 h-7 text-white" />
                </motion.div>
                <div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    ResumeCraft
                  </span>
                  <div className="text-sm text-blue-300 font-medium">India</div>
                </div>
              </Link>
            </div>
            
            <p className="text-enhanced text-gray-300 mb-8 leading-relaxed text-lg font-medium">
              India's #1 AI-powered resume builder. Trusted by 150,000+ professionals to land their dream jobs at top companies.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-4">
              <motion.div 
                className="flex items-center space-x-3 text-gray-300 hover:text-blue-400 transition-colors group"
                whileHover={{ x: 5 }}
              >
                <div className="bg-blue-500/20 p-2 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                  <Mail className="w-4 h-4 text-blue-400" />
                </div>
                <span>support@resumecraft.in</span>
              </motion.div>
              <motion.div 
                className="flex items-center space-x-3 text-gray-300 hover:text-green-400 transition-colors group"
                whileHover={{ x: 5 }}
              >
                <div className="bg-green-500/20 p-2 rounded-lg group-hover:bg-green-500/30 transition-colors">
                  <Phone className="w-4 h-4 text-green-400" />
                </div>
                <span>+91 98765 43210</span>
              </motion.div>
              <motion.div 
                className="flex items-center space-x-3 text-gray-300 hover:text-purple-400 transition-colors group"
                whileHover={{ x: 5 }}
              >
                <div className="bg-purple-500/20 p-2 rounded-lg group-hover:bg-purple-500/30 transition-colors">
                  <MapPin className="w-4 h-4 text-purple-400" />
                </div>
                <span>Bangalore, Karnataka, India</span>
              </motion.div>
            </div>

            {/* Quick Stats */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              {quickStats.slice(0, 2).map((stat, index) => (
                <motion.div
                  key={index}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                  variants={item}
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <div className="flex items-center space-x-3">
                    <stat.icon className="w-5 h-5 text-blue-400" />
                    <div>
                      <div className="text-xl font-bold text-white">{stat.number}</div>
                      <div className="text-xs text-gray-400">{stat.label}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Product Links */}
          <motion.div variants={item}>
            <h3 className="text-enhanced text-white font-bold text-xl mb-6 flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-blue-400" />
              Product
            </h3>
            <ul className="space-y-4">
              {footerLinks.product.map((link, index) => (
                <motion.li key={link.name} whileHover={{ x: 5 }}>
                  <Link 
                    href={link.href} 
                    className="group flex items-start space-x-3 text-enhanced text-gray-300 hover:text-white transition-all duration-300"
                  >
                    <div className="bg-white/5 p-2 rounded-lg group-hover:bg-blue-500/20 transition-colors mt-0.5">
                      <link.icon className="w-4 h-4 text-gray-400 group-hover:text-blue-400" />
                    </div>
                    <div>
                      <div className="text-enhanced font-semibold group-hover:text-blue-400 transition-colors">
                        {link.name}
                      </div>
                      <div className="text-enhanced text-sm text-gray-400 group-hover:text-gray-300">
                        {link.description}
                      </div>
                    </div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Resources Links */}
          <motion.div variants={item}>
            <h3 className="text-enhanced text-white font-bold text-xl mb-6 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-green-400" />
              Resources
            </h3>
            <ul className="space-y-4">
              {footerLinks.resources.map((link) => (
                <motion.li key={link.name} whileHover={{ x: 5 }}>
                  <Link 
                    href={link.href} 
                    className="group flex items-start space-x-3 text-enhanced text-gray-300 hover:text-white transition-all duration-300"
                  >
                    <div className="bg-white/5 p-2 rounded-lg group-hover:bg-green-500/20 transition-colors mt-0.5">
                      <link.icon className="w-4 h-4 text-gray-400 group-hover:text-green-400" />
                    </div>
                    <div>
                      <div className="text-enhanced font-semibold group-hover:text-green-400 transition-colors">
                        {link.name}
                      </div>
                      <div className="text-enhanced text-sm text-gray-400 group-hover:text-gray-300">
                        {link.description}
                      </div>
                    </div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Industries Links */}
          <motion.div variants={item}>
            <h3 className="text-enhanced text-white font-bold text-xl mb-6 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-purple-400" />
              Hot Industries
            </h3>
            <ul className="space-y-4">
              {footerLinks.industries.map((industry) => (
                <motion.li key={industry.name} whileHover={{ x: 5 }}>
                  <Link 
                    href={industry.href} 
                    className="group flex items-center justify-between text-enhanced text-gray-300 hover:text-white transition-all duration-300"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-purple-400 rounded-full group-hover:bg-purple-300"></div>
                      <span className="text-enhanced font-semibold group-hover:text-purple-400 transition-colors">
                        {industry.name}
                      </span>
                      {industry.popular && (
                        <span className="px-2 py-1 bg-orange-500/20 text-orange-300 text-xs rounded-full">
                          🔥 Hot
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-green-400 font-medium">
                      {industry.growth}
                    </span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Company Links */}
          <motion.div variants={item}>
            <h3 className="text-enhanced text-white font-bold text-xl mb-6 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-orange-400" />
              Company
            </h3>
            <ul className="space-y-4">
              {footerLinks.company.map((link) => (
                <motion.li key={link.name} whileHover={{ x: 5 }}>
                  <Link 
                    href={link.href} 
                    className="group flex items-start space-x-3 text-gray-300 hover:text-white transition-all duration-300"
                  >
                    <div className="bg-white/5 p-2 rounded-lg group-hover:bg-orange-500/20 transition-colors mt-0.5">
                      <link.icon className="w-4 h-4 text-gray-400 group-hover:text-orange-400" />
                    </div>
                    <div>
                      <div className="font-medium group-hover:text-orange-400 transition-colors">
                        {link.name}
                      </div>
                      <div className="text-sm text-gray-400 group-hover:text-gray-300">
                        {link.description}
                      </div>
                    </div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* Newsletter Signup */}
        <motion.div 
          className="mt-20 pt-12 border-t border-gray-700"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <div className="lg:flex lg:items-center lg:justify-between">
            <div className="lg:w-1/2 mb-8 lg:mb-0">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-3 rounded-xl">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Stay Updated</h3>
                  <p className="text-blue-300">Join 50K+ subscribers</p>
                </div>
              </div>
              <p className="text-gray-300 leading-relaxed">
                Get the latest career tips, job market insights, and resume trends delivered to your inbox. 
                Plus exclusive templates and expert advice!
              </p>
              <div className="flex items-center space-x-4 mt-4 text-sm text-gray-400">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>No spam</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>Weekly tips</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>Free templates</span>
                </div>
              </div>
            </div>
            
            <div className="lg:w-1/2 lg:pl-12">
              {!isSubscribed ? (
                <form onSubmit={handleNewsletterSubmit} className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full px-6 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        required
                      />
                    </div>
                    <motion.button
                      type="submit"
                      disabled={isSubscribing}
                      className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isSubscribing ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          <span>Subscribe</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                  <p className="text-xs text-gray-400">
                    By subscribing, you agree to our Privacy Policy and consent to receive updates.
                  </p>
                </form>
              ) : (
                <motion.div
                  className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6 text-center"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                  <h4 className="text-xl font-bold text-white mb-2">Welcome aboard! 🎉</h4>
                  <p className="text-green-300">Check your inbox for a welcome email with exclusive templates.</p>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Success Stories */}
        <motion.div 
          className="mt-20 pt-12 border-t border-gray-700"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-white mb-4 flex items-center justify-center">
              <Heart className="w-8 h-8 text-red-400 mr-3" />
              Success Stories
            </h3>
            <p className="text-gray-300 text-lg">Real people, real results, real success</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {successStories.map((story, index) => (
              <motion.div
                key={index}
                className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:border-white/30 transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.9 + index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className="text-3xl">{story.avatar}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className="font-semibold text-white">{story.name}</div>
                      {story.verified && (
                        <CheckCircle className="w-4 h-4 text-blue-400" />
                      )}
                    </div>
                    <div className="text-sm text-blue-300">{story.role} at {story.company}</div>
                  </div>
                </div>
                
                <div className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm font-medium mb-3 inline-block">
                  💰 {story.package}
                </div>
                
                <p className="text-gray-300 italic mb-4">"{story.testimonial}"</p>
                
                <div className="flex items-center text-xs text-gray-400">
                  <Star className="w-4 h-4 text-yellow-400 mr-1" />
                  <Star className="w-4 h-4 text-yellow-400 mr-1" />
                  <Star className="w-4 h-4 text-yellow-400 mr-1" />
                  <Star className="w-4 h-4 text-yellow-400 mr-1" />
                  <Star className="w-4 h-4 text-yellow-400 mr-2" />
                  <span>Verified Success</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-gray-700 bg-black/20 backdrop-blur-sm">
        <div className="container-custom py-8">
          <motion.div 
            className="md:flex md:items-center md:justify-between"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 1 }}
          >
            <div className="text-gray-400 text-sm mb-4 md:mb-0">
              <span className="font-medium">© 2025 ResumeCraft India.</span> All rights reserved. 
              <span className="text-red-400 mx-1">❤️</span> 
              Made with love in India for Indian professionals.
            </div>
            
            {/* Social Links */}
            <div className="flex items-center space-x-3">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`relative group bg-white/10 backdrop-blur-sm p-3 rounded-xl text-gray-400 hover:text-white ${social.color} hover:bg-opacity-100 transition-all duration-300 border border-white/20 hover:border-white/40`}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon className="w-5 h-5" />
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {social.followers}
                  </div>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Trust Badges */}
          <motion.div 
            className="mt-8 pt-6 border-t border-gray-800"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 1.2 }}
          >
            <div className="flex flex-wrap items-center justify-center space-x-8 text-enhanced text-gray-500 text-sm font-medium">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>256-bit SSL Secured</span>
              </div>
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span>GDPR Compliant</span>
              </div>
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span>ISO 27001 Certified</span>
              </div>
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                <span>99.9% Uptime</span>
              </div>
            </div>
          </motion.div>

          {/* Legal Links */}
          <div className="mt-6 flex flex-wrap justify-center space-x-6 text-enhanced text-gray-500 text-xs font-medium">
            {footerLinks.company.map((link) => (
              <Link 
                key={link.name} 
                href={link.href} 
                className="text-enhanced hover:text-blue-400 transition-colors hover:underline"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}