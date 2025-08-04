-- Production-ready schema enhancements
-- This migration adds production features without breaking existing functionality

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create audit logs table for security
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id),
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100),
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user sessions table for better auth management
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enhance users table with additional fields
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS login_count INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_plan ON users(plan);
CREATE INDEX IF NOT EXISTS idx_resumes_user_email ON resumes(user_email);
CREATE INDEX IF NOT EXISTS idx_resumes_created_at ON resumes(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- Enhanced RLS policies
-- User context function
CREATE OR REPLACE FUNCTION get_user_email()
RETURNS TEXT AS $$
BEGIN
  RETURN current_setting('app.current_user_email', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enhanced user policies
DROP POLICY IF EXISTS "Users can only access own data" ON users;
CREATE POLICY "Users can only access own data" ON users
    FOR ALL USING (email = get_user_email());

-- Enhanced resume policies
DROP POLICY IF EXISTS "Users can only access own resumes" ON resumes;
CREATE POLICY "Users can only access own resumes" ON resumes
    FOR ALL USING (user_email = get_user_email());

-- Audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (
        user_id,
        action,
        table_name,
        record_id,
        old_values,
        new_values
    ) VALUES (
        (SELECT id FROM auth.users WHERE email = get_user_email()),
        TG_OP,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create audit triggers
DROP TRIGGER IF EXISTS audit_users_trigger ON users;
CREATE TRIGGER audit_users_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

DROP TRIGGER IF EXISTS audit_resumes_trigger ON resumes;
CREATE TRIGGER audit_resumes_trigger
    AFTER INSERT OR UPDATE OR DELETE ON resumes
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

-- Create function to update user login stats
CREATE OR REPLACE FUNCTION update_user_login_stats(user_email TEXT)
RETURNS VOID AS $$
BEGIN
    UPDATE users 
    SET 
        last_login_at = NOW(),
        login_count = login_count + 1
    WHERE email = user_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check user permissions
CREATE OR REPLACE FUNCTION check_user_permissions(user_email TEXT, required_plan TEXT DEFAULT 'free')
RETURNS BOOLEAN AS $$
DECLARE
    user_plan TEXT;
    plan_hierarchy JSONB := '{"free": 0, "basic": 1, "premium": 2, "pro": 3}'::JSONB;
    user_level INTEGER;
    required_level INTEGER;
BEGIN
    SELECT plan INTO user_plan FROM users WHERE email = user_email;
    
    IF user_plan IS NULL THEN
        RETURN FALSE;
    END IF;
    
    user_level := COALESCE((plan_hierarchy->>user_plan)::INTEGER, 0);
    required_level := COALESCE((plan_hierarchy->>required_plan)::INTEGER, 0);
    
    RETURN user_level >= required_level;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER; 