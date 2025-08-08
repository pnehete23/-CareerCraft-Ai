// Production-Ready Authentication Manager with OAuth and Feature Locking
import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let supabase = null
if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey)
}

// Development/mock auth mode helpers
const isBrowser = typeof window !== 'undefined'
const isDevEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'development'
const isMockAuthEnabled = () => {
  // Enable mock mode if Supabase is not configured OR an explicit flag is set
  const flag = isBrowser ? window.localStorage.getItem('DEV_AUTH_MODE') : null
  const envFlag = typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_DEV_AUTH_MODE : undefined
  return (!supabase && isDevEnv) || envFlag === 'mock' || flag === 'mock'
}
const isDevPremiumEnabled = () => {
  const flag = isBrowser ? window.localStorage.getItem('DEV_PREMIUM') : null
  const envFlag = typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_DEV_PREMIUM : undefined
  return (envFlag === 'true') || flag === '1' || flag === 'true'
}

class AuthManager {
  constructor() {
    this.supabase = supabase
    this.user = null
    this.subscription = null
    this.session = null
    this.initialized = false
  }

  // Initialize auth and load user data
  async initialize() {
    if (this.initialized) return
    
    try {
      if (this.supabase) {
        // Get current session
        const { data: { session }, error } = await this.supabase.auth.getSession()
        
        if (session && !error) {
          this.session = session
          this.user = session.user
          
          // Load user profile and subscription
          await this.loadUserProfile(session.user.id)
        }
        
        // Set up auth state change listener
        this.supabase.auth.onAuthStateChange(async (event, session) => {
          this.session = session
          this.user = session?.user || null
          
          if (session?.user) {
            await this.loadUserProfile(session.user.id)
          } else {
            this.subscription = null
          }
        })
      } else if (isMockAuthEnabled() && isBrowser) {
        // Restore mock session from localStorage in dev
        const storedUser = window.localStorage.getItem('mock_user')
        const storedPlan = window.localStorage.getItem('mock_plan')
        if (storedUser) {
          this.user = JSON.parse(storedUser)
          this.session = { user: this.user }
          const plan = storedPlan || (isDevPremiumEnabled() ? 'premium' : 'free')
          this.subscription = {
            plan,
            status: 'active',
            features: this.getDefaultFeatures(plan)
          }
        }
      }
      
      this.initialized = true
    } catch (error) {
      console.error('Auth initialization failed:', error)
    }
  }

  // Load user profile and subscription data
  async loadUserProfile(userId) {
    if (!this.supabase) {
      // In mock mode, subscription is managed locally
      return
    }
    
    try {
      // Get user subscription data
      const { data: subscription } = await this.supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single()
      
      if (subscription) {
        this.subscription = subscription
      } else {
        // Default to free plan
        this.subscription = {
          plan: 'free',
          status: 'active',
          features: this.getDefaultFeatures('free')
        }
      }
    } catch (error) {
      console.error('Error loading user profile:', error)
      // Default to free plan on error
      this.subscription = {
        plan: 'free',
        status: 'active',
        features: this.getDefaultFeatures('free')
      }
    }
  }

  // Get default features for a plan
  getDefaultFeatures(plan) {
    const features = {
      free: {
        maxResumes: 1,
        maxEnhancements: 5,
        maxDownloads: 3,
        allowedFeatures: ['basic-resume-builder', 'ats-optimizer', 'grammar-checker'],
        blockedFeatures: ['job-analysis', 'cover-letter', 'premium-templates', 'ai-enhancement', 'linkedin-optimization']
      },
      basic: {
        maxResumes: 5,
        maxEnhancements: 20,
        maxDownloads: 20,
        allowedFeatures: ['basic-resume-builder', 'ats-optimizer', 'grammar-checker', 'job-analysis', 'basic-templates'],
        blockedFeatures: ['cover-letter', 'premium-templates', 'ai-enhancement', 'linkedin-optimization']
      },
      premium: {
        maxResumes: 'unlimited',
        maxEnhancements: 'unlimited',
        maxDownloads: 'unlimited',
        allowedFeatures: 'all',
        blockedFeatures: []
      }
    }
    
    return features[plan] || features.free
  }

  // Check if user can access a feature
  canAccessFeature(featureName) {
    // If no subscription data, default to blocking premium features
    if (!this.subscription) {
      const freeFeatures = this.getDefaultFeatures('free')
      return !freeFeatures.blockedFeatures.includes(featureName)
    }
    
    const features = this.subscription.features || this.getDefaultFeatures(this.subscription.plan)
    
    // If allowedFeatures is 'all', grant access
    if (features.allowedFeatures === 'all') return true
    
    // Check if feature is explicitly blocked
    if (features.blockedFeatures?.includes(featureName)) return false
    
    // Check if feature is explicitly allowed
    if (features.allowedFeatures?.includes(featureName)) return true
    
    // Default to false for unspecified features
    return false
  }

  // Get feature access details (for showing limits/usage)
  getFeatureAccess(featureName) {
    const hasAccess = this.canAccessFeature(featureName)
    const features = this.subscription?.features || this.getDefaultFeatures('free')
    
    return {
      hasAccess,
      plan: this.subscription?.plan || 'free',
      limits: features,
      requiresUpgrade: !hasAccess,
      upgradeMessage: !hasAccess ? `Upgrade to access ${featureName.replace(/-/g, ' ')}` : null
    }
  }

  // OAuth Sign In Methods
  async signInWithGoogle() {
    if (!this.supabase) {
      return { success: false, error: 'Authentication not configured' }
    }
    
    try {
      const { data, error } = await this.supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          scopes: 'email profile'
        }
      })
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Google sign in error:', error)
      return { success: false, error: error.message }
    }
  }

  async signInWithGitHub() {
    if (!this.supabase) {
      return { success: false, error: 'Authentication not configured' }
    }
    
    try {
      const { data, error } = await this.supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          scopes: 'read:user user:email'
        }
      })
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('GitHub sign in error:', error)
      return { success: false, error: error.message }
    }
  }

  async signInWithLinkedIn() {
    if (!this.supabase) {
      return { success: false, error: 'Authentication not configured' }
    }
    
    try {
      const { data, error } = await this.supabase.auth.signInWithOAuth({
        provider: 'linkedin',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          scopes: 'r_emailaddress r_liteprofile'
        }
      })
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('LinkedIn sign in error:', error)
      return { success: false, error: error.message }
    }
  }

  // Email/Password Sign In
  async signIn(email, password) {
    // Mock/dev path
    if (!this.supabase && isMockAuthEnabled()) {
      const mockUser = {
        id: 'dev-' + Math.random().toString(36).slice(2, 10),
        email,
        app_metadata: { provider: 'email' },
        user_metadata: { full_name: email.split('@')[0] }
      }
      this.user = mockUser
      this.session = { user: mockUser }
      const plan = isDevPremiumEnabled() ? 'premium' : 'free'
      this.subscription = {
        plan,
        status: 'active',
        features: this.getDefaultFeatures(plan)
      }
      if (isBrowser) {
        window.localStorage.setItem('mock_user', JSON.stringify(mockUser))
        window.localStorage.setItem('mock_plan', plan)
      }
      return { success: true, user: mockUser }
    }
    
    if (!this.supabase) {
      return { success: false, error: 'Authentication service not configured. Please check environment variables.' }
    }
    
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      
      this.session = data.session
      this.user = data.user
      await this.loadUserProfile(data.user.id)
      
      return { success: true, user: data.user }
    } catch (error) {
      console.error('Sign in error:', error)
      return { success: false, error: error.message }
    }
  }

  // Sign Up
  async signUp(email, password, fullName) {
    // Mock/dev path
    if (!this.supabase && isMockAuthEnabled()) {
      const mockUser = {
        id: 'dev-' + Math.random().toString(36).slice(2, 10),
        email,
        app_metadata: { provider: 'email' },
        user_metadata: { full_name: fullName }
      }
      this.user = mockUser
      this.session = { user: mockUser }
      const plan = isDevPremiumEnabled() ? 'premium' : 'free'
      this.subscription = {
        plan,
        status: 'active',
        features: this.getDefaultFeatures(plan)
      }
      if (isBrowser) {
        window.localStorage.setItem('mock_user', JSON.stringify(mockUser))
        window.localStorage.setItem('mock_plan', plan)
      }
      return { success: true, user: mockUser }
    }
    
    if (!this.supabase) {
      return { success: false, error: 'Authentication service not configured. Please check environment variables.' }
    }
    
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName
          }
        }
      })
      
      if (error) throw error
      
      // Create user profile with free plan
      if (data.user) {
        await this.supabase.from('users').insert({
          id: data.user.id,
          email: data.user.email,
          full_name: fullName,
          created_at: new Date().toISOString()
        })
      }
      
      return { success: true, user: data.user }
    } catch (error) {
      console.error('Sign up error:', error)
      return { success: false, error: error.message }
    }
  }

  // Sign Out
  async signOut() {
    if (!this.supabase) {
      this.user = null
      this.subscription = null
      this.session = null
      if (isBrowser) {
        window.localStorage.removeItem('mock_user')
        window.localStorage.removeItem('mock_plan')
      }
      return { success: true }
    }
    
    try {
      const { error } = await this.supabase.auth.signOut()
      if (error) throw error
      
      this.user = null
      this.subscription = null
      this.session = null
      
      return { success: true }
    } catch (error) {
      console.error('Sign out error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get current user
  getCurrentUser() {
    return this.user
  }

  // Check if authenticated
  isAuthenticated() {
    return !!this.user
  }

  // Get subscription plan
  getSubscriptionPlan() {
    return this.subscription?.plan || 'free'
  }

  // Update user subscription (after payment)
  async updateUserSubscription(userId, planType) {
    if (!this.supabase) {
      return { success: false, error: 'Authentication service not configured. Please check environment variables.' }
    }
    
    try {
      const { data, error } = await this.supabase
        .from('subscriptions')
        .upsert({
          user_id: userId,
          plan: planType,
          status: 'active',
          started_at: new Date().toISOString(),
          features: this.getDefaultFeatures(planType)
        })
        .select()
        .single()
      
      if (error) throw error
      
      this.subscription = data
      return { success: true, subscription: data }
    } catch (error) {
      console.error('Update subscription error:', error)
      return { success: false, error: error.message }
    }
  }
}

// Create singleton instance
export const authManager = new AuthManager()

// Initialize immediately
if (typeof window !== 'undefined') {
  authManager.initialize()
}

export default authManager
