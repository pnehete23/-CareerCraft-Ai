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
  LogOut
} from 'lucide-react'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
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
          description: 'AI-powered resume creation with 50 enhancement features',
          href: '/builder',
          icon: FileText,
          badge: 'Popular'
        },
        {
          title: 'Cover Letter Generator',
          description: 'Personalized cover letters that get interviews',
          href: '/cover-letter',
          icon: MessageCircle,
          badge: 'New'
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
          description: 'Beat Applicant Tracking Systems with 98% success rate',
          href: '/builder',
          icon: Shield,
          badge: 'Premium'
        },
        {
          title: '50 Enhancement Types',
          description: 'Comprehensive AI-powered resume improvements',
          href: '/builder',
          icon: Brain,
          badge: 'New'
        },
        {
          title: 'LaTeX Export',
          description: 'Professional PDF generation with LaTeX formatting',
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
          className="absolute top-full left-0 mt-2 w-80 bg-dark-800/95 backdrop-blur-xl border border-cyber-blue/20 rounded-xl shadow-2xl glass-morph z-50"
        >
          <div className="p-6">
            {items.map((item, index) => (
              <Link
                key={index}
                href={item.href}
                className="block p-4 rounded-lg hover:bg-cyber-blue/10 transition-colors group"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-cyber-blue/20 to-cyber-purple/20 rounded-lg flex items-center justify-center border border-cyber-blue/30 group-hover:shadow-neon transition-all">
                    <item.icon className="w-5 h-5 text-cyber-blue" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold text-white font-tech group-hover:text-cyber-blue transition-colors">
                        {item.title}
                      </h3>
                      {item.badge && (
                        <span className={`px-2 py-1 text-xs rounded-full font-tech ${
                          item.badge === 'Popular' ? 'bg-cyber-green/20 text-cyber-green border border-cyber-green/30' :
                          item.badge === 'New' ? 'bg-cyber-purple/20 text-cyber-purple border border-cyber-purple/30' :
                          item.badge === 'Premium' ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/30' :
                          item.badge === 'Pro' ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/30' :
                          'bg-gray-600/20 text-gray-400 border border-gray-600/30'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 font-tech leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-cyber-blue transition-colors opacity-0 group-hover:opacity-100" />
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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-dark-900/95 backdrop-blur-xl border-b border-cyber-blue/20 shadow-2xl' 
          : 'bg-transparent'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <div className="text-3xl font-bold font-cyber text-cyber-blue group-hover:text-cyber-purple transition-colors">
              ResumeCraft
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item, index) => (
              <div key={index} className="relative">
                {item.dropdown ? (
                  <div
                    className="flex items-center space-x-2 cursor-pointer group"
                    onMouseEnter={() => setActiveDropdown(index)}
                    onMouseLeave={() => {
                      // Add delay before closing dropdown for better UX
                      setTimeout(() => setActiveDropdown(null), 200)
                    }}
                  >
                    <item.icon className="w-4 h-4 text-gray-400 group-hover:text-cyber-blue transition-colors" />
                    <span className="text-gray-300 group-hover:text-cyber-blue transition-colors font-tech">
                      {item.label}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-cyber-blue transition-colors" />
                    <DropdownMenu 
                      items={item.dropdown} 
                      isOpen={activeDropdown === index} 
                    />
                  </div>
                ) : (
                  <Link 
                    href={item.href}
                    className="flex items-center space-x-2 group"
                  >
                    <item.icon className="w-4 h-4 text-gray-400 group-hover:text-cyber-blue transition-colors" />
                    <span className="text-gray-300 group-hover:text-cyber-blue transition-colors font-tech">
                      {item.label}
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link href="/auth">
              <button className="cyber-button px-4 py-2 text-sm font-bold rounded-lg relative group">
                <User className="w-4 h-4 inline mr-2 group-hover:rotate-12 transition-transform" />
                Sign In
              </button>
            </Link>
            <Link href="/builder">
              <button className="cyber-button px-6 py-2 text-sm font-bold rounded-lg relative group bg-cyber-blue/20 border-cyber-blue text-cyber-blue">
                <Zap className="w-4 h-4 inline mr-2 group-hover:rotate-12 transition-transform" />
                Get Started
              </button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2 rounded-lg border border-cyber-blue/30 hover:bg-cyber-blue/10 transition-colors"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-cyber-blue" />
            ) : (
              <Menu className="w-6 h-6 text-cyber-blue" />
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
              className="lg:hidden border-t border-cyber-blue/20 bg-dark-900/95 backdrop-blur-xl"
            >
              <div className="py-6 space-y-4">
                {navItems.map((item, index) => (
                  <div key={index}>
                    {item.dropdown ? (
                      <div>
                        <div className="flex items-center justify-between px-4 py-2 text-gray-300 font-tech">
                          <span>{item.label}</span>
                          <ChevronDown className="w-4 h-4" />
                        </div>
                        <div className="pl-4 space-y-2">
                          {item.dropdown.map((dropdownItem, dropdownIndex) => (
                            <Link
                              key={dropdownIndex}
                              href={dropdownItem.href}
                              className="block px-4 py-2 text-sm text-gray-400 hover:text-cyber-blue transition-colors"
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
                        className="block px-4 py-2 text-gray-300 hover:text-cyber-blue transition-colors font-tech"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
                
                <div className="pt-4 border-t border-cyber-blue/20 space-y-2">
                  <Link href="/auth">
                    <button className="w-full cyber-button px-4 py-2 text-sm font-bold rounded-lg relative group">
                      <User className="w-4 h-4 inline mr-2" />
                      Sign In
                    </button>
                  </Link>
                  <Link href="/builder">
                    <button className="w-full cyber-button px-4 py-2 text-sm font-bold rounded-lg relative group bg-cyber-blue/20 border-cyber-blue text-cyber-blue">
                      <Zap className="w-4 h-4 inline mr-2" />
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