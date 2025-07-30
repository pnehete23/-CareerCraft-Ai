// Authentication system with Supabase
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Conditional Supabase initialization
export let supabase = null
if (supabaseUrl && 
    supabaseAnonKey && 
    !supabaseUrl.includes('dummy') && 
    !supabaseAnonKey.includes('dummy')) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey)
  } catch (error) {
    console.warn('Supabase initialization failed:', error.message)
  }
}

export class AuthManager {
  constructor() {
    this.currentUser = null
    this.isLoading = false
    this.subscription = null
    this.initialized = false
  }

  // Initialize the auth manager
  async initialize() {
    if (this.initialized) return this.currentUser

    try {
      this.initialized = true // Set flag immediately to prevent race conditions
      
      // In development mode, check for stored user
      if (!supabase) {
        const storedUser = typeof window !== 'undefined' ? 
          localStorage.getItem('mockUser') : null
        
        if (storedUser) {
          try {
            this.currentUser = JSON.parse(storedUser)
          } catch (error) {
            console.warn('Failed to parse stored user:', error)
            localStorage.removeItem('mockUser')
            this.currentUser = null
          }
        }
        
        // Create a default premium user if none exists
        if (!this.currentUser) {
          this.currentUser = {
            id: `user_default_${Date.now()}`,
            email: 'premium@example.com',
            full_name: 'Premium User',
            user_type: 'premium',
            subscription_status: 'active',
            created_at: new Date().toISOString()
          }
          if (typeof window !== 'undefined') {
            localStorage.setItem('mockUser', JSON.stringify(this.currentUser))
          }
        }
        
        return this.currentUser
      }

      // Production mode with Supabase
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        await this.loadUserProfile(session.user.id)
      }
      
      return this.currentUser
    } catch (error) {
      console.error('Auth initialization failed:', error)
      return null
    }
  }

  // Sign up new user
  async signUp(email, password, userData = {}) {
    try {
      // Development mode without Supabase
      if (!supabase) {
        console.log('Development mode: Simulating user signup')
        const mockUser = {
          id: `user_mock_${Date.now()}`,
          email,
          full_name: userData.fullName || email.split('@')[0],
          user_type: 'premium', // Make everyone premium by default
          subscription_status: 'active',
          created_at: new Date().toISOString()
        }
        
        this.currentUser = mockUser
        // Store in localStorage for persistence
        if (typeof window !== 'undefined') {
          localStorage.setItem('mockUser', JSON.stringify(mockUser))
        }
        
        return { 
          success: true,
          user: mockUser, 
          message: 'Development mode: Mock user created'
        }
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.fullName,
            user_type: userData.userType || 'free',
            created_at: new Date().toISOString()
          }
        }
      })

      if (error) throw error

      // Create user profile
      if (data.user) {
        await this.createUserProfile(data.user.id, {
          email,
          full_name: userData.fullName,
          user_type: 'free',
          subscription_status: 'inactive',
          credits_remaining: 3, // Free tier gets 3 PDF downloads
          resumes_created: 0,
          cover_letters_created: 0
        })
      }

      return { 
        success: true,
        user: data.user, 
        message: 'Account created successfully'
      }
    } catch (error) {
      return { 
        success: false,
        error: error.message 
      }
    }
  }

  // Sign in existing user
  async signIn(email, password) {
    try {
      // Development mode without Supabase
      if (!supabase) {
        console.log('Development mode: Simulating user signin')
        const mockUser = {
          id: `user_mock_${Date.now()}`,
          email,
          full_name: email.split('@')[0],
          user_type: 'premium', // Make everyone premium by default
          subscription_status: 'active',
          created_at: new Date().toISOString()
        }
        
        this.currentUser = mockUser
        // Store in localStorage for persistence
        if (typeof window !== 'undefined') {
          localStorage.setItem('mockUser', JSON.stringify(mockUser))
        }
        
        return { 
          success: true,
          user: mockUser, 
          message: 'Development mode: Mock user signed in'
        }
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      // Load user profile and subscription
      if (data.user) {
        await this.loadUserProfile(data.user.id)
      }

      return { user: data.user, error: null }
    } catch (error) {
      return { user: null, error: error.message }
    }
  }

  // OAuth Sign In with Google
  async signInWithGoogle() {
    try {
      // Development mode without Supabase
      if (!supabase) {
        console.log('Development mode: Simulating Google OAuth')
        const mockUser = {
          id: `user_google_${Date.now()}`,
          email: 'user@gmail.com',
          full_name: 'Google User',
          avatar_url: 'https://via.placeholder.com/150',
          provider: 'google',
          user_type: 'premium', // Make everyone premium by default
          subscription_status: 'active',
          created_at: new Date().toISOString()
        }
        
        this.currentUser = mockUser
        // Store in localStorage for persistence
        if (typeof window !== 'undefined') {
          localStorage.setItem('mockUser', JSON.stringify(mockUser))
        }
        
        return { 
          success: true,
          user: mockUser, 
          message: 'Development mode: Mock Google OAuth completed'
        }
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        }
      })

      if (error) throw error

      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // OAuth Sign In with GitHub
  async signInWithGitHub() {
    try {
      // Development mode without Supabase
      if (!supabase) {
        console.log('Development mode: Simulating GitHub OAuth')
        const mockUser = {
          id: `user_github_${Date.now()}`,
          email: 'developer@github.com',
          full_name: 'GitHub Developer',
          avatar_url: 'https://via.placeholder.com/150',
          provider: 'github',
          user_type: 'premium', // Make everyone premium by default
          subscription_status: 'active',
          created_at: new Date().toISOString()
        }
        
        this.currentUser = mockUser
        // Store in localStorage for persistence
        if (typeof window !== 'undefined') {
          localStorage.setItem('mockUser', JSON.stringify(mockUser))
        }
        
        return { 
          success: true,
          user: mockUser, 
          message: 'Development mode: Mock GitHub OAuth completed'
        }
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })

      if (error) throw error

      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // OAuth Sign In with LinkedIn
  async signInWithLinkedIn() {
    try {
      // Development mode without Supabase
      if (!supabase) {
        console.log('Development mode: Simulating LinkedIn OAuth')
        const mockUser = {
          id: `user_linkedin_${Date.now()}`,
          email: 'professional@linkedin.com',
          full_name: 'LinkedIn Professional',
          avatar_url: 'https://via.placeholder.com/150',
          provider: 'linkedin',
          user_type: 'premium', // Make everyone premium by default
          subscription_status: 'active',
          created_at: new Date().toISOString()
        }
        
        this.currentUser = mockUser
        // Store in localStorage for persistence
        if (typeof window !== 'undefined') {
          localStorage.setItem('mockUser', JSON.stringify(mockUser))
        }
        
        return { 
          success: true,
          user: mockUser, 
          message: 'Development mode: Mock LinkedIn OAuth completed'
        }
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'linkedin_oidc',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })

      if (error) throw error

      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // Sign out user
  async signOut() {
    try {
      // Clear current user state
      this.currentUser = null
      this.subscription = null
      this.initialized = false // Reset initialization flag
      
      // Clear localStorage in development mode
      if (typeof window !== 'undefined') {
        localStorage.removeItem('mockUser')
      }
      
      // Production mode with Supabase
      if (supabase) {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      }

      return { error: null }
    } catch (error) {
      return { error: error.message }
    }
  }

  // Create user profile in database
  async createUserProfile(userId, profileData) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .insert([{
          id: userId,
          ...profileData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])

      if (error) throw error
      return data
    } catch (error) {
      console.error('Profile creation error:', error)
      throw error
    }
  }

  // Load user profile and subscription data
  async loadUserProfile(userId) {
    try {
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (profileError) throw profileError

      const { data: subscription, error: subError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single()

      this.currentUser = profile
      this.subscription = subscription || null

      return { profile, subscription }
    } catch (error) {
      console.error('Profile loading error:', error)
      return { profile: null, subscription: null }
    }
  }

  // Check if user has premium access
  isPremiumUser() {
    // 🚀 PREMIUM BY DEFAULT FOR TESTING - FUNDING READY MVP
    // All users get premium access for testing premium AI features
    return true
    
    // Original logic (commented for testing):
    /*
    // In development mode, everyone is premium
    if (!supabase && this.currentUser) {
      return this.currentUser.user_type === 'premium' && 
             this.currentUser.subscription_status === 'active'
    }
    
    // Production mode - check subscription
    return this.subscription && 
           this.subscription.status === 'active' && 
           new Date(this.subscription.expires_at) > new Date()
    */
  }

  // Check if user can download PDF
  canDownloadPDF() {
    if (this.isPremiumUser()) return true
    return this.currentUser && this.currentUser.credits_remaining > 0
  }

  // Check if user can access feature
  canAccessFeature(feature) {
    // 🚀 ALL FEATURES UNLOCKED FOR TESTING - FUNDING READY MVP
    return true
    
    // Original logic (commented for testing):
    /*
    const premiumFeatures = [
      'unlimited_downloads',
      'advanced_templates',
      'ai_content_generation',
      'cover_letter_creation',
      'resume_upskilling',
      'analytics_dashboard',
      'interview_prep',
      'skill_gap_analysis',
      'career_optimization',
      'salary_negotiation',
      'ats_optimization'
    ]

    if (premiumFeatures.includes(feature)) {
      return this.isPremiumUser()
    }

    return true // Free features
    */
  }

  // Use credit for PDF download
  async usePDFCredit() {
    if (this.isPremiumUser()) return { success: true }

    if (!this.currentUser || this.currentUser.credits_remaining <= 0) {
      return { success: false, error: 'No credits remaining' }
    }

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ 
          credits_remaining: this.currentUser.credits_remaining - 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', this.currentUser.id)

      if (error) throw error

      this.currentUser.credits_remaining -= 1
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // Track usage analytics
  async trackUsage(action, metadata = {}) {
    if (!this.currentUser) return

    try {
      // Skip tracking in development mode when supabase is not available
      if (!supabase) {
        console.log('Analytics tracking (dev mode):', { action, metadata })
        return
      }

      await supabase
        .from('usage_analytics')
        .insert([{
          user_id: this.currentUser.id,
          action,
          metadata,
          timestamp: new Date().toISOString()
        }])
    } catch (error) {
      console.error('Analytics tracking error:', error)
    }
  }

  // Get user analytics
  async getUserAnalytics(timeframe = '30 days') {
    if (!this.currentUser) return null

    try {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - (timeframe === '30 days' ? 30 : 7))

      const { data, error } = await supabase
        .from('usage_analytics')
        .select('*')
        .eq('user_id', this.currentUser.id)
        .gte('timestamp', startDate.toISOString())
        .order('timestamp', { ascending: false })

      if (error) throw error
      return data
    } catch (error) {
      console.error('Analytics fetch error:', error)
      return null
    }
  }

  // Listen to auth state changes
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await this.loadUserProfile(session.user.id)
      } else {
        this.currentUser = null
        this.subscription = null
      }
      callback(event, session, this.currentUser, this.subscription)
    })
  }
}

// Export singleton instance
export const authManager = new AuthManager()
