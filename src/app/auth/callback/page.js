'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authManager } from '@/lib/auth'

export default function AuthCallback() {
  const router = useRouter()
  const [status, setStatus] = useState('processing')

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        setStatus('processing')
        
        // Get the hash fragment from URL (where OAuth tokens are usually stored)
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const urlParams = new URLSearchParams(window.location.search)
        
        // Check for OAuth success/error parameters
        const error = urlParams.get('error') || hashParams.get('error')
        const errorDescription = urlParams.get('error_description') || hashParams.get('error_description')
        
        if (error) {
          console.error('OAuth error:', error, errorDescription)
          setStatus('error')
          setTimeout(() => {
            router.push('/auth?error=' + encodeURIComponent(errorDescription || error))
          }, 3000)
          return
        }

        // For Supabase OAuth, the session should be automatically set
        // Let's check if we have a session
        if (authManager.supabase) {
          const { data: { session }, error: sessionError } = await authManager.supabase.auth.getSession()
          
          if (sessionError) {
            console.error('Session error:', sessionError)
            setStatus('error')
            setTimeout(() => {
              router.push('/auth?error=' + encodeURIComponent(sessionError.message))
            }, 3000)
            return
          }

          if (session) {
            // Load user profile
            if (session.user) {
              await authManager.loadUserProfile(session.user.id)
            }
            
            setStatus('success')
            setTimeout(() => {
              router.push('/dashboard')
            }, 2000)
          } else {
            setStatus('error')
            setTimeout(() => {
              router.push('/auth?error=No session found')
            }, 3000)
          }
        } else {
          // Development mode - simulate success
          setStatus('success')
          setTimeout(() => {
            router.push('/dashboard')
          }, 2000)
        }
      } catch (error) {
        console.error('Auth callback error:', error)
        setStatus('error')
        setTimeout(() => {
          router.push('/auth?error=' + encodeURIComponent(error.message))
        }, 3000)
      }
    }

    handleAuthCallback()
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 text-center max-w-md w-full">
        {status === 'processing' && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Completing Sign In...
            </h2>
            <p className="text-gray-600">
              Please wait while we finish setting up your account
            </p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="text-green-500 mb-4">
              <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Sign In Successful!
            </h2>
            <p className="text-gray-600">
              Redirecting you to your dashboard...
            </p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="text-red-500 mb-4">
              <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Sign In Failed
            </h2>
            <p className="text-gray-600">
              There was an error with your sign in. Redirecting back to login...
            </p>
          </>
        )}
      </div>
    </div>
  )
}
