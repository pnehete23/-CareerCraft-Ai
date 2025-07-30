'use client'

import React from 'react'
import { Check, Star, ArrowRight, Users, Crown } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Button from '../ui/Button'

const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'Forever',
    description: 'Perfect for getting started',
    features: [
      '2 resume builds',
      'Basic ATS optimization',
      'Standard templates',
      'PDF download',
      'Basic job matching'
    ],
    cta: 'Start Free',
    href: '/builder',
    popular: false,
    icon: Users
  },
  {
    name: 'Premium',
    price: '₹200',
    period: 'per month',
    description: 'Everything you need to get hired',
    features: [
      'Unlimited resume builds',
      'Advanced ATS optimization',
      'Premium templates',
      'Priority support',
      'Advanced job matching',
      'Interview preparation',
      'LinkedIn optimization',
      'Career guidance'
    ],
    cta: 'Upgrade Now',
    href: '/builder?plan=premium',
    popular: true,
    icon: Crown
  }
]

const faqs = [
  {
    question: 'Why do I need a premium subscription?',
    answer: 'Premium gives you unlimited resume builds, advanced ATS optimization, and premium templates that significantly increase your chances of getting hired.'
  },
  {
    question: 'Is the free plan really free?',
    answer: 'Yes! You get 2 completely free resume builds with no credit card required. Perfect for testing our service.'
  },
  {
    question: 'Can I cancel anytime?',
    answer: 'Absolutely! You can cancel your premium subscription anytime. No questions asked.'
  }
]

export default function Pricing() {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2 
            className="text-enhanced text-4xl md:text-5xl font-bold text-gray-900 mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Simple, Transparent Pricing
          </motion.h2>
          <p className="text-enhanced text-xl text-gray-600 max-w-2xl mx-auto font-medium">
            Start free, upgrade when you need more. No hidden fees, no surprises.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              className={`relative bg-white rounded-2xl shadow-lg border-2 p-8 ${
                plan.popular 
                  ? 'border-primary-500 shadow-primary-100' 
                  : 'border-gray-200'
              }`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 rounded-full mb-4">
                  <plan.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-2">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-600 ml-2">/{plan.period}</span>
                </div>
                <p className="text-gray-600">{plan.description}</p>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link href={plan.href} className="block">
                <Button 
                  className={`w-full py-3 ${
                    plan.popular 
                      ? 'bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white' 
                      : 'bg-gray-900 hover:bg-gray-800 text-white'
                  }`}
                >
                  {plan.cta}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* FAQ Section */}
        <motion.div 
          className="max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Frequently Asked Questions
          </h3>
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  {faq.question}
                </h4>
                <p className="text-gray-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
