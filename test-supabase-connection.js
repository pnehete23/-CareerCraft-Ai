// Test script to check Supabase connection
// Run with: node test-supabase-connection.js

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testConnection() {
  console.log('🧪 Testing Supabase Connection...\n');

  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing Supabase environment variables!');
    console.log('\nPlease create .env.local with:');
    console.log('NEXT_PUBLIC_SUPABASE_URL=your_supabase_url');
    console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key');
    console.log('\nGet these from: https://app.supabase.com/project/YOUR_PROJECT/settings/api');
    return;
  }

  console.log('✅ Environment variables found');
  console.log(`📍 Supabase URL: ${supabaseUrl}`);

  // Create client
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  // Test 1: Check if tables exist
  console.log('\n📊 Checking database tables...');
  try {
    const tables = ['users', 'resumes', 'orders', 'subscriptions', 'usage_tracking'];
    
    for (const table of tables) {
      const { data, error } = await supabase.from(table).select('count').limit(1);
      
      if (error) {
        if (error.message.includes('does not exist')) {
          console.log(`❌ Table '${table}' does not exist - Run migrations!`);
        } else if (error.message.includes('JWT')) {
          console.log(`⚠️  Table '${table}' exists but has RLS enabled`);
        } else {
          console.log(`❌ Table '${table}' error: ${error.message}`);
        }
      } else {
        console.log(`✅ Table '${table}' exists and is accessible`);
      }
    }
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
  }

  // Test 2: Check storage buckets
  console.log('\n📦 Checking storage buckets...');
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      console.log('❌ Cannot list buckets:', error.message);
    } else {
      const expectedBuckets = ['resumes', 'templates', 'avatars', 'exports'];
      
      expectedBuckets.forEach(bucketName => {
        const exists = buckets.some(b => b.name === bucketName);
        if (exists) {
          console.log(`✅ Bucket '${bucketName}' exists`);
        } else {
          console.log(`❌ Bucket '${bucketName}' is missing`);
        }
      });
    }
  } catch (error) {
    console.error('❌ Storage test failed:', error.message);
  }

  // Test 3: Check auth
  console.log('\n🔐 Checking authentication...');
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      console.log('✅ Auth is working (no user logged in)');
    } else if (user) {
      console.log(`✅ Auth is working (user: ${user.email})`);
    }
  } catch (error) {
    console.error('❌ Auth test failed:', error.message);
  }

  console.log('\n📋 Summary:');
  console.log('If you see errors above, you need to:');
  console.log('1. Run the database migrations');
  console.log('2. Create storage buckets in Supabase dashboard');
  console.log('3. Enable authentication in Supabase dashboard');
}

testConnection();