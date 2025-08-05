// Basic connection test - works with just anon key
const { createClient } = require('@supabase/supabase-js');

// From your screenshot, I can see your values:
const supabaseUrl = 'https://wieoxuqrguafaubfagxs.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZW94dXFyZ3VhZmF1YmZhZ3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI4MDEzODMsImV4cCI6MjA0ODM3NzM4M30.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpZW94dXFyZ3VhZmF1YmZhZ3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI4MDEzODMsImV4cCI6MjA0ODM3NzM4M30';

async function testBasicConnection() {
  console.log('🧪 Testing Basic Supabase Connection...\n');

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  try {
    // Simple test - try to query any table
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);

    if (error) {
      if (error.message.includes('relation "public.users" does not exist')) {
        console.log('❌ Tables not created yet!');
        console.log('\nYou need to run the migrations to create the tables.');
        console.log('\nNext steps:');
        console.log('1. Install Supabase CLI: npm install -g supabase');
        console.log('2. Login: supabase login');
        console.log('3. Link your project: supabase link --project-ref wieoxuqrguafaubfagxs');
        console.log('4. Push migrations: supabase db push');
      } else {
        console.log('✅ Connected to Supabase!');
        console.log('❌ But got error:', error.message);
      }
    } else {
      console.log('✅ Successfully connected to Supabase!');
      console.log('✅ Tables exist and are accessible!');
    }

  } catch (err) {
    console.error('❌ Connection failed:', err.message);
  }
}

testBasicConnection();