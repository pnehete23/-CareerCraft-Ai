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
    <section id="pricing" className="relative py-20 overflow-hidden">
      {/* Aurora Background */}
              <div className="absolute inset-0 bg-black"></div>
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl aurora-animate-1"></div>
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl aurora-animate-2 delay-700"></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-blue-500/25 rounded-full blur-3xl aurora-float delay-1000"></div>
        <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl aurora-animate-1 delay-500"></div>
        
        {/* Additional floating orbs */}
        <div className="absolute top-1/2 left-1/6 w-32 h-32 bg-pink-400/15 rounded-full blur-2xl aurora-float delay-300"></div>
        <div className="absolute top-3/4 right-1/6 w-40 h-40 bg-pink-400/20 rounded-full blur-2xl aurora-animate-2 delay-1200"></div>
      </div>
      
      {/* Remove glass overlay for pure black background */}
      <div className="relative max-w-7xl mx-auto px-6 z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-5xl font-black text-pink-200 mb-4">
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Level"
            >
              Level
            </span>
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Up"
            >
              Up
            </span>
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Your"
            >
              Your
            </span>
            <span 
              className="neon-logo inline-block cursor-default mr-2" 
              data-text="Career"
            >
              Career
            </span>
            ⚡
          </h2>
          <p className="text-xl text-pink-100 max-w-3xl mx-auto font-medium">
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
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-white/80 font-medium">Instant Setup</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
            <Shield className="w-5 h-5 text-green-400" />
            <span className="text-white/80 font-medium">Cancel Anytime</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
            <Star className="w-5 h-5 text-purple-400" />
            <span className="text-white/80 font-medium">4.9/5 Rating</span>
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
              whileHover={{ 
                scale: 1.02, 
                y: -10,
                transition: { duration: 0.3 } 
              }}
              className={`relative group overflow-hidden rounded-3xl ${
                plan.popular ? 'transform scale-105' : ''
              }`}
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
            >
              {/* Aurora glow effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${plan.gradient} opacity-20 group-hover:opacity-30 transition-opacity duration-500`} />
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5" />
              
              {/* Rotating aurora rim */}
                              <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-pink-400/20 via-pink-300/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              
              {/* Floating orbs */}
              <div className="absolute top-4 right-4 w-2 h-2 bg-pink-400/60 rounded-full animate-ping delay-300"></div>
              <div className="absolute bottom-6 left-6 w-1 h-1 bg-pink-400/60 rounded-full animate-ping delay-700"></div>
              
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-5 -right-5 bg-gradient-to-br from-purple-500 to-pink-500 text-white px-8 py-6 transform rotate-12 shadow-2xl backdrop-blur-sm border border-white/20">
                  <span className="block text-xs font-bold">MOST POPULAR</span>
                </div>
              )}

              {/* Savings Badge */}
              {plan.savings && (
                <div className="absolute top-4 left-4 bg-gradient-to-r from-green-400/80 to-emerald-400/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse border border-white/30">
                  {plan.savings}
                </div>
              )}

              <div className="relative p-8">
                {/* Plan Emoji */}
                <div className="text-6xl mb-4">{plan.emoji}</div>
                
                {/* Plan Name */}
                <h3 className="text-3xl font-black text-white mb-2">
                  {plan.name}
                </h3>
                <p className="text-white/70 mb-6 font-medium">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
                      ${plan.price}
                    </span>
                    <span className="text-white/60 font-medium">
                      {plan.period}
                    </span>
                  </div>
                </div>

                {/* CTA Button */}
                <button
                  className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all transform hover:scale-105 relative overflow-hidden group border ${
                    plan.popular 
                      ? 'bg-gradient-to-r from-purple-500/80 to-pink-500/80 text-white shadow-lg hover:shadow-2xl border-white/30 backdrop-blur-sm' 
                      : 'bg-white/10 text-white hover:bg-white/20 border-white/20 backdrop-blur-sm'
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-pink-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative">
                    {plan.cta.split(' ').map((word, wordIndex) => (
                      <span
                        key={wordIndex}
                        className="neon-logo inline-block cursor-default mr-2"
                        data-text={word}
                      >
                        {word}
                      </span>
                    ))}
                    <span className="text-white">→</span>
                  </span>
                </button>

                {/* Features */}
                <div className="mt-8 space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start">
                      <span className="text-white/80 text-sm font-medium">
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
          <h3 className="text-3xl font-black text-white mb-8">
            Got Questions? We Got You 💬
          </h3>
          <div className="max-w-3xl mx-auto grid gap-6">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 text-left shadow-2xl hover:shadow-3xl transition-all duration-300 border border-white/20 hover:bg-white/15">
              <h4 className="font-bold text-white mb-2 text-lg">
                Can I switch plans whenever? 🔄
              </h4>
              <p className="text-white/70">
                Absolutely! Upgrade, downgrade, or cancel anytime. No questions asked, no drama. Your plan changes instantly.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 text-left shadow-2xl hover:shadow-3xl transition-all duration-300 border border-white/20 hover:bg-white/15">
              <h4 className="font-bold text-white mb-2 text-lg">
                How do I pay? 💳
              </h4>
              <p className="text-white/70">
                We accept all cards, PayPal, Apple Pay, Google Pay - basically everything except crypto (for now 😉).
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 text-left shadow-2xl hover:shadow-3xl transition-all duration-300 border border-white/20 hover:bg-white/15">
              <h4 className="font-bold text-white mb-2 text-lg">
                What if I'm not satisfied? 💯
              </h4>
              <p className="text-white/70">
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
          className="mt-16 flex flex-wrap justify-center items-center gap-8 text-white/60"
        >
          <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
            <Shield className="w-6 h-6 text-green-400" />
            <span className="font-medium">Bank-Level Security</span>
          </div>
          <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
            <Globe className="w-6 h-6 text-blue-400" />
            <span className="font-medium">Used in 150+ Countries</span>
          </div>
          <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
            <Award className="w-6 h-6 text-yellow-400" />
            <span className="font-medium">#1 Resume Builder 2024</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}