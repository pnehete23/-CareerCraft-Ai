'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Menu, 
  X, 
  Crown, 
  Star, 
  Zap, 
  FileText, 
  Brain, 
  Settings, 
  User, 
  LogOut,
  Home,
  Sparkles
} from 'lucide-react'

export default function PremiumHeader({ user }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navItems = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: Home
    },
    {
      label: 'Resume Builder',
      href: '/builder',
      icon: FileText,
      badge: 'Premium'
    },
    {
      label: 'Cover Letter',
      href: '/cover-letter',
      icon: Brain,
      badge: 'AI'
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: Settings
    }
  ]

  return (
    <motion.header 
      className="bg-dark-900/95 backdrop-blur-xl border-b border-cyber-blue/20 shadow-2xl"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <div className="text-3xl font-bold font-cyber">
              <span className="neon-text">Resume</span>
              <span className="neon-text-purple">Craft</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item, index) => (
              <Link 
                key={index}
                href={item.href}
                className="flex items-center space-x-2 group"
              >
                <item.icon className="w-4 h-4 text-gray-400 group-hover:text-cyber-blue transition-colors" />
                <span className="text-gray-300 group-hover:text-cyber-blue transition-colors font-tech">
                  {item.label}
                </span>
                {item.badge && (
                  <span className={`px-2 py-1 text-xs rounded-full font-tech ${
                    item.badge === 'Premium' ? 'bg-cyber-purple/20 text-cyber-purple border border-cyber-purple/30' :
                    item.badge === 'AI' ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30' :
                    'bg-gray-600/20 text-gray-400 border border-gray-600/30'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* User Menu */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Premium Badge */}
            <div className="flex items-center px-4 py-2 bg-gradient-to-r from-cyber-purple/20 to-cyber-blue/20 border border-cyber-purple/30 rounded-full">
              <Crown className="w-4 h-4 text-cyber-purple mr-2" />
              <span className="text-cyber-purple font-tech text-sm font-bold">Premium</span>
            </div>

            {/* User Avatar */}
            <div className="flex items-center space-x-3 px-4 py-2 bg-dark-800/60 border border-cyber-blue/30 rounded-full">
              <div className="w-8 h-8 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="text-sm">
                <div className="text-white font-tech font-semibold">{user?.fullName || 'Premium User'}</div>
                <div className="text-gray-400 font-tech text-xs">{user?.email || 'premium@user.com'}</div>
              </div>
            </div>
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
                <Link
                  key={index}
                  href={item.href}
                  className="flex items-center space-x-3 px-4 py-2 text-gray-300 hover:text-cyber-blue transition-colors font-tech"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`px-2 py-1 text-xs rounded-full font-tech ${
                      item.badge === 'Premium' ? 'bg-cyber-purple/20 text-cyber-purple border border-cyber-purple/30' :
                      item.badge === 'AI' ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30' :
                      'bg-gray-600/20 text-gray-400 border border-gray-600/30'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
              
              <div className="pt-4 border-t border-cyber-blue/20 px-4">
                <div className="flex items-center space-x-3 py-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-cyber-blue to-cyber-purple rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-sm">
                    <div className="text-white font-tech font-semibold">{user?.fullName || 'Premium User'}</div>
                    <div className="text-gray-400 font-tech text-xs">{user?.email || 'premium@user.com'}</div>
                  </div>
                  <div className="flex items-center px-3 py-1 bg-gradient-to-r from-cyber-purple/20 to-cyber-blue/20 border border-cyber-purple/30 rounded-full">
                    <Crown className="w-3 h-3 text-cyber-purple mr-1" />
                    <span className="text-cyber-purple font-tech text-xs font-bold">Premium</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.header>
  )
}