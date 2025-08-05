'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  FileText, 
  Download, 
  Crown, 
  Star,
  Zap,
  Brain,
  Code,
  Sparkles,
  Target,
  Award,
  Rocket,
  Shield,
  X,
  Plus,
  Eye,
  Edit3,
  Trash2,
  Cpu
} from 'lucide-react'
import Button from '../ui/Button'

export default function UserDashboard({ isOpen, onClose, onOpenCoverLetter }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [user, setUser] = useState(null)
  const [resumes, setResumes] = useState([])
  const [coverLetters, setCoverLetters] = useState([])

  useEffect(() => {
    // Mock user data for MVP
    setUser({
      id: 'demo-user-123',
      name: 'Demo User',
      email: 'demo@resumecraft.ai',
      plan: 'pro',
      creditsUsed: 7,
      creditsLimit: 50,
      joinDate: '2024-01-15',
      avatar: null
    })

    // Mock resume data
    setResumes([
      {
        id: '1',
        title: 'Software Engineer Resume',
        createdAt: '2024-01-20',
        updatedAt: '2024-01-22',
        template: 'modern',
        status: 'completed'
      },
      {
        id: '2',
        title: 'Full Stack Developer Resume',
        createdAt: '2024-01-18',
        updatedAt: '2024-01-19',
        template: 'professional',
        status: 'draft'
      }
    ])

    // Mock cover letters
    setCoverLetters([
      {
        id: '1',
        title: 'Google Software Engineer Application',
        company: 'Google',
        position: 'Software Engineer',
        createdAt: '2024-01-21',
        status: 'completed'
      }
    ])
  }, [])

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Cpu },
    { id: 'resumes', label: 'My Resumes', icon: FileText },
    { id: 'cover-letters', label: 'Cover Letters', icon: Sparkles },
    { id: 'templates', label: 'Templates', icon: Star },
    { id: 'settings', label: 'Settings', icon: User }
  ]

  const quickActions = [
    {
      icon: Brain,
      title: 'AI Resume Builder',
      description: 'Create a new resume with AI assistance',
      action: 'create-resume',
      color: 'cyber-blue',
      gradient: 'from-cyber-blue to-cyber-cyan'
    },
    {
      icon: Code,
      title: 'LaTeX Resume Generator',
      description: 'Generate professional LaTeX resume',
      action: 'latex-generator',
      color: 'cyber-purple',
      gradient: 'from-cyber-purple to-cyber-pink'
    },
    {
      icon: Sparkles,
      title: 'Cover Letter Generator',
      description: 'Create personalized cover letters',
      action: 'cover-letter',
      color: 'cyber-cyan',
      gradient: 'from-cyber-cyan to-cyber-green'
    },
    {
      icon: Target,
      title: 'ATS Optimizer',
      description: 'Optimize for applicant tracking systems',
      action: 'ats-optimizer',
      color: 'cyber-green',
      gradient: 'from-cyber-green to-cyber-blue'
    }
  ]

  const handleQuickAction = (action) => {
    switch (action) {
      case 'create-resume':
        window.location.href = '/builder'
        break
      case 'latex-generator':
        // Trigger LaTeX generator modal
        console.log('Opening LaTeX Generator...')
        break
      case 'cover-letter':
        // Open cover letter modal
        if (onOpenCoverLetter) {
          onOpenCoverLetter()
        }
        break
      case 'ats-optimizer':
        console.log('Opening ATS Optimizer...')
        break
      default:
        break
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-dark-900/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-dark-800 rounded-2xl glow-border max-w-6xl w-full max-h-[90vh] overflow-hidden relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-cyber-blue/30">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyber-blue to-cyber-purple rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-cyber font-bold neon-text">
                  Dashboard
                </h2>
                <p className="text-gray-400 font-tech text-sm">
                  Welcome back, {user?.name}
                </p>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="!p-2"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex h-[calc(90vh-80px)]">
            {/* Sidebar */}
            <div className="w-64 border-r border-cyber-blue/30 p-6">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-tech text-sm transition-all ${
                      activeTab === tab.id
                        ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30'
                        : 'text-gray-400 hover:text-cyber-blue hover:bg-cyber-blue/10'
                    }`}
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </motion.button>
                ))}
              </nav>

              {/* User Info */}
              <div className="mt-8 p-4 glass-morph rounded-xl">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-cyber-purple to-cyber-pink rounded-full flex items-center justify-center mx-auto mb-3">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-cyber font-bold text-cyber-purple">
                    {user?.name}
                  </h3>
                  <p className="text-xs text-gray-400 font-tech mb-3">
                    {user?.email}
                  </p>
                  
                  <div className="flex items-center justify-center space-x-2 mb-3">
                    <Crown className="w-4 h-4 text-cyber-green" />
                    <span className="text-sm font-cyber text-cyber-green uppercase">
                      {user?.plan} Plan
                    </span>
                  </div>

                  {/* Usage Progress */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-tech">
                      <span className="text-gray-400">Credits Used</span>
                      <span className="text-cyber-blue">
                        {user?.creditsUsed}/{user?.creditsLimit}
                      </span>
                    </div>
                    <div className="w-full bg-dark-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-cyber-blue to-cyber-purple h-2 rounded-full"
                        style={{ width: `${(user?.creditsUsed / user?.creditsLimit) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Quick Actions */}
                  <div>
                    <h3 className="text-2xl font-cyber font-bold neon-text-cyan mb-6 uppercase tracking-wider">
                      Quick Actions
                    </h3>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      {quickActions.map((action, index) => (
                        <motion.div
                          key={action.action}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                          className="group cursor-pointer"
                          onClick={() => handleQuickAction(action.action)}
                        >
                          <div className="feature-card p-6 rounded-xl hover:scale-105 transition-all duration-300">
                            <div className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-5 group-hover:opacity-10 transition-opacity duration-300 rounded-xl`} />
                            
                            <div className="flex items-start space-x-4 relative z-10">
                              <div className={`p-3 rounded-lg bg-${action.color}/20 group-hover:bg-${action.color}/30 transition-colors`}>
                                <action.icon className={`w-6 h-6 text-${action.color}`} />
                              </div>
                              
                              <div className="flex-1">
                                <h4 className={`font-cyber font-bold text-${action.color} mb-2`}>
                                  {action.title}
                                </h4>
                                <p className="text-gray-400 font-display text-sm leading-relaxed">
                                  {action.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div>
                    <h3 className="text-xl font-cyber font-bold text-cyber-purple mb-6 uppercase tracking-wider">
                      Recent Activity
                    </h3>
                    
                    <div className="space-y-4">
                      {[
                        { action: 'Created resume', item: 'Software Engineer Resume', time: '2 hours ago', icon: FileText },
                        { action: 'Generated cover letter', item: 'Google Application', time: '1 day ago', icon: Sparkles },
                        { action: 'Downloaded PDF', item: 'Full Stack Developer Resume', time: '3 days ago', icon: Download }
                      ].map((activity, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                          className="flex items-center space-x-4 p-4 glass-morph rounded-lg"
                        >
                          <div className="p-2 bg-cyber-blue/20 rounded-lg">
                            <activity.icon className="w-5 h-5 text-cyber-blue" />
                          </div>
                          <div className="flex-1">
                            <p className="font-tech text-gray-300">
                              <span className="text-cyber-blue">{activity.action}</span> {activity.item}
                            </p>
                            <p className="text-xs text-gray-500 font-tech">{activity.time}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'resumes' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-cyber font-bold neon-text-cyan uppercase tracking-wider">
                      My Resumes
                    </h3>
                    <Button 
                      variant="primary" 
                      onClick={() => handleQuickAction('create-resume')}
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      New Resume
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resumes.map((resume, index) => (
                      <motion.div
                        key={resume.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="glass-morph p-6 rounded-xl glow-border group hover:scale-105 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="p-3 bg-cyber-blue/20 rounded-lg">
                            <FileText className="w-6 h-6 text-cyber-blue" />
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-tech ${
                            resume.status === 'completed' 
                              ? 'bg-cyber-green/20 text-cyber-green border border-cyber-green/30'
                              : 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/30'
                          }`}>
                            {resume.status}
                          </div>
                        </div>

                        <h4 className="font-cyber font-bold text-cyber-blue mb-2">
                          {resume.title}
                        </h4>
                        <p className="text-gray-400 font-tech text-sm mb-4">
                          Updated {resume.updatedAt}
                        </p>

                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" className="flex-1">
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'cover-letters' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-cyber font-bold neon-text-purple uppercase tracking-wider">
                      Cover Letters
                    </h3>
                    <Button 
                      variant="secondary" 
                      onClick={() => handleQuickAction('cover-letter')}
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      New Cover Letter
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {coverLetters.map((letter, index) => (
                      <motion.div
                        key={letter.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="glass-morph p-6 rounded-xl glow-border"
                      >
                        <div className="flex items-start space-x-4">
                          <div className="p-3 bg-cyber-purple/20 rounded-lg">
                            <Sparkles className="w-6 h-6 text-cyber-purple" />
                          </div>
                          
                          <div className="flex-1">
                            <h4 className="font-cyber font-bold text-cyber-purple mb-2">
                              {letter.title}
                            </h4>
                            <p className="text-gray-400 font-tech text-sm mb-1">
                              {letter.company} - {letter.position}
                            </p>
                            <p className="text-gray-500 font-tech text-xs mb-4">
                              Created {letter.createdAt}
                            </p>

                            <div className="flex space-x-2">
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4 mr-2" />
                                View
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Download className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Other tabs content would go here */}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}