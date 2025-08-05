// Environment Variables Validation
// This ensures all required environment variables are present

const requiredEnvVars = {
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: 'Supabase project URL',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'Supabase anonymous key',
  SUPABASE_SERVICE_ROLE_KEY: 'Supabase service role key',
  
  // Razorpay
  NEXT_PUBLIC_RAZORPAY_KEY_ID: 'Razorpay key ID',
  RAZORPAY_KEY_SECRET: 'Razorpay secret key',
  
  // AI Services
  ANTHROPIC_API_KEY: 'Claude API key for AI features'
}

const optionalEnvVars = {
  RAZORPAY_WEBHOOK_SECRET: 'Razorpay webhook secret (recommended for production)',
  NEXT_PUBLIC_GA_ID: 'Google Analytics ID',
  NEXT_PUBLIC_APP_URL: 'Application URL (defaults to localhost:3000)'
}

export function validateEnvironment() {
  const missing = []
  const warnings = []

  // Check required variables
  Object.entries(requiredEnvVars).forEach(([key, description]) => {
    if (!process.env[key]) {
      missing.push(`${key} - ${description}`)
    }
  })

  // Check optional but recommended variables
  Object.entries(optionalEnvVars).forEach(([key, description]) => {
    if (!process.env[key]) {
      warnings.push(`${key} - ${description}`)
    }
  })

  // Production-specific checks
  if (process.env.NODE_ENV === 'production') {
    // Check for test keys in production
    if (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.includes('test')) {
      warnings.push('Using Razorpay test keys in production environment')
    }

    // Check for localhost URLs
    if (process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('localhost')) {
      warnings.push('Using localhost Supabase URL in production')
    }

    // Check for webhook secret
    if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
      warnings.push('Razorpay webhook secret missing - payment notifications may not work')
    }
  }

  return {
    isValid: missing.length === 0,
    missing,
    warnings,
    summary: missing.length === 0 
      ? '✅ All required environment variables are configured'
      : `❌ Missing ${missing.length} required environment variables`
  }
}

export function logEnvironmentStatus() {
  const validation = validateEnvironment()
  
  console.log('\n🔧 Environment Configuration Status:')
  console.log(validation.summary)
  
  if (validation.missing.length > 0) {
    console.log('\n❌ Missing Required Variables:')
    validation.missing.forEach(missing => {
      console.log(`  - ${missing}`)
    })
    console.log('\n📝 Create a .env.local file with these variables.')
    console.log('   See docs/ENV_CONFIGURATION.md for setup instructions.')
  }
  
  if (validation.warnings.length > 0) {
    console.log('\n⚠️ Warnings:')
    validation.warnings.forEach(warning => {
      console.log(`  - ${warning}`)
    })
  }
  
  console.log('')
  return validation
}

// Auto-validate on import in development
if (process.env.NODE_ENV === 'development') {
  const validation = logEnvironmentStatus()
  
  if (!validation.isValid) {
    console.log('🚨 Application may not function properly without required environment variables.\n')
  }
}