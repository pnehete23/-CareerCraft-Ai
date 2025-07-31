'use client'

import { useState, useEffect, useCallback } from 'react'
import { Crown, CreditCard, Download, FileText, TrendingUp, Settings, LogOut, User, Sparkles, Calendar, Award, AlertCircle, CheckCircle } from 'lucide-react'
import Button from '@/ui/Button'
import { authManager } from '@/lib/auth'
import { subscriptionManager } from '@/lib/subscription'
import { toast } from 'react-hot-toast'

export default function UserDashboard({ isOpen, onClose }) {
  // State management with proper initialization
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [isLoading, setIsLoading] = useState(false)
  const [userStats, setUserStats] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [subscription, setSubscription] = useState(null)
  const [error, setError] = useState(null)

  // Fix hydration issues
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen && mounted) {
      loadDashboardData()
    }
  }, [isOpen, mounted])

  const loadDashboardData = useCallback(async () => {
    if (isLoading) return
    
    setIsLoading(true)
    setError(null)
    
    try {
      // Ensure authManager is properly initialized
      if (!authManager) {
        throw new Error('Authentication system not initialized')
      }

      // Get or create user session
      let user = authManager.currentUser
      
      if (!user) {
        // Try to get user from session/localStorage
        try {
          user = await authManager.getCurrentUser()
        } catch (authError) {
          console.warn('Auth error, using dev mode:', authError)
          // Development mode fallback
          user = {
            id: 'dev_user_123',
            email: 'developer@example.com',
            full_name: 'Development User',
            created_at: new Date().toISOString(),
            credits_remaining: 3,
            dev_mode: true
          }
          authManager.currentUser = user
        }
      }

      if (!user) {
        throw new Error('No user session found')
      }

      // Load analytics with error handling
      let analyticsData = []
      try {
        if (user.dev_mode) {
          // Mock analytics for development
          analyticsData = generateMockAnalytics()
        } else {
          analyticsData = await authManager.getUserAnalytics(user.id)
        }
      } catch (analyticsError) {
        console.warn('Analytics loading failed, using fallback:', analyticsError)
        analyticsData = generateMockAnalytics()
      }

      setAnalytics(analyticsData)

      // Load subscription with error handling
      let subscriptionData = null
      try {
        if (user.dev_mode) {
          subscriptionData = generateMockSubscription()
        } else {
          subscriptionData = await subscriptionManager.getUserSubscription(user.id)
        }
      } catch (subError) {
        console.warn('Subscription loading failed:', subError)
        subscriptionData = null
      }

      setSubscription(subscriptionData)

      // Calculate user stats
      const stats = calculateUserStats(analyticsData)
      setUserStats(stats)

    } catch (error) {
      console.error('Dashboard loading error:', error)
      setError(error.message)
      toast.error('Failed to load dashboard data')
      
      // Fallback to basic mock data
      setAnalytics(generateMockAnalytics())
      setUserStats({ resumesCreated: 0, pdfsDownloaded: 0, coverLettersCreated: 0, resumesUpskilled: 0, totalActions: 0 })
      setSubscription(null)
    } finally {
      setIsLoading(false)
    }
  }, [isLoading])

  const generateMockAnalytics = () => [
    {
      id: 1,
      action: 'resume_created',
      metadata: { template: 'modern' },
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 2,
      action: 'pdf_downloaded',
      metadata: { format: 'a4' },
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 3,
      action: 'cover_letter_created',
      metadata: { jobTitle: 'Software Engineer', company: 'TCS' },
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 4,
      action: 'resume_enhancement',
      metadata: { improvementScore: 75 },
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    }
  ]

  const generateMockSubscription = () => ({
    id: 'sub_mock_123',
    plan_type: 'monthly',
    amount: 499,
    status: 'active',
    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    razorpay_subscription_id: 'sub_mock_123'
  })

  const calculateUserStats = useCallback((analyticsData) => {
    if (!analyticsData || !Array.isArray(analyticsData)) {
      return {
        resumesCreated: 0,
        pdfsDownloaded: 0,
        coverLettersCreated: 0,
        resumesUpskilled: 0,
        totalActions: 0
      }
    }

    return {
      resumesCreated: analyticsData.filter(item => item.action === 'resume_created').length,
      pdfsDownloaded: analyticsData.filter(item => item.action === 'pdf_downloaded').length,
      coverLettersCreated: analyticsData.filter(item => item.action === 'cover_letter_created').length,
      resumesUpskilled: analyticsData.filter(item => item.action === 'resume_enhancement').length,
      totalActions: analyticsData.length
    }
  }, [])

  const handleSignOut = async () => {
    try {
      setIsLoading(true)
      await authManager.signOut()
      toast.success('Signed out successfully')
      onClose()
    } catch (error) {
      console.error('Sign out error:', error)
      toast.error('Failed to sign out')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpgrade = useCallback(() => {
    setActiveTab('subscription')
  }, [])

  const handleCancelSubscription = async () => {
    if (!subscription) return

    const confirmed = window.confirm(
      'Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.'
    )
    
    if (!confirmed) return

    setIsLoading(true)
    try {
      const result = await subscriptionManager.cancelSubscription(subscription.razorpay_subscription_id)
      if (result?.success) {
        toast.success('Subscription cancelled successfully')
        await loadDashboardData()
      } else {
        throw new Error(result?.error || 'Failed to cancel subscription')
      }
    } catch (error) {
      console.error('Cancel subscription error:', error)
      toast.error(error.message || 'Failed to cancel subscription')
    } finally {
      setIsLoading(false)
    }
  }

  const getActivityDescription = useCallback((action, metadata = {}) => {
    const descriptions = {
      'resume_created': `Created resume${metadata.template ? ` (${metadata.template} template)` : ''}`,
      'pdf_downloaded': `Downloaded resume PDF${metadata.format ? ` (${metadata.format})` : ''}`,
      'cover_letter_created': `Generated cover letter${metadata.jobTitle ? ` for ${metadata.jobTitle}` : ''}`,
      'resume_upload': 'Uploaded resume for upskilling',
      'resume_analysis': 'Analyzed resume for improvements',
      'resume_enhancement': `Enhanced resume with AI${metadata.improvementScore ? ` (${metadata.improvementScore}% improvement)` : ''}`,
      'user_signin': 'Signed in to account',
      'user_signup': 'Created account'
    }
    return descriptions[action] || 'Performed action'
  }, [])

  // Early returns for loading states
  if (!mounted) return null
  if (!isOpen) return null

  // Get user with fallback
  const user = authManager?.currentUser || {
    id: 'guest',
    email: 'guest@example.com',
    full_name: 'Guest User',
    created_at: new Date().toISOString(),
    credits_remaining: 0
  }

  const isPremium = subscription && subscription.status === 'active'

  const tabs = [
    { id: 'overview', name: 'Overview', icon: TrendingUp },
    { id: 'subscription', name: 'Subscription', icon: Crown },
    { id: 'usage', name: 'Usage Analytics', icon: FileText },
    { id: 'settings', name: 'Settings', icon: Settings }
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className={`px-6 py-4 ${
          isPremium 
            ? 'bg-gradient-to-r from-purple-600 to-pink-600' 
            : 'bg-gradient-to-r from-blue-600 to-indigo-600'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-2 rounded-full">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                  <span>Welcome back, {user.full_name || 'User'}</span>
                  {isPremium && <Crown className="w-5 h-5 text-yellow-300" />}
                </h2>
                <p className="text-blue-100">
                  {isPremium ? 'Premium Member' : 'Free Account'} • {user.email}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-light transition-colors"
              disabled={isLoading}
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-100px)]">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 border-r overflow-y-auto">
            <div className="p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      disabled={isLoading}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-100'
                      } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.name}</span>
                    </button>
                  )
                })}
              </nav>

              <div className="mt-8 pt-4 border-t">
                <button
                  onClick={handleSignOut}
                  disabled={isLoading}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left text-red-600 hover:bg-red-50 transition-colors ${
                    isLoading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <LogOut className="w-5 h-5" />
                  <span>{isLoading ? 'Signing out...' : 'Sign Out'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              {/* Error State */}
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <h4 className="font-medium text-red-800">Dashboard Error</h4>
                  </div>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                  <Button
                    onClick={loadDashboardData}
                    className="mt-3 bg-red-600 hover:bg-red-700 text-white text-sm"
                    disabled={isLoading}
                  >
                    Retry
                  </Button>
                </div>
              )}

              {/* Loading State */}
              {isLoading && !userStats && (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center space-y-3">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-gray-600">Loading dashboard...</p>
                  </div>
                </div>
              )}

              {/* Overview Tab */}
              {activeTab === 'overview' && userStats && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Dashboard Overview</h3>
                    <p className="text-gray-600">Track your resume building progress and achievements</p>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-600 text-sm font-medium">Resumes Created</p>
                          <p className="text-2xl font-bold text-blue-800">
                            {userStats.resumesCreated}
                          </p>
                        </div>
                        <FileText className="w-8 h-8 text-blue-500" />
                      </div>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-600 text-sm font-medium">PDFs Downloaded</p>
                          <p className="text-2xl font-bold text-green-800">
                            {userStats.pdfsDownloaded}
                          </p>
                        </div>
                        <Download className="w-8 h-8 text-green-500" />
                      </div>
                    </div>

                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-600 text-sm font-medium">Cover Letters</p>
                          <p className="text-2xl font-bold text-purple-800">
                            {userStats.coverLettersCreated}
                          </p>
                        </div>
                        <FileText className="w-8 h-8 text-purple-500" />
                      </div>
                    </div>

                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-orange-600 text-sm font-medium">Resumes Upskilled</p>
                          <p className="text-2xl font-bold text-orange-800">
                            {userStats.resumesUpskilled}
                          </p>
                        </div>
                        <Sparkles className="w-8 h-8 text-orange-500" />
                      </div>
                    </div>
                  </div>

                  {/* Account Status */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Account Status</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Account Type</span>
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            isPremium 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {isPremium ? 'Premium' : 'Free'}
                          </span>
                          {isPremium && <Crown className="w-4 h-4 text-yellow-500" />}
                        </div>
                      </div>

                      {!isPremium && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">PDF Downloads Remaining</span>
                          <span className="font-medium text-gray-800">
                            {user.credits_remaining || 0} / 3
                          </span>
                        </div>
                      )}

                      {subscription && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Subscription Expires</span>
                          <span className="font-medium text-gray-800">
                            {new Date(subscription.expires_at).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {!isPremium && (
                      <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="font-semibold text-purple-800">Upgrade to Premium</h5>
                            <p className="text-sm text-purple-600">
                              Unlock unlimited downloads, advanced templates, and AI features
                            </p>
                          </div>
                          <Button
                            onClick={handleUpgrade}
                            disabled={isLoading}
                            className="bg-purple-600 hover:bg-purple-700 text-white flex items-center space-x-2"
                          >
                            <Crown className="w-4 h-4" />
                            <span>Upgrade</span>
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Subscription Tab */}
              {activeTab === 'subscription' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Subscription Management</h3>
                    <p className="text-gray-600">Manage your premium subscription and billing</p>
                  </div>

                  {isPremium && subscription ? (
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                          <div className="bg-purple-100 p-2 rounded-full">
                            <Crown className="w-6 h-6 text-purple-600" />
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-purple-800">Premium Active</h4>
                            <p className="text-purple-600">You have full access to all features</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-purple-600">Next billing</p>
                          <p className="font-semibold text-purple-800">
                            {new Date(subscription.expires_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="bg-white bg-opacity-60 rounded-lg p-4">
                          <div className="text-center">
                            <p className="text-purple-600 text-sm">Plan Type</p>
                            <p className="font-semibold text-purple-800 capitalize">
                              {subscription.plan_type}
                            </p>
                          </div>
                        </div>
                        <div className="bg-white bg-opacity-60 rounded-lg p-4">
                          <div className="text-center">
                            <p className="text-purple-600 text-sm">Amount</p>
                            <p className="font-semibold text-purple-800">
                              ₹{subscription.amount}
                            </p>
                          </div>
                        </div>
                        <div className="bg-white bg-opacity-60 rounded-lg p-4">
                          <div className="text-center">
                            <p className="text-purple-600 text-sm">Status</p>
                            <p className="font-semibold text-green-700 capitalize">
                              {subscription.status}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          onClick={handleCancelSubscription}
                          variant="outline"
                          className="border-red-300 text-red-600 hover:bg-red-50"
                          disabled={isLoading}
                        >
                          {isLoading ? 'Processing...' : 'Cancel Subscription'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Pricing Plans */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Monthly Plan */}
                        <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-purple-300 transition-colors">
                          <div className="text-center space-y-4">
                            <div>
                              <h4 className="text-xl font-bold text-gray-800">Monthly Premium</h4>
                              <p className="text-gray-600">Perfect for immediate needs</p>
                            </div>
                            <div className="text-center">
                              <span className="text-4xl font-bold text-purple-600">₹499</span>
                              <span className="text-gray-500">/month</span>
                            </div>
                            <ul className="space-y-2 text-sm text-gray-600">
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Unlimited PDF downloads</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Advanced LaTeX templates</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>AI content generation</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Cover letter creation</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Resume upskilling</span>
                              </li>
                            </ul>
                            <Button 
                              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                              disabled={isLoading}
                            >
                              Subscribe Monthly
                            </Button>
                          </div>
                        </div>

                        {/* Yearly Plan */}
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-xl p-6 relative">
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <span className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                              2 Months Free!
                            </span>
                          </div>
                          <div className="text-center space-y-4">
                            <div>
                              <h4 className="text-xl font-bold text-purple-800">Yearly Premium</h4>
                              <p className="text-purple-600">Best value for serious professionals</p>
                            </div>
                            <div className="text-center">
                              <span className="text-4xl font-bold text-purple-600">₹4,999</span>
                              <span className="text-purple-500">/year</span>
                              <p className="text-sm text-purple-600">
                                <span className="line-through">₹5,988</span> Save ₹989!
                              </p>
                            </div>
                            <ul className="space-y-2 text-sm text-purple-700">
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>All Monthly Premium features</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Advanced AI suggestions</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Custom template creation</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Bulk resume generation</span>
                              </li>
                              <li className="flex items-center space-x-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Priority support</span>
                              </li>
                            </ul>
                            <Button 
                              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                              disabled={isLoading}
                            >
                              Subscribe Yearly
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Usage Analytics Tab */}
              {activeTab === 'usage' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Usage Analytics</h3>
                    <p className="text-gray-600">Detailed insights into your resume building activity</p>
                  </div>

                  {analytics && analytics.length > 0 ? (
                    <div className="space-y-6">
                      {/* Activity Timeline */}
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h4>
                        <div className="space-y-4">
                          {analytics.slice(0, 10).map((activity, index) => (
                            <div key={activity.id || index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full">
                                <FileText className="w-5 h-5 text-blue-600" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-gray-800">
                                  {getActivityDescription(activity.action, activity.metadata)}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {new Date(activity.timestamp).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h4 className="text-lg font-medium text-gray-600 mb-2">No Analytics Data</h4>
                      <p className="text-gray-500">Start using the resume builder to see your analytics</p>
                    </div>
                  )}
                </div>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Account Settings</h3>
                    <p className="text-gray-600">Manage your account preferences and profile</p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Profile Information</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={user.full_name || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={user.email || ''}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Member Since
                        </label>
                        <input
                          type="text"
                          value={new Date(user.created_at).toLocaleDateString()}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                          readOnly
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-red-800 mb-2">Danger Zone</h4>
                    <p className="text-red-600 text-sm mb-4">
                      These actions cannot be undone. Please proceed with caution.
                    </p>
                    <Button
                      onClick={handleSignOut}
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Signing out...' : 'Sign Out'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}