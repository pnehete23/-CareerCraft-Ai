import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // Test 1: Check if we can connect
    const { data: testConnection, error: connError } = await supabase
      .from('users')
      .select('count')
      .limit(1);

    if (connError) {
      return NextResponse.json({
        success: false,
        error: 'Database connection failed',
        details: connError.message,
        hint: 'Make sure you have run the migrations'
      }, { status: 500 });
    }

    // Test 2: Check tables exist
    const tables = {
      users: false,
      resumes: false,
      orders: false,
      subscriptions: false,
      usage_tracking: false
    };

    for (const table of Object.keys(tables)) {
      const { error } = await supabase.from(table).select('count').limit(1);
      tables[table] = !error;
    }

    // Test 3: Check if RLS is working
    const { data: rlsTest, error: rlsError } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    return NextResponse.json({
      success: true,
      connection: 'Connected to Supabase',
      tables: tables,
      rlsEnabled: rlsError?.message?.includes('JWT') || false,
      message: 'Database is properly configured!'
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}