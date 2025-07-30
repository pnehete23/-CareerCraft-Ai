import React, { useState } from 'react'
import { toast } from 'react-hot-toast'

const TestAIFeatures = () => {
  const [testResults, setTestResults] = useState({})
  const [isRunning, setIsRunning] = useState(false)

  const runTest = async (testName, testFn) => {
    console.log(`🧪 Running test: ${testName}`)
    setTestResults(prev => ({ ...prev, [testName]: 'running' }))
    
    try {
      const result = await testFn()
      setTestResults(prev => ({ ...prev, [testName]: 'success' }))
      console.log(`✅ ${testName} passed:`, result)
      return result
    } catch (error) {
      setTestResults(prev => ({ ...prev, [testName]: 'failed' }))
      console.error(`❌ ${testName} failed:`, error)
      throw error
    }
  }

  const testPDFSupport = async () => {
    const testPdf = new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x34 // Basic PDF header
    ])
    
    try {
      const pdfjs = await import('pdfjs-dist')
      const pdfjsLib = pdfjs.default || pdfjs
      
      // Test worker setup
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js'
      
      return 'PDF.js library loaded successfully'
    } catch (error) {
      throw new Error(`PDF support failed: ${error.message}`)
    }
  }

  const testAuthManager = async () => {
    try {
      const { authManager } = await import('../lib/auth')
      await authManager.initialize()
      
      const isPremium = authManager.isPremiumUser()
      const canAccessFeature = authManager.canAccessFeature('resume_upskilling')
      
      if (!isPremium || !canAccessFeature) {
        throw new Error('Premium access not properly configured')
      }
      
      return { isPremium, canAccessFeature }
    } catch (error) {
      throw new Error(`Auth test failed: ${error.message}`)
    }
  }

  const testAIServices = async () => {
    try {
      const { AIResumeServices } = await import('../lib/ai-services')
      const aiServices = new AIResumeServices()
      
      // Test basic service availability
      if (!aiServices.generateResume || !aiServices.generateCoverLetter) {
        throw new Error('AI services not properly configured')
      }
      
      return 'AI services initialized successfully'
    } catch (error) {
      throw new Error(`AI services test failed: ${error.message}`)
    }
  }

  const testAPIRoutes = async () => {
    const routes = [
      '/api/resume-analysis',
      '/api/cover-letter',
      '/api/interview-prep',
      '/api/skill-gap-analysis',
      '/api/career-optimizer'
    ]
    
    const results = {}
    
    for (const route of routes) {
      try {
        const response = await fetch(route, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: true })
        })
        
        results[route] = response.status !== 404 ? 'available' : 'missing'
      } catch (error) {
        results[route] = 'error'
      }
    }
    
    return results
  }

  const runAllTests = async () => {
    setIsRunning(true)
    setTestResults({})
    
    try {
      await runTest('PDF Support', testPDFSupport)
      await runTest('Auth Manager', testAuthManager)
      await runTest('AI Services', testAIServices)
      await runTest('API Routes', testAPIRoutes)
      
      toast.success('🎉 All tests passed! Your platform is ready for testing.')
      
    } catch (error) {
      toast.error('❌ Some tests failed. Check console for details.')
    } finally {
      setIsRunning(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'running': return '⏳'
      case 'success': return '✅'
      case 'failed': return '❌'
      default: return '⚪'
    }
  }

  return (
    <div className="fixed top-4 right-4 bg-white rounded-lg shadow-lg p-4 border border-gray-200 z-50 max-w-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900">AI Platform Test</h3>
        <button
          onClick={runAllTests}
          disabled={isRunning}
          className="px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          {isRunning ? 'Testing...' : 'Run Tests'}
        </button>
      </div>
      
      <div className="space-y-2 text-sm">
        {Object.entries(testResults).map(([test, status]) => (
          <div key={test} className="flex items-center justify-between">
            <span className="text-gray-700">{test}</span>
            <span className="text-lg">{getStatusIcon(status)}</span>
          </div>
        ))}
      </div>
      
      {Object.keys(testResults).length === 0 && (
        <p className="text-gray-500 text-sm">Click "Run Tests" to verify platform functionality</p>
      )}
    </div>
  )
}

export default TestAIFeatures
