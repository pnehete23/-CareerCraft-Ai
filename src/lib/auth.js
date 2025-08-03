// Simple auth manager for feature access
class AuthManager {
  constructor() {
    this.user = null
    this.subscription = null
  }

  // Check if user can access a premium feature
  canAccessFeature(featureName) {
    // For now, allow all features to avoid runtime errors
    // In production, you would check actual subscription status
    return true
    
    // Example production logic:
    // const premiumFeatures = [
    //   'job_analysis', 
    //   'cover_letter_generation', 
    //   'premium_templates', 
    //   'ai_optimization'
    // ]
    // 
    // if (!premiumFeatures.includes(featureName)) {
    //   return true // Free feature
    // }
    // 
    // return this.subscription?.plan === 'premium' || this.subscription?.plan === 'pro'
  }

  // Get current user
  getCurrentUser() {
    return this.user
  }

  // Set user data
  setUser(userData) {
    this.user = userData
  }

  // Set subscription data
  setSubscription(subscriptionData) {
    this.subscription = subscriptionData
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.user
  }

  // Get subscription plan
  getSubscriptionPlan() {
    return this.subscription?.plan || 'free'
  }

  // Initialize auth (would typically load from localStorage/API)
  async initialize() {
    try {
      // In production, you would load user data from localStorage/API
      // For now, just set a default state
      this.user = {
        id: 'demo-user',
        email: 'user@example.com',
        name: 'Demo User'
      }
      
      this.subscription = {
        plan: 'premium', // Set to premium to allow all features
        status: 'active'
      }
    } catch (error) {
      console.error('Auth initialization failed:', error)
    }
  }

  // Sign in user
  async signIn(email, password) {
    try {
      // For demo purposes, accept any valid email/password
      if (!email || !password) {
        return { success: false, error: 'Email and password are required' }
      }

      // In production, you would validate against a database
      this.user = {
        id: `user-${Date.now()}`,
        email: email,
        name: email.split('@')[0]
      }

      return { success: true, user: this.user }
    } catch (error) {
      console.error('Sign in error:', error)
      return { success: false, error: 'Sign in failed' }
    }
  }

  // Sign out user
  async signOut() {
    try {
      this.user = null
      this.subscription = null
      return { success: true }
    } catch (error) {
      console.error('Sign out error:', error)
      return { success: false, error: 'Sign out failed' }
    }
  }

  // Update user premium status
  async updateUserPremiumStatus(userId, isPremium) {
    try {
      if (this.user && this.user.id === userId) {
        if (!this.subscription) {
          this.subscription = {}
        }
        this.subscription.plan = isPremium ? 'premium' : 'free'
        this.subscription.status = isPremium ? 'active' : 'inactive'
        return { success: true }
      }
      return { success: false, error: 'User not found' }
    } catch (error) {
      console.error('Update premium status error:', error)
      return { success: false, error: 'Failed to update premium status' }
    }
  }
}

// Create singleton instance
export const authManager = new AuthManager()

// Initialize immediately
authManager.initialize()

export default authManager
