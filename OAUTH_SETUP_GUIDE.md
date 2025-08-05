# OAuth and Feature Locking Setup Guide

## Overview
This guide explains how to set up production-ready OAuth authentication and feature locking for your Resume Builder application.

## 1. Environment Configuration

Create a `.env.local` file in your project root with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Application URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000

# AI Services
CLAUDE_API_KEY=your-claude-api-key

# Payment Gateway
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

## 2. Supabase OAuth Setup

### Enable OAuth Providers

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Navigate to **Authentication** > **Providers**
3. Enable and configure the following providers:

### Google OAuth
1. Click on **Google** provider
2. Toggle **Enable Google provider**
3. Get credentials from [Google Cloud Console](https://console.cloud.google.com/):
   - Create a new project or select existing
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `https://YOUR_SUPABASE_URL/auth/v1/callback`
4. Add Client ID and Client Secret to Supabase

### GitHub OAuth
1. Click on **GitHub** provider
2. Toggle **Enable GitHub provider**
3. Create OAuth App at [GitHub Settings](https://github.com/settings/applications/new):
   - Application name: Your App Name
   - Homepage URL: Your app URL
   - Authorization callback URL: `https://YOUR_SUPABASE_URL/auth/v1/callback`
4. Add Client ID and Client Secret to Supabase

### LinkedIn OAuth
1. Click on **LinkedIn** provider
2. Toggle **Enable LinkedIn provider**
3. Create app at [LinkedIn Developers](https://www.linkedin.com/developers/):
   - Create a new app
   - Add OAuth 2.0 settings
   - Redirect URL: `https://YOUR_SUPABASE_URL/auth/v1/callback`
4. Add Client ID and Client Secret to Supabase

## 3. Database Schema Setup

Run these SQL queries in your Supabase SQL editor:

```sql
-- Create users table (if not exists)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'basic', 'premium')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  features JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create usage tracking table
CREATE TABLE IF NOT EXISTS usage_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  usage_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_usage_tracking_user_id ON usage_tracking(user_id);
CREATE INDEX idx_usage_tracking_feature ON usage_tracking(feature_name);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own subscription" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own usage" ON usage_tracking
  FOR SELECT USING (auth.uid() = user_id);
```

## 4. Feature Configuration

The application uses a feature-based access control system. Features are categorized as:

### Free Features
- `basic-resume-builder` - Basic resume creation
- `ats-optimizer` - ATS score checking
- `grammar-checker` - Grammar and spell check

### Premium Features
- `job-analysis` - AI job description analysis
- `cover-letter` - Cover letter generation
- `premium-templates` - Access to premium templates
- `ai-enhancement` - AI-powered resume enhancement
- `linkedin-optimization` - LinkedIn profile optimization

## 5. Implementation Details

### Authentication Flow
1. User clicks OAuth provider button
2. Redirected to provider for authentication
3. Provider redirects back to `/auth/callback`
4. Session is established and user profile is loaded
5. Subscription status is checked

### Feature Access Check
```javascript
// Example usage in components
import { useFeatureAccess, FEATURES } from '@/hooks/useFeatureAccess';

function MyComponent() {
  const { checkFeatureAccess, PaywallModal } = useFeatureAccess();
  
  const handlePremiumFeature = () => {
    if (!checkFeatureAccess(FEATURES.AI_ENHANCEMENT)) {
      return; // Paywall modal will show automatically
    }
    
    // Proceed with premium feature
  };
  
  return (
    <>
      <button onClick={handlePremiumFeature}>Use AI Enhancement</button>
      <PaywallModal />
    </>
  );
}
```

## 6. Testing

### Local Testing
1. Start your development server: `npm run dev`
2. Test OAuth flows with each provider
3. Verify feature locking works correctly
4. Test upgrade flow through paywall

### Production Deployment
1. Update redirect URLs in OAuth providers to production domain
2. Set production environment variables
3. Ensure SSL is enabled (required for OAuth)
4. Test all OAuth flows in production

## 7. Security Best Practices

1. **Never expose service role key** in client-side code
2. **Use Row Level Security** for all database tables
3. **Validate subscriptions** server-side for sensitive operations
4. **Rate limit** API endpoints to prevent abuse
5. **Log authentication events** for security monitoring

## 8. Troubleshooting

### Common Issues

**OAuth redirect errors**
- Check redirect URLs match exactly in provider settings
- Ensure URL includes `https://` in production
- Verify Supabase URL is correct

**Feature access not working**
- Check user subscription status in database
- Verify feature names match exactly
- Check browser console for errors

**Session not persisting**
- Ensure cookies are enabled
- Check Supabase auth settings
- Verify domain configuration

## 9. Monitoring

Set up monitoring for:
- Failed authentication attempts
- Subscription conversions
- Feature usage patterns
- Error rates

## 10. Support

For issues or questions:
- Check Supabase documentation
- Review error logs in Supabase dashboard
- Test with different user accounts
- Verify environment variables are set correctly