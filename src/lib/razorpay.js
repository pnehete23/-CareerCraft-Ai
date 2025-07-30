import Razorpay from 'razorpay'

if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
  throw new Error('Missing NEXT_PUBLIC_RAZORPAY_KEY_ID environment variable')
}

if (!process.env.RAZORPAY_KEY_SECRET) {
  throw new Error('Missing RAZORPAY_KEY_SECRET environment variable')
}

export const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

export const PRICING = {
  BASIC: {
    id: 'basic',
    name: 'Basic Resume',
    price: 299,
    currency: 'INR',
    features: [
      '1 Professional Resume',
      'ATS Optimized',
      'PDF Download',
      'Basic Templates',
      'Email Support'
    ]
  },
  PREMIUM: {
    id: 'premium',
    name: 'Premium Package',
    price: 999,
    currency: 'INR',
    features: [
      'Unlimited Resumes',
      'Premium Templates',
      'Cover Letter',
      'LinkedIn Optimization',
      'Priority Support',
      '30-day Revision'
    ]
  },
  COVER_LETTER: {
    id: 'cover_letter',
    name: 'Cover Letter',
    price: 99,
    currency: 'INR',
    features: [
      'AI-Generated Cover Letter',
      'Job-Specific Content',
      'ATS Optimized',
      'PDF Download'
    ]
  }
}

export const createRazorpayOrder = async (amount, plan, userDetails) => {
  try {
    const response = await fetch('/api/payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        plan,
        userEmail: userDetails.email,
        userName: userDetails.name,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to create payment order')
    }

    return await response.json()
  } catch (error) {
    console.error('Payment order creation failed:', error)
    throw error
  }
}

export const verifyPayment = async (paymentData) => {
  try {
    const response = await fetch('/api/payment', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    })

    if (!response.ok) {
      throw new Error('Payment verification failed')
    }

    return await response.json()
  } catch (error) {
    console.error('Payment verification failed:', error)
    throw error
  }
}

export const initializeRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}