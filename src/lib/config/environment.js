export const validateEnvironment = () => {
  const required = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'CLAUDE_API_KEY'
  ]

  const optional = [
    'RAZORPAY_KEY_ID',
    'RAZORPAY_KEY_SECRET',
    'NODE_ENV'
  ]

  const missing = required.filter(key => !process.env[key])
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }

  const warnings = optional.filter(key => !process.env[key])
  if (warnings.length > 0) {
    console.warn(`⚠️ Missing optional environment variables: ${warnings.join(', ')}`)
  }

  return {
    isValid: true,
    missing: [],
    warnings,
    environment: process.env.NODE_ENV || 'development'
  }
}

export const getEnvironmentConfig = () => {
  return {
    supabase: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY
    },
    claude: {
      apiKey: process.env.CLAUDE_API_KEY
    },
    razorpay: {
      keyId: process.env.RAZORPAY_KEY_ID,
      keySecret: process.env.RAZORPAY_KEY_SECRET
    },
    environment: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development'
  }
}

export const validateSupabaseConfig = () => {
  const config = getEnvironmentConfig()
  
  if (!config.supabase.url || !config.supabase.anonKey) {
    throw new Error('Supabase configuration is incomplete')
  }

  return config.supabase
}

export const validateClaudeConfig = () => {
  const config = getEnvironmentConfig()
  
  if (!config.claude.apiKey) {
    throw new Error('Claude API key is not configured')
  }

  return config.claude
}

export const validateRazorpayConfig = () => {
  const config = getEnvironmentConfig()
  
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    console.warn('⚠️ Razorpay configuration is incomplete - payment features will be disabled')
    return null
  }

  return config.razorpay
}

// Initialize environment validation
try {
  validateEnvironment()
  console.log('✅ Environment validation passed')
} catch (error) {
  console.error('❌ Environment validation failed:', error.message)
  if (process.env.NODE_ENV === 'production') {
    throw error
  }
} 