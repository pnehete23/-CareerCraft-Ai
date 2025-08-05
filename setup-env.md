# Setup Instructions for Your Supabase Project

## 1. Create .env.local file in your project root with:

```
NEXT_PUBLIC_SUPABASE_URL=https://wieoxuqrguafaubfagxs.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZW94dXFyZ3VhZmF1YmZhZ3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI4MDEzODMsImV4cCI6MjA0ODM3NzM4M30.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZW94dXFyZ3VhZmF1YmZhZ3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI4MDEzODMsImV4cCI6MjA0ODM3NzM4M30

# You can add this later when you find it:
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# For AI features
CLAUDE_API_KEY=your-claude-api-key
```

## 2. Test the connection:
```bash
node test-basic-connection.js
```

## 3. To find your service role key:
- Go to your Supabase dashboard
- Click on "Settings" (gear icon) in the sidebar
- Click on "API"
- Look for "service_role" key
- Click "Reveal" to show it

## 4. The service role key is only needed for:
- Admin operations
- Bypassing Row Level Security
- Backend-only operations

## 5. Your app can work without it for now!
The anon key is enough for:
- User authentication
- Basic database operations
- Frontend features
```