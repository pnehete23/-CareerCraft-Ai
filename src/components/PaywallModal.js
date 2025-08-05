'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Lock, Crown, Zap, Check, ArrowRight, 
  Star, Shield, TrendingUp, Users, Award
} from 'lucide-react'
import { authManager } from '@/lib/auth'
import { useRouter } from 'next/navigation'

export default function PaywallModal({ 
  isOpen, 
  onClose, 
  featureName, 
  featureDescription,
  onUpgrade 
}) {
  const router = useRouter()
  const [selectedPlan, setSelectedPlan] = useState('premium')
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentPlan, setCurrentPlan] = useState('free')

  useEffect(() => {
    setCurrentPlan(authManager.getSubscriptionPlan())
  }, [])

  const plans = {
    basic: {
      name: 'Basic Plan',
      price: 299,
      currency: 'INR',
      period: 'one-time',
      features: [
        '5 Professional Resumes',
        'ATS Score Analysis',
        'Basic Templates',
        'Job Analysis Tool',
        'PDF Downloads',
        'Email Support'
      ],
      limitations: ['No AI Enhancement', 'No Cover Letters', 'Limited Templates'],
      color: 'blue',
      icon: Zap
    },
    premium: {
      name: 'Premium Plan',
      price: 999,
      currency: 'INR',
      period: 'one-time',
      popular: true,
      features: [
        'Unlimited Resumes',
        'AI-Powered Enhancement',
        'Premium Templates',
        'Cover Letter Generator',
        'LinkedIn Optimization',
        'Job Match Analysis',
        'Priority Support',
        '30-day Revisions'
      ],
      limitations: [],
      color: 'purple',
      icon: Crown
    }
  }

  const handleSelectPlan = async (planId) => {
    setSelectedPlan(planId)
    setIsProcessing(true)

    try {
      // Check if user is authenticated
      if (!authManager.isAuthenticated()) {
        // Redirect to auth page with return URL
        router.push(`/auth?returnUrl=${encodeURIComponent(window.location.pathname)}&plan=${planId}`)
        return
      }

      // Trigger the upgrade flow
      if (onUpgrade) {
        await onUpgrade(planId, plans[planId])
      } else {
        // Default behavior - redirect to pricing page
        router.push(`/pricing?plan=${planId}`)
      }
    } catch (error) {
      console.error('Upgrade error:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-br from-purple-600 to-pink-600 p-8 text-white">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-white/20 rounded-full">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Premium Feature</h2>
                <p className="text-white/80">Upgrade to unlock this feature</p>
              </div>
            </div>

            {featureName && (
              <div className="mt-4 p-4 bg-white/10 rounded-lg">
                <h3 className="font-semibold mb-1">
                  {featureName.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </h3>
                {featureDescription && (
                  <p className="text-sm text-white/80">{featureDescription}</p>
                )}
              </div>
            )}
          </div>

          {/* Plans */}
          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-6">
              {Object.entries(plans).map(([planId, plan]) => (
                <motion.div
                  key={planId}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative rounded-xl border-2 p-6 cursor-pointer transition-all ${
                    selectedPlan === planId
                      ? 'border-purple-500 shadow-lg shadow-purple-500/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPlan(planId)}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="px-3 py-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold rounded-full">
                        MOST POPULAR
                      </span>
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                      <div className="flex items-baseline mt-2">
                        <span className="text-3xl font-bold text-gray-900">₹{plan.price}</span>
                        <span className="ml-2 text-gray-500">/{plan.period}</span>
                      </div>
                    </div>
                    <plan.icon className={`w-8 h-8 text-${plan.color}-500`} />
                  </div>

                  {/* Features */}
                  <div className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Limitations */}
                  {plan.limitations.length > 0 && (
                    <div className="space-y-2 mb-6 pt-4 border-t border-gray-100">
                      {plan.limitations.map((limitation, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <X className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-500">{limitation}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Select Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSelectPlan(planId)
                    }}
                    disabled={isProcessing || currentPlan === planId}
                    className={`w-full py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center space-x-2 ${
                      currentPlan === planId
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : selectedPlan === planId
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {currentPlan === planId ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Current Plan</span>
                      </>
                    ) : (
                      <>
                        <span>Select {plan.name}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Trust Badges */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-blue-500" />
                  <span>10,000+ Happy Users</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span>4.8/5 Rating</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4 text-purple-500" />
                  <span>Money Back Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}