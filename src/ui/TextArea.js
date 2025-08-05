'use client'

import React, { forwardRef } from 'react'
import { motion } from 'framer-motion'

const TextArea = forwardRef(({ 
  className = '', 
  error = false,
  label = '',
  rows = 4,
  ...props 
}, ref) => {
  
  const baseClasses = `
    w-full px-4 py-3 
    bg-dark-800/80 backdrop-blur-sm
    border border-cyber-blue/30 
    rounded-lg 
    text-white placeholder-gray-400 
    font-tech text-sm
    transition-all duration-300
    focus:outline-none focus:border-cyber-blue focus:shadow-neon
    hover:border-cyber-blue/50
    resize-none
  `
  
  const errorClasses = error 
    ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_20px_rgba(239,68,68,0.3)]'
    : ''
  
  const combinedClasses = `${baseClasses} ${errorClasses} ${className}`.trim()

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-cyber text-cyber-blue uppercase tracking-wider">
          {label}
        </label>
      )}
      
      <div className="relative">
        <motion.textarea
          ref={ref}
          rows={rows}
          className={combinedClasses}
          whileFocus={{ 
            scale: 1.01,
            boxShadow: '0 0 25px rgba(0, 212, 255, 0.3)'
          }}
          {...props}
        />
        
        {/* Glowing border effect */}
        <div className="absolute inset-0 rounded-lg border border-cyber-blue/20 opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>
      
      {error && typeof error === 'string' && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-400 text-xs font-tech"
        >
          {error}
        </motion.p>
      )}
    </div>
  )
})

TextArea.displayName = 'TextArea'

export default TextArea
