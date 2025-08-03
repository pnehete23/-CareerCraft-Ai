"use client"

import React from 'react'
import { AlertTriangle, RefreshCw, Home, Bug, Shield, ExternalLink } from 'lucide-react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      retryCount: 0,
      isReporting: false
    }
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    // Log error details
    console.error('Error boundary caught an error:', error, errorInfo)
    
    this.setState({
      error,
      errorInfo
    })

    // Report to error tracking service (e.g., Sentry, LogRocket)
    this.reportError(error, errorInfo)
  }

  reportError = async (error, errorInfo) => {
    this.setState({ isReporting: true })
    
    try {
      // Safe error reporting with multiple fallbacks
      const errorData = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        url: typeof window !== 'undefined' ? window.location.href : 'unknown',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
        timestamp: new Date().toISOString(),
        userId: this.getUserId(),
        sessionId: this.getSessionId()
      }
      
      // Try to send to error reporting service
      await this.sendErrorReport(errorData)
      
      // Also log to console for development
      if (process.env.NODE_ENV === 'development') {
        console.group('🚨 Error Boundary Report')
        console.error('Error:', error)
        console.error('Error Info:', errorInfo)
        console.error('Error Data:', errorData)
        console.groupEnd()
      }
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError)
      // Don't let error reporting failures break the app
    } finally {
      this.setState({ isReporting: false })
    }
  }

  sendErrorReport = async (errorData) => {
    // Mock error reporting - replace with actual service
    return new Promise((resolve) => {
      setTimeout(resolve, 1000) // Simulate API call
    })
  }

  getUserId = () => {
    // Get user ID from your auth system
    return localStorage.getItem('userId') || 'anonymous'
  }

  getSessionId = () => {
    // Generate or get session ID
    let sessionId = sessionStorage.getItem('sessionId')
    if (!sessionId) {
      sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36)
      sessionStorage.setItem('sessionId', sessionId)
    }
    return sessionId
  }

  handleRetry = () => {
    const { retryCount } = this.state
    
    if (retryCount < 3) {
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        retryCount: retryCount + 1
      })
    } else {
      // After 3 retries, suggest page refresh
      window.location.reload()
    }
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  handleReportBug = () => {
    const { error, errorInfo } = this.state
    const errorReport = {
      error: error?.message || 'Unknown error',
      stack: error?.stack || 'No stack trace',
      component: errorInfo?.componentStack || 'Unknown component',
      url: window.location.href,
      timestamp: new Date().toISOString()
    }
    
    // Create mailto link with error details
    const subject = encodeURIComponent('Bug Report - Resume Builder Error')
    const body = encodeURIComponent(`
Error Details:
${JSON.stringify(errorReport, null, 2)}

Additional Information:
Please describe what you were doing when this error occurred:

`)
    
    window.open(`mailto:support@resumebuilder.com?subject=${subject}&body=${body}`)
  }

  getErrorSeverity = (error) => {
    if (!error) return 'medium'
    
    const message = error.message?.toLowerCase() || ''
    
    if (message.includes('network') || message.includes('fetch')) {
      return 'low' // Network errors are usually temporary
    }
    
    if (message.includes('chunk') || message.includes('loading')) {
      return 'medium' // Code splitting issues
    }
    
    return 'high' // Other errors
  }

  getErrorTitle = (severity) => {
    switch (severity) {
      case 'low':
        return 'Connection Issue'
      case 'medium':
        return 'Loading Problem'
      case 'high':
      default:
        return 'Something Went Wrong'
    }
  }

  getErrorMessage = (severity) => {
    switch (severity) {
      case 'low':
        return 'We\'re having trouble connecting to our servers. Please check your internet connection and try again.'
      case 'medium':
        return 'We\'re having trouble loading some components. This usually resolves itself quickly.'
      case 'high':
      default:
        return 'We encountered an unexpected error. Our team has been notified and we\'re working to fix it.'
    }
  }

  render() {
    if (this.state.hasError) {
      const { error, retryCount, isReporting } = this.state
      const severity = this.getErrorSeverity(error)
      const title = this.getErrorTitle(severity)
      const message = this.getErrorMessage(severity)
      
      // Custom error UI from props
      if (this.props.fallback) {
        return this.props.fallback(error, this.handleRetry)
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 p-4">
          <div className="max-w-md w-full">
            {/* Error Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
              {/* Header */}
              <div className={`px-6 py-4 ${
                severity === 'high' ? 'bg-red-50 border-b border-red-100' :
                severity === 'medium' ? 'bg-yellow-50 border-b border-yellow-100' :
                'bg-blue-50 border-b border-blue-100'
              }`}>
                <div className="flex items-center justify-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    severity === 'high' ? 'bg-red-100' :
                    severity === 'medium' ? 'bg-yellow-100' :
                    'bg-blue-100'
                  }`}>
                    <AlertTriangle className={`w-6 h-6 ${
                      severity === 'high' ? 'text-red-600' :
                      severity === 'medium' ? 'text-yellow-600' :
                      'text-blue-600'
                    }`} />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                  <p className="text-gray-600 leading-relaxed">{message}</p>
                </div>

                {/* Error Details (Development Mode) */}
                {process.env.NODE_ENV === 'development' && error && (
                  <details className="mb-6 bg-gray-50 rounded-lg p-3">
                    <summary className="cursor-pointer text-sm font-medium text-gray-700 mb-2">
                      Error Details (Development)
                    </summary>
                    <div className="text-xs text-gray-600 space-y-2">
                      <div>
                        <strong>Message:</strong> {error.message}
                      </div>
                      {error.stack && (
                        <div>
                          <strong>Stack:</strong>
                          <pre className="mt-1 whitespace-pre-wrap text-xs bg-gray-100 p-2 rounded">
                            {error.stack}
                          </pre>
                        </div>
                      )}
                    </div>
                  </details>
                )}

                {/* Status Messages */}
                {isReporting && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center text-blue-800 text-sm">
                      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                      Reporting error to our team...
                    </div>
                  </div>
                )}

                {retryCount > 0 && (
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="text-yellow-800 text-sm">
                      <Shield className="w-4 h-4 inline mr-2" />
                      Retry attempt {retryCount} of 3
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={this.handleRetry}
                    disabled={isReporting}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {retryCount >= 3 ? 'Refresh Page' : 'Try Again'}
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={this.handleGoHome}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      <Home className="w-4 h-4 mr-2" />
                      Go Home
                    </button>
                    
                    <button
                      onClick={this.handleReportBug}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      <Bug className="w-4 h-4 mr-2" />
                      Report Bug
                    </button>
                  </div>
                </div>

                {/* Help Links */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-3">Need help?</p>
                    <div className="flex justify-center space-x-4 text-sm">
                      <a 
                        href="/help" 
                        className="text-blue-600 hover:text-blue-700 flex items-center"
                      >
                        Help Center
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                      <a 
                        href="/contact" 
                        className="text-blue-600 hover:text-blue-700 flex items-center"
                      >
                        Contact Support
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-4 text-center text-xs text-gray-500">
              Error ID: {this.getSessionId()}
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Higher-order component for functional components
export function withErrorBoundary(Component, errorBoundaryProps = {}) {
  return function WrappedComponent(props) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </ErrorBoundary>
    )
  }
}

// Hook for manual error reporting
export function useErrorReporting() {
  const reportError = (error, context = {}) => {
    console.error('Manual error report:', error, context)
    
    // Safe error reporting with fallback
    try {
      if (typeof window !== 'undefined' && window.Sentry && typeof window.Sentry.captureException === 'function') {
        window.Sentry.captureException(error, { extra: context })
      }
    } catch (sentryError) {
      console.warn('Sentry reporting failed:', sentryError)
      // Fallback: Log to console or send to your own error tracking
    }
  }

  return { reportError }
}

// Utility component for async boundaries
export class AsyncErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Async Error Boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center text-red-800">
            <AlertTriangle className="w-5 h-5 mr-2" />
            <div>
              <div className="font-medium">Failed to load component</div>
              <div className="text-sm text-red-600">
                {this.props.fallbackMessage || 'Please try refreshing the page'}
              </div>
            </div>
          </div>
          {this.props.showRetry && (
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="mt-2 text-sm text-red-700 hover:text-red-800 underline"
            >
              Try again
            </button>
          )}
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary