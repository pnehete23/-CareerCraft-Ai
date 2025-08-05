import { createClient } from '@supabase/supabase-js'

// Safe Supabase initialization with better error handling
let supabase = null
let supabaseAdmin = null
let initError = null

try {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  // Validate environment variables
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing required Supabase environment variables')
  }

  // Validate URL format
  if (!supabaseUrl.startsWith('https://') || !supabaseUrl.includes('.supabase.co')) {
    throw new Error('Invalid Supabase URL format')
  }

  // Validate key format (basic check)
  if (supabaseAnonKey.length < 100 || !supabaseAnonKey.includes('.')) {
    throw new Error('Invalid Supabase anon key format')
  }

  // Initialize client
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  })

  // Initialize admin client if service key exists
  if (supabaseServiceKey && supabaseServiceKey.length > 100) {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  }

  console.log('✅ Supabase initialized successfully')
} catch (error) {
  console.error('❌ Supabase initialization error:', error.message)
  initError = error
  
  // Create mock clients to prevent app crashes
  const mockClient = {
    from: () => ({
      select: () => Promise.resolve({ data: null, error: { message: 'Supabase not initialized' } }),
      insert: () => Promise.resolve({ data: null, error: { message: 'Supabase not initialized' } }),
      update: () => Promise.resolve({ data: null, error: { message: 'Supabase not initialized' } }),
      delete: () => Promise.resolve({ data: null, error: { message: 'Supabase not initialized' } }),
    }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      signIn: () => Promise.resolve({ data: null, error: { message: 'Supabase not initialized' } }),
      signOut: () => Promise.resolve({ error: null }),
    },
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: { message: 'Supabase not initialized' } }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  }
  
  supabase = mockClient
  supabaseAdmin = mockClient
}

// Export safe clients
export { supabase, supabaseAdmin, initError }

// Export initialization status
export const isSupabaseReady = () => !initError

// Export error details for debugging
export const getSupabaseError = () => initError