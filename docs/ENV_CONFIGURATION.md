# Environment Configuration Guide

## Required Environment Variables

Create a `.env.local` file in your project root with the following variables:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Razorpay Configuration (Use test keys for development)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# Claude AI Configuration
ANTHROPIC_API_KEY=your_claude_api_key

# Analytics (Optional)
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# Production URLs (Update for your domain)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## OAuth Provider Setup

### OAuth Redirect URLs
All OAuth providers should be configured with this callback URL:
- **Development**: `http://localhost:3000/auth/callback`
- **Production**: `https://yourdomain.com/auth/callback`

### Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials → Create OAuth 2.0 Client ID
5. Add authorized redirect URI: `{NEXT_PUBLIC_APP_URL}/auth/callback`

### GitHub OAuth Setup
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create a new OAuth App
3. Set Authorization callback URL: `{NEXT_PUBLIC_APP_URL}/auth/callback`
4. Note the Client ID and Client Secret

### LinkedIn OAuth Setup
1. Go to [LinkedIn Developer Portal](https://developer.linkedin.com/)
2. Create a new app
3. Add redirect URL: `{NEXT_PUBLIC_APP_URL}/auth/callback`
4. Request permissions: `r_emailaddress`, `r_liteprofile`

## Supabase Setup

### Database Migrations
Run the migration files in order:
```bash
# Apply missing tables migration
psql -h your-host -U postgres -d your-db -f supabase/migrations/20240102000000_missing_tables.sql

# Apply business logic triggers
psql -h your-host -U postgres -d your-db -f supabase/migrations/20240103000000_business_logic_triggers.sql
```

### Enable Auth Providers
1. Go to Supabase Dashboard → Authentication → Providers
2. Enable Google, GitHub, LinkedIn
3. Add the OAuth credentials from above
4. Set redirect URLs

## Razorpay Setup

### Development
1. Sign up at [Razorpay](https://razorpay.com/)
2. Get test API keys from Dashboard
3. Use test keys in development environment

### Production
1. Complete business verification
2. Get live API keys
3. Set up webhooks (coming soon)
4. Configure payment methods

## Security Notes

- Never commit `.env.local` to git
- Use different keys for development and production
- Regularly rotate API keys
- Enable 2FA on all service accounts