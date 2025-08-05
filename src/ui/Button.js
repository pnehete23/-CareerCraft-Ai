'use client'

import React, { forwardRef } from 'react'
import { motion } from 'framer-motion'

const Button = forwardRef(({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  disabled = false,
  loading = false,
  as = 'button',
  ...props 
}, ref) => {
  
  const baseClasses = `
    relative inline-flex items-center justify-center gap-2
    font-medium text-sm font-sans
    transition-all duration-200 ease-out
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white
    disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
    select-none overflow-hidden
    transform-gpu
  `
  
  const variants = {
    primary: `
      bg-gradient-to-r from-primary-600 to-primary-700
      border border-transparent text-white shadow-soft
      hover:from-primary-700 hover:to-primary-800
      hover:shadow-medium hover:shadow-primary-500/25
      focus:ring-primary-500 focus:ring-offset-2
      active:from-primary-800 active:to-primary-900
      transition-all duration-200
    `,
    secondary: `
      bg-gradient-to-r from-secondary-500 to-secondary-600
      border border-transparent text-white shadow-soft
      hover:from-secondary-600 hover:to-secondary-700
      hover:shadow-medium hover:shadow-secondary-500/25
      focus:ring-secondary-500 focus:ring-offset-2
      active:from-secondary-700 active:to-secondary-800
      transition-all duration-200
    `,
    accent: `
      bg-gradient-to-r from-accent-500 to-accent-600
      border border-transparent text-white shadow-soft
      hover:from-accent-600 hover:to-accent-700
      hover:shadow-medium hover:shadow-accent-500/25
      focus:ring-accent-500 focus:ring-offset-2
      active:from-accent-700 active:to-accent-800
      transition-all duration-200
    `,
    gradient: `
      bg-gradient-primary
      border border-transparent text-white shadow-soft
      hover:shadow-large hover:shadow-primary-500/30
      hover:scale-[1.02]
      focus:ring-primary-500 focus:ring-offset-2
      active:scale-[0.98]
      transition-all duration-200
    `,
    glass: `
      bg-white/10 backdrop-blur-xl backdrop-saturate-150
      border border-white/20 text-white shadow-soft
      hover:bg-white/20 hover:border-white/30
      hover:shadow-medium hover:shadow-white/10
      focus:ring-white/50 focus:ring-offset-2
      active:bg-white/30
      transition-all duration-200
    `,
    outline: `
      bg-transparent
      border-2 border-gray-300 text-gray-700 shadow-none
      hover:bg-gray-50 hover:border-gray-400
      hover:shadow-soft
      focus:ring-gray-500 focus:ring-offset-2
      active:bg-gray-100
      transition-all duration-200
    `,
    ghost: `
      bg-transparent border-transparent text-gray-600
      hover:bg-gray-100/80 hover:text-gray-900
      focus:ring-gray-500 focus:ring-offset-2
      active:bg-gray-200/80
      transition-all duration-200
    `,
    danger: `
      bg-gradient-to-r from-danger-500 to-danger-600
      border border-transparent text-white shadow-soft
      hover:from-danger-600 hover:to-danger-700
      hover:shadow-medium hover:shadow-danger-500/25
      focus:ring-danger-500 focus:ring-offset-2
      active:from-danger-700 active:to-danger-800
      transition-all duration-200
    `,
    success: `
      bg-gradient-to-r from-success-500 to-success-600
      border border-transparent text-white shadow-soft
      hover:from-success-600 hover:to-success-700
      hover:shadow-medium hover:shadow-success-500/25
      focus:ring-success-500 focus:ring-offset-2
      active:from-success-700 active:to-success-800
      transition-all duration-200
    `
  }
  
  const sizes = {
    xs: 'px-3 py-1.5 text-xs rounded-lg min-h-[28px] font-medium',
    sm: 'px-4 py-2 text-sm rounded-lg min-h-[32px] font-medium',
    md: 'px-5 py-2.5 text-sm rounded-xl min-h-[40px] font-medium',
    lg: 'px-6 py-3 text-base rounded-xl min-h-[48px] font-semibold',
    xl: 'px-8 py-4 text-lg rounded-2xl min-h-[56px] font-semibold'
  }
  
  const combinedClasses = `
    ${baseClasses}
    ${variants[variant] || variants.primary}
    ${sizes[size] || sizes.md}
    ${loading ? 'cursor-wait' : ''}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  const LoadingSpinner = () => (
    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  )

  const Component = as

  const buttonContent = (
    <>
      {loading && <LoadingSpinner />}
      <span className={`${loading ? 'opacity-75' : 'opacity-100'} transition-opacity duration-150`}>
        {children}
      </span>
    </>
  )

  if (as === 'div') {
    return (
      <div
        ref={ref}
        className={combinedClasses}
        {...props}
      >
        {buttonContent}
      </div>
    )
  }

  return (
    <motion.button
      ref={ref}
      className={combinedClasses}
      disabled={disabled || loading}
      whileHover={!disabled && !loading ? { 
        scale: 1.01,
        transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] }
      } : {}}
      whileTap={!disabled && !loading ? { 
        scale: 0.97,
        transition: { duration: 0.1, ease: [0.4, 0, 0.2, 1] }
      } : {}}
      {...props}
    >
      {buttonContent}
    </motion.button>
  )
})

Button.displayName = 'Button'

export default Button