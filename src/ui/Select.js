'use client'

import React, { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const Select = forwardRef(({ 
  className = '', 
  options = [],
  error = false,
  label = '',
  placeholder = 'Select an option',
  ...props 
}, ref) => {
  
  const baseClasses = `
    w-full px-4 py-3 pr-12
    bg-dark-800/80 backdrop-blur-sm
    border border-cyber-blue/30 
    rounded-lg 
    text-white
    font-tech text-sm
    transition-all duration-300
    focus:outline-none focus:border-cyber-blue focus:shadow-neon
    hover:border-cyber-blue/50
    appearance-none cursor-pointer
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
        <motion.select
          ref={ref}
          className={combinedClasses}
          whileFocus={{ 
            scale: 1.01,
            boxShadow: '0 0 25px rgba(0, 212, 255, 0.3)'
          }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled className="text-gray-400">
              {placeholder}
            </option>
          )}
          {options.map((option, index) => (
            <option 
              key={index} 
              value={option.value || option}
              className="bg-dark-800 text-white"
            >
              {option.label || option}
            </option>
          ))}
        </motion.select>
        
        {/* Custom dropdown arrow */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <ChevronDown className="w-5 h-5 text-cyber-blue/60" />
        </div>
        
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

Select.displayName = 'Select'

export default Select