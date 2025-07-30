'use client'

import { useState, useEffect, useCallback } from 'react'
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Crown, Shield, CheckCircle, AlertTriangle, Sparkles, Users } from 'lucide-react'
import Button from '@/ui/Button'
import Input from '@/ui/Input'
import { authManager } from '@/lib/auth'
import { toast } from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

export default function AuthModal({ isOpen, onClose, initialMode = 'signin' }) {
  const [mode, setMode] = useState(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    userType: 'free'
  })

  const [errors, setErrors] = useState({})
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode)
      setFormData({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        userType: 'free'
      })
      setErrors({})
      setPasswordStrength(0)
      setShowSuccessAnimation(false)
    }
  }, [isOpen, initialMode])

  const calculatePasswordStrength = useCallback((password) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (/[A-Z]/.test(password)) strength += 25
    if (/[0-9]/.test(password)) strength += 25
    if (/[^A-Za-z0-9]/.test(password)) strength += 25
    return strength
  }, [])

  const validateForm = () => {
    const newErrors = {}

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    } else if (mode === 'signup' && passwordStrength < 50) {
      newErrors.password = 'Please use a stronger password with uppercase, numbers, or symbols'
    }

    // Sign up specific validations
    if (mode === 'signup') {
      if (!formData.fullName || formData.fullName.trim().length < 2) {
        newErrors.fullName = 'Please enter your full name (at least 2 characters)'
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password'
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)

    try {
      let result

      if (mode === 'signup') {
        result = await authManager.signUp(formData.email, formData.password, {
          fullName: formData.fullName.trim(),
          userType: formData.userType
        })
      } else {
        result = await authManager.signIn(formData.email, formData.password)
      }

      if (result.error) {
        toast.error(result.error)
      } else {
        setShowSuccessAnimation(true)
        
        setTimeout(() => {
          toast.success(
            mode === 'signup' 
              ? 'Account created successfully! Please check your email to verify.' 
              : 'Welcome back! Redirecting to your dashboard...'
          )
          onClose()
          
          // Redirect based on user type and mode
          if (mode === 'signin' && result.user) {
            window.location.href = '/dashboard'
          }
        }, 1500)
        
        // Track sign in/up event
        await authManager.trackUsage(mode === 'signup' ? 'user_signup' : 'user_signin')
      }
    } catch (error) {
      console.error('Auth error:', error)
      toast.error('Something went wrong. Please try again.')
    } finally {
      if (!showSuccessAnimation) {
        setIsLoading(false)
      }
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Real-time password strength calculation
    if (field === 'password') {
      setPasswordStrength(calculatePasswordStrength(value))
    }
    
    // Clear errors on input change
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 25) return 'bg-red-500'
    if (passwordStrength < 50) return 'bg-yellow-500'
    if (passwordStrength < 75) return 'bg-blue-500'
    return 'bg-green-500'
  }

  const getPasswordStrengthText = () => {
    if (passwordStrength < 25) return 'Weak'
    if (passwordStrength < 50) return 'Fair'
    if (passwordStrength < 75) return 'Good'
    return 'Strong'
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.3 }}
      >
        {/* Success Animation Overlay */}
        <AnimatePresence>
          {showSuccessAnimation && (
            <motion.div
              className="absolute inset-0 bg-green-600 flex items-center justify-center z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="text-center text-white"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <CheckCircle className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-xl font-bold">
                  {mode === 'signup' ? 'Account Created!' : 'Welcome Back!'}
                </h3>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 px-6 py-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-white opacity-10 transform skew-y-1"></div>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <motion.div 
                className="bg-white bg-opacity-20 p-2 rounded-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Crown className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {mode === 'signup' ? 'Join ResumeCraft' : 'Welcome Back'}
                </h2>
                <p className="text-blue-100 text-sm">
                  {mode === 'signup' 
                    ? 'Start building professional resumes today' 
                    : 'Continue crafting your perfect resume'
                  }
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-light hover:bg-white hover:bg-opacity-20 rounded-full w-8 h-8 flex items-center justify-center transition-all"
            >
              ×
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {mode === 'signup' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  className={`pl-10 transition-all ${errors.fullName ? 'border-red-500 ring-red-200' : 'focus:ring-blue-200'}`}
                />
              </div>
              {errors.fullName && (
                <motion.p 
                  className="text-red-500 text-sm mt-1 flex items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  {errors.fullName}
                </motion.p>
              )}
            </motion.div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter your email"
                className={`pl-10 transition-all ${errors.email ? 'border-red-500 ring-red-200' : 'focus:ring-blue-200'}`}
              />
            </div>
            {errors.email && (
              <motion.p 
                className="text-red-500 text-sm mt-1 flex items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <AlertTriangle className="w-4 h-4 mr-1" />
                {errors.email}
              </motion.p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="Enter your password"
                className={`pl-10 pr-10 transition-all ${errors.password ? 'border-red-500 ring-red-200' : 'focus:ring-blue-200'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            
            {/* Password Strength Indicator */}
            {mode === 'signup' && formData.password && (
              <motion.div 
                className="mt-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                  <span>Password strength</span>
                  <span className={`font-medium ${
                    passwordStrength >= 75 ? 'text-green-600' : 
                    passwordStrength >= 50 ? 'text-blue-600' : 
                    passwordStrength >= 25 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {getPasswordStrengthText()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <motion.div 
                    className={`h-1.5 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${passwordStrength}%` }}
                  />
                </div>
              </motion.div>
            )}
            
            {errors.password && (
              <motion.p 
                className="text-red-500 text-sm mt-1 flex items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <AlertTriangle className="w-4 h-4 mr-1" />
                {errors.password}
              </motion.p>
            )}
          </div>

          {mode === 'signup' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  placeholder="Confirm your password"
                  className={`pl-10 transition-all ${errors.confirmPassword ? 'border-red-500 ring-red-200' : 'focus:ring-blue-200'}`}
                />
                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                  <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500 w-5 h-5" />
                )}
              </div>
              {errors.confirmPassword && (
                <motion.p 
                  className="text-red-500 text-sm mt-1 flex items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  {errors.confirmPassword}
                </motion.p>
              )}
            </motion.div>
          )}

          {/* Account Type Selection for Signup */}
          {mode === 'signup' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Choose Your Plan
              </label>
              <div className="grid grid-cols-1 gap-3">
                <label className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.userType === 'free' 
                    ? 'border-blue-500 bg-blue-50 shadow-md' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}>
                  <input
                    type="radio"
                    name="userType"
                    value="free"
                    checked={formData.userType === 'free'}
                    onChange={(e) => handleInputChange('userType', e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-gray-900">Free Plan</div>
                        <div className="text-sm text-gray-600">Perfect to get started</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-600">₹0</div>
                        <div className="text-xs text-gray-500">3 PDF downloads</div>
                      </div>
                    </div>
                  </div>
                  {formData.userType === 'free' && (
                    <CheckCircle className="w-5 h-5 text-blue-600 ml-3" />
                  )}
                </label>
                
                <label className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  formData.userType === 'premium' 
                    ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 shadow-md' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}>
                  <input
                    type="radio"
                    name="userType"
                    value="premium"
                    checked={formData.userType === 'premium'}
                    onChange={(e) => handleInputChange('userType', e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-gray-900 flex items-center">
                          <Crown className="w-4 h-4 mr-2 text-purple-600" />
                          Premium Plan
                          <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">7-day trial</span>
                        </div>
                        <div className="text-sm text-gray-600">AI features & unlimited access</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-purple-600">₹299<span className="text-sm text-gray-500">/mo</span></div>
                        <div className="text-xs text-gray-500">Unlimited everything</div>
                      </div>
                    </div>
                  </div>
                  {formData.userType === 'premium' && (
                    <CheckCircle className="w-5 h-5 text-purple-600 ml-3" />
                  )}
                </label>
              </div>
            </motion.div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading || showSuccessAnimation}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                <span>{mode === 'signup' ? 'Creating Account...' : 'Signing In...'}</span>
              </div>
            ) : (
              <>
                <span>{mode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </Button>

          {/* Mode Switch */}
          <div className="text-center pt-4 border-t border-gray-100">
            <p className="text-gray-600">
              {mode === 'signup' 
                ? 'Already have an account?' 
                : "Don't have an account?"
              }
              <button
                type="button"
                onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
                className="ml-2 text-blue-600 hover:text-blue-700 font-medium hover:underline transition-all"
              >
                {mode === 'signup' ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>

          {/* Features List for Signup */}
          {mode === 'signup' && (
            <motion.div 
              className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 mt-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center mb-3">
                <Sparkles className="w-5 h-5 text-blue-600 mr-2" />
                <h4 className="font-semibold text-gray-800">What you'll get:</h4>
              </div>
              <div className="grid grid-cols-1 gap-2 text-sm text-gray-700">
                <div className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Professional ATS-optimized templates</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>AI-powered content suggestions</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Resume scoring & optimization tips</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Cover letter generator</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-blue-500 mr-2 flex-shrink-0" />
                  <span>Join 150,000+ successful professionals</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Security Notice */}
          <div className="flex items-center justify-center text-xs text-gray-500 pt-2">
            <Shield className="w-3 h-3 mr-1" />
            <span>256-bit SSL encrypted & GDPR compliant</span>
          </div>
        </form>
      </motion.div>
    </div>
  )
}