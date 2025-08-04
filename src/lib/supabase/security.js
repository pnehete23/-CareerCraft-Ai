import { supabase } from './supabase.js'

// Rate limiting implementation
class RateLimiter {
  constructor() {
    this.requests = new Map()
  }

  isAllowed(identifier, maxRequests = 10, windowMs = 60000) {
    const now = Date.now()
    const windowStart = now - windowMs
    
    if (!this.requests.has(identifier)) {
      this.requests.set(identifier, [])
    }
    
    const requests = this.requests.get(identifier)
    
    // Remove old requests outside the window
    const validRequests = requests.filter(timestamp => timestamp > windowStart)
    this.requests.set(identifier, validRequests)
    
    if (validRequests.length >= maxRequests) {
      return false
    }
    
    validRequests.push(now)
    return true
  }

  getRemainingRequests(identifier, maxRequests = 10, windowMs = 60000) {
    const now = Date.now()
    const windowStart = now - windowMs
    
    if (!this.requests.has(identifier)) {
      return maxRequests
    }
    
    const requests = this.requests.get(identifier)
    const validRequests = requests.filter(timestamp => timestamp > windowStart)
    
    return Math.max(0, maxRequests - validRequests.length)
  }
}

export const rateLimiter = new RateLimiter()

// Input validation utilities
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password) => {
  return password && password.length >= 8
}

export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .trim()
    .substring(0, 1000) // Limit length
}

// Audit logging
export const auditLog = async (userId, action, details = {}) => {
  try {
    await supabase.from('audit_logs').insert({
      user_id: userId,
      action,
      details,
      ip_address: 'unknown', // Will be set by middleware
      user_agent: 'unknown', // Will be set by middleware
      created_at: new Date().toISOString()
    })
  } catch (error) {
    console.error('Audit logging failed:', error)
  }
}

// Session validation
export const validateSession = async (session) => {
  if (!session) return false
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser(session.access_token)
    if (error || !user) return false
    
    return user.id === session.user.id
  } catch (error) {
    console.error('Session validation error:', error)
    return false
  }
}

// User permissions check
export const checkUserPermissions = async (userId, requiredPlan = 'free') => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('plan, credits')
      .eq('id', userId)
      .single()
    
    if (error || !user) return false
    
    const planHierarchy = { 'free': 0, 'basic': 1, 'premium': 2, 'pro': 3 }
    const userPlanLevel = planHierarchy[user.plan] || 0
    const requiredPlanLevel = planHierarchy[requiredPlan] || 0
    
    return userPlanLevel >= requiredPlanLevel
  } catch (error) {
    console.error('Permission check error:', error)
    return false
  }
} 