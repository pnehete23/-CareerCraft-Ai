-- Migration to add comprehensive audit logging and security features
-- This ensures all sensitive operations are tracked and secure

-- Enhanced audit logs table with more details
ALTER TABLE audit_logs 
ADD COLUMN IF NOT EXISTS request_id UUID DEFAULT gen_random_uuid(),
ADD COLUMN IF NOT EXISTS session_id UUID,
ADD COLUMN IF NOT EXISTS request_method VARCHAR(10),
ADD COLUMN IF NOT EXISTS request_path VARCHAR(255),
ADD COLUMN IF NOT EXISTS response_status INTEGER,
ADD COLUMN IF NOT EXISTS error_message TEXT,
ADD COLUMN IF NOT EXISTS execution_time_ms INTEGER;

-- Create index for faster audit log queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_request_id ON audit_logs(request_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_session_id ON audit_logs(session_id);

-- Function to create comprehensive audit log
CREATE OR REPLACE FUNCTION create_audit_log(
    p_action VARCHAR(100),
    p_table_name VARCHAR(100) DEFAULT NULL,
    p_record_id UUID DEFAULT NULL,
    p_old_values JSONB DEFAULT NULL,
    p_new_values JSONB DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
    v_audit_id UUID;
    v_user_id UUID;
    v_ip_address INET;
    v_user_agent TEXT;
BEGIN
    -- Get user context
    v_user_id := auth.uid();
    v_ip_address := inet_client_addr();
    v_user_agent := current_setting('request.headers', true)::json->>'user-agent';
    
    -- Create audit log entry
    INSERT INTO audit_logs (
        user_id,
        action,
        table_name,
        record_id,
        old_values,
        new_values,
        ip_address,
        user_agent,
        request_id,
        session_id,
        request_method,
        request_path,
        created_at
    ) VALUES (
        v_user_id,
        p_action,
        p_table_name,
        p_record_id,
        p_old_values,
        p_new_values,
        v_ip_address,
        v_user_agent,
        gen_random_uuid(),
        (current_setting('request.jwt.claims', true)::json->>'session_id')::UUID,
        current_setting('request.method', true),
        current_setting('request.path', true),
        NOW()
    )
    RETURNING id INTO v_audit_id;
    
    RETURN v_audit_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger function for automatic audit logging
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    -- Skip audit for audit_logs table to prevent infinite loop
    IF TG_TABLE_NAME = 'audit_logs' THEN
        RETURN COALESCE(NEW, OLD);
    END IF;
    
    -- Create audit log based on operation
    PERFORM create_audit_log(
        p_action := TG_OP,
        p_table_name := TG_TABLE_NAME,
        p_record_id := COALESCE(NEW.id, OLD.id),
        p_old_values := CASE 
            WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD)
            ELSE NULL
        END,
        p_new_values := CASE 
            WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW)
            ELSE NULL
        END,
        p_metadata := jsonb_build_object(
            'schema_name', TG_TABLE_SCHEMA,
            'trigger_name', TG_NAME,
            'when_executed', TG_WHEN,
            'level', TG_LEVEL
        )
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add audit triggers to sensitive tables
CREATE TRIGGER audit_users_changes
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_subscriptions_changes
    AFTER INSERT OR UPDATE OR DELETE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_orders_changes
    AFTER INSERT OR UPDATE OR DELETE ON orders
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_payment_methods_changes
    AFTER INSERT OR UPDATE OR DELETE ON payment_methods
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_refunds_changes
    AFTER INSERT OR UPDATE OR DELETE ON refunds
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Security functions for input validation
CREATE OR REPLACE FUNCTION validate_email_format(p_email VARCHAR(255))
RETURNS BOOLEAN AS $$
BEGIN
    RETURN p_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

CREATE OR REPLACE FUNCTION sanitize_input(p_input TEXT)
RETURNS TEXT AS $$
BEGIN
    -- Remove potential SQL injection attempts
    RETURN regexp_replace(
        regexp_replace(
            regexp_replace(p_input, E'[\\x00-\\x1F\\x7F]', '', 'g'), -- Remove control characters
            '[<>]', '', 'g' -- Remove potential HTML
        ),
        E'[\'";\\\\]', '', 'g' -- Remove quotes and backslashes
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to validate and sanitize JSON input
CREATE OR REPLACE FUNCTION validate_json_schema(
    p_json JSONB,
    p_schema_name VARCHAR(50)
)
RETURNS BOOLEAN AS $$
DECLARE
    v_is_valid BOOLEAN := TRUE;
BEGIN
    CASE p_schema_name
        WHEN 'resume_data' THEN
            -- Validate resume data structure
            v_is_valid := p_json ? 'personalInfo' 
                AND p_json ? 'experience' 
                AND p_json ? 'education';
                
        WHEN 'payment_data' THEN
            -- Validate payment data
            v_is_valid := p_json ? 'amount' 
                AND (p_json->>'amount')::NUMERIC > 0
                AND p_json ? 'currency';
                
        WHEN 'user_profile' THEN
            -- Validate user profile
            v_is_valid := p_json ? 'email' 
                AND validate_email_format(p_json->>'email');
    END CASE;
    
    RETURN v_is_valid;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Session management table
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

-- Function to create secure session
CREATE OR REPLACE FUNCTION create_user_session(
    p_user_id UUID,
    p_duration_hours INTEGER DEFAULT 24
)
RETURNS TABLE (
    session_id UUID,
    session_token VARCHAR(255),
    expires_at TIMESTAMP WITH TIME ZONE
) AS $$
DECLARE
    v_session_id UUID;
    v_session_token VARCHAR(255);
    v_expires_at TIMESTAMP WITH TIME ZONE;
BEGIN
    -- Generate secure session token
    v_session_token := encode(gen_random_bytes(32), 'hex');
    v_expires_at := NOW() + (p_duration_hours || ' hours')::INTERVAL;
    
    -- Create session
    INSERT INTO user_sessions (
        user_id,
        session_token,
        ip_address,
        user_agent,
        expires_at
    ) VALUES (
        p_user_id,
        v_session_token,
        inet_client_addr(),
        current_setting('request.headers', true)::json->>'user-agent',
        v_expires_at
    )
    RETURNING 
        id,
        session_token,
        expires_at
    INTO 
        v_session_id,
        v_session_token,
        v_expires_at;
    
    RETURN QUERY SELECT v_session_id, v_session_token, v_expires_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate session
CREATE OR REPLACE FUNCTION validate_session(p_session_token VARCHAR(255))
RETURNS TABLE (
    is_valid BOOLEAN,
    user_id UUID,
    session_id UUID
) AS $$
DECLARE
    v_session RECORD;
BEGIN
    -- Get session details
    SELECT * INTO v_session
    FROM user_sessions
    WHERE 
        session_token = p_session_token
        AND is_active = TRUE
        AND expires_at > NOW();
    
    IF FOUND THEN
        -- Update last activity
        UPDATE user_sessions
        SET last_activity = NOW()
        WHERE id = v_session.id;
        
        RETURN QUERY SELECT TRUE, v_session.user_id, v_session.id;
    ELSE
        RETURN QUERY SELECT FALSE, NULL::UUID, NULL::UUID;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
    UPDATE user_sessions
    SET is_active = FALSE
    WHERE expires_at < NOW() AND is_active = TRUE;
    
    -- Delete very old sessions
    DELETE FROM user_sessions
    WHERE expires_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Schedule session cleanup
SELECT cron.schedule('cleanup-sessions', '0 * * * *', 'SELECT cleanup_expired_sessions();');

-- Add security headers function for API responses
CREATE OR REPLACE FUNCTION get_security_headers()
RETURNS JSONB AS $$
BEGIN
    RETURN jsonb_build_object(
        'X-Content-Type-Options', 'nosniff',
        'X-Frame-Options', 'DENY',
        'X-XSS-Protection', '1; mode=block',
        'Strict-Transport-Security', 'max-age=31536000; includeSubDomains',
        'Content-Security-Policy', 'default-src ''self''; script-src ''self'' ''unsafe-inline''; style-src ''self'' ''unsafe-inline'';',
        'Referrer-Policy', 'strict-origin-when-cross-origin'
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION create_audit_log TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION create_user_session TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION validate_session TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION validate_email_format TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION sanitize_input TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION validate_json_schema TO anon, authenticated, service_role;