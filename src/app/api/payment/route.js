import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabase } from '@/lib/supabase'
import { getRazorpayInstance } from '@/lib/razorpay'

export async function POST(request) {
  try {
    const body = await request.json()
    const { amount, plan, userEmail, userName } = body

    // Validate amount
    if (!amount || amount < 1) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      )
    }

    // Create Razorpay order
    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        plan: plan || 'basic',
        userEmail: userEmail || '',
        userName: userName || ''
      }
    }

    const order = await getRazorpayInstance().orders.create(options)

    // Store order in database
    const { data, error } = await supabase
      .from('orders')
      .insert([
        {
          razorpay_order_id: order.id,
          amount: amount,
          currency: 'INR',
          plan: plan,
          user_email: userEmail,
          user_name: userName,
          status: 'created'
        }
      ])

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to store order' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    })

  } catch (error) {
    console.error('Payment order creation failed:', error)
    return NextResponse.json(
      { error: 'Failed to create payment order' },
      { status: 500 }
    )
  }
}

export async function PUT(request) {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      userEmail,
      userName 
    } = await request.json()

    // Verify payment signature
    const sign = razorpay_order_id + "|" + razorpay_payment_id
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex")

    if (razorpay_signature !== expectedSign) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      )
    }

    // Update order status
    const { data, error } = await supabase
      .from('orders')
      .update({
        razorpay_payment_id: razorpay_payment_id,
        razorpay_signature: razorpay_signature,
        status: 'paid',
        paid_at: new Date().toISOString()
      })
      .eq('razorpay_order_id', razorpay_order_id)

    if (error) {
      console.error('Database update error:', error)
      return NextResponse.json(
        { error: 'Failed to update payment status' },
        { status: 500 }
      )
    }

    // Here you can add logic to:
    // 1. Update user credits
    // 2. Send confirmation email
    // 3. Generate invoice
    // 4. Update user plan

    return NextResponse.json({
      message: 'Payment verified successfully',
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id
    })

  } catch (error) {
    console.error('Payment verification failed:', error)
    return NextResponse.json(
      { error: 'Payment verification failed' },
      { status: 500 }
    )
  }
}
