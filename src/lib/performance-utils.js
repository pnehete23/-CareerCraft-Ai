// Performance optimization utilities for the Resume Builder app

// Debounce function to limit function calls
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Throttle function to limit function calls
export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Lazy load images with Intersection Observer
export const lazyLoadImage = (imageElement, src) => {
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target
        img.src = src
        img.classList.add('loaded')
        observer.unobserve(img)
      }
    })
  })
  
  imageObserver.observe(imageElement)
}

// Preload critical resources
export const preloadResources = (resources) => {
  resources.forEach(resource => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.href = resource.href
    link.as = resource.type
    if (resource.crossOrigin) {
      link.crossOrigin = resource.crossOrigin
    }
    document.head.appendChild(link)
  })
}

// Optimize animations for performance
export const optimizeAnimation = () => {
  // Reduce motion for users who prefer it
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  
  if (prefersReducedMotion) {
    document.documentElement.style.setProperty('--animation-duration', '0.01ms')
    document.documentElement.style.setProperty('--transition-duration', '0.01ms')
  }
  
  return !prefersReducedMotion
}

// Memory cleanup for React components
export const useCleanup = (cleanup) => {
  useEffect(() => {
    return cleanup
  }, [])
}

// Performance monitoring
export const measurePerformance = (name, callback) => {
  if (typeof window !== 'undefined' && window.performance && window.performance.mark) {
    const startMark = `${name}-start`
    const endMark = `${name}-end`
    const measureName = `${name}-duration`
    
    performance.mark(startMark)
    const result = callback()
    performance.mark(endMark)
    performance.measure(measureName, startMark, endMark)
    
    const measure = performance.getEntriesByName(measureName)[0]
    console.log(`${name} took ${measure.duration.toFixed(2)}ms`)
    
    return result
  }
  
  return callback()
}

// Optimize bundle size by lazy loading heavy components
export const lazyLoadComponent = (importFunc, fallback = null) => {
  const LazyComponent = React.lazy(importFunc)
  
  return (props) => (
    <React.Suspense fallback={fallback || <div>Loading...</div>}>
      <LazyComponent {...props} />
    </React.Suspense>
  )
}

// Cache API responses
const cache = new Map()

export const cachedFetch = async (url, options = {}, ttl = 5 * 60 * 1000) => {
  const cacheKey = `${url}-${JSON.stringify(options)}`
  const cached = cache.get(cacheKey)
  
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data
  }
  
  const response = await fetch(url, options)
  const data = await response.json()
  
  cache.set(cacheKey, {
    data,
    timestamp: Date.now()
  })
  
  return data
}

// Optimize re-renders with memo comparison
export const arePropsEqual = (prevProps, nextProps, keysToCompare) => {
  if (!keysToCompare) {
    return JSON.stringify(prevProps) === JSON.stringify(nextProps)
  }
  
  return keysToCompare.every(key => prevProps[key] === nextProps[key])
}