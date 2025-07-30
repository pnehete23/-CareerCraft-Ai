// Premium subscription management with Razorpay
import { supabase } from './auth'

// Conditional Razorpay initialization to prevent errors with dummy keys
let razorpay = null
if (process.env.RAZORPAY_KEY_ID && 
    process.env.RAZORPAY_KEY_SECRET && 
    process.env.RAZORPAY_KEY_ID !== 'dummy_secret_key_for_development' &&
    !process.env.RAZORPAY_KEY_ID.includes('dummy')) {
  try {
    const Razorpay = require('razorpay')
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  } catch (error) {
    console.warn('Razorpay initialization skipped in development:', error.message)
  }
}

export class SubscriptionManager {
  constructor() {
    this.plans = {
      monthly: {
        id: 'plan_monthly_premium',
        name: 'Monthly Premium',
        amount: 499, // ₹499 per month
        currency: 'INR',
        interval: 'monthly',
        features: [
          'Unlimited PDF downloads',
          'Advanced LaTeX templates',
          'AI content generation',
          'Cover letter creation',
          'Resume upskilling',
          'Analytics dashboard',
          'Priority support'
        ]
      },
      yearly: {
        id: 'plan_yearly_premium',
        name: 'Yearly Premium',
        amount: 4999, // ₹4999 per year (2 months free)
        currency: 'INR',
        interval: 'yearly',
        features: [
          'All Monthly Premium features',
          '2 months free',
          'Advanced AI suggestions',
          'Custom template creation',
          'Bulk resume generation',
          'API access',
          '24/7 priority support'
        ]
      }
    }
  }

  // Create subscription order
  async createSubscription(userId, planType = 'monthly') {
    try {
      const plan = this.plans[planType]
      if (!plan) throw new Error('Invalid plan type')

      // In development mode without valid Razorpay keys, simulate subscription
      if (!razorpay) {
        console.log('Development mode: Simulating subscription creation')
        
        const mockSubscription = {
          id: `sub_mock_${Date.now()}`,
          status: 'active',
          created_at: new Date().toISOString()
        }

        // Store mock subscription in database (if Supabase is available)
        try {
          await supabase
            .from('subscriptions')
            .insert([{
              id: mockSubscription.id,
              user_id: userId,
              plan_type: planType,
              amount: plan.amount,
              currency: plan.currency,
              status: 'active',
              razorpay_subscription_id: mockSubscription.id,
              created_at: new Date().toISOString(),
              expires_at: this.calculateExpiryDate(planType)
            }])
        } catch (dbError) {
          console.warn('Database not available:', dbError.message)
        }

        return {
          success: true,
          subscription: mockSubscription,
          message: 'Development mode: Mock subscription created'
        }
      }

      // Create Razorpay subscription
      const subscription = await razorpay.subscriptions.create({
        plan_id: plan.id,
        customer_notify: 1,
        total_count: planType === 'yearly' ? 1 : 12,
        notes: {
          user_id: userId,
          plan_type: planType
        }
      })

      // Store subscription in database
      await supabase
        .from('subscriptions')
        .insert([{
          id: subscription.id,
          user_id: userId,
          plan_type: planType,
          amount: plan.amount,
          currency: plan.currency,
          status: 'created',
          razorpay_subscription_id: subscription.id,
          created_at: new Date().toISOString(),
          expires_at: this.calculateExpiryDate(planType)
        }])

      return { subscription, plan }
    } catch (error) {
      console.error('Subscription creation error:', error)
      throw error
    }
  }

  // Handle subscription payment success
  async handlePaymentSuccess(paymentData) {
    try {
      const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = paymentData

      // Verify payment signature
      const isValid = this.verifyPaymentSignature(paymentData)
      if (!isValid) throw new Error('Invalid payment signature')

      // Update subscription status
      const { data: subscription, error } = await supabase
        .from('subscriptions')
        .update({
          status: 'active',
          razorpay_payment_id,
          activated_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('razorpay_subscription_id', razorpay_subscription_id)
        .select()
        .single()

      if (error) throw error

      // Update user profile to premium
      await supabase
        .from('user_profiles')
        .update({
          user_type: 'premium',
          subscription_status: 'active',
          updated_at: new Date().toISOString()
        })
        .eq('id', subscription.user_id)

      return { success: true, subscription }
    } catch (error) {
      console.error('Payment success handling error:', error)
      return { success: false, error: error.message }
    }
  }

  // Cancel subscription
  async cancelSubscription(subscriptionId) {
    try {
      // Cancel in Razorpay
      await razorpay.subscriptions.cancel(subscriptionId)

      // Update database
      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('razorpay_subscription_id', subscriptionId)

      if (error) throw error

      return { success: true }
    } catch (error) {
      console.error('Subscription cancellation error:', error)
      return { success: false, error: error.message }
    }
  }

  // Get user subscription details
  async getUserSubscription(userId) {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single()

      if (error && error.code !== 'PGRST116') throw error

      return data
    } catch (error) {
      console.error('Subscription fetch error:', error)
      return null
    }
  }

  // Check subscription status
  async checkSubscriptionStatus(subscriptionId) {
    try {
      const subscription = await razorpay.subscriptions.fetch(subscriptionId)
      
      // Update local database if status changed
      await supabase
        .from('subscriptions')
        .update({
          status: subscription.status,
          updated_at: new Date().toISOString()
        })
        .eq('razorpay_subscription_id', subscriptionId)

      return subscription
    } catch (error) {
      console.error('Subscription status check error:', error)
      return null
    }
  }

  // Calculate expiry date
  calculateExpiryDate(planType) {
    const now = new Date()
    if (planType === 'yearly') {
      now.setFullYear(now.getFullYear() + 1)
    } else {
      now.setMonth(now.getMonth() + 1)
    }
    return now.toISOString()
  }

  // Verify payment signature
  verifyPaymentSignature(paymentData) {
    const crypto = require('crypto')
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = paymentData
    
    const body = razorpay_payment_id + '|' + razorpay_subscription_id
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex')

    return expectedSignature === razorpay_signature
  }

  // Get subscription analytics
  async getSubscriptionAnalytics() {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('plan_type, status, created_at, amount')
        .order('created_at', { ascending: false })

      if (error) throw error

      // Calculate metrics
      const totalRevenue = data
        .filter(sub => sub.status === 'active')
        .reduce((sum, sub) => sum + sub.amount, 0)

      const planDistribution = data.reduce((acc, sub) => {
        acc[sub.plan_type] = (acc[sub.plan_type] || 0) + 1
        return acc
      }, {})

      const statusDistribution = data.reduce((acc, sub) => {
        acc[sub.status] = (acc[sub.status] || 0) + 1
        return acc
      }, {})

      return {
        totalRevenue,
        totalSubscriptions: data.length,
        planDistribution,
        statusDistribution,
        recentSubscriptions: data.slice(0, 10)
      }
    } catch (error) {
      console.error('Subscription analytics error:', error)
      return null
    }
  }
}

export const subscriptionManager = new SubscriptionManager()
