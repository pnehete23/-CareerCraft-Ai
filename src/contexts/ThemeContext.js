'use client'

import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

// 🐻 ToastyCrafts Theme System
export const themes = {
  light: {
    name: 'light',
    colors: {
      // Bear-inspired warm palette
      primary: {
        50: '#FEF7ED',   // Cream
        100: '#FED7AA',  // Light honey
        200: '#FEC374',  // Honey
        300: '#FDBA74',  // Golden honey
        400: '#FB923C',  // Warm amber
        500: '#F59E0B',  // Honey gold (main)
        600: '#D97706',  // Deep honey
        700: '#92400E',  // Toast brown
        800: '#78350F',  // Dark toast
        900: '#451A03'   // Burnt toast
      },
      secondary: {
        50: '#F7F7F7',   // Light cream
        100: '#E3E3E3',  // Soft gray
        200: '#C8C8C8',  // Light brown-gray
        300: '#A4A4A4',  // Medium gray
        400: '#717171',  // Warm gray
        500: '#525252',  // Bear fur gray
        600: '#404040',  // Dark gray
        700: '#262626',  // Charcoal
        800: '#171717',  // Deep charcoal
        900: '#0A0A0A'   // Black
      },
      accent: {
        50: '#ECFDF5',   // Light forest
        100: '#D1FAE5',  // Mint green
        200: '#A7F3D0',  // Light green
        300: '#6EE7B7',  // Fresh green
        400: '#34D399',  // Green
        500: '#065F46',  // Forest green (main)
        600: '#047857',  // Deep forest
        700: '#065F46',  // Dark forest
        800: '#064E3B',  // Very dark forest
        900: '#022C22'   // Almost black forest
      },
      background: {
        primary: '#FFFBF7',    // Warm white
        secondary: '#FEF7ED',  // Cream
        tertiary: '#FED7AA',   // Light honey
        card: '#FFFFFF',       // Pure white
        hover: '#FEF3E2'       // Light cream hover
      },
      text: {
        primary: '#1F2937',    // Rich dark
        secondary: '#4B5563',  // Medium gray
        tertiary: '#6B7280',   // Light gray
        inverse: '#FFFFFF',    // White
        accent: '#92400E'      // Toast brown
      },
      border: {
        light: '#E5E7EB',      // Light border
        medium: '#D1D5DB',     // Medium border
        dark: '#9CA3AF'        // Dark border
      },
      status: {
        success: '#065F46',    // Forest green
        warning: '#F59E0B',    // Honey gold
        error: '#DC2626',      // Red
        info: '#2563EB'        // Blue
      }
    }
  },
  dark: {
    name: 'dark',
    colors: {
      // Cozy fireplace vibes
      primary: {
        50: '#451A03',   // Burnt toast
        100: '#78350F',  // Dark toast
        200: '#92400E',  // Toast brown
        300: '#D97706',  // Deep honey
        400: '#F59E0B',  // Honey gold
        500: '#FDBA74',  // Golden honey (main)
        600: '#FEC374',  // Honey
        700: '#FED7AA',  // Light honey
        800: '#FEF7ED',  // Cream
        900: '#FFFBF7'   // Warm white
      },
      secondary: {
        50: '#0A0A0A',   // Black
        100: '#171717',  // Deep charcoal
        200: '#262626',  // Charcoal
        300: '#404040',  // Dark gray
        400: '#525252',  // Bear fur gray
        500: '#717171',  // Warm gray
        600: '#A4A4A4',  // Medium gray
        700: '#C8C8C8',  // Light brown-gray
        800: '#E3E3E3',  // Soft gray
        900: '#F7F7F7'   // Light cream
      },
      accent: {
        50: '#022C22',   // Almost black forest
        100: '#064E3B',  // Very dark forest
        200: '#065F46',  // Dark forest
        300: '#047857',  // Deep forest
        400: '#065F46',  // Forest green
        500: '#10B981',  // Bright green (main)
        600: '#34D399',  // Green
        700: '#6EE7B7',  // Fresh green
        800: '#A7F3D0',  // Light green
        900: '#D1FAE5'   // Mint green
      },
      background: {
        primary: '#1A1A1A',    // Rich charcoal
        secondary: '#262626',  // Dark gray
        tertiary: '#404040',   // Medium charcoal
        card: '#2D2D2D',       // Card background
        hover: '#333333'       // Hover state
      },
      text: {
        primary: '#F9FAFB',    // Almost white
        secondary: '#E5E7EB',  // Light gray
        tertiary: '#D1D5DB',   // Medium light
        inverse: '#1F2937',    // Dark
        accent: '#FDBA74'      // Golden honey
      },
      border: {
        light: '#374151',      // Dark border
        medium: '#4B5563',     // Medium border
        dark: '#6B7280'        // Light border (reversed)
      },
      status: {
        success: '#10B981',    // Bright green
        warning: '#FDBA74',    // Golden honey
        error: '#F87171',      // Light red
        info: '#60A5FA'        // Light blue
      }
    }
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light')
  const [mounted, setMounted] = useState(false)

  // Detect system preference and load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('toastycrafts-theme')
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    
    setTheme(savedTheme || systemTheme)
    setMounted(true)
  }, [])

  // Apply theme to document
  useEffect(() => {
    if (mounted) {
      document.documentElement.className = theme
      localStorage.setItem('toastycrafts-theme', theme)
    }
  }, [theme, mounted])

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e) => {
      if (!localStorage.getItem('toastycrafts-theme')) {
        setTheme(e.matches ? 'dark' : 'light')
      }
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  const value = {
    theme,
    setTheme,
    toggleTheme,
    colors: themes[theme]?.colors || themes.light.colors,
    isDark: theme === 'dark',
    isLight: theme === 'light'
  }

  // Prevent hydration mismatch
  if (!mounted) {
    return <div className="opacity-0">{children}</div>
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}
