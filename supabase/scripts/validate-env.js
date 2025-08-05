#!/usr/bin/env node

/**
 * Environment Variables Validation Script
 * Validates that all required environment variables are set
 */

const fs = require('fs');
const path = require('path');

// Define required and optional environment variables
const requiredVars = {
  'NEXT_PUBLIC_SUPABASE_URL': {
    description: 'Supabase project URL',
    pattern: /^https:\/\/[a-zA-Z0-9]+\.supabase\.co$/
  },
  'NEXT_PUBLIC_SUPABASE_ANON_KEY': {
    description: 'Supabase anonymous key',
    pattern: /^[a-zA-Z0-9_\-\.]+$/
  },
  'SUPABASE_SERVICE_ROLE_KEY': {
    description: 'Supabase service role key',
    pattern: /^[a-zA-Z0-9_\-\.]+$/
  },
  'CLAUDE_API_KEY': {
    description: 'Claude API key for AI features',
    pattern: /^sk-[a-zA-Z0-9]+$/
  }
};

const optionalVars = {
  'RAZORPAY_KEY_ID': {
    description: 'Razorpay key ID',
    pattern: /^rzp_(test_|live_)[a-zA-Z0-9]+$/
  },
  'RAZORPAY_KEY_SECRET': {
    description: 'Razorpay key secret',
    pattern: /^[a-zA-Z0-9]+$/
  },
  'WEBHOOK_SECRET': {
    description: 'Webhook verification secret',
    pattern: /^.{32,}$/
  },
  'DATABASE_URL': {
    description: 'PostgreSQL connection string',
    pattern: /^postgresql:\/\/.+$/
  },
  'NODE_ENV': {
    description: 'Node environment',
    pattern: /^(development|staging|production)$/
  }
};

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

// Load environment variables
function loadEnvFile(filePath) {
  try {
    const envContent = fs.readFileSync(filePath, 'utf8');
    const env = {};
    
    envContent.split('\n').forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, ...valueParts] = trimmedLine.split('=');
        if (key) {
          const value = valueParts.join('=').replace(/^["']|["']$/g, '');
          env[key.trim()] = value;
        }
      }
    });
    
    return env;
  } catch (error) {
    return null;
  }
}

// Validate environment variables
function validateEnvironment() {
  console.log(`${colors.blue}🔍 Validating Environment Variables${colors.reset}\n`);
  
  // Try to load .env.local or .env
  const envPath = path.join(process.cwd(), '.env.local');
  const altEnvPath = path.join(process.cwd(), '.env');
  
  let envVars = process.env;
  const localEnv = loadEnvFile(envPath) || loadEnvFile(altEnvPath);
  
  if (localEnv) {
    envVars = { ...envVars, ...localEnv };
    console.log(`${colors.green}✓ Loaded environment from ${localEnv ? '.env.local' : '.env'}${colors.reset}\n`);
  }
  
  let hasErrors = false;
  let hasWarnings = false;
  
  // Check required variables
  console.log(`${colors.blue}Required Variables:${colors.reset}`);
  Object.entries(requiredVars).forEach(([varName, config]) => {
    const value = envVars[varName];
    
    if (!value) {
      console.log(`${colors.red}✗ ${varName}: Missing${colors.reset}`);
      console.log(`  ${config.description}`);
      hasErrors = true;
    } else if (config.pattern && !config.pattern.test(value)) {
      console.log(`${colors.red}✗ ${varName}: Invalid format${colors.reset}`);
      console.log(`  ${config.description}`);
      console.log(`  Expected pattern: ${config.pattern}`);
      hasErrors = true;
    } else {
      console.log(`${colors.green}✓ ${varName}: Set${colors.reset}`);
    }
  });
  
  console.log(`\n${colors.blue}Optional Variables:${colors.reset}`);
  Object.entries(optionalVars).forEach(([varName, config]) => {
    const value = envVars[varName];
    
    if (!value) {
      console.log(`${colors.yellow}⚠ ${varName}: Not set${colors.reset}`);
      console.log(`  ${config.description}`);
      hasWarnings = true;
    } else if (config.pattern && !config.pattern.test(value)) {
      console.log(`${colors.yellow}⚠ ${varName}: Invalid format${colors.reset}`);
      console.log(`  ${config.description}`);
      console.log(`  Expected pattern: ${config.pattern}`);
      hasWarnings = true;
    } else {
      console.log(`${colors.green}✓ ${varName}: Set${colors.reset}`);
    }
  });
  
  // Additional checks
  console.log(`\n${colors.blue}Additional Checks:${colors.reset}`);
  
  // Check if service role key is different from anon key
  if (envVars.SUPABASE_SERVICE_ROLE_KEY === envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.log(`${colors.red}✗ Service role key should not be the same as anon key${colors.reset}`);
    hasErrors = true;
  } else {
    console.log(`${colors.green}✓ Service role key is different from anon key${colors.reset}`);
  }
  
  // Check environment consistency
  if (envVars.NODE_ENV === 'production') {
    if (envVars.NEXT_PUBLIC_DEBUG_MODE === 'true') {
      console.log(`${colors.yellow}⚠ Debug mode should be disabled in production${colors.reset}`);
      hasWarnings = true;
    }
    
    if (envVars.RAZORPAY_KEY_ID && envVars.RAZORPAY_KEY_ID.includes('test_')) {
      console.log(`${colors.yellow}⚠ Using test Razorpay keys in production${colors.reset}`);
      hasWarnings = true;
    }
  }
  
  // Summary
  console.log(`\n${colors.blue}Summary:${colors.reset}`);
  if (hasErrors) {
    console.log(`${colors.red}❌ Validation failed with errors${colors.reset}`);
    console.log(`${colors.red}   Please fix the errors above before proceeding${colors.reset}`);
    process.exit(1);
  } else if (hasWarnings) {
    console.log(`${colors.yellow}⚠️  Validation passed with warnings${colors.reset}`);
    console.log(`${colors.yellow}   Consider addressing the warnings above${colors.reset}`);
  } else {
    console.log(`${colors.green}✅ All environment variables are properly configured${colors.reset}`);
  }
  
  // Provide setup instructions if needed
  if (hasErrors || hasWarnings) {
    console.log(`\n${colors.blue}Setup Instructions:${colors.reset}`);
    console.log('1. Copy .env.example to .env.local');
    console.log('2. Fill in the missing values from your Supabase dashboard');
    console.log('3. Ensure all required variables are set correctly');
    console.log('4. Run this script again to verify');
  }
}

// Run validation
validateEnvironment();