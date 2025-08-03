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
  Palette,
  Cpu,
  Rocket,
  Lightbulb,
  BarChart3,
  Settings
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
    description: 'Professional resume builder with 50 AI enhancement types',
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
      'API access',
      'Bulk resume generation',
      'Custom branding',
      'Advanced formatting options'
    ],
    highlights: [
      'ATS Optimizer',
      'Impact Quantifier', 
      'Action Verb Optimizer',
      'Skill Recommender',
      'Format Optimizer',
      'Grammar Checker',
      'Length Optimizer',
      'Job Matcher',
      'Industry Customizer',
      'Experience Enhancer',
      'Education Optimizer',
      'Project Enhancer',
      'Contact Optimizer',
      'Summary Generator',
      'Bullet Optimizer',
      'Readability Enhancer',
      'Modern Formatting',
      'Social Proof',
      'Call to Action',
      'Value Proposition',
      'Storytelling',
      'Tech Optimization',
      'Leadership Focus',
      'Innovation Showcase',
      'Results Focus',
      'Collaboration Highlight',
      'Problem Solving',
      'Adaptability',
      'Learning & Growth',
      'Client Focus',
      'Process Improvement',
      'Cost Savings',
      'Time Management',
      'Quality Assurance',
      'Vendor Management',
      'Stakeholder Engagement',
      'Strategic Thinking',
      'Digital Transformation',
      'Data-Driven Decisions',
      'Agile Methodology'
    ],
    cta: 'Start Premium Trial',
    popular: true,
    savings: 'Save 40% with annual billing'
  }
}

const ENHANCEMENT_CATEGORIES = [
  {
    name: 'Core ATS & Optimization',
    icon: Target,
    features: ['ATS Optimizer', 'Keyword Enhancer', 'Impact Quantifier', 'Action Verb Optimizer']
  },
  {
    name: 'Formatting & Structure', 
    icon: Palette,
    features: ['Format Optimizer', 'Grammar Checker', 'Length Optimizer', 'Modern Formatting']
  },
  {
    name: 'Job Matching & Targeting',
    icon: Globe,
    features: ['Job Matcher', 'Industry Customizer', 'Personalization', 'Cultural Adaptation']
  },
  {
    name: 'Section-Specific',
    icon: FileText,
    features: ['Experience Enhancer', 'Education Optimizer', 'Project Enhancer', 'Summary Generator']
  },
  {
    name: 'Advanced Features',
    icon: Crown,
    features: ['Competitive Edge', 'Social Proof', 'Value Proposition', 'Storytelling']
  },
  {
    name: 'Technical & Domain',
    icon: Cpu,
    features: ['Tech Optimization', 'Leadership Focus', 'Data-Driven Decisions', 'Agile Methodology']
  }
]

export default function Pricing() {
  const [billingPeriod, setBillingPeriod] = useState('monthly')
  const [selectedPlan, setSelectedPlan] = useState('premium')

  const getPrice = (plan) => {
    if (plan === 'free') return 0
    return billingPeriod === 'yearly' ? Math.round(plan.price * 12 * 0.6) : plan.price
  }

  const getPeriod = (plan) => {
    if (plan === 'free') return 'forever'
    return billingPeriod === 'yearly' ? 'per year' : 'per month'
  }

  return (
    <section className="py-20 bg-dark-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-10" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center px-6 py-3 rounded-full glass-morph glow-border mb-6">
              <Crown className="w-5 h-5 text-cyber-blue mr-3" />
              <span className="text-sm font-cyber text-cyber-blue uppercase tracking-wider">
                Premium Pricing
              </span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold text-white font-cyber mb-6">
              Choose Your
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-cyber-purple"> Plan</span>
            </h2>
            
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Unlock the full power of AI with 50 enhancement types, designed to make your resume stand out in the competitive Indian job market.
            </p>
          </motion.div>

          {/* Billing Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center justify-center space-x-4 mt-8"
          >
            <span className={`text-sm ${billingPeriod === 'monthly' ? 'text-white' : 'text-gray-400'}`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'yearly' : 'monthly')}
              className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-cyber-blue focus:ring-offset-2 focus:ring-offset-dark-900"
              style={{
                backgroundColor: billingPeriod === 'yearly' ? '#3b82f6' : '#374151'
              }}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  billingPeriod === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm ${billingPeriod === 'yearly' ? 'text-white' : 'text-gray-400'}`}>
              Yearly
              <span className="ml-2 px-2 py-1 bg-cyber-green/20 text-cyber-green text-xs rounded-full">
                Save 40%
              </span>
            </span>
          </motion.div>
        </div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto mb-20">
          {Object.entries(PRICING_PLANS).map(([key, plan], index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative rounded-2xl p-8 ${
                plan.popular 
                  ? 'bg-gradient-to-br from-cyber-blue/5 to-cyber-purple/5 border-2 border-cyber-blue/30' 
                  : 'bg-dark-800/50 border border-gray-700'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-cyber-blue to-cyber-purple text-white px-6 py-2 rounded-full text-sm font-bold">
                    Most Popular
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white font-cyber mb-2">{plan.name}</h3>
                <p className="text-gray-400 mb-6">{plan.description}</p>
                
                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">${getPrice(plan)}</span>
                  <span className="text-gray-400 ml-2">/{getPeriod(plan)}</span>
                </div>

                {plan.savings && (
                  <p className="text-cyber-green text-sm font-medium">{plan.savings}</p>
                )}
              </div>

              <div className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center">
                    <Check className="w-5 h-5 text-cyber-green mr-3 flex-shrink-0" />
                    <span className="text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>

              {plan.limitations && (
                <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <h4 className="text-red-400 font-medium mb-2">Limitations:</h4>
                  <ul className="space-y-1">
                    {plan.limitations.map((limitation, index) => (
                      <li key={index} className="text-red-300 text-sm flex items-center">
                        <span className="w-1 h-1 bg-red-400 rounded-full mr-2" />
                        {limitation}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                variant={plan.popular ? 'primary' : 'outline'}
                className="w-full"
                size="lg"
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Enhancement Categories */}
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-white font-cyber mb-4">
            All 50 Enhancement Types Included
          </h3>
          <p className="text-gray-300 mb-12">
            Premium users get access to every single AI enhancement type, categorized for maximum effectiveness.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {ENHANCEMENT_CATEGORIES.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-dark-800/50 border border-gray-700 rounded-xl p-6"
              >
                <div className="flex items-center mb-4">
                  <category.icon className="w-6 h-6 text-cyber-blue mr-3" />
                  <h4 className="text-lg font-bold text-white">{category.name}</h4>
                </div>
                <ul className="space-y-2">
                  {category.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="text-gray-300 text-sm flex items-center">
                      <Sparkles className="w-3 h-3 text-cyber-purple mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Value Proposition */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-gradient-to-r from-cyber-blue/5 to-cyber-purple/5 border border-cyber-blue/20 rounded-2xl p-8 text-center"
        >
          <h3 className="text-2xl font-bold text-white font-cyber mb-4">
            Why Premium is Worth $50/month
          </h3>
          <div className="grid md:grid-cols-3 gap-8 mt-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-cyber-blue/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-cyber-blue" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">10x Better Results</h4>
              <p className="text-gray-300 text-sm">
                Premium users see 10x better interview callbacks with our advanced AI enhancements.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-cyber-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-cyber-purple" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">ATS Optimized</h4>
              <p className="text-gray-300 text-sm">
                Every resume is optimized for Applicant Tracking Systems with 50 enhancement types.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-cyber-green/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-cyber-green" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">Priority Support</h4>
              <p className="text-gray-300 text-sm">
                Get priority support and expert guidance for your career success.
              </p>
            </div>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center mt-16"
        >
          <h3 className="text-3xl font-bold text-white font-cyber mb-4">
            Ready to Transform Your Career?
          </h3>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who have landed their dream jobs with our AI-powered resume builder.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="primary" size="lg" className="flex items-center">
              <Crown className="w-5 h-5 mr-2" />
              Start Premium Trial
            </Button>
            <Button variant="outline" size="lg">
              View All Features
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
