'use client'

import { useState, useEffect, useCallback } from 'react'
import { Crown, FileText, Sparkles, CreditCard, User, Menu, X, Code } from 'lucide-react'
import Button from '@/ui/Button'
import AuthModal from '@/components/AuthModal'
import UserDashboard from '@/components/UserDashboard'
import ResumeUpskillModal from '@/components/ResumeUpskillModal'
import CoverLetterModal from '@/components/CoverLetterModal'
import LaTeXResumeGenerator from '@/components/LaTeXResumeGenerator'
import { authManager } from '@/lib/auth'
import { loadSampleData, hasResumeData } from '@/lib/sample-data'
import { toast } from 'react-hot-toast'

export default function PremiumHeader() {
  // State management with proper initialization
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  
  // Modal states - centralized to prevent conflicts
  const [modals, setModals] = useState({
    auth: false,
    dashboard: false,
    upskill: false,
    coverLetter: false,
    latexGenerator: false
  })
  
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Hydration fix
  useEffect(() => {
    setMounted(true)
  }, [])

  // Initialize authentication with robust error handling
  useEffect(() => {
    if (!mounted) return
    
    const initializeAuth = async () => {
      setIsLoading(true)
      
      try {
        // Check for existing authentication
        let currentUser = null
        
        if (authManager?.getCurrentUser) {
          try {
            currentUser = await authManager.getCurrentUser()
          } catch (authError) {
            console.warn('Auth service not available, using MVP mode:', authError)
          }
        }
        
        // MVP fallback - Create mock user for testing
        if (!currentUser) {
          const mockUser = {
            id: 'mvp_user_' + Date.now(),
            email: 'mvp@resumebuilder.com',
            full_name: 'MVP Tester',
            user_type: 'premium',
            provider: 'mvp_testing',
            credits_remaining: 999,
            subscription_status: 'active',
            mvp_mode: true
          }
          
          setUser(mockUser)
          console.log('MVP: Mock user created for testing', mockUser)
        } else {
          setUser(currentUser)
          console.log('Real user authenticated:', currentUser)
        }
        
      } catch (error) {
        console.error('Auth initialization failed:', error)
        // Still provide MVP fallback
        setUser({
          id: 'fallback_user',
          email: 'fallback@test.com',
          full_name: 'Test User',
          user_type: 'free',
          credits_remaining: 3,
          mvp_mode: true
        })
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [mounted])

  // Helper function to manage modal states
  const openModal = useCallback((modalName) => {
    setModals(prev => ({
      ...prev,
      [modalName]: true
    }))
    setIsMenuOpen(false) // Close mobile menu when opening modal
  }, [])

  const closeModal = useCallback((modalName) => {
    setModals(prev => ({
      ...prev,
      [modalName]: false
    }))
  }, [])

  const closeAllModals = useCallback(() => {
    setModals({
      auth: false,
      dashboard: false,
      upskill: false,
      coverLetter: false,
      latexGenerator: false
    })
  }, [])

  // Authentication handlers
  const handleSignIn = useCallback(() => {
    // Redirect to the new auth page
    window.location.href = '/auth'
    setIsMenuOpen(false)
  }, [])

  const handleAuthSuccess = useCallback((authenticatedUser) => {
    setUser(authenticatedUser)
    closeModal('auth')
    toast.success('Welcome! You now have access to premium features.')
  }, [closeModal])

  const handleSignOut = useCallback(async () => {
    try {
      if (authManager?.signOut) {
        await authManager.signOut()
      }
      setUser(null)
      closeAllModals()
      setIsMenuOpen(false)
      toast.success('Signed out successfully')
    } catch (error) {
      console.error('Sign out failed:', error)
      toast.error('Failed to sign out')
    }
  }, [closeAllModals])

  // Premium feature access handler
  const handlePremiumFeatureClick = useCallback((featureName) => {
    // MVP BYPASS - Always allow access for testing!
    console.log(`MVP: Accessing ${featureName} feature`)
    
    // Handle specific feature actions
    switch (featureName) {
      case 'upskill':
        toast.success('🚀 AI Resume Upskill feature unlocked!')
        openModal('upskill')
        break
        
      case 'cover-letter':
        console.log('Opening Cover Letter Modal...')
        
        // Ensure sample data is loaded
        const loaded = loadSampleData()
        if (loaded) {
          toast.success('✨ Cover Letter Generator ready with sample data!')
        } else if (!hasResumeData()) {
          toast.info('💡 You can create a cover letter even without a resume. Fill in the job details to get started!')
        }
        
        openModal('coverLetter')
        break
        
      case 'latex-generator':
        // Always load sample data for MVP
        const resumeLoaded = loadSampleData()
        if (resumeLoaded) {
          toast.success('📄 LaTeX Generator ready with sample resume!')
        }
        openModal('latexGenerator')
        break
        
      default:
        toast.success(`🎉 ${featureName} feature accessed!`)
    }
  }, [openModal])

  // Get resume data for modals
  const getResumeData = useCallback(() => {
    try {
      const resumeData = localStorage.getItem('resumeData')
      return resumeData ? JSON.parse(resumeData) : {}
    } catch (error) {
      console.error('Error parsing resume data:', error)
      return {}
    }
  }, [])

  // Handle cover letter save
  const handleCoverLetterSave = useCallback((coverLetterData) => {
    try {
      console.log('Cover letter saved:', coverLetterData)
      
      // Save to localStorage
      const savedLetters = JSON.parse(localStorage.getItem('savedCoverLetters') || '[]')
      savedLetters.push({
        ...coverLetterData,
        id: Date.now().toString(),
        savedAt: new Date().toISOString()
      })
      localStorage.setItem('savedCoverLetters', JSON.stringify(savedLetters))
      
      toast.success('💾 Cover letter saved successfully!')
    } catch (error) {
      console.error('Error saving cover letter:', error)
      toast.error('Failed to save cover letter')
    }
  }, [])

  // Handle resume upload from upskill modal
  const handleResumeUploaded = useCallback((enhancedData) => {
    try {
      if (enhancedData) {
        localStorage.setItem('resumeData', JSON.stringify(enhancedData))
        toast.success('📄 Enhanced resume data updated!')
      }
    } catch (error) {
      console.error('Failed to save enhanced resume:', error)
      toast.error('Failed to save enhanced resume')
    }
  }, [])

  // Check if user is premium
  const isPremium = user?.user_type === 'premium' || user?.subscription_status === 'active' || user?.mvp_mode

  // Loading state
  if (!mounted || isLoading) {
    return (
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Resume Builder India</h1>
                <p className="text-xs text-gray-500">Loading...</p>
              </div>
            </div>
            <div className="animate-pulse bg-gray-200 h-8 w-24 rounded"></div>
          </div>
        </div>
      </header>
    )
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
                <p className="text-xs text-gray-500">
                  {user?.mvp_mode ? 'MVP Testing Mode' : 'Professional resumes made easy'}
                </p>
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
                  className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>AI Upskill</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('cover-letter')}
                  className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>Cover Letter</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('latex-generator')}
                  className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 transition-colors"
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
                    <span className="text-sm text-gray-700 max-w-32 truncate">
                      {user.full_name || 'User'}
                    </span>
                    {isPremium && <Crown className="w-4 h-4 text-yellow-500" />}
                    {user.mvp_mode && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">MVP</span>}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openModal('dashboard')}
                    className="flex items-center space-x-2 hover:bg-gray-50 transition-colors"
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
                    className="hover:bg-gray-50 transition-colors"
                  >
                    Sign In
                  </Button>

                  <Button
                    size="sm"
                    onClick={handleSignIn}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white flex items-center space-x-2 transition-all duration-300"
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
                className="hover:bg-gray-50 transition-colors"
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200 bg-white">
              <div className="space-y-3">
                {/* Premium Features */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('upskill')}
                  className="w-full justify-start flex items-center space-x-2 text-purple-600 hover:bg-purple-50 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>AI Resume Upskill</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500 ml-auto" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('cover-letter')}
                  className="w-full justify-start flex items-center space-x-2 text-purple-600 hover:bg-purple-50 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>Cover Letter Generator</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500 ml-auto" />}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePremiumFeatureClick('latex-generator')}
                  className="w-full justify-start flex items-center space-x-2 text-purple-600 hover:bg-purple-50 transition-colors"
                >
                  <Code className="w-4 h-4" />
                  <span>LaTeX Resume Generator</span>
                  {!isPremium && <Crown className="w-3 h-3 text-yellow-500 ml-auto" />}
                </Button>

                <div className="border-t border-gray-200 pt-3">
                  {user ? (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg">
                        <User className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-gray-700 flex-1 truncate">
                          {user.full_name || 'User'}
                        </span>
                        {isPremium && <Crown className="w-4 h-4 text-yellow-500" />}
                        {user.mvp_mode && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">MVP</span>}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openModal('dashboard')}
                        className="w-full justify-start flex items-center space-x-2 hover:bg-gray-50 transition-colors"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSignOut}
                        className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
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
                        className="w-full hover:bg-gray-50 transition-colors"
                      >
                        Sign In
                      </Button>

                      <Button
                        size="sm"
                        onClick={handleSignIn}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white flex items-center justify-center space-x-2 transition-all duration-300"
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
                onClick={() => openModal('dashboard')}
                className="bg-purple-600 hover:bg-purple-700 text-white transition-colors"
              >
                Upgrade Now
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals - Properly managed to prevent conflicts */}
      {modals.auth && (
        <AuthModal
          isOpen={modals.auth}
          onClose={() => closeModal('auth')}
          onSuccess={handleAuthSuccess}
        />
      )}

      {modals.dashboard && user && (
        <UserDashboard
          isOpen={modals.dashboard}
          onClose={() => closeModal('dashboard')}
        />
      )}

      {modals.upskill && (
        <ResumeUpskillModal
          isOpen={modals.upskill}
          onClose={() => closeModal('upskill')}
          onResumeUploaded={handleResumeUploaded}
        />
      )}

      {modals.coverLetter && (
        <CoverLetterModal
          isOpen={modals.coverLetter}
          onClose={() => {
            console.log('Closing Cover Letter Modal from PremiumHeader')
            closeModal('coverLetter')
          }}
          resumeData={getResumeData()}
          onSave={handleCoverLetterSave}
          userProfile={user}
        />
      )}

      {modals.latexGenerator && (
        <LaTeXResumeGenerator
          userData={getResumeData()}
          onClose={() => closeModal('latexGenerator')}
        />
      )}
    </>
  )
}