'use client'

import { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react'
import { toast } from 'react-hot-toast'

// Advanced action types with namespacing
const ACTION_TYPES = {
  // Resume data actions
  RESUME: {
    SET_PERSONAL: 'RESUME/SET_PERSONAL',
    SET_EXPERIENCE: 'RESUME/SET_EXPERIENCE',
    SET_EDUCATION: 'RESUME/SET_EDUCATION',
    SET_SKILLS: 'RESUME/SET_SKILLS',
    SET_PROJECTS: 'RESUME/SET_PROJECTS',
    SET_ACHIEVEMENTS: 'RESUME/SET_ACHIEVEMENTS',
    SET_TEMPLATE: 'RESUME/SET_TEMPLATE',
    SET_SUMMARY: 'RESUME/SET_SUMMARY',
    RESET_DATA: 'RESUME/RESET_DATA',
    LOAD_DATA: 'RESUME/LOAD_DATA',
    AUTO_SAVE: 'RESUME/AUTO_SAVE',
  },
  // UI state actions
  UI: {
    SET_CURRENT_STEP: 'UI/SET_CURRENT_STEP',
    SET_LOADING: 'UI/SET_LOADING',
    SET_ERROR: 'UI/SET_ERROR',
    SET_MODAL: 'UI/SET_MODAL',
    SET_SIDEBAR: 'UI/SET_SIDEBAR',
    SET_THEME: 'UI/SET_THEME',
    SET_PREVIEW_MODE: 'UI/SET_PREVIEW_MODE',
  },
  // Feature actions
  FEATURES: {
    SET_AI_ANALYSIS: 'FEATURES/SET_AI_ANALYSIS',
    SET_JOB_ANALYSIS: 'FEATURES/SET_JOB_ANALYSIS',
    SET_ENHANCEMENT_DATA: 'FEATURES/SET_ENHANCEMENT_DATA',
    SET_USAGE_STATS: 'FEATURES/SET_USAGE_STATS',
    SET_SUBSCRIPTION: 'FEATURES/SET_SUBSCRIPTION',
  },
  // Sync actions
  SYNC: {
    SYNC_START: 'SYNC/SYNC_START',
    SYNC_SUCCESS: 'SYNC/SYNC_SUCCESS',
    SYNC_ERROR: 'SYNC/SYNC_ERROR',
    OFFLINE: 'SYNC/OFFLINE',
    ONLINE: 'SYNC/ONLINE',
  }
}

// Sophisticated initial state
const initialState = {
  // Resume data with validation schemas
  resumeData: {
    personal: {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      portfolio: '',
      summary: ''
    },
    experience: [],
    education: [],
    skills: {
      technical: [],
      soft: [],
      languages: [],
      certifications: []
    },
    projects: [],
    achievements: [],
    template: 'ats-optimized',
    metadata: {
      createdAt: null,
      updatedAt: null,
      version: '1.0.0',
      wordCount: 0,
      completionScore: 0
    }
  },
  
  // Advanced UI state
  ui: {
    currentStep: 0,
    totalSteps: 8,
    isLoading: false,
    error: null,
    modals: {
      upskill: false,
      preview: false,
      template: false,
      payment: false,
      auth: false
    },
    sidebar: {
      isOpen: true,
      activeTab: 'steps'
    },
    theme: 'light',
    previewMode: 'desktop',
    notifications: [],
    progressIndicators: {}
  },

  // Feature state with complex data structures
  features: {
    aiAnalysis: {
      jobDescription: '',
      keywords: [],
      suggestions: [],
      matchScore: 0,
      isAnalyzing: false,
      lastAnalyzed: null
    },
    enhancement: {
      originalData: null,
      enhancedData: null,
      changes: [],
      isEnhancing: false,
      history: []
    },
    subscription: {
      plan: 'free',
      usage: {
        resumesGenerated: 0,
        aiEnhancements: 0,
        templatesUsed: []
      },
      limits: {
        resumesGenerated: 2,
        aiEnhancements: 0,
        premiumTemplates: false
      }
    },
    analytics: {
      pageViews: 0,
      timeSpent: 0,
      interactions: [],
      conversionEvents: []
    }
  },

  // Synchronization state
  sync: {
    isOnline: true,
    isSyncing: false,
    lastSyncTime: null,
    pendingChanges: [],
    conflicts: [],
    backupData: null
  }
}

// Advanced reducer with complex logic
const resumeReducer = (state, action) => {
  const { type, payload } = action

  // Logging for development
  if (process.env.NODE_ENV === 'development') {
    console.group(`🔄 Action: ${type}`)
    console.log('Payload:', payload)
    console.log('Previous State:', state)
  }

  let newState

  switch (type) {
    // Resume data reducers with validation
    case ACTION_TYPES.RESUME.SET_PERSONAL:
      newState = {
        ...state,
        resumeData: {
          ...state.resumeData,
          personal: { ...state.resumeData.personal, ...payload },
          metadata: {
            ...state.resumeData.metadata,
            updatedAt: new Date().toISOString()
          }
        }
      }
      break

    case ACTION_TYPES.RESUME.SET_EXPERIENCE:
      newState = {
        ...state,
        resumeData: {
          ...state.resumeData,
          experience: payload,
          metadata: {
            ...state.resumeData.metadata,
            updatedAt: new Date().toISOString()
          }
        }
      }
      break

    case ACTION_TYPES.RESUME.SET_TEMPLATE:
      newState = {
        ...state,
        resumeData: {
          ...state.resumeData,
          template: payload,
          metadata: {
            ...state.resumeData.metadata,
            updatedAt: new Date().toISOString()
          }
        },
        features: {
          ...state.features,
          subscription: {
            ...state.features.subscription,
            usage: {
              ...state.features.subscription.usage,
              templatesUsed: [...new Set([...state.features.subscription.usage.templatesUsed, payload])]
            }
          }
        }
      }
      break

    // UI state reducers
    case ACTION_TYPES.UI.SET_CURRENT_STEP:
      newState = {
        ...state,
        ui: {
          ...state.ui,
          currentStep: Math.max(0, Math.min(payload, state.ui.totalSteps - 1))
        }
      }
      break

    case ACTION_TYPES.UI.SET_MODAL:
      newState = {
        ...state,
        ui: {
          ...state.ui,
          modals: {
            ...state.ui.modals,
            [payload.modal]: payload.isOpen
          }
        }
      }
      break

    case ACTION_TYPES.UI.SET_ERROR:
      newState = {
        ...state,
        ui: {
          ...state.ui,
          error: payload,
          isLoading: false
        }
      }
      break

    // Feature reducers with complex business logic
    case ACTION_TYPES.FEATURES.SET_AI_ANALYSIS:
      newState = {
        ...state,
        features: {
          ...state.features,
          aiAnalysis: {
            ...state.features.aiAnalysis,
            ...payload,
            lastAnalyzed: new Date().toISOString()
          }
        }
      }
      break

    case ACTION_TYPES.FEATURES.SET_ENHANCEMENT_DATA:
      newState = {
        ...state,
        features: {
          ...state.features,
          enhancement: {
            ...state.features.enhancement,
            ...payload,
            history: [
              ...state.features.enhancement.history,
              {
                timestamp: new Date().toISOString(),
                changes: payload.changes || []
              }
            ].slice(-10) // Keep last 10 enhancement sessions
          }
        }
      }
      break

    // Sync reducers
    case ACTION_TYPES.SYNC.SYNC_START:
      newState = {
        ...state,
        sync: {
          ...state.sync,
          isSyncing: true
        }
      }
      break

    case ACTION_TYPES.SYNC.SYNC_SUCCESS:
      newState = {
        ...state,
        sync: {
          ...state.sync,
          isSyncing: false,
          lastSyncTime: new Date().toISOString(),
          pendingChanges: []
        }
      }
      break

    // Reset and load actions
    case ACTION_TYPES.RESUME.RESET_DATA:
      newState = {
        ...initialState,
        ui: state.ui, // Preserve UI state
        sync: state.sync // Preserve sync state
      }
      break

    case ACTION_TYPES.RESUME.LOAD_DATA:
      newState = {
        ...state,
        resumeData: {
          ...payload,
          metadata: {
            ...payload.metadata,
            updatedAt: new Date().toISOString()
          }
        }
      }
      break

    default:
      newState = state
  }

  // Calculate completion score after each update
  if (type.startsWith('RESUME/')) {
    newState = {
      ...newState,
      resumeData: {
        ...newState.resumeData,
        metadata: {
          ...newState.resumeData.metadata,
          completionScore: calculateCompletionScore(newState.resumeData)
        }
      }
    }
  }

  if (process.env.NODE_ENV === 'development') {
    console.log('New State:', newState)
    console.groupEnd()
  }

  return newState
}

// Advanced completion score calculation
const calculateCompletionScore = (resumeData) => {
  const weights = {
    personal: 25,
    experience: 30,
    education: 15,
    skills: 15,
    projects: 10,
    achievements: 5
  }

  let score = 0

  // Personal info scoring
  const personalFields = ['name', 'email', 'phone', 'location']
  const filledPersonal = personalFields.filter(field => resumeData.personal[field]?.trim()).length
  score += (filledPersonal / personalFields.length) * weights.personal

  // Experience scoring
  if (resumeData.experience?.length > 0) {
    const validExperience = resumeData.experience.filter(exp => 
      exp.company && exp.position && exp.startDate
    ).length
    score += Math.min(validExperience / 2, 1) * weights.experience
  }

  // Education scoring
  if (resumeData.education?.length > 0) {
    score += weights.education
  }

  // Skills scoring
  const skillCategories = ['technical', 'soft', 'languages']
  const filledSkills = skillCategories.filter(cat => 
    resumeData.skills[cat]?.length > 0
  ).length
  score += (filledSkills / skillCategories.length) * weights.skills

  // Projects and achievements
  if (resumeData.projects?.length > 0) score += weights.projects
  if (resumeData.achievements?.length > 0) score += weights.achievements

  return Math.round(score)
}

// Create contexts
const ResumeStateContext = createContext()
const ResumeDispatchContext = createContext()

// Advanced provider with persistence and middleware
export function ResumeProvider({ children }) {
  const [state, dispatch] = useReducer(resumeReducer, initialState)

  // Auto-save middleware with debouncing
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('resumeBuilderState', JSON.stringify({
            resumeData: state.resumeData,
            timestamp: new Date().toISOString()
          }))
        } catch (error) {
          console.error('Failed to save to localStorage:', error)
        }
      }
    }, 1000)

    return () => clearTimeout(saveTimeout)
  }, [state.resumeData])

  // Load saved data on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('resumeBuilderState')
        if (saved) {
          const { resumeData, timestamp } = JSON.parse(saved)
          const saveTime = new Date(timestamp)
          const now = new Date()
          const hoursSinceLastSave = (now - saveTime) / (1000 * 60 * 60)

          if (hoursSinceLastSave < 24) { // Only load if less than 24 hours old
            dispatch({
              type: ACTION_TYPES.RESUME.LOAD_DATA,
              payload: resumeData
            })
            toast.success('Previous work restored!')
          }
        }
      } catch (error) {
        console.error('Failed to load from localStorage:', error)
      }
    }
  }, [])

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => dispatch({ type: ACTION_TYPES.SYNC.ONLINE })
    const handleOffline = () => dispatch({ type: ACTION_TYPES.SYNC.OFFLINE })

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Memoized value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    state,
    dispatch,
    actions: ACTION_TYPES
  }), [state])

  return (
    <ResumeStateContext.Provider value={contextValue}>
      <ResumeDispatchContext.Provider value={dispatch}>
        {children}
      </ResumeDispatchContext.Provider>
    </ResumeStateContext.Provider>
  )
}

// Advanced custom hooks with business logic
export function useResumeState() {
  const context = useContext(ResumeStateContext)
  if (!context) {
    throw new Error('useResumeState must be used within ResumeProvider')
  }
  return context
}

export function useResumeActions() {
  const { dispatch, actions } = useResumeState()

  return useMemo(() => ({
    // Resume data actions with validation
    setPersonalInfo: useCallback((data) => {
      dispatch({ type: actions.RESUME.SET_PERSONAL, payload: data })
    }, [dispatch, actions]),

    setExperience: useCallback((experience) => {
      dispatch({ type: actions.RESUME.SET_EXPERIENCE, payload: experience })
    }, [dispatch, actions]),

    setTemplate: useCallback((template) => {
      dispatch({ type: actions.RESUME.SET_TEMPLATE, payload: template })
    }, [dispatch, actions]),

    // UI actions
    setCurrentStep: useCallback((step) => {
      dispatch({ type: actions.UI.SET_CURRENT_STEP, payload: step })
    }, [dispatch, actions]),

    setModal: useCallback((modal, isOpen) => {
      dispatch({ type: actions.UI.SET_MODAL, payload: { modal, isOpen } })
    }, [dispatch, actions]),

    setError: useCallback((error) => {
      dispatch({ type: actions.UI.SET_ERROR, payload: error })
    }, [dispatch, actions]),

    // Advanced actions
    enhanceResume: useCallback(async (enhancementData) => {
      dispatch({ type: actions.FEATURES.SET_ENHANCEMENT_DATA, payload: enhancementData })
    }, [dispatch, actions]),

    analyzeJob: useCallback(async (jobDescription) => {
      dispatch({ 
        type: actions.FEATURES.SET_AI_ANALYSIS, 
        payload: { jobDescription, isAnalyzing: true } 
      })
      
      try {
        // Advanced AI analysis logic would go here
        const analysis = await performJobAnalysis(jobDescription)
        dispatch({ 
          type: actions.FEATURES.SET_AI_ANALYSIS, 
          payload: { ...analysis, isAnalyzing: false } 
        })
      } catch (error) {
        dispatch({ type: actions.UI.SET_ERROR, payload: error.message })
      }
    }, [dispatch, actions])
  }), [dispatch, actions])
}

// Advanced selectors with memoization
export function useResumeSelectors() {
  const { state } = useResumeState()

  return useMemo(() => ({
    resumeData: state.resumeData,
    completionScore: state.resumeData.metadata.completionScore,
    currentStep: state.ui.currentStep,
    isLoading: state.ui.isLoading,
    error: state.ui.error,
    modals: state.ui.modals,
    canUseFeature: (feature) => {
      // Complex feature access logic
      const plan = state.features.subscription.plan
      const usage = state.features.subscription.usage
      const limits = state.features.subscription.limits

      switch (feature) {
        case 'ai_enhancement':
          return plan === 'premium' || usage.aiEnhancements < limits.aiEnhancements
        case 'premium_templates':
          return plan === 'premium' || limits.premiumTemplates
        default:
          return true
      }
    }
  }), [state])
}

// Mock analysis function (would be replaced with real AI service)
async function performJobAnalysis(jobDescription) {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  return {
    keywords: ['JavaScript', 'React', 'Node.js'],
    suggestions: ['Add more technical skills', 'Include project examples'],
    matchScore: 85
  }
}
