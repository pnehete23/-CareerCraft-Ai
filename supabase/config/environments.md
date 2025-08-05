# Environment Configuration Guide

## Overview
This guide explains how to properly configure environment variables for different deployment environments.

## Environment Separation

### Development Environment
- Use `.env.local` for local development
- Database: Local Supabase instance or development project
- Features: All debug features enabled
- Rate limits: Relaxed for testing

### Staging Environment
- Use `.env.staging` for staging deployment
- Database: Separate staging Supabase project
- Features: Production-like with debug capabilities
- Rate limits: Similar to production

### Production Environment
- Use `.env.production` for production deployment
- Database: Production Supabase project
- Features: Only stable features enabled
- Rate limits: Strict enforcement

## Required Environment Variables

### Supabase Core
```bash
NEXT_PUBLIC_SUPABASE_URL=https://[wieoxuqrguafaubfagxs].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZW94dXFyZ3VhZmF1YmZhZ3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzODY3OTYsImV4cCI6MjA2OTk2Mjc5Nn0.sdLmI07f46nkBNMKcrPkhkF9CIiBfQFME4CjqfeBsE8]
SUPABASE_SERVICE_ROLE_KEY=[SERVICE_ROLE_KEY]
SUPABASE_JWT_SECRET=[JWT_SECRET]
```

### Database
```bash
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT_ID].supabase.co:5432/postgres
```

### Payment Integration
```bash
# Razorpay
RAZORPAY_KEY_ID=[KEY_ID]
RAZORPAY_KEY_SECRET=[KEY_SECRET]
RAZORPAY_WEBHOOK_SECRET=[WEBHOOK_SECRET]

# Stripe (optional)
STRIPE_PUBLISHABLE_KEY=[PUB_KEY]
STRIPE_SECRET_KEY=[SECRET_KEY]
STRIPE_WEBHOOK_SECRET=[WEBHOOK_SECRET]
```

### Security
```bash
WEBHOOK_SECRET=[STRONG_RANDOM_STRING]
SESSION_SECRET=[32_CHAR_RANDOM_STRING]
ENCRYPTION_KEY=[32_BYTE_KEY]
```

### AI Services
```bash
CLAUDE_API_KEY=[API_KEY]
OPENAI_API_KEY=[API_KEY] # Optional
```

## Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use different keys** for each environment
3. **Rotate secrets** regularly
4. **Use secret management** services in production
5. **Restrict service role key** usage to backend only

## Webhook Configuration

### Razorpay Webhooks
1. Set webhook URL: `https://yourdomain.com/api/webhooks/razorpay`
2. Select events: `payment.captured`, `payment.failed`
3. Copy webhook secret to `RAZORPAY_WEBHOOK_SECRET`

### Supabase Webhooks
1. Configure in Supabase dashboard
2. Set endpoint URL
3. Select tables and events
4. Use `WEBHOOK_SECRET` for verification

## CORS Configuration
```bash
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

## Feature Flags
```bash
ENABLE_PREMIUM_FEATURES=true
ENABLE_ANALYTICS=true
ENABLE_RATE_LIMITING=true
NEXT_PUBLIC_DEBUG_MODE=false # Always false in production
```

## Monitoring
```bash
# Optional but recommended for production
SENTRY_DSN=[YOUR_SENTRY_DSN]
LOGTAIL_SOURCE_TOKEN=[YOUR_LOGTAIL_TOKEN]
```

## Email Configuration (Optional)
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=[SENDGRID_API_KEY]
FROM_EMAIL=noreply@yourdomain.com
```

## Validation Script
Run this to validate your environment:
```bash
node scripts/validate-env.js
```

## Troubleshooting

### Missing Environment Variables
- Check the console for specific missing variables
- Ensure `.env.local` exists and is properly formatted
- Verify no typos in variable names

### Authentication Issues
- Verify Supabase URL and keys are correct
- Check JWT secret matches Supabase project
- Ensure service role key is not exposed to frontend

### Payment Integration Issues
- Verify webhook secrets match provider dashboard
- Check API keys are for correct environment (test/live)
- Ensure webhook endpoints are accessible

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check network access to Supabase
- Ensure SSL is enabled for production