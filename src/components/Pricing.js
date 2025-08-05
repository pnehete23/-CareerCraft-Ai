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
  monthly: {
    name: 'Monthly Flex 💫',
    price: 15,
    period: 'per month',
    description: 'Perfect for job hunting season',
    features: [
      '✨ 50+ AI resume enhancements',
      '🎯 Real ATS score analysis',
      '📄 10 professional LaTeX templates',
      '🚀 Instant PDF & LaTeX exports',
      '💬 AI Interview Coach',
      '📧 Cover Letter Generator',
      '⚡ Fast processing',
      '🔄 Unlimited downloads'
    ],
    emoji: '🌟',
    gradient: 'from-purple-500 to-pink-500',
    cta: 'Start Monthly',
    popular: false,
    savings: null
  },
  bimonthly: {
    name: 'Smart Saver 🔥',
    price: 20,
    period: 'per 2 months',
    description: 'Most popular choice for serious job seekers',
    features: [
      '💎 Everything in Monthly Flex',
      '💰 Save $10 (33% off)',
      '🎁 Comprehensive Resume Enhancer',
      '📊 Detailed ATS analysis report',
      '🏆 Industry-specific keywords',
      '📈 Resume performance tracking',
      '🔒 Priority support',
      '⭐ New features first'
    ],
    emoji: '🚀',
    gradient: 'from-pink-500 to-purple-500',
    cta: 'Get 2 Months',
    popular: true,
    savings: 'Save $10'
  },
  sixmonths: {
    name: 'Career Pro 👑',
    price: 50,
    period: 'per 6 months',
    description: 'Best value for career transformation',
    features: [
      '🌟 Everything in Smart Saver',
      '💸 Save $40 (44% off)',
      '🎓 All premium templates',
      '🤖 Advanced AI optimization',
      '🌍 Multiple resume formats',
      '📹 Interview preparation guide',
      '🏅 Professional review',
      '🎯 Guaranteed improvements'
    ],
    emoji: '👑',
    gradient: 'from-purple-500 to-pink-500',
    cta: 'Go Pro',
    popular: false,
    savings: 'Save $40'
  }
}

export default function Pricing() {
  return (
    <section className="py-20 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-5xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Level Up Your Career 🚀
          </h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto font-medium">
            Join 500K+ job seekers who landed their dream jobs. No cap, just results.
          </p>
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center items-center gap-8 mb-12 flex-wrap"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            <span className="text-gray-700 font-medium">Instant Setup</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-500" />
            <span className="text-gray-700 font-medium">Cancel Anytime</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-purple-500" />
            <span className="text-gray-700 font-medium">4.9/5 Rating</span>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {Object.entries(PRICING_PLANS).map(([key, plan], index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
              whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
              className={`relative bg-white rounded-3xl shadow-xl overflow-hidden ${
                plan.popular ? 'ring-4 ring-purple-400 ring-opacity-50 transform scale-105' : ''
              }`}
            >
              {/* Gradient Border */}
              <div className={`absolute inset-0 bg-gradient-to-br ${plan.gradient} opacity-5`} />
              
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-5 -right-5 bg-gradient-to-br from-purple-500 to-pink-500 text-white px-8 py-6 transform rotate-12 shadow-lg">
                  <span className="block text-xs font-bold">MOST POPULAR</span>
                </div>
              )}

              {/* Savings Badge */}
              {plan.savings && (
                <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse">
                  {plan.savings}
                </div>
              )}

              <div className="relative p-8">
                {/* Plan Emoji */}
                <div className="text-6xl mb-4">{plan.emoji}</div>
                
                {/* Plan Name */}
                <h3 className="text-3xl font-black text-gray-900 mb-2">
                  {plan.name}
                </h3>
                <p className="text-gray-600 mb-6 font-medium">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      ${plan.price}
                    </span>
                    <span className="text-gray-600 font-medium">
                      {plan.period}
                    </span>
                  </div>
                </div>

                {/* CTA Button */}
                <button
                  className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all transform hover:scale-105 ${
                    plan.popular 
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:shadow-xl' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  {plan.cta} →
                </button>

                {/* Features */}
                <div className="mt-8 space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start">
                      <span className="text-gray-700 text-sm font-medium">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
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
          <h3 className="text-3xl font-black text-gray-900 mb-8">
            Got Questions? We Got You 💬
          </h3>
          <div className="max-w-3xl mx-auto grid gap-6">
            <div className="bg-white rounded-2xl p-6 text-left shadow-lg hover:shadow-xl transition-shadow">
              <h4 className="font-bold text-gray-900 mb-2 text-lg">
                Can I switch plans whenever? 🔄
              </h4>
              <p className="text-gray-600">
                Absolutely! Upgrade, downgrade, or cancel anytime. No questions asked, no drama. Your plan changes instantly.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 text-left shadow-lg hover:shadow-xl transition-shadow">
              <h4 className="font-bold text-gray-900 mb-2 text-lg">
                How do I pay? 💳
              </h4>
              <p className="text-gray-600">
                We accept all cards, PayPal, Apple Pay, Google Pay - basically everything except crypto (for now 😉).
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 text-left shadow-lg hover:shadow-xl transition-shadow">
              <h4 className="font-bold text-gray-900 mb-2 text-lg">
                What if I'm not satisfied? 💯
              </h4>
              <p className="text-gray-600">
                We're so confident you'll love it, we offer a 30-day money-back guarantee. If you're not landing interviews, we'll refund you. Simple as that.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 flex flex-wrap justify-center items-center gap-8 text-gray-600"
        >
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-green-500" />
            <span className="font-medium">Bank-Level Security</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-6 h-6 text-blue-500" />
            <span className="font-medium">Used in 150+ Countries</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-500" />
            <span className="font-medium">#1 Resume Builder 2024</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}