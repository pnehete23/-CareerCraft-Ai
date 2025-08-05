# Enhanced API Configuration Guide

## Environment Variables

Add these to your `.env.local` file:

```bash
# Enable enhanced APIs globally (true/false)
NEXT_PUBLIC_USE_ENHANCED_APIS=true

# Percentage rollout (0-100)
# Use this for gradual rollout to users
NEXT_PUBLIC_ENHANCED_API_PERCENTAGE=100

# Enable enhanced APIs for specific components only
# Comma-separated list: ResumeUpskillModal,CoverLetterModal,CoverLetterGenerator
NEXT_PUBLIC_ENHANCED_API_COMPONENTS=ResumeUpskillModal,CoverLetterModal,CoverLetterGenerator

# Enable fallback to original API if enhanced fails
NEXT_PUBLIC_ENHANCED_API_FALLBACK=true

# Redis Configuration (optional - will use in-memory cache if not provided)
REDIS_URL=redis://localhost:6379
```

## Migration Strategies

### 1. Component-by-Component Migration
Enable enhanced APIs for specific components only:
```bash
NEXT_PUBLIC_USE_ENHANCED_APIS=true
NEXT_PUBLIC_ENHANCED_API_COMPONENTS=ResumeUpskillModal
```

### 2. Percentage-Based Rollout
Roll out to a percentage of users:
```bash
NEXT_PUBLIC_USE_ENHANCED_APIS=true
NEXT_PUBLIC_ENHANCED_API_PERCENTAGE=20  # 20% of requests use enhanced APIs
```

### 3. Full Migration with Fallback
Enable for all with automatic fallback:
```bash
NEXT_PUBLIC_USE_ENHANCED_APIS=true
NEXT_PUBLIC_ENHANCED_API_PERCENTAGE=100
NEXT_PUBLIC_ENHANCED_API_FALLBACK=true
```

## Current Enhanced APIs

1. `/api/upskill-enhanced` - Resume upskilling with all optimizations
2. `/api/cover-letter-enhanced` - Cover letter generation with token savings

## Monitoring

The migration helper automatically tracks:
- Total API calls
- Success/failure rates
- Performance metrics

View metrics in browser console or implement a monitoring dashboard.

## Rollback

To rollback to original APIs:
```bash
NEXT_PUBLIC_USE_ENHANCED_APIS=false
```

Or remove the environment variable entirely.