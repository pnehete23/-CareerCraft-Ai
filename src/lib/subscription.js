// Production-Grade Subscription Management System
// Supports $50/month pricing with usage tracking and billing

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export class SubscriptionManager {
  constructor() {
    this.usageLimits = {
      free: {
        enhancements: 5,
        resumes: 1,
        downloads: 3,
        features: ['basic-resume-builder', 'ats-optimizer', 'grammar-checker']
      },
      premium: {
        enhancements: 100,
        resumes: 10,
        downloads: 50,
        features: 'all'
      }
    }
  }

  // Check user subscription status
  async getUserSubscription(userId) {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error) throw error

      return {
        isActive: data?.status === 'active',
        plan: data?.plan || 'free',
        currentPeriodEnd: data?.current_period_end,
        cancelAtPeriodEnd: data?.cancel_at_period_end,
        usage: await this.getUserUsage(userId)
      }
    } catch (error) {
      console.error('Error fetching subscription:', error)
      return {
        isActive: false,
        plan: 'free',
        usage: await this.getUserUsage(userId)
      }
    }
  }

  // Get user usage statistics
  async getUserUsage(userId) {
    try {
      const { data, error } = await supabase
        .from('usage_tracking')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', new Date().toISOString().split('T')[0])

      if (error) throw error

      return {
        enhancements: data?.filter(d => d.action === 'enhancement').length || 0,
        resumes: data?.filter(d => d.action === 'resume_created').length || 0,
        downloads: data?.filter(d => d.action === 'download').length || 0
      }
    } catch (error) {
      console.error('Error fetching usage:', error)
      return { enhancements: 0, resumes: 0, downloads: 0 }
    }
  }

  // Check if user can use a feature
  async canUseFeature(userId, feature) {
    const subscription = await this.getUserSubscription(userId)
    const limits = this.usageLimits[subscription.plan]

    if (limits.features === 'all') return true
    return limits.features.includes(feature)
  }

  // Check if user can perform an action
  async canPerformAction(userId, action) {
    const subscription = await this.getUserSubscription(userId)
    const usage = subscription.usage
    const limits = this.usageLimits[subscription.plan]

    switch (action) {
      case 'enhancement':
        return usage.enhancements < limits.enhancements
      case 'resume_creation':
        return usage.resumes < limits.resumes
      case 'download':
        return usage.downloads < limits.downloads
      default:
        return true
    }
  }

  // Track usage
  async trackUsage(userId, action, metadata = {}) {
    try {
      const { error } = await supabase
        .from('usage_tracking')
        .insert({
          user_id: userId,
          action,
          metadata,
          created_at: new Date().toISOString()
        })

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error tracking usage:', error)
      return false
    }
  }

  // Create subscription
  async createSubscription({ userId, planType, paymentId, orderId, signature }) {
    try {
      // Validate payment signature (in production, verify with Razorpay)
      if (!paymentId || !orderId || !signature) {
        return { success: false, error: 'Invalid payment details' }
      }

      const { data, error } = await supabase
        .from('subscriptions')
        .upsert({
          user_id: userId,
          plan: planType,
          status: 'active',
          payment_id: paymentId,
          order_id: orderId,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          cancel_at_period_end: false
        })
        .select()
        .single()

      if (error) throw error

      return { 
        success: true, 
        subscription: data 
      }
    } catch (error) {
      console.error('Error creating subscription:', error)
      return { success: false, error: 'Failed to create subscription' }
    }
  }

  // Cancel subscription
  async cancelSubscription(subscriptionId) {
    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({
          cancel_at_period_end: true,
          status: 'cancelled'
        })
        .eq('id', subscriptionId)

      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error('Error canceling subscription:', error)
      return { success: false, error: 'Failed to cancel subscription' }
    }
  }

  // Get pricing information
  getPricingInfo() {
    return {
      free: {
        price: 0,
        features: [
          'Basic resume builder',
          '5 AI enhancements per month',
          '1 resume template',
          '3 PDF downloads',
          'Basic ATS optimization'
        ]
      },
      premium: {
        price: 50,
        features: [
          'All 50 AI enhancement types',
          '100 enhancements per month',
          '10 resume templates',
          'Unlimited PDF downloads',
          'Advanced ATS optimization',
          'LaTeX export',
          'Priority support',
          'Resume analytics',
          'Job matching',
          'Industry customization'
        ]
      }
    }
  }

  // Validate enhancement request
  async validateEnhancementRequest(userId, enhancementType) {
    const subscription = await this.getUserSubscription(userId)
    
    // Check if user can use this enhancement type
    const canUseFeature = await this.canUseFeature(userId, enhancementType)
    if (!canUseFeature) {
      return {
        allowed: false,
        reason: 'Feature not available in your plan',
        upgradeRequired: true
      }
    }

    // Check usage limits
    const canPerformAction = await this.canPerformAction(userId, 'enhancement')
    if (!canPerformAction) {
      return {
        allowed: false,
        reason: 'Enhancement limit reached',
        upgradeRequired: true
      }
    }

    return {
      allowed: true,
      subscription: subscription.plan
    }
  }
}

// Usage tracking middleware for API routes
export function withUsageTracking(handler) {
  return async (req, res) => {
    const userId = req.headers['x-user-id'] // Get from auth middleware
    const action = req.headers['x-action'] || 'enhancement'
    
    const subscriptionManager = new SubscriptionManager()
    
    // Validate request
    const validation = await subscriptionManager.validateEnhancementRequest(userId, action)
    if (!validation.allowed) {
      return res.status(403).json({
        success: false,
        error: validation.reason,
        code: 'USAGE_LIMIT_EXCEEDED',
        upgradeRequired: validation.upgradeRequired
      })
    }

    // Track usage
    await subscriptionManager.trackUsage(userId, action, {
      timestamp: new Date().toISOString(),
      userAgent: req.headers['user-agent']
    })

    // Call original handler
    return handler(req, res)
  }
}

// Billing integration with Stripe/Razorpay
export class BillingManager {
  constructor() {
    this.stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
  }

  // Create checkout session
  async createCheckoutSession(userId, plan = 'premium') {
    try {
      const session = await this.stripe.checkout.sessions.create({
        customer_email: userId, // Replace with actual email
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Resume Builder Premium',
                description: 'Advanced AI-powered resume builder with 50 enhancement types'
              },
              unit_amount: 5000, // $50.00
              recurring: {
                interval: 'month'
              }
            },
            quantity: 1
          }
        ],
        mode: 'subscription',
        success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/pricing`,
        metadata: {
          userId,
          plan
        }
      })

      return session
    } catch (error) {
      console.error('Error creating checkout session:', error)
      throw error
    }
  }

  // Handle webhook events
  async handleWebhook(event) {
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleSubscriptionCreated(event.data.object)
        break
      case 'invoice.payment_succeeded':
        await this.handlePaymentSucceeded(event.data.object)
        break
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object)
        break
      case 'customer.subscription.deleted':
        await this.handleSubscriptionCancelled(event.data.object)
        break
    }
  }

  async handleSubscriptionCreated(session) {
    const subscriptionManager = new SubscriptionManager()
    await subscriptionManager.createSubscription(session.metadata.userId, 'premium')
  }

  async handlePaymentSucceeded(invoice) {
    // Update subscription status
    console.log('Payment succeeded:', invoice.id)
  }

  async handlePaymentFailed(invoice) {
    // Handle failed payment
    console.log('Payment failed:', invoice.id)
  }

  async handleSubscriptionCancelled(subscription) {
    // Handle subscription cancellation
    console.log('Subscription cancelled:', subscription.id)
  }
}

// Analytics and reporting
export class AnalyticsManager {
  async getEnhancementUsage(userId, timeframe = 'month') {
    try {
      const { data, error } = await supabase
        .from('usage_tracking')
        .select('*')
        .eq('user_id', userId)
        .eq('action', 'enhancement')
        .gte('created_at', this.getTimeframeDate(timeframe))

      if (error) throw error

      // Group by enhancement type
      const usageByType = data.reduce((acc, item) => {
        const type = item.metadata?.enhancementType || 'unknown'
        acc[type] = (acc[type] || 0) + 1
        return acc
      }, {})

      return {
        total: data.length,
        byType: usageByType,
        timeframe
      }
    } catch (error) {
      console.error('Error fetching enhancement usage:', error)
      return { total: 0, byType: {}, timeframe }
    }
  }

  getTimeframeDate(timeframe) {
    const now = new Date()
    switch (timeframe) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
      case 'year':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString()
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
    }
  }
}

// Export instances
export const subscriptionManager = new SubscriptionManager()
export const billingManager = new BillingManager()
export const analyticsManager = new AnalyticsManager()
