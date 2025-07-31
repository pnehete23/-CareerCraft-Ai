'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import PremiumHeader from '../../components/PremiumHeader'
import UserDashboard from '../../components/UserDashboard'

// MVP Authentication Bypass for Development
const createMockUser = () => {
  return {
    id: 'dev-user-' + Date.now(),
    email: 'developer@resumecraft.dev',
    fullName: 'MVP Developer',
    isPremium: true, // MVP bypass - all features unlocked
    subscription: {
      plan: 'premium',
      status: 'active',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
    },
    usage: {
      resumesGenerated: 5,
      coverLettersGenerated: 3,
      aiOptimizationsUsed: 2
    }
  }
}

export default function DashboardPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    console.log('🚀 Dashboard: Initializing MVP mode...')
    
    // MVP: Create mock user for development testing
    const mockUser = createMockUser()
    setUser(mockUser)
    setLoading(false)
    
    console.log('✅ Dashboard: MVP user created:', mockUser)
    toast.success('Welcome to ResumeCraft India MVP! 🚀', {
      duration: 3000,
      icon: '💜'
    })
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your premium dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">Please log in to access your dashboard.</p>
          <button 
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Premium Header with all AI features */}
      <PremiumHeader user={user} />
      
      {/* Main Dashboard Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome back, {user.fullName}! 
          </h1>
          <p className="text-gray-600">
            Your premium AI-powered resume builder dashboard
          </p>
        </div>

        {/* MVP Banner */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-xl mb-8 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">🚀 MVP Mode Active</h2>
              <p className="opacity-90">All premium features unlocked for testing!</p>
            </div>
            <div className="text-right">
              <div className="text-sm opacity-75">Features Available:</div>
              <div className="font-semibold">Cover Letter • AI Upskill • LaTeX Generator</div>
            </div>
          </div>
        </div>

        {/* User Dashboard Component */}
        <UserDashboard user={user} isModal={false} />
      </main>
    </div>
  )
}
