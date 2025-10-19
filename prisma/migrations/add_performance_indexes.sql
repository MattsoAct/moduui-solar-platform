-- Performance Optimization Indexes
-- Generated for Clean Architecture Refactor Task 8.1

-- User table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_phone_number ON users (phone_number);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_verification_status ON users (is_verified, is_active);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_active_verified ON users (is_active, is_verified, created_at);

-- Member table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_members_user_id ON members (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_members_member_number ON members (member_number);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_members_status_join_date ON members (status, join_date);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_members_referral ON members (referred_by);

-- Investment table indexes (Critical for performance)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_member_status ON investments (member_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_project_status ON investments (project_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_status_created ON investments (status, created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_date_range ON investments (investment_date);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_amount_range ON investments (total_amount);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_member_project ON investments (member_id, project_id);

-- Project table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_status_funding ON projects (status, current_amount, target_amount);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_location_gin ON projects USING GIN (to_tsvector('english', location));
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_capacity ON projects (capacity_kw);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_status_created ON projects (status, created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_funding_progress ON projects ((current_amount::float / NULLIF(target_amount::float, 0)));

-- Dividend payments indexes (Critical for dashboard performance)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dividend_payments_member_period ON dividend_payments (member_id, period);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dividend_payments_period_status ON dividend_payments (period, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dividend_payments_investment_period ON dividend_payments (investment_id, period);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dividend_payments_status_date ON dividend_payments (status, payment_date);

-- Session and security indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_sessions_token ON user_sessions (token);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_sessions_user_expires ON user_sessions (user_id, expires_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_sessions_cleanup ON user_sessions (expires_at) WHERE expires_at < NOW();

-- Verification codes indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_verification_codes_user_type ON verification_codes (user_id, type);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_verification_codes_cleanup ON verification_codes (expires_at, is_used);

-- Virtual accounts indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_virtual_accounts_investment ON virtual_accounts (investment_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_virtual_accounts_account_number ON virtual_accounts (account_number);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_virtual_accounts_deposit_status ON virtual_accounts (is_deposited, expires_at);

-- Document indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_member_type ON documents (member_id, document_type);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_investment ON documents (investment_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_documents_generated_date ON documents (generated_at);

-- Voting and governance indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_votes_voting_member ON votes (voting_id, member_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_votings_status_dates ON votings (status, start_date, end_date);

-- Campaign indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_campaigns_type_status ON campaigns (type, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_campaigns_dates ON campaigns (start_date, end_date);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_campaign_activities_campaign_member ON campaign_activities (campaign_id, member_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_campaign_activities_type_status ON campaign_activities (type, status);

-- Audit log indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_user_created ON audit_logs (user_id, created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_resource ON audit_logs (resource, resource_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_action_created ON audit_logs (action, created_at);

-- Full-text search indexes for better search performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_fulltext ON projects USING GIN (
  to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || location)
);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_members_fulltext ON members USING GIN (
  to_tsvector('english', name || ' ' || member_number)
);

-- Partial indexes for frequently queried subsets
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_active ON investments (member_id, created_at) 
  WHERE status IN ('APPROVED', 'ACTIVE', 'COMPLETED');

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_pending ON investments (created_at) 
  WHERE status IN ('PENDING', 'UNDER_REVIEW');

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_recruiting ON projects (created_at, current_amount) 
  WHERE status = 'RECRUITING';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_active ON users (created_at) 
  WHERE is_active = true AND is_verified = true;

-- Composite indexes for complex queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_investments_dashboard ON investments (member_id, status, investment_date, total_amount);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_listing ON projects (status, created_at, current_amount, target_amount);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dividend_payments_member_summary ON dividend_payments (member_id, status, period, net_amount);

-- Comments for documentation
COMMENT ON INDEX idx_investments_member_status IS 'Critical for user dashboard investment queries';
COMMENT ON INDEX idx_investments_project_status IS 'Critical for project funding calculations';
COMMENT ON INDEX idx_dividend_payments_member_period IS 'Critical for dividend history display';
COMMENT ON INDEX idx_projects_status_funding IS 'Critical for available projects listing';
COMMENT ON INDEX idx_user_sessions_token IS 'Critical for authentication performance';

-- Analyze tables after index creation for better query planning
ANALYZE users;
ANALYZE members;
ANALYZE investments;
ANALYZE projects;
ANALYZE dividend_payments;
ANALYZE user_sessions;
ANALYZE verification_codes;
ANALYZE virtual_accounts;
ANALYZE documents;
ANALYZE votes;
ANALYZE votings;
ANALYZE campaigns;
ANALYZE campaign_activities;
ANALYZE audit_logs;