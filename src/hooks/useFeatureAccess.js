'use client'

import { useState, useCallback } from 'react'
import { authManager } from '@/lib/auth'
import PaywallModal from '@/components/PaywallModal'

export function useFeatureAccess() {
  const [paywallState, setPaywallState] = useState({
    isOpen: false,
    featureName: null,
    featureDescription: null
  })

  const checkFeatureAccess = useCallback((featureName, featureDescription = null) => {
    const hasAccess = authManager.canAccessFeature(featureName)
    
    if (!hasAccess) {
      setPaywallState({
        isOpen: true,
        featureName,
        featureDescription
      })
      return false
    }
    
    return true
  }, [])

  const requireFeature = useCallback((featureName, callback, featureDescription = null) => {
    const hasAccess = authManager.canAccessFeature(featureName)
    
    if (!hasAccess) {
      setPaywallState({
        isOpen: true,
        featureName,
        featureDescription
      })
      return false
    }
    
    // Execute callback if user has access
    if (callback && typeof callback === 'function') {
      callback()
    }
    
    return true
  }, [])

  const closePaywall = useCallback(() => {
    setPaywallState({
      isOpen: false,
      featureName: null,
      featureDescription: null
    })
  }, [])

  const PaywallComponent = useCallback(({ onUpgrade }) => (
    <PaywallModal
      isOpen={paywallState.isOpen}
      onClose={closePaywall}
      featureName={paywallState.featureName}
      featureDescription={paywallState.featureDescription}
      onUpgrade={onUpgrade}
    />
  ), [paywallState, closePaywall])

  return {
    checkFeatureAccess,
    requireFeature,
    PaywallModal: PaywallComponent,
    showPaywall: (featureName, featureDescription) => setPaywallState({
      isOpen: true,
      featureName,
      featureDescription
    }),
    closePaywall
  }
}

// Feature names constants for consistency
export const FEATURES = {
  // Free features
  BASIC_RESUME: 'basic-resume-builder',
  ATS_OPTIMIZER: 'ats-optimizer',
  GRAMMAR_CHECK: 'grammar-checker',
  
  // Premium features
  JOB_ANALYSIS: 'job-analysis',
  COVER_LETTER: 'cover-letter',
  PREMIUM_TEMPLATES: 'premium-templates',
  AI_ENHANCEMENT: 'ai-enhancement',
  LINKEDIN_OPTIMIZATION: 'linkedin-optimization',
  UNLIMITED_DOWNLOADS: 'unlimited-downloads',
  BULK_EXPORT: 'bulk-export',
  RESUME_TRACKING: 'resume-tracking',
  INTERVIEW_PREP: 'interview-prep'
}