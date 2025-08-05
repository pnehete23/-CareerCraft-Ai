-- Migration to set up storage buckets for file uploads
-- This creates buckets for resume PDFs, templates, and user uploads

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('resumes', 'resumes', false, 52428800, ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']),
    ('templates', 'templates', true, 10485760, ARRAY['application/pdf', 'image/png', 'image/jpeg']),
    ('avatars', 'avatars', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('exports', 'exports', false, 104857600, ARRAY['application/pdf', 'application/x-latex', 'application/zip'])
ON CONFLICT (id) DO NOTHING;

-- Storage policies for resumes bucket
CREATE POLICY "Users can upload own resumes"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'resumes' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can view own resumes"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'resumes' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can update own resumes"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'resumes' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    )
    WITH CHECK (
        bucket_id = 'resumes' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can delete own resumes"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'resumes' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- Storage policies for templates bucket (public read)
CREATE POLICY "Anyone can view templates"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'templates');

CREATE POLICY "Service role can manage templates"
    ON storage.objects FOR ALL
    USING (
        bucket_id = 'templates' 
        AND current_setting('request.jwt.claim.role', true) = 'service_role'
    );

-- Storage policies for avatars bucket
CREATE POLICY "Users can upload own avatar"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'avatars' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Anyone can view avatars"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'avatars');

CREATE POLICY "Users can update own avatar"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'avatars' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    )
    WITH CHECK (
        bucket_id = 'avatars' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can delete own avatar"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'avatars' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- Storage policies for exports bucket
CREATE POLICY "Users can create exports"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'exports' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can view own exports"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'exports' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can delete own exports"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'exports' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- Function to generate secure file paths
CREATE OR REPLACE FUNCTION generate_storage_path(
    p_bucket_name TEXT,
    p_user_id UUID,
    p_file_name TEXT
)
RETURNS TEXT AS $$
BEGIN
    RETURN p_user_id::TEXT || '/' || 
           date_part('year', CURRENT_DATE)::TEXT || '/' ||
           date_part('month', CURRENT_DATE)::TEXT || '/' ||
           gen_random_uuid()::TEXT || '_' || p_file_name;
END;
$$ LANGUAGE plpgsql;

-- Function to clean up old exports (run periodically)
CREATE OR REPLACE FUNCTION cleanup_old_exports()
RETURNS void AS $$
BEGIN
    -- Delete exports older than 7 days
    DELETE FROM storage.objects
    WHERE 
        bucket_id = 'exports'
        AND created_at < NOW() - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup task
SELECT cron.schedule('cleanup-old-exports', '0 2 * * *', 'SELECT cleanup_old_exports();');