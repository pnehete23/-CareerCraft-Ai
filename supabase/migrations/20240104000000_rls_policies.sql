-- Migration to add proper Row Level Security policies
-- This ensures data isolation and security at the database level

-- Helper function to get current user email from JWT
CREATE OR REPLACE FUNCTION auth.email()
RETURNS TEXT AS $$
BEGIN
    RETURN COALESCE(
        current_setting('request.jwt.claims', true)::json->>'email',
        current_setting('request.jwt.claim.email', true),
        current_setting('app.current_user_email', true)
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get current user ID from JWT
CREATE OR REPLACE FUNCTION auth.uid()
RETURNS UUID AS $$
BEGIN
    RETURN COALESCE(
        (current_setting('request.jwt.claims', true)::json->>'sub')::UUID,
        (current_setting('request.jwt.claim.sub', true))::UUID,
        auth.uid()
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing policies to recreate with proper functions
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Users can only access own data" ON users;
DROP POLICY IF EXISTS "Users can view own resumes" ON resumes;
DROP POLICY IF EXISTS "Users can insert own resumes" ON resumes;
DROP POLICY IF EXISTS "Users can update own resumes" ON resumes;
DROP POLICY IF EXISTS "Users can only access own resumes" ON resumes;
DROP POLICY IF EXISTS "Users can view own orders" ON orders;

-- Users table policies
CREATE POLICY "Users can view own profile"
    ON users FOR SELECT
    USING (email = auth.email() OR id = auth.uid());

CREATE POLICY "Users can update own profile"
    ON users FOR UPDATE
    USING (email = auth.email() OR id = auth.uid())
    WITH CHECK (email = auth.email() OR id = auth.uid());

CREATE POLICY "Users can insert own profile"
    ON users FOR INSERT
    WITH CHECK (email = auth.email() OR id = auth.uid());

-- Resumes table policies
CREATE POLICY "Users can view own resumes"
    ON resumes FOR SELECT
    USING (user_email = auth.email() OR user_id = auth.uid());

CREATE POLICY "Users can create resumes"
    ON resumes FOR INSERT
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

CREATE POLICY "Users can update own resumes"
    ON resumes FOR UPDATE
    USING (user_email = auth.email() OR user_id = auth.uid())
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

CREATE POLICY "Users can delete own resumes"
    ON resumes FOR DELETE
    USING (user_email = auth.email() OR user_id = auth.uid());

-- Orders table policies
CREATE POLICY "Users can view own orders"
    ON orders FOR SELECT
    USING (user_email = auth.email());

CREATE POLICY "Users can create orders"
    ON orders FOR INSERT
    WITH CHECK (user_email = auth.email());

-- Subscriptions table policies
CREATE POLICY "Users can view own subscription"
    ON subscriptions FOR SELECT
    USING (user_email = auth.email() OR user_id = auth.uid());

CREATE POLICY "Service role can manage subscriptions"
    ON subscriptions FOR ALL
    USING (current_setting('request.jwt.claim.role', true) = 'service_role');

-- Usage tracking policies
CREATE POLICY "Users can view own usage"
    ON usage_tracking FOR SELECT
    USING (user_email = auth.email() OR user_id = auth.uid());

CREATE POLICY "Service role can insert usage tracking"
    ON usage_tracking FOR INSERT
    WITH CHECK (current_setting('request.jwt.claim.role', true) = 'service_role');

-- Invoices policies
CREATE POLICY "Users can view own invoices"
    ON invoices FOR SELECT
    USING (user_email = auth.email() OR user_id = auth.uid());

-- Payment methods policies
CREATE POLICY "Users can view own payment methods"
    ON payment_methods FOR SELECT
    USING (user_email = auth.email() OR user_id = auth.uid());

CREATE POLICY "Users can manage own payment methods"
    ON payment_methods FOR ALL
    USING (user_email = auth.email() OR user_id = auth.uid())
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

-- Refunds policies
CREATE POLICY "Users can view own refunds"
    ON refunds FOR SELECT
    USING (user_email = auth.email() OR user_id = auth.uid());

-- Feature limits policies (public read)
CREATE POLICY "Anyone can view feature limits"
    ON feature_limits FOR SELECT
    USING (true);

-- Analytics table policies
CREATE POLICY "Service role can insert analytics"
    ON analytics FOR INSERT
    WITH CHECK (
        current_setting('request.jwt.claim.role', true) = 'service_role'
        OR user_email = auth.email()
    );

CREATE POLICY "Users can view own analytics"
    ON analytics FOR SELECT
    USING (
        user_email = auth.email()
        OR current_setting('request.jwt.claim.role', true) = 'service_role'
    );

-- Templates table policies
CREATE POLICY "Anyone can view templates"
    ON templates FOR SELECT
    USING (true);

-- Audit logs policies
CREATE POLICY "Only service role can insert audit logs"
    ON audit_logs FOR INSERT
    WITH CHECK (current_setting('request.jwt.claim.role', true) = 'service_role');

CREATE POLICY "Only service role can view audit logs"
    ON audit_logs FOR SELECT
    USING (current_setting('request.jwt.claim.role', true) = 'service_role');

-- API rate limits policies
CREATE POLICY "Service role can manage rate limits"
    ON api_rate_limits FOR ALL
    USING (current_setting('request.jwt.claim.role', true) = 'service_role');

-- Function to validate request with RLS
CREATE OR REPLACE FUNCTION validate_user_request(
    p_user_email VARCHAR(255),
    p_action VARCHAR(100)
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if user email matches authenticated user
    IF p_user_email != auth.email() THEN
        RAISE EXCEPTION 'Unauthorized: User mismatch';
    END IF;
    
    -- Check rate limits
    IF NOT track_api_usage(auth.uid(), NULL, p_action) THEN
        RAISE EXCEPTION 'Rate limit exceeded';
    END IF;
    
    -- Check usage limits
    IF NOT check_usage_limit(p_user_email, p_action) THEN
        RAISE EXCEPTION 'Usage limit exceeded for current plan';
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to safely get user data with RLS
CREATE OR REPLACE FUNCTION get_user_with_subscription(p_user_email VARCHAR(255))
RETURNS TABLE (
    user_id UUID,
    email VARCHAR(255),
    name VARCHAR(255),
    plan VARCHAR(50),
    credits INTEGER,
    subscription_status VARCHAR(20),
    subscription_end_date TIMESTAMP WITH TIME ZONE,
    usage_this_month JSONB
) AS $$
BEGIN
    -- Validate user
    IF p_user_email != auth.email() THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;
    
    RETURN QUERY
    SELECT 
        u.id,
        u.email,
        u.name,
        u.plan,
        u.credits,
        s.status,
        s.current_period_end,
        jsonb_build_object(
            'enhancements', (
                SELECT COUNT(*) 
                FROM usage_tracking ut 
                WHERE ut.user_email = u.email 
                AND ut.action = 'enhancement'
                AND ut.created_at >= date_trunc('month', CURRENT_DATE)
            ),
            'resumes', (
                SELECT COUNT(*) 
                FROM resumes r 
                WHERE r.user_email = u.email
            ),
            'downloads', (
                SELECT COUNT(*) 
                FROM usage_tracking ut 
                WHERE ut.user_email = u.email 
                AND ut.action = 'download'
                AND ut.created_at >= date_trunc('month', CURRENT_DATE)
            )
        )
    FROM users u
    LEFT JOIN subscriptions s ON s.user_email = u.email AND s.status = 'active'
    WHERE u.email = p_user_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA auth TO postgres, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.email() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION validate_user_request TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_user_with_subscription TO anon, authenticated;