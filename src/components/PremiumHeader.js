'use client'

import { useState, useEffect } from 'react'
import { Crown, FileText, Sparkles, CreditCard, User, Menu, X, Code } from 'lucide-react'
import Button from '@/ui/Button'
import AuthModal from '@/components/AuthModal'
import UserDashboard from '@/components/UserDashboard'
import ResumeUpskillModal from '@/components/ResumeUpskillModal'
import CoverLetterModal from '@/components/CoverLetterModal'
import LaTeXResumeGenerator from '@/components/LaTeXResumeGenerator'
import { authManager } from '@/lib/auth'
import { CoverLetterGenerator } from '@/lib/cover-letter'
import { PremiumLatexTemplates } from '@/lib/premium-latex-templates'
import { loadSampleData, hasResumeData } from '@/lib/sample-data'
import { toast } from 'react-hot-toast'

export default function PremiumHeader() {
  const [user, setUser] = useState(null)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [isDashboardOpen, setIsDashboardOpen] = useState(false)
  const [isUpskillModalOpen, setIsUpskillModalOpen] = useState(false)
  const [isCoverLetterModalOpen, setIsCoverLetterModalOpen] = useState(false)
  const [isLatexGeneratorOpen, setIsLatexGeneratorOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Only run on client side
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    
    // Initialize auth manager after component mounts
    const initializeAuth = async () => {
      try {
        const currentUser = await authManager.initialize()
        setUser(currentUser)
      } catch (error) {
        console.error('Failed to initialize auth:', error)
      }
    }

    initializeAuth()
  }, [mounted])

  const handleSignIn = () => {
    // Redirect to the new auth page instead of opening modal
    window.location.href = '/auth'
    setIsMenuOpen(false)
  }

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser)
    setIsAuthModalOpen(false)
    toast.success('Welcome! You now have access to premium features.')
  }

  const handleSignOut = async () => {
    try {
      await authManager.signOut()
      setUser(null)
      setIsDashboardOpen(false)
      setIsMenuOpen(false)
      toast.success('Signed out successfully')
    } catch (error) {
      toast.error('Failed to sign out')
    }
  }

  const handlePremiumFeatureClick = (featureName) => {
    // 🚀 TESTING MODE - Allow access without authentication for MVP development
    const isDevelopment = process.env.NODE_ENV === 'development'
    
    if (!isDevelopment && !user) {
      toast.error('Please sign in to access premium features')
      window.location.href = '/auth'
      return
    }

    const isPremium = authManager.isPremiumUser()
    if (!isDevelopment && !isPremium) {
      toast.error('Upgrade to premium to access this feature')
      setIsDashboardOpen(true)
      return
    }

    // Handle specific feature actions
    switch (featureName) {
      case 'upskill':
        setIsUpskillModalOpen(true)
        break
      case 'cover-letter':
        // Check if user has resume data
        let coverLetterResumeData = localStorage.getItem('resumeData')
        if (!coverLetterResumeData) {
          // Load sample data for demo purposes
          const loaded = loadSampleData()
          if (loaded) {
            toast.success('Sample resume loaded for cover letter generation')
          } else {
            toast.error('Please create a resume first before generating a cover letter')
            return
          }
        }
        setIsCoverLetterModalOpen(true)
        break
      case 'latex-generator':
        // Check if user has resume data
        let resumeData = localStorage.getItem('resumeData')
        if (!resumeData) {
          // Load sample data for demo purposes
          const loaded = loadSampleData()
          if (loaded) {
            toast.success('Sample resume loaded for LaTeX generation')
          } else {
            toast.error('Please create a resume first before generating LaTeX version')
            return
          }
        }
        setIsLatexGeneratorOpen(true)
        break
      default:
        toast.success(`${featureName} feature accessed!`)
    }
    setIsMenuOpen(false)
  }

  const isPremium = mounted && user && authManager.isPremiumUser()

  // Don't render anything until mounted (prevents hydration mismatch)
  if (!mounted) {
    return null
  }

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Resume Builder India</h1>
                <p className="text-xs text-gray-500">Professional resumes made easy</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Premium Features */}
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('upskill')}
                  className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>AI Upskill</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('cover-letter')}
                  className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  <FileText className="w-4 h-4" />
                  <span>Cover Letter</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('latex-generator')}
                  className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  <Code className="w-4 h-4" />
                  <span>LaTeX Resume</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>
              </div>

              {/* User Actions */}
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 px-3 py-1 bg-gray-50 rounded-full">
                    <User className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-700">{user.full_name}</span>
                    {isPremium && <Crown className="w-4 h-4 text-yellow-500" />}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsDashboardOpen(true)}
                    className="flex items-center space-x-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignIn}
                  >
                    Sign In
                  </Button>

                  <Button
                    size="sm"
                    onClick={handleSignIn}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white flex items-center space-x-2"
                  >
                    <Crown className="w-4 h-4" />
                    <span>Get Premium</span>
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200">
              <div className="space-y-3">
                {/* Premium Features */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('upskill')}
                  className="w-full justify-start flex items-center space-x-2 text-purple-600"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>AI Resume Upskill</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('cover-letter')}
                  className="w-full justify-start flex items-center space-x-2 text-purple-600"
                >
                  <FileText className="w-4 h-4" />
                  <span>Cover Letter Generator</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('latex-generator')}
                  className="w-full justify-start flex items-center space-x-2 text-purple-600"
                >
                  <Code className="w-4 h-4" />
                  <span>LaTeX Resume Generator</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>

                <div className="border-t border-gray-200 pt-3">
                  {user ? (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg">
                        <User className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-gray-700">{user.full_name}</span>
                        {isPremium && <Crown className="w-4 h-4 text-yellow-500" />}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsDashboardOpen(true)
                          setIsMenuOpen(false)
                        }}
                        className="w-full justify-start flex items-center space-x-2"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSignOut}
                        className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        Sign Out
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSignIn}
                        className="w-full"
                      >
                        Sign In
                      </Button>

                      <Button
                        size="sm"
                        onClick={handleSignIn}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white flex items-center justify-center space-x-2"
                      >
                        <Crown className="w-4 h-4" />
                        <span>Get Premium</span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Feature Status Banner */}
      {user && !isPremium && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Crown className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-purple-800">
                    You have {user.credits_remaining || 0} free downloads remaining
                  </p>
                  <p className="text-xs text-purple-600">
                    Upgrade to premium for unlimited downloads and AI features
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => setIsDashboardOpen(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                Upgrade Now
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <UserDashboard
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
      />

      <ResumeUpskillModal
        isOpen={isUpskillModalOpen}
        onClose={() => setIsUpskillModalOpen(false)}
        onResumeUploaded={(enhancedData) => {
          // Update localStorage with enhanced resume data
          if (enhancedData) {
            try {
              localStorage.setItem('resumeData', JSON.stringify(enhancedData))
              toast.success('Enhanced resume data updated!')
            } catch (error) {
              console.error('Failed to save enhanced resume:', error)
            }
          }
        }}
      />

      {/* Cover Letter Modal */}
      <CoverLetterModal
        isOpen={isCoverLetterModalOpen}
        onClose={() => setIsCoverLetterModalOpen(false)}
        resumeData={(() => {
          try {
            const resumeData = localStorage.getItem('resumeData')
            return resumeData ? JSON.parse(resumeData) : {}
          } catch {
            return {}
          }
        })()}
      />

      {/* LaTeX Resume Generator Modal */}
      {isLatexGeneratorOpen && (
        <LaTeXResumeGenerator
          userData={(() => {
            try {
              const resumeData = localStorage.getItem('resumeData')
              return resumeData ? JSON.parse(resumeData) : {}
            } catch {
              return {}
            }
          })()}
          onClose={() => setIsLatexGeneratorOpen(false)}
        />
      )}
    </>
  )
}
