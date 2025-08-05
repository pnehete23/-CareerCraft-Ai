'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Check, 
  Star, 
  Zap, 
  Crown, 
  Brain, 
  Sparkles,
  Target,
  Award,
  Users,
  Shield,
  Globe,
  TrendingUp,
  FileText,
  Download,
  X
} from 'lucide-react'
import Button from '../ui/Button'

const PRICING_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    period: 'forever',
    description: 'Perfect for getting started',
    features: [
      'Basic resume builder',
      '5 AI enhancements per month',
      '1 professional template',
      '3 PDF downloads',
      'Basic ATS optimization',
      'Grammar checking',
      'Email support'
    ],
    limitations: [
      'Limited to 5 enhancements',
      'Basic templates only',
      'No LaTeX export',
      'No advanced features'
    ],
    cta: 'Get Started Free',
    popular: false
  },
  premium: {
    name: 'Premium',
    price: 50,
    period: 'per month',
    description: 'Professional resume builder with advanced AI features',
    features: [
      'All 50 AI enhancement types',
      '100 enhancements per month',
      '10 premium templates',
      'Unlimited PDF downloads',
      'Advanced ATS optimization',
      'LaTeX export & customization',
      'Priority support',
      'Resume analytics dashboard',
      'Job matching & targeting',
      'Industry customization',
      'Real-time collaboration',
      'API access'
    ],
    cta: 'Start Premium',
    popular: true
  },
  enterprise: {
    name: 'Enterprise',
    price: 'Custom',
    period: 'contact us',
    description: 'For teams and organizations',
    features: [
      'Everything in Premium',
      'Unlimited enhancements',
      'Custom templates',
      'White-label options',
      'Dedicated account manager',
      'Custom integrations',
      'Advanced security features',
      'Team management dashboard',
      'Bulk operations',
      'Custom AI training',
      'SLA guarantee',
      '24/7 phone support'
    ],
    cta: 'Contact Sales',
    popular: false
  }
}

export default function Pricing() {
  const [billingPeriod, setBillingPeriod] = useState('monthly')

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the perfect plan for your needs. Always flexible to scale up or down.
          </p>
        </motion.div>

        {/* Billing Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center mb-12"
        >
          <div className="bg-white rounded-lg p-1 shadow-sm border border-gray-200">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                billingPeriod === 'monthly'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                billingPeriod === 'yearly'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              Yearly
              <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                Save 20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-3 gap-8">
          {Object.entries(PRICING_PLANS).map(([key, plan], index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
              className={`relative bg-white rounded-2xl shadow-lg overflow-hidden ${
                plan.popular ? 'ring-2 ring-primary-600' : 'border border-gray-200'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute top-0 right-0 bg-primary-600 text-white px-4 py-1 text-sm font-medium rounded-bl-lg">
                  Most Popular
                </div>
              )}

              <div className="p-8">
                {/* Plan Name */}
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {plan.name}
                </h3>
                <p className="text-gray-600 mb-6">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-6">
                  {typeof plan.price === 'number' ? (
                    <div className="flex items-baseline">
                      <span className="text-4xl font-bold text-gray-900">
                        ${billingPeriod === 'yearly' && plan.price > 0 
                          ? Math.floor(plan.price * 0.8) 
                          : plan.price}
                      </span>
                      {plan.price > 0 && (
                        <span className="ml-2 text-gray-600">
                          /{billingPeriod === 'yearly' ? 'month' : plan.period}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="text-4xl font-bold text-gray-900">
                      {plan.price}
                    </div>
                  )}
                  {billingPeriod === 'yearly' && plan.price > 0 && (
                    <p className="text-sm text-green-600 mt-1">
                      Billed ${Math.floor(plan.price * 0.8 * 12)} annually
                    </p>
                  )}
                </div>

                {/* CTA Button */}
                <Button
                  variant={plan.popular ? 'primary' : 'outline'}
                  size="lg"
                  className="w-full mb-8"
                >
                  {plan.cta}
                </Button>

                {/* Features */}
                <div className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start">
                      <Check className="w-5 h-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                      <span className="text-gray-700 text-sm">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Limitations for Free Plan */}
                {plan.limitations && (
                  <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                    {plan.limitations.map((limitation, limitIndex) => (
                      <div key={limitIndex} className="flex items-start">
                        <X className="w-5 h-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                        <span className="text-gray-500 text-sm">
                          {limitation}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-20 text-center"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h3>
          <div className="max-w-3xl mx-auto grid gap-6">
            <div className="bg-white rounded-lg p-6 text-left">
              <h4 className="font-semibold text-gray-900 mb-2">
                Can I change plans anytime?
              </h4>
              <p className="text-gray-600">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 text-left">
              <h4 className="font-semibold text-gray-900 mb-2">
                What payment methods do you accept?
              </h4>
              <p className="text-gray-600">
                We accept all major credit cards, debit cards, and PayPal. Enterprise customers can pay via invoice.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 text-left">
              <h4 className="font-semibold text-gray-900 mb-2">
                Is there a free trial?
              </h4>
              <p className="text-gray-600">
                Yes! You can start with our free plan and upgrade anytime. Premium plans also come with a 7-day money-back guarantee.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 flex justify-center items-center space-x-8 text-gray-400"
        >
          <Shield className="w-8 h-8" />
          <span className="text-sm">256-bit SSL Encryption</span>
          <span className="text-gray-300">•</span>
          <Globe className="w-8 h-8" />
          <span className="text-sm">GDPR Compliant</span>
          <span className="text-gray-300">•</span>
          <Award className="w-8 h-8" />
          <span className="text-sm">SOC 2 Certified</span>
        </motion.div>
      </div>
    </section>
  )
}