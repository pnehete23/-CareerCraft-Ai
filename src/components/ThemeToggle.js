'use client'

import { useTheme } from '@/contexts/ThemeContext'
import { motion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme, isDark } = useTheme()

  return (
    <motion.button
      onClick={toggleTheme}
      className={`
        relative flex items-center justify-center w-16 h-8 rounded-full p-1 
        transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 
        focus:ring-offset-2 focus:ring-orange-400 group
        ${isDark 
          ? 'bg-gradient-to-r from-gray-700 to-gray-800 shadow-inner' 
          : 'bg-gradient-to-r from-orange-200 to-amber-200 shadow-md'
        }
        ${className}
      `}
      whileTap={{ scale: 0.95 }}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {/* Bear Face Background */}
      <div className={`
        absolute inset-0 rounded-full flex items-center justify-center
        ${isDark ? 'text-amber-300' : 'text-orange-700'}
      `}>
        <div className="text-xs font-bold">🐻</div>
      </div>
      
      {/* Toggle Switch */}
      <motion.div
        className={`
          relative z-10 flex items-center justify-center w-6 h-6 rounded-full 
          shadow-lg transition-all duration-300
          ${isDark 
            ? 'bg-gradient-to-br from-gray-600 to-gray-700 text-amber-300' 
            : 'bg-gradient-to-br from-white to-orange-50 text-orange-600'
          }
        `}
        animate={{ 
          x: isDark ? 24 : 0,
          rotate: isDark ? 180 : 0
        }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 20 
        }}
      >
        {isDark ? (
          <Moon className="w-3 h-3" />
        ) : (
          <Sun className="w-3 h-3" />
        )}
      </motion.div>
      
      {/* Glow Effect */}
      <div className={`
        absolute inset-0 rounded-full opacity-0 group-hover:opacity-30 
        transition-opacity duration-300
        ${isDark 
          ? 'bg-gradient-to-r from-amber-400 to-orange-400' 
          : 'bg-gradient-to-r from-orange-300 to-amber-300'
        }
      `} />
    </motion.button>
  )
}

// Alternative Compact Version for Mobile
export function CompactThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme()
  
  return (
    <motion.button
      onClick={toggleTheme}
      className={`
        relative p-2 rounded-full transition-all duration-300
        ${isDark 
          ? 'bg-gray-700 text-amber-300 hover:bg-gray-600' 
          : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
        }
        ${className}
      `}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
    >
      <div className="relative">
        {isDark ? (
          <Moon className="w-4 h-4" />
        ) : (
          <Sun className="w-4 h-4" />
        )}
        <div className="absolute -top-1 -right-1 text-xs">🐻</div>
      </div>
    </motion.button>
  )
}
