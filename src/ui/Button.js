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
    font-medium text-sm font-display
    transition-all duration-200 ease-out
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent
    disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
    select-none overflow-hidden
  `
  
  const variants = {
    primary: `
      bg-gradient-to-r from-blue-600 to-blue-700
      border border-blue-600 text-white shadow-sm
      hover:from-blue-700 hover:to-blue-800 hover:border-blue-700
      hover:shadow-lg hover:shadow-blue-500/25
      focus:ring-blue-500
      active:from-blue-800 active:to-blue-900
    `,
    secondary: `
      bg-gradient-to-r from-gray-100 to-gray-200
      border border-gray-300 text-gray-900 shadow-sm
      hover:from-gray-200 hover:to-gray-300 hover:border-gray-400
      hover:shadow-md
      focus:ring-gray-500
      active:from-gray-300 active:to-gray-400
    `,
    accent: `
      bg-gradient-to-r from-purple-600 to-purple-700
      border border-purple-600 text-white shadow-sm
      hover:from-purple-700 hover:to-purple-800 hover:border-purple-700
      hover:shadow-lg hover:shadow-purple-500/25
      focus:ring-purple-500
      active:from-purple-800 active:to-purple-900
    `,
    gradient: `
      bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700
      border border-transparent text-white shadow-sm
      hover:from-blue-700 hover:via-purple-700 hover:to-blue-800
      hover:shadow-lg hover:shadow-purple-500/25
      focus:ring-purple-500
      active:from-blue-800 active:via-purple-800 active:to-blue-900
    `,
    glass: `
      bg-black/20 backdrop-blur-xl
      border border-white/10 text-white shadow-sm
      hover:bg-black/30 hover:border-white/20
      hover:shadow-lg hover:shadow-white/5
      focus:ring-white/50
      active:bg-black/40
    `,
    outline: `
      bg-transparent
      border border-gray-300 text-gray-700 shadow-sm
      hover:bg-gray-50 hover:border-gray-400
      hover:shadow-md
      focus:ring-gray-500
      active:bg-gray-100
    `,
    ghost: `
      bg-transparent border-transparent text-gray-600
      hover:bg-gray-100 hover:text-gray-900
      focus:ring-gray-500
      active:bg-gray-200
    `,
    danger: `
      bg-gradient-to-r from-red-600 to-red-700
      border border-red-600 text-white shadow-sm
      hover:from-red-700 hover:to-red-800 hover:border-red-700
      hover:shadow-lg hover:shadow-red-500/25
      focus:ring-red-500
      active:from-red-800 active:to-red-900
    `,
    success: `
      bg-gradient-to-r from-green-600 to-green-700
      border border-green-600 text-white shadow-sm
      hover:from-green-700 hover:to-green-800 hover:border-green-700
      hover:shadow-lg hover:shadow-green-500/25
      focus:ring-green-500
      active:from-green-800 active:to-green-900
    `
  }
  
  const sizes = {
    xs: 'px-2.5 py-1.5 text-xs rounded-md min-h-[28px]',
    sm: 'px-3 py-2 text-sm rounded-md min-h-[32px]',
    md: 'px-4 py-2.5 text-sm rounded-lg min-h-[40px]',
    lg: 'px-6 py-3 text-base rounded-lg min-h-[44px]',
    xl: 'px-8 py-4 text-lg rounded-xl min-h-[52px]'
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
        scale: 1.02,
        transition: { duration: 0.15 }
      } : {}}
      whileTap={!disabled && !loading ? { 
        scale: 0.98,
        transition: { duration: 0.1 }
      } : {}}
      {...props}
    >
      {buttonContent}
    </motion.button>
  )
})

Button.displayName = 'Button'

export default Button