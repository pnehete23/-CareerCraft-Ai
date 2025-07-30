'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { authManager } from '@/lib/auth'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    
    const checkAuth = async () => {
      try {
        // Initialize auth manager if not already done
        const currentUser = await authManager.initialize()
        
        if (currentUser) {
          setUser(currentUser)
          // Show welcome message with premium status
          const isPremium = authManager.isPremiumUser()
          if (isPremium) {
            toast.success('Welcome to your premium dashboard! 🎉', {
              duration: 3000,
              icon: '👋'
            })
          }
        } else {
          // No user found - redirect to auth
          toast.error('Please sign in to access your dashboard')
          router.push('/auth')
        }
      } catch (error) {
        console.error('Auth check error:', error)
        toast.error('Authentication error - please sign in again')
        router.push('/auth')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [mounted, router])

  // Don't render until mounted
  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const handleSignOut = async () => {
    try {
      const result = await authManager.signOut()
      if (!result.error) {
        toast.success('Signed out successfully!')
        router.push('/auth')
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('Sign out failed')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-800">
                ResumeCraft India
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">
                Welcome, {user?.full_name || user?.email}
              </span>
              <button
                onClick={handleSignOut}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            User Profile
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <p className="mt-1 text-gray-900">{user?.full_name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-gray-900">{user?.email || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Account Type</label>
              <p className="mt-1 text-gray-900">{user?.user_type || 'Free'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Provider</label>
              <p className="mt-1 text-gray-900">{user?.provider || 'Email'}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Create Resume
            </h3>
            <p className="text-gray-600 mb-4">
              Build a professional resume with our AI-powered builder
            </p>
            <button
              onClick={() => router.push('/builder')}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Start Building
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Upload Resume
            </h3>
            <p className="text-gray-600 mb-4">
              Enhance your existing resume with AI suggestions
            </p>
            <button
              onClick={() => router.push('/?modal=upskill')}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
            >
              Upload & Enhance
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Premium Features
            </h3>
            <p className="text-gray-600 mb-4">
              Unlock advanced templates and AI features
            </p>
            <button
              onClick={() => router.push('/?upgrade=true')}
              className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
