'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Sparkles, 
  ArrowRight, 
  Star, 
  Zap, 
  Target, 
  Shield, 
  Users,
  CheckCircle
} from 'lucide-react'
import DemoResumeUploader from '@/components/DemoResumeUploader'
import DemoResumePreview from '@/components/DemoResumePreview'

export default function DemoPage() {
  const [extractedData, setExtractedData] = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const [currentStep, setCurrentStep] = useState(1) // 1: Upload, 2: Preview

  const handleDataExtracted = (data) => {
    setExtractedData(data)
    setCurrentStep(2)
  }

  const handlePreviewReady = (ready) => {
    setShowPreview(ready)
  }

  const resetDemo = () => {
    setExtractedData(null)
    setShowPreview(false)
    setCurrentStep(1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative container mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-white space-y-6"
          >
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Sparkles className="w-8 h-8 text-yellow-400" />
              <span className="px-4 py-2 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                Free Demo Trial
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              AI Resume Builder
              <span className="block text-yellow-400">Live Demo</span>
            </h1>
            
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Upload your resume and watch AI transform it in real-time. See how your professional profile 
              gets enhanced with zero cost during this demo experience.
            </p>

            {/* Demo Features */}
            <div className="flex items-center justify-center space-x-8 mt-8">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                <span className="text-sm">Instant Processing</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-green-400" />
                <span className="text-sm">100% Free Demo</span>
              </div>
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-pink-400" />
                <span className="text-sm">ATS Optimized</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-16">
        {/* Step Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center space-x-4 mb-12"
        >
          <div className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
            currentStep === 1 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">1</span>
            <span className="font-medium">Upload Resume</span>
          </div>
          
          <ArrowRight className={`w-6 h-6 transition-colors duration-300 ${
            currentStep === 2 ? 'text-blue-500' : 'text-gray-400'
          }`} />
          
          <div className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
            currentStep === 2 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">2</span>
            <span className="font-medium">Live Preview</span>
          </div>
        </motion.div>

        {/* Demo Content */}
        <div className="grid lg:grid-cols-2 gap-12 max-w-7xl mx-auto">
          {/* Left Side - Upload or Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            {currentStep === 1 ? (
              <>
                {/* Upload Section */}
                <div className="space-y-6">
                  <div className="text-center space-y-3">
                    <h2 className="text-3xl font-bold text-gray-900">
                      Step 1: Upload Your Resume
                    </h2>
                    <p className="text-gray-600 text-lg">
                      Upload any resume format and we'll extract your basic information for the demo
                    </p>
                  </div>
                  
                  <DemoResumeUploader 
                    onExtractedData={handleDataExtracted}
                    onPreviewReady={handlePreviewReady}
                    className="max-w-lg mx-auto"
                  />
                </div>

                {/* Demo Features */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">What happens in this demo:</h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">Basic Info Extraction</p>
                        <p className="text-sm text-gray-600">We extract your name, email, and phone number</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">Template Enhancement</p>
                        <p className="text-sm text-gray-600">Your info gets merged with our professional template</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">Live Preview</p>
                        <p className="text-sm text-gray-600">Watch your resume get crafted in real-time</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">Zero API Costs</p>
                        <p className="text-sm text-gray-600">This demo runs entirely in your browser</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Step 2 Info */}
                <div className="space-y-6">
                  <div className="text-center space-y-3">
                    <h2 className="text-3xl font-bold text-gray-900">
                      Step 2: Watch the Magic
                    </h2>
                    <p className="text-gray-600 text-lg">
                      Your resume is being crafted with AI enhancement and professional formatting
                    </p>
                  </div>

                  {/* Extracted Info Display */}
                  {extractedData && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-green-50 border border-green-200 rounded-xl p-6"
                    >
                      <h3 className="font-bold text-green-900 mb-3">✅ Successfully Extracted:</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-green-700">Name:</span>
                          <span className="text-green-900">{extractedData.name}</span>
                        </div>
                        {extractedData.email && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-green-700">Email:</span>
                            <span className="text-green-900">{extractedData.email}</span>
                          </div>
                        )}
                        {extractedData.phone && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-green-700">Phone:</span>
                            <span className="text-green-900">{extractedData.phone}</span>
                          </div>
                        )}
                        {extractedData.detectedSkills?.length > 0 && (
                          <div className="flex items-start space-x-2">
                            <span className="font-medium text-green-700">Skills:</span>
                            <span className="text-green-900">{extractedData.detectedSkills.join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Demo Limitations */}
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                    <h3 className="font-bold text-blue-900 mb-3">ℹ️ Demo Version:</h3>
                    <div className="space-y-2 text-sm text-blue-800">
                      <p>• Uses your basic info + professional template</p>
                      <p>• Full version extracts complete work history</p>
                      <p>• Full version includes AI content enhancement</p>
                      <p>• Full version offers multiple templates & customization</p>
                    </div>
                  </div>

                  {/* Reset Button */}
                  <button
                    onClick={resetDemo}
                    className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
                  >
                    Try Another Resume
                  </button>
                </div>
              </>
            )}
          </motion.div>

          {/* Right Side - Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <h2 className="text-2xl font-bold text-gray-900">
                Live Resume Preview
              </h2>
              <p className="text-gray-600">
                {currentStep === 1 
                  ? "See our professional template in action! Upload your resume to personalize it."
                  : "Watch your professional resume come to life!"
                }
              </p>
            </div>

            <DemoResumePreview 
              extractedInfo={extractedData}
              isVisible={true}  // Always show preview for demo
              className="min-h-[600px]"
            />
          </motion.div>
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center mt-16 space-y-8"
        >
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-gray-900">
              Ready for the Full Experience?
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Unlock complete AI-powered resume enhancement, multiple templates, 
              ATS optimization, and professional formatting.
            </p>
          </div>

          <div className="flex items-center justify-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center space-x-2">
                <Sparkles className="w-6 h-6" />
                <span>Get Full Access</span>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-bold text-lg hover:bg-gray-50 transition-all duration-300"
            >
              Learn More
            </motion.button>
          </div>

          {/* Trust Indicators */}
          <div className="flex items-center justify-center space-x-8 mt-12 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>10,000+ users</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span>4.9/5 rating</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-green-500" />
              <span>100% secure</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}