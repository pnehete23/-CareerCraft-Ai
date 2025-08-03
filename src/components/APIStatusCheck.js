'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, XCircle, Loader } from 'lucide-react'

export default function APIStatusCheck() {
  const [status, setStatus] = useState({
    analyzeResume: 'checking',
    comprehensiveEnhance: 'checking'
  })
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Show status check in development mode
    if (process.env.NODE_ENV === 'development') {
      setIsVisible(true)
      checkAPIStatus()
    }
  }, [])

  const checkAPIStatus = async () => {
    // Check analyze-resume endpoint
    try {
      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test: true })
      })
      setStatus(prev => ({ ...prev, analyzeResume: response.ok ? 'ok' : 'error' }))
    } catch (error) {
      setStatus(prev => ({ ...prev, analyzeResume: 'error' }))
    }

    // Check comprehensive-enhance endpoint
    try {
      const response = await fetch('/api/comprehensive-enhance', { method: 'GET' })
      setStatus(prev => ({ ...prev, comprehensiveEnhance: response.ok ? 'ok' : 'error' }))
    } catch (error) {
      setStatus(prev => ({ ...prev, comprehensiveEnhance: 'error' }))
    }
  }

  if (!isVisible) return null

  return (
    <div className="fixed bottom-4 right-4 bg-dark-800 border border-dark-700 rounded-lg p-4 z-50">
      <div className="text-sm font-medium text-white mb-2">API Status</div>
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          {status.analyzeResume === 'checking' && <Loader className="w-4 h-4 animate-spin text-yellow-400" />}
          {status.analyzeResume === 'ok' && <CheckCircle className="w-4 h-4 text-green-400" />}
          {status.analyzeResume === 'error' && <XCircle className="w-4 h-4 text-red-400" />}
          <span className="text-xs text-gray-300">analyze-resume</span>
        </div>
        <div className="flex items-center space-x-2">
          {status.comprehensiveEnhance === 'checking' && <Loader className="w-4 h-4 animate-spin text-yellow-400" />}
          {status.comprehensiveEnhance === 'ok' && <CheckCircle className="w-4 h-4 text-green-400" />}
          {status.comprehensiveEnhance === 'error' && <XCircle className="w-4 h-4 text-red-400" />}
          <span className="text-xs text-gray-300">comprehensive-enhance</span>
        </div>
      </div>
    </div>
  )
} 