'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Menu, 
  X, 
  ChevronDown, 
  ArrowRight, 
  Sparkles, 
  Crown, 
  Zap,
  FileText,
  Users,
  Star,
  Award,
  Brain,
  Rocket,
  Shield,
  Globe,
  Eye,
  Download,
  BarChart3,
  Building2,
  Target,
  CheckCircle,
  User,
  Settings,
  LogOut,
  Play
} from 'lucide-react'

const navigationItems = [
  {
    label: 'Resume Builder',
    href: '/builder',
    icon: FileText,
    description: 'AI-powered resume creation',
    featured: true
  },
  {
    label: 'Cover Letters',
    href: '/cover-letter',
    icon: Brain,
    description: 'AI-powered cover letter generation',
    dropdown: [
      { name: 'Create Cover Letter', href: '/cover-letter/builder', icon: Sparkles, featured: true },
      { name: 'Templates', href: '/cover-letter/templates', icon: Eye },
      { name: 'AI Writer', href: '/cover-letter/ai', icon: Brain },
      { name: 'Examples', href: '/cover-letter/examples', icon: Star }
    ]
  },
  {
    label: 'Templates',
    href: '/templates',
    icon: Eye,
    description: 'Professional resume templates',
    dropdown: [
      { name: 'Modern Templates', href: '/templates/modern', icon: Sparkles },
      { name: 'ATS-Optimized', href: '/templates/ats', icon: Target },
      { name: 'Creative Designs', href: '/templates/creative', icon: Star },
      { name: 'Executive Level', href: '/templates/executive', icon: Crown }
    ]
  },
  {
    label: 'AI Tools',
    href: '/tools',
    icon: Brain,
    description: 'Premium AI career tools',
    dropdown: [
      { name: 'Resume Upskilling', href: '/tools/resume-upskill', icon: Rocket, premium: true },
      { name: 'ATS Scanner', href: '/tools/ats-scanner', icon: Shield },
      { name: 'Skill Assessment', href: '/tools/skills', icon: BarChart3 },
      { name: 'Interview Prep', href: '/tools/interview', icon: Users, premium: true },
      { name: 'Salary Calculator', href: '/tools/salary', icon: Award },
      { name: 'Career Optimizer', href: '/tools/career', icon: Target, premium: true }
    ]
  },
  {
    label: 'Success Stories',
    href: '/success-stories',
    icon: Award,
    description: 'Real career transformations'
  },
  {
    label: 'Pricing',
    href: '/pricing',
    icon: Crown,
    description: 'Affordable premium plans'
  }
]

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false) // You'd get this from your auth state

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const closeMenu = () => {
    setIsMenuOpen(false)
    setActiveDropdown(null)
  }

  return (
    <motion.header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-xl shadow-2xl border-b border-gray-100' 
          : 'bg-white/80 backdrop-blur-sm'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="container mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Section */}
          <motion.div 
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.02 }}
          >
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <motion.div 
                  className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                >
                  <Rocket className="w-6 h-6 text-white" />
                </motion.div>
                <motion.div 
                  className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition-opacity"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent font-poppins">
                    ResumeAI
                  </h1>
                  <div className="px-3 py-1 bg-gradient-to-r from-orange-400 to-red-500 text-white text-xs font-bold rounded-full shadow-lg">
                    PRO
                  </div>
                </div>
                <p className="text-xs text-enhanced font-semibold">AI-Powered Career Success</p>
              </div>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navigationItems.map((item, index) => (
              <div 
                key={item.label}
                className="relative"
                onMouseEnter={() => item.dropdown && setActiveDropdown(item.label)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link 
                  href={item.href}
                  className={`flex items-center space-x-2 px-4 py-3 rounded-2xl font-bold transition-all duration-300 group relative ${
                    item.featured 
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl hover:shadow-2xl' 
                      : 'text-enhanced hover:text-indigo-600 hover:bg-indigo-50'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${item.featured ? 'text-white' : 'text-gray-600 group-hover:text-indigo-600'}`} />
                  <span className="font-semibold">{item.label}</span>
                  {item.dropdown && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === item.label ? 'rotate-180' : ''}`} />
                  )}
                  {item.featured && (
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition-opacity -z-10"></div>
                  )}
                </Link>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {item.dropdown && activeDropdown === item.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 mt-2 w-80 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-100 p-6 z-50"
                    >
                      <div className="space-y-3">
                        {item.dropdown.map((dropdownItem, dropIndex) => (
                          <Link
                            key={dropdownItem.name}
                            href={dropdownItem.href}
                            className={`flex items-center justify-between p-3 rounded-2xl transition-colors group relative ${
                              dropdownItem.featured 
                                ? 'bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 border border-indigo-200' 
                                : 'hover:bg-indigo-50'
                            }`}
                            onClick={closeMenu}
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                                dropdownItem.featured 
                                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white'
                                  : 'bg-gradient-to-r from-indigo-100 to-purple-100 group-hover:from-indigo-200 group-hover:to-purple-200 text-indigo-600'
                              }`}>
                                <dropdownItem.icon className="w-5 h-5" />
                              </div>
                              <div>
                                <div className={`font-semibold transition-colors ${
                                  dropdownItem.featured 
                                    ? 'text-indigo-700'
                                    : 'text-gray-900 group-hover:text-indigo-600'
                                }`}>
                                  {dropdownItem.name}
                                </div>
                              </div>
                            </div>
                            {dropdownItem.premium && (
                              <div className="flex items-center space-x-1">
                                <Crown className="w-4 h-4 text-amber-500" />
                                <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-1 rounded-full">PRO</span>
                              </div>
                            )}
                            {dropdownItem.featured && (
                              <div className="flex items-center space-x-1">
                                <Sparkles className="w-4 h-4 text-purple-500" />
                                <span className="text-xs font-bold text-purple-600 bg-purple-100 px-2 py-1 rounded-full">NEW</span>
                              </div>
                            )}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {!isLoggedIn ? (
              <>
                {/* Login Button */}
                <Link 
                  href="/login"
                  className="hidden sm:flex items-center space-x-2 px-6 py-3 text-gray-700 font-semibold hover:text-indigo-600 transition-colors rounded-2xl hover:bg-indigo-50"
                >
                  <User className="w-5 h-5" />
                  <span>Login</span>
                </Link>

                {/* CTA Button */}
                <Link href="/builder">
                  <motion.button
                    className="flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all duration-300 group relative overflow-hidden"
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="relative z-10 flex items-center">
                      <Sparkles className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                      <span className="hidden sm:inline">Create Resume</span>
                      <span className="sm:hidden">Start</span>
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-2xl"></div>
                  </motion.button>
                </Link>
              </>
            ) : (
              /* User Menu */
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'user' ? null : 'user')}
                  className="flex items-center space-x-3 p-2 rounded-2xl hover:bg-gray-100 transition-colors"
                >
                  <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${activeDropdown === 'user' ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {activeDropdown === 'user' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-2 w-64 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-100 p-4"
                    >
                      <div className="space-y-2">
                        <Link href="/dashboard" className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                          <BarChart3 className="w-5 h-5 text-gray-500" />
                          <span className="font-medium">Dashboard</span>
                        </Link>
                        <Link href="/profile" className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                          <Settings className="w-5 h-5 text-gray-500" />
                          <span className="font-medium">Profile</span>
                        </Link>
                        <hr className="my-2 border-gray-200" />
                        <button className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-red-50 transition-colors w-full text-left text-red-600">
                          <LogOut className="w-5 h-5" />
                          <span className="font-medium">Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <AnimatePresence mode="wait">
                {isMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="w-6 h-6 text-gray-700" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="w-6 h-6 text-gray-700" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden border-t border-gray-200 bg-white/95 backdrop-blur-xl"
            >
              <div className="py-6 space-y-4">
                {navigationItems.map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="space-y-3"
                  >
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      className={`flex items-center space-x-3 p-4 rounded-2xl transition-all ${
                        item.featured 
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl' 
                          : 'hover:bg-indigo-50 text-gray-700'
                      }`}
                    >
                      <item.icon className={`w-6 h-6 ${item.featured ? 'text-white' : 'text-gray-500'}`} />
                      <div>
                        <div className="font-semibold text-lg">{item.label}</div>
                        <div className={`text-sm ${item.featured ? 'text-white/80' : 'text-gray-500'}`}>
                          {item.description}
                        </div>
                      </div>
                      {item.featured && <Sparkles className="w-5 h-5 text-yellow-300 ml-auto" />}
                    </Link>

                    {/* Mobile Dropdown */}
                    {item.dropdown && (
                      <div className="ml-4 space-y-2 border-l-2 border-gray-200 pl-4">
                        {item.dropdown.map((dropdownItem) => (
                          <Link
                            key={dropdownItem.name}
                            href={dropdownItem.href}
                            onClick={closeMenu}
                            className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-gray-600"
                          >
                            <dropdownItem.icon className="w-5 h-5 text-gray-400" />
                            <span className="font-medium">{dropdownItem.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}

                {/* Mobile Auth Section */}
                <div className="pt-6 border-t border-gray-200 space-y-4">
                  {!isLoggedIn ? (
                    <>
                      <Link
                        href="/login"
                        onClick={closeMenu}
                        className="flex items-center space-x-3 p-4 rounded-2xl hover:bg-gray-50 transition-colors text-gray-700"
                      >
                        <User className="w-6 h-6 text-gray-500" />
                        <div>
                          <div className="font-semibold text-lg">Login</div>
                          <div className="text-sm text-gray-500">Access your account</div>
                        </div>
                      </Link>
                      <Link
                        href="/signup"
                        onClick={closeMenu}
                        className="flex items-center space-x-3 p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-xl"
                      >
                        <Rocket className="w-6 h-6 text-white" />
                        <div>
                          <div className="font-semibold text-lg">Get Started Free</div>
                          <div className="text-sm text-white/80">Create your account</div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-white ml-auto" />
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/dashboard"
                        onClick={closeMenu}
                        className="flex items-center space-x-3 p-4 rounded-2xl hover:bg-gray-50 transition-colors text-gray-700"
                      >
                        <BarChart3 className="w-6 h-6 text-gray-500" />
                        <div>
                          <div className="font-semibold text-lg">Dashboard</div>
                          <div className="text-sm text-gray-500">View your progress</div>
                        </div>
                      </Link>
                      <button
                        onClick={() => {
                          closeMenu()
                          // Handle logout
                        }}
                        className="flex items-center space-x-3 p-4 rounded-2xl hover:bg-red-50 transition-colors text-red-600 w-full text-left"
                      >
                        <LogOut className="w-6 h-6 text-red-500" />
                        <div>
                          <div className="font-semibold text-lg">Logout</div>
                          <div className="text-sm text-red-400">Sign out of account</div>
                        </div>
                      </button>
                    </>
                  )}
                </div>

                {/* Mobile Social Proof */}
                <div className="pt-6 border-t border-gray-200">
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 text-center">
                    <div className="flex items-center justify-center mb-3">
                      <div className="flex -space-x-2">
                        {[1,2,3,4].map(i => (
                          <div key={i} className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full border-2 border-white flex items-center justify-center">
                            <span className="text-white text-xs">👤</span>
                          </div>
                        ))}
                      </div>
                      <span className="ml-3 text-sm font-semibold text-gray-600">+2.1M users</span>
                    </div>
                    <div className="flex justify-center mb-2">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-gray-600 font-medium">
                      "Best resume builder I've ever used!"
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Announcement Bar */}
      <motion.div 
        className={`bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white text-center py-2 transition-all duration-500 ${
          scrolled ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100 h-auto'
        }`}
        initial={{ y: -50 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-center space-x-2 text-sm font-medium">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>🎉 LIMITED TIME: Get Premium features FREE for 30 days!</span>
            <Link href="/pricing" className="underline hover:no-underline font-bold">
              Claim Now →
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.header>
  )
}

export default Header