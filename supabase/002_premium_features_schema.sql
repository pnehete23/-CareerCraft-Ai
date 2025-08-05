-- Premium Features Schema
-- This file implements the premium features that were missing

-- Premium templates table
CREATE TABLE IF NOT EXISTS premium_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    preview_url TEXT,
    template_data JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    min_plan VARCHAR(50) DEFAULT 'premium',
    tags TEXT[],
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI enhancement configurations
CREATE TABLE IF NOT EXISTS ai_enhancement_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enhancement_type VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    min_plan VARCHAR(50) DEFAULT 'free',
    is_active BOOLEAN DEFAULT TRUE,
    config_data JSONB DEFAULT '{}',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    preferences JSONB DEFAULT '{}',
    notification_settings JSONB DEFAULT '{}',
    theme VARCHAR(20) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id),
    UNIQUE(user_email)
);

-- Resume analytics table
CREATE TABLE IF NOT EXISTS resume_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    ats_score NUMERIC(5,2),
    keyword_density JSONB,
    readability_score NUMERIC(5,2),
    skills_match JSONB,
    suggestions JSONB,
    industry_comparison JSONB,
    analyzed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Job matches table
CREATE TABLE IF NOT EXISTS job_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
    job_title VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    job_description TEXT,
    match_score NUMERIC(5,2),
    skills_gap JSONB,
    recommendations JSONB,
    status VARCHAR(50) DEFAULT 'new',
    applied_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Interview preparations table
CREATE TABLE IF NOT EXISTS interview_preparations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    job_match_id UUID REFERENCES job_matches(id) ON DELETE CASCADE,
    preparation_type VARCHAR(50),
    questions JSONB,
    answers JSONB,
    feedback JSONB,
    practice_sessions INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Career paths table
CREATE TABLE IF NOT EXISTS career_paths (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    current_role VARCHAR(255),
    target_role VARCHAR(255),
    timeline_years INTEGER,
    milestones JSONB,
    skills_roadmap JSONB,
    recommendations JSONB,
    progress NUMERIC(5,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Skill assessments table
CREATE TABLE IF NOT EXISTS skill_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    skill_name VARCHAR(255) NOT NULL,
    assessment_type VARCHAR(50),
    score NUMERIC(5,2),
    level VARCHAR(20),
    recommendations JSONB,
    resources JSONB,
    assessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collaboration features
CREATE TABLE IF NOT EXISTS resume_collaborations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL,
    collaborator_email VARCHAR(255) NOT NULL,
    permission_level VARCHAR(20) CHECK (permission_level IN ('view', 'comment', 'edit')),
    status VARCHAR(20) DEFAULT 'pending',
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    accepted_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE
);

-- Resume versions table
CREATE TABLE IF NOT EXISTS resume_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    data JSONB NOT NULL,
    changes JSONB,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(resume_id, version_number)
);

-- Create indexes
CREATE INDEX idx_premium_templates_category ON premium_templates(category);
CREATE INDEX idx_premium_templates_min_plan ON premium_templates(min_plan);
CREATE INDEX idx_ai_enhancement_configs_type ON ai_enhancement_configs(enhancement_type);
CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX idx_resume_analytics_resume_id ON resume_analytics(resume_id);
CREATE INDEX idx_resume_analytics_user_id ON resume_analytics(user_id);
CREATE INDEX idx_job_matches_user_id ON job_matches(user_id);
CREATE INDEX idx_job_matches_status ON job_matches(status);
CREATE INDEX idx_interview_preparations_user_id ON interview_preparations(user_id);
CREATE INDEX idx_career_paths_user_id ON career_paths(user_id);
CREATE INDEX idx_skill_assessments_user_id ON skill_assessments(user_id);
CREATE INDEX idx_resume_collaborations_resume_id ON resume_collaborations(resume_id);
CREATE INDEX idx_resume_collaborations_collaborator ON resume_collaborations(collaborator_email);
CREATE INDEX idx_resume_versions_resume_id ON resume_versions(resume_id);

-- Enable RLS
ALTER TABLE premium_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_enhancement_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_preparations ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume_collaborations ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume_versions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Premium templates (public read based on plan)
CREATE POLICY "Users can view templates based on plan"
    ON premium_templates FOR SELECT
    USING (
        is_active = TRUE 
        AND (
            min_plan = 'free' 
            OR EXISTS (
                SELECT 1 FROM users 
                WHERE id = auth.uid() 
                AND (
                    (min_plan = 'basic' AND plan IN ('basic', 'premium', 'pro'))
                    OR (min_plan = 'premium' AND plan IN ('premium', 'pro'))
                    OR (min_plan = 'pro' AND plan = 'pro')
                )
            )
        )
    );

-- AI enhancement configs (public read)
CREATE POLICY "Anyone can view active AI configs"
    ON ai_enhancement_configs FOR SELECT
    USING (is_active = TRUE);

-- User preferences
CREATE POLICY "Users can manage own preferences"
    ON user_preferences FOR ALL
    USING (user_email = auth.email() OR user_id = auth.uid())
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

-- Resume analytics
CREATE POLICY "Users can view own analytics"
    ON resume_analytics FOR SELECT
    USING (user_email = auth.email() OR user_id = auth.uid());

-- Job matches
CREATE POLICY "Users can manage own job matches"
    ON job_matches FOR ALL
    USING (user_email = auth.email() OR user_id = auth.uid())
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

-- Interview preparations
CREATE POLICY "Users can manage own interview prep"
    ON interview_preparations FOR ALL
    USING (user_email = auth.email() OR user_id = auth.uid())
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

-- Career paths
CREATE POLICY "Users can manage own career paths"
    ON career_paths FOR ALL
    USING (user_email = auth.email() OR user_id = auth.uid())
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

-- Skill assessments
CREATE POLICY "Users can manage own assessments"
    ON skill_assessments FOR ALL
    USING (user_email = auth.email() OR user_id = auth.uid())
    WITH CHECK (user_email = auth.email() OR user_id = auth.uid());

-- Resume collaborations
CREATE POLICY "Users can view collaborations they're part of"
    ON resume_collaborations FOR SELECT
    USING (
        owner_id = auth.uid() 
        OR collaborator_email = auth.email()
    );

CREATE POLICY "Owners can manage collaborations"
    ON resume_collaborations FOR ALL
    USING (owner_id = auth.uid())
    WITH CHECK (owner_id = auth.uid());

-- Resume versions
CREATE POLICY "Users can view versions of accessible resumes"
    ON resume_versions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM resumes 
            WHERE id = resume_versions.resume_id 
            AND (user_id = auth.uid() OR user_email = auth.email())
        )
        OR EXISTS (
            SELECT 1 FROM resume_collaborations
            WHERE resume_id = resume_versions.resume_id
            AND collaborator_email = auth.email()
            AND status = 'accepted'
        )
    );

-- Insert default AI enhancement configurations
INSERT INTO ai_enhancement_configs (enhancement_type, display_name, description, category, min_plan) VALUES
('grammar_check', 'Grammar & Spelling Check', 'Fix grammar and spelling errors', 'basic', 'free'),
('ats_optimization', 'ATS Optimization', 'Optimize for applicant tracking systems', 'basic', 'free'),
('keyword_enhancement', 'Keyword Enhancement', 'Add relevant industry keywords', 'optimization', 'basic'),
('action_verbs', 'Action Verb Enhancement', 'Replace weak verbs with strong action verbs', 'optimization', 'basic'),
('quantify_achievements', 'Quantify Achievements', 'Add metrics and numbers to achievements', 'optimization', 'basic'),
('format_improvement', 'Format Improvement', 'Improve resume formatting and structure', 'formatting', 'basic'),
('industry_tailoring', 'Industry Tailoring', 'Tailor resume for specific industries', 'advanced', 'premium'),
('executive_polish', 'Executive Polish', 'Premium enhancement for senior roles', 'advanced', 'premium'),
('career_change', 'Career Change Optimization', 'Optimize for career transitions', 'advanced', 'premium'),
('skills_gap_analysis', 'Skills Gap Analysis', 'Identify and address skill gaps', 'analysis', 'premium'),
('competitive_analysis', 'Competitive Analysis', 'Compare against industry standards', 'analysis', 'pro'),
('ai_interview_prep', 'AI Interview Preparation', 'Generate interview questions and answers', 'interview', 'premium'),
('salary_negotiation', 'Salary Negotiation Guide', 'Personalized salary negotiation tips', 'career', 'pro'),
('personal_branding', 'Personal Branding', 'Develop consistent personal brand', 'branding', 'pro')
ON CONFLICT (enhancement_type) DO NOTHING;

-- Function to check premium feature access
CREATE OR REPLACE FUNCTION can_access_premium_feature(
    p_user_id UUID,
    p_feature_name VARCHAR(100)
)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_plan VARCHAR(50);
    v_min_plan VARCHAR(50);
BEGIN
    -- Get user plan
    SELECT plan INTO v_user_plan
    FROM users
    WHERE id = p_user_id;
    
    -- Get feature minimum plan
    SELECT min_plan INTO v_min_plan
    FROM ai_enhancement_configs
    WHERE enhancement_type = p_feature_name
    AND is_active = TRUE;
    
    IF v_min_plan IS NULL THEN
        RETURN FALSE; -- Feature not found
    END IF;
    
    -- Check plan hierarchy
    RETURN CASE
        WHEN v_min_plan = 'free' THEN TRUE
        WHEN v_min_plan = 'basic' AND v_user_plan IN ('basic', 'premium', 'pro') THEN TRUE
        WHEN v_min_plan = 'premium' AND v_user_plan IN ('premium', 'pro') THEN TRUE
        WHEN v_min_plan = 'pro' AND v_user_plan = 'pro' THEN TRUE
        ELSE FALSE
    END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION can_access_premium_feature TO authenticated;
