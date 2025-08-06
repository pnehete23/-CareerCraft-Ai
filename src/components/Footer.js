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
    <footer className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 border-t border-white/20 overflow-hidden">
      {/* Subtle pattern background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 1px)`,
          backgroundSize: '30px 30px'
        }} />
      </div>
      
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-pink-400 to-transparent" />
      
      {/* Floating particles - now dark for pink background */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1 h-1 bg-black/20 rounded-full animate-pulse"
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
              <div className="w-12 h-12 border-2 border-black/30 rounded-xl flex items-center justify-center relative overflow-hidden group bg-white/60 backdrop-blur-sm shadow-lg">
                <Cpu className="w-7 h-7 text-black z-10 group-hover:rotate-12 transition-transform" />
                <div className="absolute inset-0 bg-black/10 animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-br from-pink-200 to-rose-200 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <div>
                                 <h3 className="text-2xl font-black text-white">
                   <span>CareerCraftAI</span>
                 </h3>
                 <p className="text-sm text-white/70 font-semibold">INDIA</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-white/80 font-medium leading-relaxed max-w-md">
              Create stunning, ATS-optimized resumes with the power of Claude AI. 
              <span className="text-white"> Designed specifically for the Indian job market.</span>
            </p>

            {/* Features Showcase */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-white uppercase tracking-wider">
                <span 
                  className="neon-logo inline-block cursor-default mr-2" 
                  data-text="Core"
                >
                  Core
                </span>
                Features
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
                    <div className="p-2 rounded-lg bg-black/10 group-hover:bg-black/20 transition-colors border border-black/20">
                      <feature.icon className="w-5 h-5 text-black" />
                    </div>
                    <div>
                      <h5 className="font-semibold text-sm text-clean-black">
                        {feature.title}
                      </h5>
                      <p className="text-xs text-black/60">{feature.description}</p>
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
            <h3 className="text-xl font-bold text-white uppercase tracking-wider">
              <span 
                className="neon-logo inline-block cursor-default mr-2" 
                data-text="Quick"
              >
                Quick
              </span>
              Links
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
                    className="flex items-center space-x-2 p-3 rounded-lg bg-white/40 backdrop-blur-sm border border-black/20 hover:bg-white/60 hover:border-black/40 transition-all duration-300 group shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4 text-black group-hover:rotate-12 transition-transform" />
                    <span className="font-medium text-medium-black group-hover:text-strong-black transition-all text-sm">
                      {link.name}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Performance Stats */}
            <div className="mt-8 p-6 bg-white/50 backdrop-blur-sm rounded-xl border border-black/20 shadow-lg">
              <h4 className="text-lg font-bold text-strong-black mb-4 uppercase tracking-wider">
                Live Stats
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-black text-strong-black">95%</div>
                  <div className="text-xs text-black/60 font-semibold">Success Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-strong-black">15+</div>
                  <div className="text-xs text-black/60 font-semibold">Templates</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-strong-black">AI</div>
                  <div className="text-xs text-black/60 font-semibold">Powered</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-strong-black">∞</div>
                  <div className="text-xs text-black/60 font-semibold">Possibilities</div>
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
            <h3 className="text-xl font-bold text-white uppercase tracking-wider">
              <span 
                className="neon-logo inline-block cursor-default" 
                data-text="Connect"
              >
                Connect
              </span>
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
                  className="flex items-center space-x-3 p-4 bg-white/40 backdrop-blur-sm rounded-xl border border-black/20 hover:bg-white/60 hover:border-black/40 transition-all duration-300 group shadow-sm"
                >
                  <div className="p-2 rounded-lg bg-black/10 group-hover:bg-black/20 transition-colors border border-black/20">
                    <social.icon className="w-5 h-5 text-black" />
                  </div>
                  <span className="font-medium text-medium-black group-hover:text-strong-black transition-all text-sm">
                    {social.name}
                  </span>
                </motion.a>
              ))}
            </div>

            {/* Newsletter */}
            <div className="p-6 bg-white/50 backdrop-blur-sm rounded-xl border border-black/20 shadow-lg">
              <h4 className="text-lg font-bold text-strong-black mb-3 uppercase tracking-wider">
                Stay Updated
              </h4>
              <p className="text-sm text-black/70 font-medium mb-4">
                Get notified about new features and templates.
              </p>
              
              <div className="flex space-x-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 bg-white/60 border border-black/30 rounded-lg text-black placeholder-black/50 font-medium text-sm focus:outline-none focus:border-black/60 focus:bg-white/80 transition-all"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-black/10 border border-black/30 text-black rounded-lg font-medium text-sm hover:bg-black/20 hover:border-black/50 transition-all"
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
          className="mt-16 pt-8 border-t border-black/20"
        >
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            
            {/* Copyright */}
            <div className="flex items-center space-x-2 text-black/70 font-medium text-sm">
              <span className="text-medium-black">© 2024 CareerCraftAI India</span>
              <span className="text-pink-500">•</span>
              <span>Made with</span>
              <Heart className="w-4 h-4 text-red-500 animate-pulse" />
              <span>for Indian professionals</span>
            </div>

            {/* Technology Stack */}
            <div className="flex items-center space-x-4 text-xs text-black/60 font-medium">
              <span className="flex items-center space-x-1">
                <span>Powered by</span>
                <span className="text-strong-black font-semibold">Claude AI</span>
              </span>
              <span className="text-pink-500">•</span>
              <span className="flex items-center space-x-1">
                <span>Built with</span>
                <span className="text-strong-black font-semibold">Next.js</span>
              </span>
              <span className="text-pink-500">•</span>
              <span className="flex items-center space-x-1">
                <span>Styled with</span>
                <span className="text-strong-black font-semibold">Tailwind</span>
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom glow effect */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-96 h-1 bg-gradient-to-r from-transparent via-pink-400 to-transparent blur-sm" />
    </footer>
  )
}