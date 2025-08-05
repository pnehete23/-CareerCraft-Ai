import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabase } from '@/lib/supabase'

export async function POST(request) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-razorpay-signature')
    
    // Verify webhook signature
    if (!signature) {
      console.error('Missing Razorpay signature')
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
      .update(body)
      .digest('hex')

    if (signature !== expectedSignature) {
      console.error('Invalid Razorpay webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const event = JSON.parse(body)
    console.log('Razorpay webhook event:', event.event)

    switch (event.event) {
      case 'payment.captured':
        await handlePaymentCaptured(event.payload.payment.entity)
        break
        
      case 'payment.failed':
        await handlePaymentFailed(event.payload.payment.entity)
        break
        
      case 'order.paid':
        await handleOrderPaid(event.payload.order.entity)
        break
        
      case 'subscription.activated':
        await handleSubscriptionActivated(event.payload.subscription.entity)
        break
        
      case 'subscription.cancelled':
        await handleSubscriptionCancelled(event.payload.subscription.entity)
        break
        
      default:
        console.log('Unhandled webhook event:', event.event)
    }

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function handlePaymentCaptured(payment) {
  try {
    console.log('Processing payment captured:', payment.id)
    
    // Update order status
    const { error } = await supabase
      .from('orders')
      .update({
        status: 'captured',
        razorpay_payment_id: payment.id,
        captured_at: new Date().toISOString(),
        metadata: { webhook_event: 'payment.captured' }
      })
      .eq('razorpay_order_id', payment.order_id)

    if (error) {
      console.error('Error updating order for captured payment:', error)
    } else {
      console.log('Order updated successfully for payment:', payment.id)
    }

    // TODO: Send confirmation email, generate invoice, etc.
    
  } catch (error) {
    console.error('Error handling payment captured:', error)
  }
}

async function handlePaymentFailed(payment) {
  try {
    console.log('Processing payment failed:', payment.id)
    
    // Update order status
    const { error } = await supabase
      .from('orders')
      .update({
        status: 'failed',
        failed_at: new Date().toISOString(),
        failure_reason: payment.error_description || 'Payment failed',
        metadata: { 
          webhook_event: 'payment.failed',
          error_code: payment.error_code,
          error_description: payment.error_description
        }
      })
      .eq('razorpay_order_id', payment.order_id)

    if (error) {
      console.error('Error updating order for failed payment:', error)
    } else {
      console.log('Order updated successfully for failed payment:', payment.id)
    }

    // TODO: Send failure notification, retry logic, etc.
    
  } catch (error) {
    console.error('Error handling payment failed:', error)
  }
}

async function handleOrderPaid(order) {
  try {
    console.log('Processing order paid:', order.id)
    
    // This is called when an order is fully paid
    // Activate user subscription/credits
    const { data: orderData, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('razorpay_order_id', order.id)
      .single()

    if (fetchError || !orderData) {
      console.error('Error fetching order data:', fetchError)
      return
    }

    // Update user subscription based on plan
    if (orderData.user_email && orderData.plan) {
      const planFeatures = {
        basic: { credits: 20, features: ['basic-resume-builder', 'ats-optimizer', 'cover-letter'] },
        premium: { credits: 100, features: 'all' },
        pro: { credits: 1000, features: 'all' }
      }

      const features = planFeatures[orderData.plan] || planFeatures.basic

      // Update or create subscription
      const { error: subError } = await supabase
        .from('subscriptions')
        .upsert({
          user_email: orderData.user_email,
          user_id: orderData.user_id,
          plan: orderData.plan,
          status: 'active',
          payment_id: order.payments?.[0]?.id,
          order_id: order.id,
          amount: orderData.amount,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
          features: features
        })

      if (subError) {
        console.error('Error updating subscription:', subError)
      } else {
        console.log('Subscription activated for user:', orderData.user_email)
      }
    }
    
  } catch (error) {
    console.error('Error handling order paid:', error)
  }
}

async function handleSubscriptionActivated(subscription) {
  try {
    console.log('Processing subscription activated:', subscription.id)
    
    // Handle recurring subscription activation
    // This is for future recurring subscription support
    
  } catch (error) {
    console.error('Error handling subscription activated:', error)
  }
}

async function handleSubscriptionCancelled(subscription) {
  try {
    console.log('Processing subscription cancelled:', subscription.id)
    
    // Handle subscription cancellation
    // Update subscription status in database
    
  } catch (error) {
    console.error('Error handling subscription cancelled:', error)
  }
}