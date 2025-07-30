import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Client for frontend use
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Service client for backend operations (has elevated permissions)
export const supabaseAdmin = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null

// Database operations
export const db = {
  // Users
  async createUser(userData) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getUserByEmail(email) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()
    
    if (error && error.code !== 'PGRST116') throw error
    return data
  },

  async updateUser(email, updates) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('email', email)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Resumes
  async saveResume(resumeData) {
    const { data, error } = await supabase
      .from('resumes')
      .insert([resumeData])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getResumesByEmail(email) {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_email', email)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  async getResumeById(id) {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async updateResume(id, updates) {
    const { data, error } = await supabase
      .from('resumes')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteResume(id) {
    const { error } = await supabase
      .from('resumes')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  // Orders
  async createOrder(orderData) {
    const { data, error } = await supabase
      .from('orders')
      .insert([orderData])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getOrderById(orderId) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('razorpay_order_id', orderId)
      .single()
    
    if (error) throw error
    return data
  },

  async updateOrderStatus(orderId, statusData) {
    const { data, error } = await supabase
      .from('orders')
      .update(statusData)
      .eq('razorpay_order_id', orderId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Analytics
  async trackEvent(eventType, metadata = {}) {
    const { error } = await supabase
      .from('analytics')
      .insert([{
        event_type: eventType,
        metadata,
        created_at: new Date().toISOString()
      }])
    
    if (error) console.error('Analytics tracking error:', error)
  },

  async getAnalytics(startDate, endDate) {
    const { data, error } = await supabase
      .from('analytics')
      .select('*')
      .gte('created_at', startDate)
      .lte('created_at', endDate)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  // Templates
  async getTemplates() {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .order('sort_order', { ascending: true })
    
    if (error) throw error
    return data || []
  }
}

// Storage operations
export const storage = {
  async uploadFile(bucket, path, file) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) throw error
    return data
  },

  async getPublicUrl(bucket, path) {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)
    
    return data.publicUrl
  },

  async deleteFile(bucket, path) {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])
    
    if (error) throw error
  }
}