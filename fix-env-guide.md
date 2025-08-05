# Fix Your .env.local File

## The Issues:
1. Smart quotes instead of regular quotes
2. Possible line breaks in API keys
3. Missing or incorrect values

## Correct Format for .env.local:

```
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://wieoxuqrguafaubfagxs.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZW94dXFyZ3VhZmF1YmZhZ3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI4MDEzODMsImV4cCI6MjA0ODM3NzM4M30.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZW94dXFyZ3VhZmF1YmZhZ3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI4MDEzODMsImV4cCI6MjA0ODM3NzM4M30

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=Resume Builder India

# AI Service (add your actual key)
CLAUDE_API_KEY=sk-ant-your-actual-claude-key

# Optional for now
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
# RAZORPAY_KEY_ID=your-razorpay-key
# RAZORPAY_KEY_SECRET=your-razorpay-secret
```

## Important Rules:
1. NO smart quotes - use regular quotes: " not " or "
2. NO line breaks in the middle of keys
3. NO spaces around = sign
4. NO brackets [ ] around values
5. Each variable on its own line

## To Fix:
1. Delete your current .env.local file
2. Create a new one
3. Copy the format above EXACTLY
4. Save the file
5. Restart your development server: `npm run dev`
```