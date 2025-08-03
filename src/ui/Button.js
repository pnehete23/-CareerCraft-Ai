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
    relative inline-flex items-center justify-center
    font-cyber font-bold uppercase tracking-wider
    transition-all duration-300 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-cyber-blue/50
    disabled:opacity-50 disabled:cursor-not-allowed
    overflow-hidden group
  `
  
  const variants = {
    primary: `
      bg-gradient-to-r from-cyber-blue/20 to-cyber-purple/20
      border border-cyber-blue text-cyber-blue
      hover:shadow-neon hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    secondary: `
      bg-gradient-to-r from-cyber-purple/20 to-cyber-pink/20
      border border-cyber-purple text-cyber-purple
      hover:shadow-neon-strong hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    accent: `
      bg-gradient-to-r from-cyber-cyan/20 to-cyber-green/20
      border border-cyber-cyan text-cyber-cyan
      hover:shadow-neon hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    gradient: `
      bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-pink
      border border-transparent text-white
      hover:shadow-hologram hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    glass: `
      bg-dark-800/80 backdrop-blur-sm
      border border-white/20 text-white
      hover:bg-dark-700/80 hover:border-cyber-blue/50
      hover:shadow-cyber hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    outline: `
      bg-transparent
      border border-cyber-blue text-cyber-blue
      hover:bg-cyber-blue/10 hover:shadow-neon
      hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    ghost: `
      bg-transparent border-transparent text-gray-300
      hover:bg-dark-700/50 hover:text-cyber-blue
      hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    danger: `
      bg-gradient-to-r from-red-600/20 to-red-500/20
      border border-red-500 text-red-400
      hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]
      hover:scale-105 hover:-translate-y-1
      active:scale-95
    `,
    success: `
      bg-gradient-to-r from-cyber-green/20 to-green-500/20
      border border-cyber-green text-cyber-green
      hover:shadow-[0_0_20px_rgba(57,255,20,0.5)]
      hover:scale-105 hover:-translate-y-1
      active:scale-95
    `
  }
  
  const sizes = {
    xs: 'px-3 py-2 text-xs rounded-md',
    sm: 'px-4 py-2 text-sm rounded-lg',
    md: 'px-6 py-3 text-base rounded-lg',
    lg: 'px-8 py-4 text-lg rounded-xl',
    xl: 'px-10 py-5 text-xl rounded-xl'
  }
  
  const combinedClasses = `
    ${baseClasses}
    ${variants[variant] || variants.primary}
    ${sizes[size] || sizes.md}
    ${className}
  `.trim().replace(/\s+/g, ' ')

  const LoadingSpinner = () => (
    <div className="cyber-spinner w-5 h-5 mr-2" />
  )

  const ScanEffect = () => (
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyber-blue/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
  )

  const Component = as

  const buttonContent = (
    <>
      {/* Scanning effect */}
      <ScanEffect />
      
      {/* Loading state */}
      {loading && <LoadingSpinner />}
      
      {/* Button content */}
      <span className="relative z-10 flex items-center justify-center">
        {children}
      </span>
      
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyber-blue/10 via-cyber-purple/10 to-cyber-pink/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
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
        scale: 1.05, 
        y: -2,
        boxShadow: '0 0 25px rgba(0, 212, 255, 0.4)'
      } : {}}
      whileTap={!disabled && !loading ? { scale: 0.95 } : {}}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      {...props}
    >
      {buttonContent}
    </motion.button>
  )
})

Button.displayName = 'Button'

export default Button