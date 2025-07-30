'use client'

import { useEffect, useState, useRef } from 'react'

/**
 * Enhanced ClientOnly component with better hydration handling and loading states
 * Prevents hydration mismatches by ensuring components only render on client-side
 */
export default function ClientOnly({ 
  children, 
  fallback = null, 
  showLoader = false,
  loaderComponent = null,
  delay = 0,
  className = ''
}) {
  const [hasMounted, setHasMounted] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Set mounted state immediately
    setHasMounted(true)

    // Handle delayed rendering if specified
    if (delay > 0) {
      timeoutRef.current = setTimeout(() => {
        setIsReady(true)
      }, delay)
    } else {
      setIsReady(true)
    }

    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [delay])

  // Default loader component
  const DefaultLoader = () => (
    <div className={`flex items-center justify-center p-4 ${className}`}>
      <div className="flex items-center space-x-2">
        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm text-gray-600">Loading...</span>
      </div>
    </div>
  )

  // Show fallback if not mounted yet
  if (!hasMounted) {
    if (showLoader) {
      return loaderComponent || <DefaultLoader />
    }
    return fallback
  }

  // Show loader while waiting for delay
  if (!isReady && delay > 0) {
    if (showLoader) {
      return loaderComponent || <DefaultLoader />
    }
    return fallback
  }

  // Wrap children in container if className is provided
  if (className) {
    return <div className={className}>{children}</div>
  }

  return children
}

/**
 * Hook version for more granular control
 */
export function useClientOnly(delay = 0) {
  const [hasMounted, setHasMounted] = useState(false)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    setHasMounted(true)
    
    if (delay > 0) {
      const timeout = setTimeout(() => {
        setIsReady(true)
      }, delay)
      
      return () => clearTimeout(timeout)
    } else {
      setIsReady(true)
    }
  }, [delay])

  return {
    hasMounted,
    isReady: hasMounted && isReady,
    isClient: typeof window !== 'undefined'
  }
}

/**
 * Higher-order component version for class components
 */
export function withClientOnly(WrappedComponent, options = {}) {
  const {
    fallback = null,
    showLoader = false,
    delay = 0
  } = options

  return function ClientOnlyWrapper(props) {
    return (
      <ClientOnly 
        fallback={fallback} 
        showLoader={showLoader} 
        delay={delay}
      >
        <WrappedComponent {...props} />
      </ClientOnly>
    )
  }
}

/**
 * Specialized components for common use cases
 */

// For dynamic imports with suspense-like behavior
export function DynamicClientOnly({ 
  children, 
  loading = 'Loading...', 
  error = 'Failed to load',
  retry = true 
}) {
  const [loadError, setLoadError] = useState(false)
  const { isReady } = useClientOnly()

  const handleRetry = () => {
    setLoadError(false)
    window.location.reload()
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <div className="text-red-600 mb-4">{error}</div>
        {retry && (
          <button 
            onClick={handleRetry}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    )
  }

  if (!isReady) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex items-center space-x-3">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">{loading}</span>
        </div>
      </div>
    )
  }

  try {
    return children
  } catch (err) {
    console.error('ClientOnly render error:', err)
    setLoadError(true)
    return null
  }
}

// For components that need browser APIs
export function BrowserOnly({ children, fallback = null, apis = [] }) {
  const [hasRequiredAPIs, setHasRequiredAPIs] = useState(false)
  const { isReady } = useClientOnly()

  useEffect(() => {
    if (!isReady) return

    // Check if all required browser APIs are available
    const allAPIsAvailable = apis.length === 0 || apis.every(api => {
      return typeof window !== 'undefined' && window[api] !== undefined
    })

    setHasRequiredAPIs(allAPIsAvailable)
  }, [isReady, apis])

  // Don't render until client is ready
  if (!isReady) {
    return fallback
  }

  // Don't render if required browser APIs are not available
  if (!hasRequiredAPIs) {
    console.warn('BrowserOnly: Required browser APIs not available:', apis)
    return fallback
  }

  return children
}

// For components that need specific feature detection
export function FeatureOnly({ 
  children, 
  fallback = null, 
  features = [],
  showWarning = false 
}) {
  const [hasFeatures, setHasFeatures] = useState(false)
  const { isReady } = useClientOnly()

  useEffect(() => {
    if (!isReady) return

    // Check if all required features are supported
    const allFeaturesSupported = features.length === 0 || features.every(feature => {
      switch (feature) {
        case 'localStorage':
          return typeof window !== 'undefined' && 'localStorage' in window
        case 'sessionStorage':
          return typeof window !== 'undefined' && 'sessionStorage' in window
        case 'geolocation':
          return typeof window !== 'undefined' && 'geolocation' in navigator
        case 'webWorkers':
          return typeof window !== 'undefined' && 'Worker' in window
        case 'fileAPI':
          return typeof window !== 'undefined' && 'File' in window && 'FileReader' in window
        case 'dragDrop':
          return typeof window !== 'undefined' && 'ondragstart' in document.createElement('div')
        case 'touchEvents':
          return typeof window !== 'undefined' && 'ontouchstart' in window
        case 'mediaQueries':
          return typeof window !== 'undefined' && 'matchMedia' in window
        case 'intersection':
          return typeof window !== 'undefined' && 'IntersectionObserver' in window
        case 'mutationObserver':
          return typeof window !== 'undefined' && 'MutationObserver' in window
        default:
          return true
          
      }
    })

    setHasFeatures(allFeaturesSupported)

    if (!allFeaturesSupported && showWarning) {
      console.warn('FeatureOnly: Required features not supported:', features)
    }
  }, [isReady, features, showWarning])

  if (!isReady || !hasFeatures) {
    return fallback
  }

  return children
}