-- Migration to add business logic triggers and functions
-- This handles automated processes like credit updates, subscription expiry, etc.

-- Function to update user credits after successful payment
CREATE OR REPLACE FUNCTION update_user_credits_after_payment()
RETURNS TRIGGER AS $$
BEGIN
    -- Only process if payment is successful
    IF NEW.status = 'paid' AND OLD.status != 'paid' THEN
        -- Update user credits based on plan
        UPDATE users 
        SET 
            credits = credits + CASE 
                WHEN NEW.plan = 'basic' THEN 20
                WHEN NEW.plan = 'premium' THEN 100
                WHEN NEW.plan = 'pro' THEN 1000
                ELSE 5
            END,
            plan = COALESCE(NEW.plan, plan),
            updated_at = NOW()
        WHERE email = NEW.user_email;
        
        -- Create or update subscription
        INSERT INTO subscriptions (
            user_email,
            user_id,
            plan,
            status,
            payment_id,
            order_id,
            amount,
            currency,
            current_period_start,
            current_period_end
        ) VALUES (
            NEW.user_email,
            (SELECT id FROM users WHERE email = NEW.user_email),
            NEW.plan,
            'active',
            NEW.razorpay_payment_id,
            NEW.razorpay_order_id,
            NEW.amount,
            NEW.currency,
            NOW(),
            NOW() + INTERVAL '30 days'
        )
        ON CONFLICT (user_email) 
        DO UPDATE SET
            plan = EXCLUDED.plan,
            status = 'active',
            payment_id = EXCLUDED.payment_id,
            order_id = EXCLUDED.order_id,
            amount = EXCLUDED.amount,
            current_period_start = NOW(),
            current_period_end = NOW() + INTERVAL '30 days',
            updated_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update credits after payment
CREATE TRIGGER trigger_update_credits_after_payment
AFTER UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_user_credits_after_payment();

-- Function to check and expire subscriptions
CREATE OR REPLACE FUNCTION check_expired_subscriptions()
RETURNS void AS $$
BEGIN
    -- Mark expired subscriptions
    UPDATE subscriptions
    SET 
        status = 'expired',
        updated_at = NOW()
    WHERE 
        status = 'active' 
        AND current_period_end < NOW()
        AND cancel_at_period_end = FALSE;
    
    -- Update user plan to free for expired subscriptions
    UPDATE users u
    SET 
        plan = 'free',
        updated_at = NOW()
    FROM subscriptions s
    WHERE 
        u.email = s.user_email
        AND s.status = 'expired'
        AND u.plan != 'free';
END;
$$ LANGUAGE plpgsql;

-- Function to enforce usage limits
CREATE OR REPLACE FUNCTION check_usage_limit(
    p_user_email VARCHAR(255),
    p_action VARCHAR(100)
)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_plan VARCHAR(50);
    v_usage_count INTEGER;
    v_limit INTEGER;
    v_limit_key VARCHAR(100);
BEGIN
    -- Get user plan
    SELECT plan INTO v_user_plan
    FROM users
    WHERE email = p_user_email;
    
    IF v_user_plan IS NULL THEN
        v_user_plan := 'free';
    END IF;
    
    -- Map action to limit key
    v_limit_key := CASE p_action
        WHEN 'enhancement' THEN 'enhancements_per_month'
        WHEN 'resume_created' THEN 'resumes'
        WHEN 'download' THEN 'downloads_per_month'
        ELSE NULL
    END;
    
    IF v_limit_key IS NULL THEN
        RETURN TRUE; -- No limit for this action
    END IF;
    
    -- Get limit from feature_limits
    SELECT (limits->v_limit_key)::INTEGER INTO v_limit
    FROM feature_limits
    WHERE plan = v_user_plan;
    
    IF v_limit = -1 THEN
        RETURN TRUE; -- Unlimited
    END IF;
    
    -- Count current usage
    IF v_limit_key = 'resumes' THEN
        -- Count total resumes
        SELECT COUNT(*) INTO v_usage_count
        FROM resumes
        WHERE user_email = p_user_email;
    ELSE
        -- Count monthly usage
        SELECT COUNT(*) INTO v_usage_count
        FROM usage_tracking
        WHERE 
            user_email = p_user_email
            AND action = p_action
            AND created_at >= date_trunc('month', CURRENT_DATE);
    END IF;
    
    RETURN v_usage_count < v_limit;
END;
$$ LANGUAGE plpgsql;

-- Function to track API usage with rate limiting
CREATE OR REPLACE FUNCTION track_api_usage(
    p_user_id UUID,
    p_ip_address INET,
    p_endpoint VARCHAR(255)
)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_plan VARCHAR(50);
    v_rate_limit INTEGER;
    v_current_count INTEGER;
    v_window_start TIMESTAMP WITH TIME ZONE;
BEGIN
    v_window_start := date_trunc('hour', NOW());
    
    -- Get user plan and rate limit
    SELECT u.plan, (fl.limits->'api_calls_per_hour')::INTEGER
    INTO v_user_plan, v_rate_limit
    FROM users u
    LEFT JOIN feature_limits fl ON fl.plan = u.plan
    WHERE u.id = p_user_id;
    
    IF v_rate_limit IS NULL THEN
        v_rate_limit := 20; -- Default for free tier
    END IF;
    
    -- Count requests in current window
    SELECT COUNT(*) INTO v_current_count
    FROM api_rate_limits
    WHERE 
        (user_id = p_user_id OR ip_address = p_ip_address)
        AND endpoint = p_endpoint
        AND window_start >= v_window_start;
    
    IF v_current_count >= v_rate_limit THEN
        RETURN FALSE; -- Rate limit exceeded
    END IF;
    
    -- Record the request
    INSERT INTO api_rate_limits (user_id, ip_address, endpoint, window_start)
    VALUES (p_user_id, p_ip_address, p_endpoint, v_window_start);
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Function to generate invoice after payment
CREATE OR REPLACE FUNCTION generate_invoice_after_payment()
RETURNS TRIGGER AS $$
DECLARE
    v_invoice_number VARCHAR(50);
BEGIN
    IF NEW.status = 'paid' AND OLD.status != 'paid' THEN
        -- Generate invoice number
        v_invoice_number := 'INV-' || TO_CHAR(NOW(), 'YYYYMM') || '-' || 
                           LPAD(NEXTVAL('invoice_number_seq')::TEXT, 6, '0');
        
        -- Create invoice
        INSERT INTO invoices (
            subscription_id,
            user_id,
            user_email,
            invoice_number,
            amount,
            currency,
            status,
            paid_at,
            payment_id,
            line_items
        ) VALUES (
            NEW.subscription_id,
            (SELECT id FROM users WHERE email = NEW.user_email),
            NEW.user_email,
            v_invoice_number,
            NEW.amount,
            NEW.currency,
            'paid',
            NOW(),
            NEW.razorpay_payment_id,
            jsonb_build_array(
                jsonb_build_object(
                    'description', NEW.plan || ' Plan Subscription',
                    'amount', NEW.amount,
                    'quantity', 1
                )
            )
        );
        
        -- Update order with invoice_id
        UPDATE orders 
        SET invoice_id = (
            SELECT id FROM invoices 
            WHERE invoice_number = v_invoice_number
        )
        WHERE id = NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create sequence for invoice numbers
CREATE SEQUENCE IF NOT EXISTS invoice_number_seq START 1000;

-- Create trigger for invoice generation
CREATE TRIGGER trigger_generate_invoice
AFTER UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION generate_invoice_after_payment();

-- Function to clean up old rate limit records
CREATE OR REPLACE FUNCTION cleanup_old_rate_limits()
RETURNS void AS $$
BEGIN
    DELETE FROM api_rate_limits
    WHERE window_start < NOW() - INTERVAL '2 hours';
END;
$$ LANGUAGE plpgsql;

-- Function to calculate subscription analytics
CREATE OR REPLACE FUNCTION calculate_subscription_analytics(
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL
)
RETURNS TABLE (
    metric_name VARCHAR(100),
    metric_value NUMERIC,
    metric_date DATE
) AS $$
BEGIN
    -- Default date range to current month
    p_start_date := COALESCE(p_start_date, date_trunc('month', CURRENT_DATE)::DATE);
    p_end_date := COALESCE(p_end_date, CURRENT_DATE);
    
    -- Monthly Recurring Revenue (MRR)
    RETURN QUERY
    SELECT 
        'mrr'::VARCHAR(100),
        SUM(amount)::NUMERIC,
        date_trunc('month', created_at)::DATE
    FROM subscriptions
    WHERE 
        status = 'active'
        AND created_at BETWEEN p_start_date AND p_end_date
    GROUP BY date_trunc('month', created_at);
    
    -- Active subscriptions count
    RETURN QUERY
    SELECT 
        'active_subscriptions'::VARCHAR(100),
        COUNT(*)::NUMERIC,
        CURRENT_DATE
    FROM subscriptions
    WHERE status = 'active';
    
    -- Churn rate
    RETURN QUERY
    SELECT 
        'churn_rate'::VARCHAR(100),
        (COUNT(CASE WHEN status = 'cancelled' THEN 1 END)::NUMERIC / 
         NULLIF(COUNT(*)::NUMERIC, 0) * 100),
        date_trunc('month', created_at)::DATE
    FROM subscriptions
    WHERE created_at BETWEEN p_start_date AND p_end_date
    GROUP BY date_trunc('month', created_at);
END;
$$ LANGUAGE plpgsql;

-- Function to handle subscription cancellation
CREATE OR REPLACE FUNCTION cancel_subscription(
    p_user_email VARCHAR(255),
    p_immediate BOOLEAN DEFAULT FALSE
)
RETURNS BOOLEAN AS $$
BEGIN
    IF p_immediate THEN
        -- Immediate cancellation
        UPDATE subscriptions
        SET 
            status = 'cancelled',
            cancelled_at = NOW(),
            updated_at = NOW()
        WHERE 
            user_email = p_user_email
            AND status = 'active';
            
        -- Update user to free plan
        UPDATE users
        SET 
            plan = 'free',
            updated_at = NOW()
        WHERE email = p_user_email;
    ELSE
        -- Cancel at period end
        UPDATE subscriptions
        SET 
            cancel_at_period_end = TRUE,
            updated_at = NOW()
        WHERE 
            user_email = p_user_email
            AND status = 'active';
    END IF;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Schedule periodic tasks (requires pg_cron extension)
-- Check expired subscriptions every hour
SELECT cron.schedule('check-expired-subscriptions', '0 * * * *', 'SELECT check_expired_subscriptions();');

-- Clean up old rate limits every 2 hours
SELECT cron.schedule('cleanup-rate-limits', '0 */2 * * *', 'SELECT cleanup_old_rate_limits();');