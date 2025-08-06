'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative container mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-6"
          >
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Sparkles className="w-8 h-8 text-pink-400" />
              <span className="px-4 py-2 bg-pink-500/20 rounded-full text-sm font-medium backdrop-blur-sm text-pink-200 border border-pink-500/30">
                Free Demo Trial
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white">
              AI Resume Builder
              <span className="block text-pink-400">Live Demo</span>
            </h1>
            
            <p className="text-xl text-pink-100 max-w-3xl mx-auto leading-relaxed">
              Upload your resume and watch AI transform it in real-time. See how your professional profile 
              gets enhanced with zero cost during this demo experience.
            </p>

            {/* Demo Features */}
            <div className="flex items-center justify-center space-x-8 mt-8">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-pink-400" />
                <span className="text-sm text-pink-200">Instant Processing</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-pink-400" />
                <span className="text-sm text-pink-200">100% Free Demo</span>
              </div>
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-pink-400" />
                <span className="text-sm text-pink-200">ATS Optimized</span>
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
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex items-center justify-center space-x-4 mb-12"
        >
          <motion.div 
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-500 ${
              currentStep === 1 ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/25' : 'bg-slate-800 text-pink-200 border border-pink-500/30'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">1</span>
            <span className="font-medium">Upload Resume</span>
          </motion.div>
          
          <ArrowRight className={`w-6 h-6 transition-colors duration-500 ${
            currentStep === 2 ? 'text-pink-400' : 'text-slate-600'
          }`} />
          
          <motion.div 
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-500 ${
              currentStep === 2 ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/25' : 'bg-slate-800 text-pink-200 border border-pink-500/30'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">2</span>
            <span className="font-medium">Live Preview</span>
          </motion.div>
        </motion.div>

        {/* Demo Content */}
        <div className="grid lg:grid-cols-2 gap-12 max-w-7xl mx-auto">
          {/* Left Side - Upload or Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            <AnimatePresence mode="wait">
              {currentStep === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                >
                  {/* Upload Section */}
                  <div className="space-y-6">
                  <div className="text-center space-y-3">
                    <h2 className="text-3xl font-bold text-white">
                      Step 1: Upload Your Resume
                    </h2>
                    <p className="text-pink-200 text-lg">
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
                <div className="bg-slate-800/50 rounded-xl shadow-lg border border-pink-500/20 p-6 backdrop-blur-sm">
                  <h3 className="text-xl font-bold text-white mb-4">What happens in this demo:</h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-pink-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-white">Basic Info Extraction</p>
                        <p className="text-sm text-pink-200">We extract your name, email, and phone number</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-pink-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-white">Template Enhancement</p>
                        <p className="text-sm text-pink-200">Your info gets merged with our professional template</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-pink-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-white">Live Preview</p>
                        <p className="text-sm text-pink-200">Watch your resume get crafted in real-time</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-pink-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-white">Zero API Costs</p>
                        <p className="text-sm text-pink-200">This demo runs entirely in your browser</p>
                      </div>
                    </div>
                  </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                >
                  {/* Step 2 Info */}
                  <div className="space-y-6">
                  <div className="text-center space-y-3">
                    <h2 className="text-3xl font-bold text-white">
                      Step 2: Watch the Magic
                    </h2>
                    <p className="text-pink-200 text-lg">
                      Your resume is being crafted with AI enhancement and professional formatting
                    </p>
                  </div>

                  {/* Extracted Info Display */}
                  {extractedData && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-pink-500/10 border border-pink-400/30 rounded-xl p-6 backdrop-blur-sm"
                    >
                      <h3 className="font-bold text-pink-400 mb-3">✅ Successfully Extracted:</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-pink-300">Name:</span>
                          <span className="text-white">{extractedData.name}</span>
                        </div>
                        {extractedData.email && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-pink-300">Email:</span>
                            <span className="text-white">{extractedData.email}</span>
                          </div>
                        )}
                        {extractedData.phone && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-pink-300">Phone:</span>
                            <span className="text-white">{extractedData.phone}</span>
                          </div>
                        )}
                        {extractedData.detectedSkills?.length > 0 && (
                          <div className="flex items-start space-x-2">
                            <span className="font-medium text-pink-300">Skills:</span>
                            <span className="text-white">{extractedData.detectedSkills.join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Demo Limitations */}
                  <div className="bg-slate-800/50 border border-slate-600/50 rounded-xl p-6 backdrop-blur-sm">
                    <h3 className="font-bold text-slate-300 mb-3">ℹ️ Demo Version:</h3>
                    <div className="space-y-2 text-sm text-slate-400">
                      <p>• Uses your basic info + professional template</p>
                      <p>• Full version extracts complete work history</p>
                      <p>• Full version includes AI content enhancement</p>
                      <p>• Full version offers multiple templates & customization</p>
                    </div>
                  </div>

                  {/* Reset Button */}
                  <motion.button
                    onClick={resetDemo}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full px-6 py-3 border border-pink-500/30 text-pink-200 rounded-xl font-semibold hover:bg-pink-500/10 transition-all duration-300"
                  >
                    Try Another Resume
                  </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right Side - Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <h2 className="text-2xl font-bold text-white">
                Live Resume Preview
              </h2>
              <p className="text-pink-200">
                {currentStep === 1 
                  ? "See our professional template in action! Upload your resume to personalize it."
                  : "Watch your professional resume come to life!"
                }
              </p>
            </div>

            <DemoResumePreview 
              extractedInfo={extractedData}
              isVisible={currentStep === 2 && extractedData !== null}  // Only show after PDF extraction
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
            <h2 className="text-3xl font-bold text-white">
              Ready for the Full Experience?
            </h2>
            <p className="text-pink-200 text-lg max-w-2xl mx-auto">
              Unlock complete AI-powered resume enhancement, multiple templates, 
              ATS optimization, and professional formatting.
            </p>
          </div>

          <div className="flex items-center justify-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30 transition-all duration-300"
            >
              <div className="flex items-center space-x-2">
                <Sparkles className="w-6 h-6" />
                <span>Get Full Access</span>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 border-2 border-pink-500/30 text-pink-200 rounded-xl font-bold text-lg hover:bg-pink-500/10 transition-all duration-300"
            >
              Learn More
            </motion.button>
          </div>

          {/* Trust Indicators */}
          <div className="flex items-center justify-center space-x-8 mt-12 text-sm text-pink-300">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>10,000+ users</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-pink-400 fill-current" />
              <span>4.9/5 rating</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-pink-400" />
              <span>100% secure</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}