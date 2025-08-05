'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Github, 
  Twitter, 
  Linkedin, 
  Mail,
  Heart,
  Cpu,
  Shield,
  Zap,
  Rocket,
  ExternalLink
} from 'lucide-react'

export default function Footer() {
  const [particles, setParticles] = useState([])
  
  useEffect(() => {
    // Generate particles on client side only
    const newParticles = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      animationDelay: Math.random() * 8,
      animationDuration: 8 + Math.random() * 4
    }))
    setParticles(newParticles)
  }, [])

  const essentialLinks = [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'Help & Support', href: '/support' }
  ]

  const socialLinks = [
    { 
      name: 'GitHub', 
      href: 'https://github.com/resumecraft', 
      icon: Github,
      color: 'cyber-blue'
    },
    { 
      name: 'Twitter', 
      href: 'https://twitter.com/resumecraft', 
      icon: Twitter,
      color: 'cyber-cyan'
    },
    { 
      name: 'LinkedIn', 
      href: 'https://linkedin.com/company/resumecraft', 
      icon: Linkedin,
      color: 'cyber-purple'
    },
    { 
      name: 'Email', 
      href: 'mailto:contact@resumecraft.ai', 
      icon: Mail,
      color: 'cyber-green'
    }
  ]

  const features = [
    { 
      icon: Cpu, 
      title: 'AI-Powered Generation',
      description: 'Claude AI creates professional resumes',
      color: 'cyber-blue'
    },
    { 
      icon: Shield, 
      title: 'ATS Optimization',
      description: 'Beat applicant tracking systems',
      color: 'cyber-purple'
    },
    { 
      icon: Rocket, 
      title: 'LaTeX Export',
      description: 'Professional PDF generation',
      color: 'cyber-cyan'
    }
  ]

  return (
    <footer className="relative bg-dark-900 border-t border-cyber-blue/30 overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      
      {/* Scanning line at top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />
      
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

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          
          {/* Brand Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 border border-cyber-blue rounded-xl flex items-center justify-center relative overflow-hidden group bg-dark-800/60 backdrop-blur-sm">
                <Cpu className="w-7 h-7 text-white z-10 group-hover:rotate-12 transition-transform" />
                <div className="absolute inset-0 bg-cyber-blue/20 animate-pulse" />
                <div className="absolute inset-0 holographic opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <div>
                <h3 className="text-2xl font-cyber font-bold">
                  <span className="neon-text">Resume</span>
                  <span className="neon-text-purple">Craft</span>
                </h3>
                <p className="text-sm text-gray-400 font-tech">INDIA</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-300 font-display leading-relaxed max-w-md">
              Create stunning, ATS-optimized resumes with the power of Claude AI. 
              <span className="text-cyber-cyan"> Designed specifically for the Indian job market.</span>
            </p>

            {/* Features Showcase */}
            <div className="space-y-4">
              <h4 className="text-lg font-cyber text-cyber-blue uppercase tracking-wider">
                Core Features
              </h4>
              <div className="space-y-3">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="flex items-center space-x-3 group"
                  >
                    <div className={`p-2 rounded-lg bg-${feature.color}/20 group-hover:bg-${feature.color}/30 transition-colors`}>
                      <feature.icon className={`w-5 h-5 text-${feature.color}`} />
                    </div>
                    <div>
                      <h5 className={`font-tech text-sm text-${feature.color} font-semibold`}>
                        {feature.title}
                      </h5>
                      <p className="text-xs text-gray-400">{feature.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-cyber font-bold neon-text-cyan uppercase tracking-wider">
              Quick Links
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              {essentialLinks.map((link, index) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className="flex items-center space-x-2 p-3 rounded-lg glass-morph hover:glow-border transition-all duration-300 group"
                  >
                    <ExternalLink className="w-4 h-4 text-cyber-blue group-hover:rotate-12 transition-transform" />
                    <span className="font-tech text-gray-300 group-hover:text-cyber-blue transition-colors text-sm">
                      {link.name}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Performance Stats */}
            <div className="mt-8 p-6 glass-morph rounded-xl glow-border">
              <h4 className="text-lg font-cyber text-cyber-purple mb-4 uppercase tracking-wider">
                Live Stats
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-cyber font-bold neon-text">95%</div>
                  <div className="text-xs text-gray-400 font-tech">Success Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-cyber font-bold neon-text-purple">15+</div>
                  <div className="text-xs text-gray-400 font-tech">Templates</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-cyber font-bold neon-text-cyan">AI</div>
                  <div className="text-xs text-gray-400 font-tech">Powered</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-cyber font-bold text-cyber-green">∞</div>
                  <div className="text-xs text-gray-400 font-tech">Possibilities</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Connect Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-cyber font-bold neon-text-purple uppercase tracking-wider">
              Connect
            </h3>

            {/* Social Links */}
            <div className="grid grid-cols-2 gap-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex items-center space-x-3 p-4 glass-morph rounded-xl hover:glow-border transition-all duration-300 group"
                >
                  <div className={`p-2 rounded-lg bg-${social.color}/20 group-hover:bg-${social.color}/30 transition-colors`}>
                    <social.icon className={`w-5 h-5 text-${social.color}`} />
                  </div>
                  <span className="font-tech text-gray-300 group-hover:text-white transition-colors text-sm">
                    {social.name}
                  </span>
                </motion.a>
              ))}
            </div>

            {/* Newsletter */}
            <div className="p-6 glass-morph rounded-xl glow-border">
              <h4 className="text-lg font-cyber text-cyber-green mb-3 uppercase tracking-wider">
                Stay Updated
              </h4>
              <p className="text-sm text-gray-300 font-display mb-4">
                Get notified about new features and templates.
              </p>
              
              <div className="flex space-x-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 bg-dark-800/80 border border-cyber-green/30 rounded-lg text-white placeholder-gray-400 font-tech text-sm focus:outline-none focus:border-cyber-green focus:shadow-neon transition-all"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-gradient-to-r from-cyber-green/20 to-cyber-cyan/20 border border-cyber-green text-cyber-green rounded-lg font-tech text-sm hover:shadow-neon transition-all"
                >
                  <Zap className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 pt-8 border-t border-cyber-blue/30"
        >
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            
            {/* Copyright */}
            <div className="flex items-center space-x-2 text-gray-400 font-tech text-sm">
              <span>© 2024 ResumeCraft India</span>
              <span className="text-cyber-pink">•</span>
              <span>Made with</span>
              <Heart className="w-4 h-4 text-red-500 animate-pulse" />
              <span>for Indian professionals</span>
            </div>

            {/* Technology Stack */}
            <div className="flex items-center space-x-4 text-xs text-gray-500 font-tech">
              <span className="flex items-center space-x-1">
                <span>Powered by</span>
                <span className="text-cyber-blue font-semibold">Claude AI</span>
              </span>
              <span className="text-cyber-purple">•</span>
              <span className="flex items-center space-x-1">
                <span>Built with</span>
                <span className="text-cyber-cyan font-semibold">Next.js</span>
              </span>
              <span className="text-cyber-purple">•</span>
              <span className="flex items-center space-x-1">
                <span>Styled with</span>
                <span className="text-cyber-green font-semibold">Tailwind</span>
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom glow effect */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-96 h-1 bg-gradient-to-r from-transparent via-cyber-blue to-transparent blur-sm" />
    </footer>
  )
}