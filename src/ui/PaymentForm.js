'use client'

import { useState } from 'react'
import { X, CreditCard, Shield, Star } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { toast } from 'react-hot-toast'
import { createRazorpayOrder, verifyPayment, initializeRazorpay } from '../lib/razorpay'

export default function PaymentForm({ amount, plan, onClose, onSuccess }) {
  const [userDetails, setUserDetails] = useState({
    name: '',
    email: '',
    phone: ''
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    
    if (!userDetails.name.trim()) {
      newErrors.name = 'Name is required'
    }
    
    if (!userDetails.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(userDetails.email)) {
      newErrors.email = 'Please enter a valid email'
    }
    
    if (!userDetails.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    } else if (!/^[+]?[\d\s-()]{10,}$/.test(userDetails.phone)) {
      newErrors.phone = 'Please enter a valid phone number'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handlePayment = async () => {
    if (!validateForm()) {
      toast.error('Please fill all required fields correctly')
      return
    }

    setIsProcessing(true)
    
    try {
      // Initialize Razorpay with retry mechanism
      let isRazorpayLoaded = false
      let retryCount = 0
      const maxRetries = 3
      
      while (!isRazorpayLoaded && retryCount < maxRetries) {
        isRazorpayLoaded = await initializeRazorpay()
        if (!isRazorpayLoaded) {
          retryCount++
          console.warn(`Razorpay loading attempt ${retryCount} failed, retrying...`)
          await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds before retry
        }
      }
      
      if (!isRazorpayLoaded) {
        // Fallback: Show manual payment instructions
        toast.error('Payment gateway temporarily unavailable. Please contact support.')
        setIsProcessing(false)
        return
      }

      // Create order with timeout
      const orderPromise = createRazorpayOrder(amount, plan, userDetails)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Order creation timeout')), 15000)
      )
      
      const orderData = await Promise.race([orderPromise, timeoutPromise])
      
      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ResumeCraft India',
        description: `${plan} Resume Package`,
        order_id: orderData.orderId,
        image: '/logo.png',
        prefill: {
          name: userDetails.name,
          email: userDetails.email,
          contact: userDetails.phone,
        },
        notes: {
          plan: plan,
          user_email: userDetails.email
        },
        theme: {
          color: '#3b82f6'
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false)
            toast.error('Payment cancelled')
          }
        },
        handler: async (response) => {
          try {
            const verificationData = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              userEmail: userDetails.email
            }

            const verification = await verifyPayment(verificationData)
            
            if (verification.success) {
              toast.success('Payment successful! Generating your resume...')
              onSuccess()
            } else {
              toast.error('Payment verification failed')
            }
          } catch (error) {
            console.error('Payment verification error:', error)
            toast.error('Payment verification failed')
          } finally {
            setIsProcessing(false)
          }
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.open()

    } catch (error) {
      console.error('Payment initiation error:', error)
      
      // Provide specific error messages based on error type
      if (error.message.includes('timeout')) {
        toast.error('Payment gateway is slow. Please try again in a moment.')
      } else if (error.message.includes('network')) {
        toast.error('Network error. Please check your connection and try again.')
      } else if (error.message.includes('order')) {
        toast.error('Unable to create payment order. Please try again.')
      } else {
        toast.error('Payment service temporarily unavailable. Please try again later.')
      }
      
      setIsProcessing(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Complete Payment</h2>
            <p className="text-gray-600 text-sm">Secure payment powered by Razorpay</p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Price Card */}
        <div className="bg-gradient-to-r from-blue-50 to-orange-50 rounded-lg p-4 border">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-medium text-gray-900">AI Resume Builder</h3>
              <p className="text-sm text-gray-600">Professional ATS-optimized resume</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">₹{amount}</div>
              <div className="text-sm text-gray-600">One-time payment</div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900">What you get:</h4>
          <div className="space-y-1 text-sm text-gray-600">
            {[
              'AI-optimized resume content',
              'ATS-friendly format',
              'Professional PDF download',
              'Templates for Indian companies',
              'Instant delivery via email'
            ].map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Star className="w-4 h-4 text-green-500" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* User Details Form */}
        <div className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={userDetails.name}
            onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
            error={errors.name}
            required
          />
          
          <Input
            label="Email Address"
            type="email"
            placeholder="your.email@gmail.com"
            value={userDetails.email}
            onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
            error={errors.email}
            required
          />
          
          <Input
            label="Phone Number"
            placeholder="+91 98765 43210"
            value={userDetails.phone}
            onChange={(e) => setUserDetails({ ...userDetails, phone: e.target.value })}
            error={errors.phone}
            required
          />
        </div>

        {/* Security Badge */}
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
          <Shield className="w-4 h-4 text-green-500" />
          <span>256-bit SSL encrypted payment</span>
        </div>

        {/* Payment Button */}
        <Button 
          onClick={handlePayment}
          disabled={isProcessing}
          className="w-full"
          size="lg"
        >
          {isProcessing ? (
            'Processing...'
          ) : (
            <>
              <CreditCard className="w-5 h-5 mr-2" />
              Pay ₹{amount} Securely
            </>
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          By proceeding, you agree to our terms of service and privacy policy.
        </p>
      </div>
    </div>
  )
}