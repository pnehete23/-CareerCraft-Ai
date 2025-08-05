'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  Menu, 
  X, 
  ChevronDown,
  FileText,
  Brain,
  Mic,
  Briefcase,
  Award,
  Star,
  Zap,
  Crown,
  Users,
  BarChart3,
  Shield,
  Globe,
  Sparkles,
  ArrowRight,
  Building2,
  Target,
  Lightbulb,
  TrendingUp,
  MessageCircle,
  Settings,
  User,
  LogOut,
  Rocket
} from 'lucide-react'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    
    // Check initial scroll position
    handleScroll()
    
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    {
      label: 'Products',
      href: '#',
      icon: Briefcase,
      dropdown: [
              {
        title: 'Resume Builder',
        description: 'LaTeX-powered resume creation',
        href: '/builder',
        icon: FileText,
        badge: 'Popular'
      },
      {
        title: 'AI Interview Coach',
        description: 'Practice with AI-powered questions',
        href: '/interview-coach',
        icon: Brain,
        badge: 'New'
      },
        {
          title: 'AI Resume Enhancer',
          description: '50+ AI enhancement types',
          href: '#',
          icon: Brain,
          badge: 'AI',
          isModal: 'upskill'
        },
        {
          title: 'Cover Letter Generator',
          description: 'Personalized cover letters',
          href: '#',
          icon: MessageCircle,
          badge: 'New',
          isModal: 'coverLetter'
        },
        {
          title: 'Comprehensive Enhancer',
          description: 'Full resume transformation',
          href: '/comprehensive-enhancer',
          icon: Rocket,
          badge: 'Pro'
        }
      ]
    },
    {
      label: 'AI Features',
      href: '#',
      icon: Brain,
      dropdown: [
        {
          title: 'ATS Optimizer',
          description: 'Beat Applicant Tracking Systems',
          href: '/builder',
          icon: Shield,
          badge: 'Premium'
        },
        {
          title: 'Resume Enhancement',
          description: 'AI-powered improvements',
          href: '/builder',
          icon: Brain,
          badge: 'New'
        },
        {
          title: 'LaTeX Export',
          description: 'Professional PDF generation',
          href: '/builder',
          icon: FileText,
          badge: 'Pro'
        }
      ]
    },
    {
      label: 'Pricing',
      href: '/pricing',
      icon: Crown
    }
  ]

  const DropdownMenu = ({ items, isOpen }) => (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute top-full left-0 mt-2 w-72 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl shadow-purple-500/20 z-50"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))'
          }}
        >
          <div className="py-2">
            {items.map((item, index) => (
              <Link
                key={index}
                href={item.href}
                className="block px-4 py-3 hover:bg-white/10 transition-all duration-300 group rounded-xl mx-2"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center group-hover:bg-gradient-to-r group-hover:from-purple-400/20 group-hover:to-pink-400/20 transition-all duration-300">
                    <item.icon className="w-4 h-4 text-gray-200 group-hover:text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-medium text-white text-sm">
                        {item.title}
                      </h3>
                      {item.badge && (
                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                          item.badge === 'Popular' ? 'bg-green-100 text-green-700' :
                          item.badge === 'New' ? 'bg-blue-100 text-blue-700' :
                          item.badge === 'Premium' ? 'bg-purple-100 text-purple-700' :
                          item.badge === 'Pro' ? 'bg-orange-100 text-orange-700' :
                          item.badge === 'AI' ? 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-300">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <motion.header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-white/10 backdrop-blur-2xl border-white/20 shadow-2xl shadow-purple-500/10' 
          : 'bg-white/5 backdrop-blur-xl border-white/10'
      } border-b`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      style={{
        background: isScrolled 
          ? 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))'
          : 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))'
      }}
    >
      {/* Aurora background effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-2 -left-2 w-full h-full bg-gradient-to-r from-purple-400/10 via-pink-400/5 to-blue-400/10 aurora-float"></div>
        <div className="absolute -bottom-2 -right-2 w-full h-full bg-gradient-to-l from-cyan-400/10 via-purple-400/5 to-pink-400/10 aurora-animate-1 delay-700"></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="group">
            <span 
              className="text-2xl neon-logo cursor-pointer" 
              data-text="CareerCraftAI"
            >
              CareerCraftAI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item, index) => (
              <div key={index} className="relative">
                {item.dropdown ? (
                  <div
                    className="flex items-center space-x-1 cursor-pointer group py-2"
                    onMouseEnter={() => setActiveDropdown(index)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <span className="text-white/90 group-hover:text-white transition-colors text-sm font-medium">
                      {item.label}
                    </span>
                    <ChevronDown className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
                    <DropdownMenu 
                      items={item.dropdown} 
                      isOpen={activeDropdown === index} 
                    />
                  </div>
                ) : (
                  <Link 
                    href={item.href}
                    className="text-white/90 hover:text-white transition-colors text-sm font-medium"
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link href="/auth">
              <button className="text-white/80 hover:text-white text-sm font-medium transition-colors">
                Sign In
              </button>
            </Link>
            <Link href="/builder">
              <button className="relative bg-gradient-to-r from-purple-500/80 to-pink-500/80 backdrop-blur-sm hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2.5 text-sm rounded-2xl transition-all transform hover:scale-105 border border-white/20 overflow-hidden group white-glow-button">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-pink-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative">Get Started →</span>
              </button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors backdrop-blur-sm border border-white/20"
          >
            {isMenuOpen ? (
              <X className="w-5 h-5 text-white drop-shadow-lg" />
            ) : (
              <Menu className="w-5 h-5 text-white drop-shadow-lg" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden border-t border-gray-200 bg-white"
            >
              <div className="py-4 space-y-1">
                {navItems.map((item, index) => (
                  <div key={index}>
                    {item.dropdown ? (
                      <div>
                        <div className="flex items-center justify-between px-4 py-2 text-gray-700 font-medium text-sm">
                          <span>{item.label}</span>
                          <ChevronDown className="w-4 h-4" />
                        </div>
                        <div className="bg-gray-50">
                          {item.dropdown.map((dropdownItem, dropdownIndex) => (
                            <Link
                              key={dropdownIndex}
                              href={dropdownItem.href}
                              className="block px-8 py-2 text-sm text-gray-600 hover:text-primary-600 transition-colors"
                              onClick={() => setIsMenuOpen(false)}
                            >
                              {dropdownItem.title}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <Link
                        href={item.href}
                        className="block px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors font-medium text-sm"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
                
                <div className="pt-4 px-4 space-y-2">
                  <Link href="/auth" className="block">
                    <button className="w-full py-2 text-gray-700 hover:text-gray-900 text-sm font-medium transition-colors">
                      Sign In
                    </button>
                  </Link>
                  <Link href="/builder" className="block">
                    <button className="w-full bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 text-sm font-medium rounded-lg transition-colors">
                      Get Started
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  )
}

export default Header