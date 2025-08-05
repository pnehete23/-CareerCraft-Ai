# Supabase Backend Setup Guide

## Overview
This directory contains all the database schemas, migrations, and configuration needed for the Resume Builder India application's Supabase backend.

## Quick Start

### 1. Prerequisites
- Node.js 16+ installed
- Supabase CLI installed (`npm install -g supabase`)
- Supabase project created at [supabase.com](https://supabase.com)

### 2. Environment Setup
```bash
# Copy example environment file
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
# Get these from your Supabase project dashboard
```

### 3. Validate Environment
```bash
node scripts/validate-env.js
```

### 4. Database Setup
```bash
# Run all migrations
node scripts/setup-database.js

# Or run manually with Supabase CLI
supabase db push
```

## Database Structure

### Core Tables
- **users** - User accounts and profiles
- **resumes** - Resume documents
- **orders** - Payment orders
- **templates** - Resume templates
- **analytics** - Event tracking

### Subscription & Billing
- **subscriptions** - Active user subscriptions
- **invoices** - Billing invoices
- **payment_methods** - Stored payment methods
- **refunds** - Refund records

### Usage & Limits
- **usage_tracking** - Feature usage tracking
- **feature_limits** - Plan-based feature limits
- **api_rate_limits** - API rate limiting

### Premium Features
- **premium_templates** - Premium resume templates
- **ai_enhancement_configs** - AI feature configurations
- **resume_analytics** - Advanced resume analytics
- **job_matches** - Job matching results
- **career_paths** - Career progression tracking

### Security & Audit
- **audit_logs** - Comprehensive audit trail
- **user_sessions** - Session management

## Key Features Implemented

### 1. Row Level Security (RLS)
- All tables have RLS enabled
- User data isolation enforced at database level
- JWT-based authentication integration

### 2. Business Logic Triggers
- Automatic credit updates after payment
- Subscription expiry management
- Usage limit enforcement
- Invoice generation

### 3. Storage Buckets
- `resumes` - Private resume files
- `templates` - Public template previews
- `avatars` - User profile pictures
- `exports` - Temporary export files

### 4. Scheduled Jobs (via pg_cron)
- Hourly subscription expiry check
- Daily export cleanup
- Session cleanup

## Migration Files

### Order of Execution
1. `20240102000000_missing_tables.sql` - Core missing tables
2. `20240103000000_business_logic_triggers.sql` - Triggers and functions
3. `20240104000000_rls_policies.sql` - Security policies
4. `20240105000000_storage_buckets.sql` - File storage setup
5. `20240106000000_audit_security.sql` - Audit and security
6. `20240107000000_edge_functions.sql` - Edge function support

## Security Considerations

### Authentication
- Uses Supabase Auth with JWT tokens
- Session-based authentication for API calls
- Service role key only for backend operations

### Data Protection
- RLS policies enforce data isolation
- Input validation and sanitization functions
- Comprehensive audit logging

### Rate Limiting
- API rate limits based on user plan
- Database-level enforcement
- Automatic cleanup of old records

## API Integration

### Key Functions
- `validate_user_request()` - Validates user permissions
- `check_usage_limit()` - Enforces usage limits
- `process_enhancement_request()` - Handles AI enhancements
- `handle_webhook_event()` - Processes payment webhooks

### Storage Integration
- Secure file paths with user isolation
- Signed URLs for private file access
- Automatic cleanup of temporary files

## Monitoring & Maintenance

### Health Checks
```sql
-- Check active subscriptions
SELECT COUNT(*) FROM subscriptions WHERE status = 'active';

-- Check recent errors
SELECT * FROM audit_logs 
WHERE action LIKE '%error%' 
ORDER BY created_at DESC LIMIT 10;

-- Check usage patterns
SELECT action, COUNT(*) 
FROM usage_tracking 
WHERE created_at > NOW() - INTERVAL '1 day'
GROUP BY action;
```

### Regular Maintenance
1. Review and archive old audit logs monthly
2. Check for expired subscriptions daily
3. Monitor storage usage weekly
4. Review rate limit violations

## Troubleshooting

### Common Issues

#### RLS Policy Violations
- Ensure JWT contains correct user email/ID
- Check auth.email() and auth.uid() functions
- Verify user context in requests

#### Payment Integration
- Verify webhook secrets match provider
- Check order status updates
- Review audit logs for webhook events

#### Storage Issues
- Ensure buckets are created
- Check file size limits
- Verify CORS settings

## Production Checklist

- [ ] Enable pg_cron extension
- [ ] Configure email templates
- [ ] Set up webhook endpoints
- [ ] Review all RLS policies
- [ ] Configure backup schedule
- [ ] Set up monitoring alerts
- [ ] Test payment flows
- [ ] Verify storage buckets
- [ ] Check rate limits
- [ ] Enable SSL enforcement

## Support

For issues or questions:
1. Check Supabase logs in dashboard
2. Review audit_logs table
3. Validate environment variables
4. Check migration status

## Next Steps

After setup:
1. Test authentication flow
2. Verify payment processing
3. Check file upload/download
4. Test rate limiting
5. Monitor performance