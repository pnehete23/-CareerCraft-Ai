-- Migration to add database functions that support edge functions
-- These functions provide interfaces for serverless edge functions

-- Function to process resume enhancement request
CREATE OR REPLACE FUNCTION process_enhancement_request(
    p_user_email VARCHAR(255),
    p_enhancement_type VARCHAR(100),
    p_resume_data JSONB,
    p_options JSONB DEFAULT '{}'
)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID;
    v_can_proceed BOOLEAN;
    v_request_id UUID;
BEGIN
    -- Get user ID
    SELECT id INTO v_user_id FROM users WHERE email = p_user_email;
    
    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'User not found'
        );
    END IF;
    
    -- Validate request
    v_can_proceed := validate_user_request(p_user_email, 'enhancement');
    
    IF NOT v_can_proceed THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Request validation failed'
        );
    END IF;
    
    -- Create request ID for tracking
    v_request_id := gen_random_uuid();
    
    -- Track usage
    INSERT INTO usage_tracking (
        user_id,
        user_email,
        action,
        feature_name,
        metadata
    ) VALUES (
        v_user_id,
        p_user_email,
        'enhancement',
        p_enhancement_type,
        jsonb_build_object(
            'request_id', v_request_id,
            'options', p_options,
            'timestamp', NOW()
        )
    );
    
    -- Return success with request ID for edge function processing
    RETURN jsonb_build_object(
        'success', true,
        'request_id', v_request_id,
        'user_id', v_user_id,
        'enhancement_type', p_enhancement_type
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to handle webhook events
CREATE OR REPLACE FUNCTION handle_webhook_event(
    p_provider VARCHAR(50),
    p_event_type VARCHAR(100),
    p_payload JSONB,
    p_signature VARCHAR(255) DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_result JSONB;
BEGIN
    -- Log webhook event
    INSERT INTO audit_logs (
        action,
        table_name,
        new_values,
        metadata
    ) VALUES (
        'webhook_received',
        'webhooks',
        p_payload,
        jsonb_build_object(
            'provider', p_provider,
            'event_type', p_event_type,
            'signature_provided', p_signature IS NOT NULL
        )
    );
    
    -- Process based on provider and event type
    CASE p_provider
        WHEN 'razorpay' THEN
            CASE p_event_type
                WHEN 'payment.captured' THEN
                    -- Update order status
                    UPDATE orders
                    SET 
                        status = 'paid',
                        razorpay_payment_id = p_payload->>'id',
                        paid_at = NOW()
                    WHERE razorpay_order_id = p_payload->'order_id';
                    
                WHEN 'payment.failed' THEN
                    -- Update order status
                    UPDATE orders
                    SET status = 'failed'
                    WHERE razorpay_order_id = p_payload->'order_id';
            END CASE;
            
        WHEN 'stripe' THEN
            -- Handle Stripe webhooks if needed
            NULL;
    END CASE;
    
    RETURN jsonb_build_object(
        'success', true,
        'processed', true
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', SQLERRM
        );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user dashboard data
CREATE OR REPLACE FUNCTION get_user_dashboard_data(p_user_email VARCHAR(255))
RETURNS JSONB AS $$
DECLARE
    v_user_data RECORD;
    v_usage_data JSONB;
    v_recent_resumes JSONB;
    v_subscription_data JSONB;
BEGIN
    -- Validate user
    IF p_user_email != auth.email() THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;
    
    -- Get user data
    SELECT * INTO v_user_data
    FROM users
    WHERE email = p_user_email;
    
    -- Get usage statistics
    SELECT jsonb_build_object(
        'enhancements_used', COUNT(CASE WHEN action = 'enhancement' THEN 1 END),
        'resumes_created', COUNT(CASE WHEN action = 'resume_created' THEN 1 END),
        'downloads', COUNT(CASE WHEN action = 'download' THEN 1 END),
        'last_activity', MAX(created_at)
    ) INTO v_usage_data
    FROM usage_tracking
    WHERE user_email = p_user_email
    AND created_at >= date_trunc('month', CURRENT_DATE);
    
    -- Get recent resumes
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', id,
            'title', title,
            'template', template,
            'created_at', created_at,
            'updated_at', updated_at
        ) ORDER BY updated_at DESC
    ) INTO v_recent_resumes
    FROM (
        SELECT * FROM resumes
        WHERE user_email = p_user_email
        ORDER BY updated_at DESC
        LIMIT 5
    ) r;
    
    -- Get subscription data
    SELECT jsonb_build_object(
        'plan', s.plan,
        'status', s.status,
        'current_period_end', s.current_period_end,
        'cancel_at_period_end', s.cancel_at_period_end,
        'limits', fl.limits
    ) INTO v_subscription_data
    FROM subscriptions s
    JOIN feature_limits fl ON fl.plan = s.plan
    WHERE s.user_email = p_user_email
    AND s.status = 'active';
    
    -- Return combined data
    RETURN jsonb_build_object(
        'user', jsonb_build_object(
            'id', v_user_data.id,
            'email', v_user_data.email,
            'name', v_user_data.name,
            'plan', v_user_data.plan,
            'credits', v_user_data.credits
        ),
        'usage', v_usage_data,
        'recent_resumes', COALESCE(v_recent_resumes, '[]'::jsonb),
        'subscription', COALESCE(v_subscription_data, jsonb_build_object(
            'plan', 'free',
            'status', 'none'
        ))
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to handle file upload metadata
CREATE OR REPLACE FUNCTION register_file_upload(
    p_user_id UUID,
    p_bucket_name VARCHAR(50),
    p_file_path TEXT,
    p_file_size BIGINT,
    p_mime_type VARCHAR(100),
    p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
    v_file_id UUID;
BEGIN
    v_file_id := gen_random_uuid();
    
    -- Track file upload
    INSERT INTO usage_tracking (
        user_id,
        user_email,
        action,
        metadata
    ) VALUES (
        p_user_id,
        (SELECT email FROM users WHERE id = p_user_id),
        'file_upload',
        jsonb_build_object(
            'file_id', v_file_id,
            'bucket', p_bucket_name,
            'path', p_file_path,
            'size', p_file_size,
            'mime_type', p_mime_type,
            'metadata', p_metadata
        )
    );
    
    RETURN v_file_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate signed URLs for private files
CREATE OR REPLACE FUNCTION generate_signed_url(
    p_bucket_name VARCHAR(50),
    p_file_path TEXT,
    p_expires_in INTEGER DEFAULT 3600
)
RETURNS TEXT AS $$
DECLARE
    v_user_id UUID;
    v_base_url TEXT;
    v_signed_url TEXT;
BEGIN
    v_user_id := auth.uid();
    
    -- Validate user has access to the file
    IF p_bucket_name IN ('resumes', 'exports') THEN
        -- Check if file belongs to user
        IF NOT (p_file_path LIKE v_user_id::TEXT || '/%') THEN
            RAISE EXCEPTION 'Unauthorized access to file';
        END IF;
    END IF;
    
    -- Generate signed URL (this would integrate with Supabase Storage API)
    v_base_url := current_setting('app.supabase_url') || '/storage/v1/object/' || p_bucket_name || '/' || p_file_path;
    
    -- In production, this would generate a proper signed URL
    -- For now, return the base URL with expiry parameter
    v_signed_url := v_base_url || '?expires_in=' || p_expires_in;
    
    RETURN v_signed_url;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to batch process analytics
CREATE OR REPLACE FUNCTION process_analytics_batch(
    p_events JSONB[]
)
RETURNS JSONB AS $$
DECLARE
    v_event JSONB;
    v_processed INTEGER := 0;
    v_errors INTEGER := 0;
BEGIN
    -- Process each event
    FOREACH v_event IN ARRAY p_events
    LOOP
        BEGIN
            INSERT INTO analytics (
                event_type,
                user_email,
                metadata
            ) VALUES (
                v_event->>'event_type',
                v_event->>'user_email',
                v_event->'metadata'
            );
            v_processed := v_processed + 1;
        EXCEPTION
            WHEN OTHERS THEN
                v_errors := v_errors + 1;
        END;
    END LOOP;
    
    RETURN jsonb_build_object(
        'processed', v_processed,
        'errors', v_errors,
        'total', array_length(p_events, 1)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to handle async job processing
CREATE OR REPLACE FUNCTION create_async_job(
    p_job_type VARCHAR(100),
    p_payload JSONB,
    p_user_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_job_id UUID;
BEGIN
    v_job_id := gen_random_uuid();
    
    -- In production, this would queue the job for processing
    -- For now, just log it
    INSERT INTO audit_logs (
        user_id,
        action,
        metadata
    ) VALUES (
        COALESCE(p_user_id, auth.uid()),
        'async_job_created',
        jsonb_build_object(
            'job_id', v_job_id,
            'job_type', p_job_type,
            'payload', p_payload,
            'status', 'queued'
        )
    );
    
    RETURN v_job_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions for edge function support
GRANT EXECUTE ON FUNCTION process_enhancement_request TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION handle_webhook_event TO service_role;
GRANT EXECUTE ON FUNCTION get_user_dashboard_data TO authenticated;
GRANT EXECUTE ON FUNCTION register_file_upload TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION generate_signed_url TO authenticated;
GRANT EXECUTE ON FUNCTION process_analytics_batch TO service_role;
GRANT EXECUTE ON FUNCTION create_async_job TO authenticated, service_role;