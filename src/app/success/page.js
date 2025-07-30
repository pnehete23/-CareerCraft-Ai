'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Download, Mail, Star, ArrowRight, Share2 } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function SuccessPage() {
  const [orderDetails, setOrderDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const searchParams = useSearchParams()
  const paymentId = searchParams.get('payment_id')
  const orderId = searchParams.get('order_id')

  useEffect(() => {
    // Fetch order details
    const fetchOrderDetails = async () => {
      try {
        if (orderId) {
          const response = await fetch(`/api/payment?orderId=${orderId}`)
          if (response.ok) {
            const data = await response.json()
            setOrderDetails(data.order)
          }
        }
      } catch (error) {
        console.error('Error fetching order details:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrderDetails()
  }, [orderId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Processing your order...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom py-12">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful! 🎉</h1>
            <p className="text-xl text-gray-600">
              Your professional resume is ready for download
            </p>
          </div>

          {/* Order Details Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="font-semibold text-gray-900 mb-4">Order Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Order ID:</span>
                <span className="font-medium text-gray-900">{orderId || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment ID:</span>
                <span className="font-medium text-gray-900">{paymentId || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount Paid:</span>
                <span className="font-medium text-gray-900">₹{orderDetails?.amount || '299'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Plan:</span>
                <span className="font-medium text-gray-900 capitalize">{orderDetails?.plan || 'Basic Resume'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Completed
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4 mb-8">
            <Button size="lg" className="w-full">
              <Download className="w-5 h-5 mr-2" />
              Download Your Resume PDF
            </Button>
            
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" className="flex-1">
                <Mail className="w-4 h-4 mr-2" />
                Email Resume
              </Button>
              <Button variant="outline" className="flex-1">
                <Share2 className="w-4 h-4 mr-2" />
                Share Resume
              </Button>
            </div>
          </div>

          {/* What's Next Section */}
          <div className="bg-blue-50 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4">What's Next?</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">1</div>
                <div>
                  <h4 className="font-medium text-gray-900">Download & Save</h4>
                  <p className="text-gray-600 text-sm">Save your resume in multiple formats and locations</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">2</div>
                <div>
                  <h4 className="font-medium text-gray-900">Start Applying</h4>
                  <p className="text-gray-600 text-sm">Apply to your target companies with confidence</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">3</div>
                <div>
                  <h4 className="font-medium text-gray-900">Track Applications</h4>
                  <p className="text-gray-600 text-sm">Keep a record of where you've applied</p>
                </div>
              </div>
            </div>
          </div>

          {/* Upgrade Options */}
          <div className="bg-white rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4">Boost Your Job Search</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">AI Cover Letter</h4>
                  <p className="text-gray-600 text-sm">Get a matching cover letter for your applications</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-gray-900">₹99</div>
                  <Button size="sm">Add Now</Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">LinkedIn Optimization</h4>
                  <p className="text-gray-600 text-sm">Optimize your LinkedIn profile to match your resume</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-gray-900">₹199</div>
                  <Button size="sm">Add Now</Button>
                </div>
              </div>
            </div>
          </div>

          {/* Testimonial */}
          <div className="bg-white rounded-xl p-6 mb-8">
            <div className="flex items-center mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
              ))}
            </div>
            <blockquote className="text-gray-700 italic mb-4">
              "I got calls from 3 companies within a week of using ResumeCraft! The ATS optimization really works for Indian companies."
            </blockquote>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gray-200 rounded-full mr-3"></div>
              <div>
                <div className="font-medium text-gray-900">Priya Sharma</div>
                <div className="text-gray-600 text-sm">Software Engineer at TCS</div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="text-center space-y-4">
            <Link href="/builder">
              <Button variant="outline">
                Create Another Resume
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            
            <p className="text-gray-600 text-sm">
              Need help? Contact us at{' '}
              <a href="mailto:support@resumecraft.in" className="text-primary-600 hover:underline">
                support@resumecraft.in
              </a>
            </p>
          </div>

          {/* Social Proof */}
          <div className="text-center mt-8 pt-8 border-t border-gray-200">
            <p className="text-gray-500 text-sm mb-4">Join 2,500+ successful job seekers</p>
            <div className="flex justify-center space-x-8 text-sm text-gray-600">
              <div className="text-center">
                <div className="font-semibold text-primary-600">94%</div>
                <div>Success Rate</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-primary-600">2,500+</div>
                <div>Resumes Created</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-primary-600">150+</div>
                <div>Companies</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}