'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  Menu, 
  X, 
  FileText,
  Crown
} from 'lucide-react'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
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
      label: 'Demo',
      href: '/demo',
      icon: FileText
    },
    {
      label: 'Pricing',
      href: '#pricing',
      icon: Crown
    }
  ]



  return (
    <motion.header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-black/90 backdrop-blur-sm border-pink-500/20' 
          : 'bg-black/80 backdrop-blur-sm border-pink-500/10'
      } border-b`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Clean black header - no aurora effects */}
      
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
              <Link 
                key={index}
                href={item.href}
                className="text-pink-400 hover:text-pink-300 transition-colors text-sm font-medium"
                scroll={item.href.startsWith('#') ? true : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link href="/auth">
              <button className="text-pink-400 hover:text-pink-300 text-sm font-medium transition-colors">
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
                  <Link
                    key={index}
                    href={item.href}
                    className="block px-4 py-2 text-gray-700 hover:text-pink-600 transition-colors font-medium text-sm"
                    onClick={() => setIsMenuOpen(false)}
                    scroll={item.href.startsWith('#') ? true : undefined}
                  >
                    {item.label}
                  </Link>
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