-- ============================================================================
-- FlowState Foundation Migration
-- LRC 1.1: Database Schema & Multi-Tenancy
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- TENANTS TABLE
-- ============================================================================
CREATE TABLE tenants (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  plan       text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'pro')),
  sector     text CHECK (sector IN ('construction', 'property', 'insurance', 'other')),
  stripe_customer_id text,
  metadata   jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ============================================================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================================================
CREATE TABLE users (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role       text NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
  full_name  text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_users_tenant ON users(tenant_id);

-- ============================================================================
-- PENDING INVITES
-- ============================================================================
CREATE TABLE pending_invites (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email      text NOT NULL,
  tenant_id  uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  token      text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_pending_invites_token ON pending_invites(token);

-- ============================================================================
-- FLOWS
-- ============================================================================
CREATE TABLE flows (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name        text NOT NULL,
  description text,
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'archived')),
  version     int NOT NULL DEFAULT 0,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE INDEX idx_flows_tenant ON flows(tenant_id);
CREATE INDEX idx_flows_status ON flows(tenant_id, status);

-- ============================================================================
-- FLOW CARDS
-- ============================================================================
CREATE TABLE flow_cards (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flow_id    uuid NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  type       text NOT NULL CHECK (type IN ('trigger', 'input', 'rule', 'action')),
  card_kind  text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  config     jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_flow_cards_flow ON flow_cards(flow_id);

-- ============================================================================
-- FLOW VERSIONS (immutable snapshots)
-- ============================================================================
CREATE TABLE flow_versions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flow_id    uuid NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  version    int NOT NULL,
  snapshot   jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(flow_id, version)
);

-- ============================================================================
-- JOB RUNS
-- ============================================================================
CREATE TABLE job_runs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  flow_id      uuid REFERENCES flows(id) ON DELETE SET NULL,
  job_id       text,
  job_type     text NOT NULL,
  status       text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'active', 'completed', 'failed')),
  payload      jsonb,
  result       jsonb,
  error        text,
  started_at   timestamptz,
  completed_at timestamptz,
  created_at   timestamptz DEFAULT now()
);

CREATE INDEX idx_job_runs_tenant ON job_runs(tenant_id);
CREATE INDEX idx_job_runs_flow ON job_runs(flow_id);
CREATE INDEX idx_job_runs_status ON job_runs(tenant_id, status);

-- ============================================================================
-- PREVIEW RUNS
-- ============================================================================
CREATE TABLE preview_runs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flow_id    uuid NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  version    int,
  steps      jsonb,
  created_at timestamptz DEFAULT now()
);

-- ============================================================================
-- PORTAL CREDENTIALS (encrypted at rest)
-- ============================================================================
CREATE TABLE portal_credentials (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  label           text NOT NULL,
  encrypted_value text NOT NULL,
  iv              text NOT NULL,
  created_at      timestamptz DEFAULT now()
);

CREATE INDEX idx_portal_credentials_tenant ON portal_credentials(tenant_id);

-- ============================================================================
-- HEALTH ALERTS
-- ============================================================================
CREATE TABLE health_alerts (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  flow_id         uuid REFERENCES flows(id) ON DELETE SET NULL,
  error_rate      numeric,
  acknowledged    boolean DEFAULT false,
  acknowledged_at timestamptz,
  created_at      timestamptz DEFAULT now()
);

-- ============================================================================
-- DEAD LETTER JOBS
-- ============================================================================
CREATE TABLE dead_letter_jobs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL,
  flow_id          uuid,
  original_job_id  text,
  job_type         text,
  payload          jsonb,
  error            text,
  dlq_reason       text,
  failed_at        timestamptz DEFAULT now()
);

-- ============================================================================
-- DEDUPLICATED JOBS
-- ============================================================================
CREATE TABLE deduplicated_jobs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid,
  flow_id         uuid,
  idempotency_key text,
  blocked_at      timestamptz DEFAULT now(),
  reason          text
);

-- ============================================================================
-- CIRCUIT BREAKER EVENTS
-- ============================================================================
CREATE TABLE circuit_breaker_events (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL,
  flow_id    uuid NOT NULL,
  failure_count int,
  action     text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================================================
-- EMAIL PREFERENCES
-- ============================================================================
CREATE TABLE email_preferences (
  tenant_id       uuid PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  daily_digest    boolean DEFAULT true,
  weekly_summary  boolean DEFAULT true,
  monthly_summary boolean DEFAULT true,
  updated_at      timestamptz DEFAULT now()
);

-- ============================================================================
-- INBOUND EMAILS
-- ============================================================================
CREATE TABLE inbound_emails (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  from_email       text,
  subject          text,
  body_text        text,
  received_at      timestamptz DEFAULT now(),
  category         text,
  extracted        jsonb,
  routed_to_flow_id uuid,
  status           text DEFAULT 'unreviewed' CHECK (status IN ('unreviewed', 'routed', 'ignored'))
);

-- ============================================================================
-- SUBCONTRACTORS
-- ============================================================================
CREATE TABLE subcontractors (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name       text NOT NULL,
  email      text NOT NULL,
  phone      text,
  created_at timestamptz DEFAULT now()
);

-- ============================================================================
-- COI REQUESTS
-- ============================================================================
CREATE TABLE coi_requests (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  subcontractor_id  uuid REFERENCES subcontractors(id) ON DELETE SET NULL,
  project_name      text NOT NULL,
  status            text DEFAULT 'pending' CHECK (status IN ('pending', 'received', 'expired')),
  requested_at      timestamptz DEFAULT now(),
  received_at       timestamptz,
  expiry_date       date,
  storage_url       text,
  notes             text
);

-- ============================================================================
-- COI REMINDERS
-- ============================================================================
CREATE TABLE coi_reminders (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coi_request_id  uuid NOT NULL REFERENCES coi_requests(id) ON DELETE CASCADE,
  tenant_id       uuid NOT NULL,
  reminder_number int NOT NULL,
  sent_at         timestamptz DEFAULT now(),
  response_received boolean DEFAULT false
);

-- ============================================================================
-- DOCUMENT COLLECTION REQUESTS
-- ============================================================================
CREATE TABLE doc_collection_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name          text NOT NULL,
  required_docs text[] NOT NULL,
  deadline      date,
  status        text DEFAULT 'open' CHECK (status IN ('open', 'complete', 'expired')),
  bundle_url    text,
  created_at    timestamptz DEFAULT now()
);

-- ============================================================================
-- DOCUMENT COLLECTION SUBMISSIONS
-- ============================================================================
CREATE TABLE doc_collection_submissions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id         uuid NOT NULL REFERENCES doc_collection_requests(id) ON DELETE CASCADE,
  tenant_id          uuid NOT NULL,
  doc_type           text NOT NULL,
  file_name          text NOT NULL,
  storage_url        text NOT NULL,
  submitted_by_email text,
  submitted_at       timestamptz DEFAULT now()
);

-- ============================================================================
-- INVOICES
-- ============================================================================
CREATE TABLE invoices (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  flow_id      uuid,
  client_name  text NOT NULL,
  client_email text NOT NULL,
  line_items   jsonb NOT NULL DEFAULT '[]',
  subtotal     numeric NOT NULL DEFAULT 0,
  tax_rate     numeric DEFAULT 0,
  total        numeric NOT NULL DEFAULT 0,
  status       text DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'viewed', 'paid', 'overdue')),
  due_date     date,
  storage_url  text,
  created_at   timestamptz DEFAULT now(),
  paid_at      timestamptz
);

-- ============================================================================
-- PAYMENT REMINDERS
-- ============================================================================
CREATE TABLE payment_reminders (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id      uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  tenant_id       uuid NOT NULL,
  reminder_number int NOT NULL,
  sent_at         timestamptz DEFAULT now()
);

-- ============================================================================
-- PERMIT APPLICATIONS
-- ============================================================================
CREATE TABLE permit_applications (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id          uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  flow_id            uuid,
  application_number text,
  portal_url         text,
  status             text DEFAULT 'submitted',
  last_checked_at    timestamptz,
  created_at         timestamptz DEFAULT now()
);

-- ============================================================================
-- SUMMARY EMAILS SENT
-- ============================================================================
CREATE TABLE summary_emails_sent (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL,
  email_type text NOT NULL,
  sent_at    timestamptz DEFAULT now(),
  metadata   jsonb
);

-- ============================================================================
-- LRC CATEGORIES
-- ============================================================================
CREATE TABLE lrc_categories (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title      text NOT NULL,
  sort_order int NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================================================
-- LRC TASKS
-- ============================================================================
CREATE TABLE lrc_tasks (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id          uuid NOT NULL REFERENCES lrc_categories(id) ON DELETE CASCADE,
  title                text NOT NULL,
  description          text,
  acceptance_criteria  text[],
  ai_prompt            text,
  sort_order           int NOT NULL,
  status               text DEFAULT 'NOT_STARTED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETE', 'NEEDS_REWORK')),
  reviewed_by_admin    boolean DEFAULT false,
  last_scan_result     jsonb,
  last_scan_at         timestamptz,
  created_at           timestamptz DEFAULT now()
);

-- ============================================================================
-- LRC TASK HISTORY
-- ============================================================================
CREATE TABLE lrc_task_history (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id     uuid NOT NULL REFERENCES lrc_tasks(id) ON DELETE CASCADE,
  status_from text,
  status_to   text,
  actor       text,
  reason      text,
  created_at  timestamptz DEFAULT now()
);

-- ============================================================================
-- ROW-LEVEL SECURITY POLICIES
-- ============================================================================

-- Helper function: get the current user's tenant_id
CREATE OR REPLACE FUNCTION auth.tenant_id()
RETURNS uuid AS $$
  SELECT tenant_id FROM users WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all tenant-scoped tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE flows ENABLE ROW LEVEL SECURITY;
ALTER TABLE flow_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE flow_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE preview_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE portal_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE inbound_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcontractors ENABLE ROW LEVEL SECURITY;
ALTER TABLE coi_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE coi_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE doc_collection_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE doc_collection_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE permit_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE lrc_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE lrc_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE lrc_task_history ENABLE ROW LEVEL SECURITY;

-- TENANTS: users can only see their own tenant
CREATE POLICY "tenants_select" ON tenants FOR SELECT USING (id = auth.tenant_id());
CREATE POLICY "tenants_update" ON tenants FOR UPDATE USING (
  id = auth.tenant_id() AND
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- USERS: can see members of their own tenant
CREATE POLICY "users_select" ON users FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "users_insert" ON users FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());

-- GENERIC TENANT ISOLATION POLICIES (applied to most tables)
-- Macro: for each table with tenant_id, SELECT = tenant match, INSERT/UPDATE/DELETE = tenant match

-- PENDING INVITES
CREATE POLICY "invites_select" ON pending_invites FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "invites_insert" ON pending_invites FOR INSERT WITH CHECK (
  tenant_id = auth.tenant_id() AND
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "invites_delete" ON pending_invites FOR DELETE USING (tenant_id = auth.tenant_id());

-- FLOWS
CREATE POLICY "flows_select" ON flows FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "flows_insert" ON flows FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "flows_update" ON flows FOR UPDATE USING (tenant_id = auth.tenant_id());
CREATE POLICY "flows_delete" ON flows FOR DELETE USING (
  tenant_id = auth.tenant_id() AND
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- FLOW CARDS
CREATE POLICY "flow_cards_select" ON flow_cards FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "flow_cards_insert" ON flow_cards FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "flow_cards_update" ON flow_cards FOR UPDATE USING (tenant_id = auth.tenant_id());
CREATE POLICY "flow_cards_delete" ON flow_cards FOR DELETE USING (tenant_id = auth.tenant_id());

-- FLOW VERSIONS
CREATE POLICY "flow_versions_select" ON flow_versions FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "flow_versions_insert" ON flow_versions FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());

-- JOB RUNS
CREATE POLICY "job_runs_select" ON job_runs FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "job_runs_insert" ON job_runs FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "job_runs_update" ON job_runs FOR UPDATE USING (tenant_id = auth.tenant_id());

-- PREVIEW RUNS
CREATE POLICY "preview_runs_select" ON preview_runs FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "preview_runs_insert" ON preview_runs FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());

-- PORTAL CREDENTIALS
CREATE POLICY "credentials_select" ON portal_credentials FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "credentials_insert" ON portal_credentials FOR INSERT WITH CHECK (
  tenant_id = auth.tenant_id() AND
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "credentials_delete" ON portal_credentials FOR DELETE USING (
  tenant_id = auth.tenant_id() AND
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- HEALTH ALERTS
CREATE POLICY "health_alerts_select" ON health_alerts FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "health_alerts_update" ON health_alerts FOR UPDATE USING (tenant_id = auth.tenant_id());

-- EMAIL PREFERENCES
CREATE POLICY "email_prefs_select" ON email_preferences FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "email_prefs_upsert" ON email_preferences FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "email_prefs_update" ON email_preferences FOR UPDATE USING (tenant_id = auth.tenant_id());

-- INBOUND EMAILS
CREATE POLICY "inbound_emails_select" ON inbound_emails FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "inbound_emails_update" ON inbound_emails FOR UPDATE USING (tenant_id = auth.tenant_id());

-- SUBCONTRACTORS
CREATE POLICY "subs_select" ON subcontractors FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "subs_insert" ON subcontractors FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "subs_update" ON subcontractors FOR UPDATE USING (tenant_id = auth.tenant_id());
CREATE POLICY "subs_delete" ON subcontractors FOR DELETE USING (tenant_id = auth.tenant_id());

-- COI REQUESTS
CREATE POLICY "coi_select" ON coi_requests FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "coi_insert" ON coi_requests FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "coi_update" ON coi_requests FOR UPDATE USING (tenant_id = auth.tenant_id());

-- COI REMINDERS
CREATE POLICY "coi_reminders_select" ON coi_reminders FOR SELECT USING (tenant_id = auth.tenant_id());

-- DOC COLLECTION REQUESTS
CREATE POLICY "doc_req_select" ON doc_collection_requests FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "doc_req_insert" ON doc_collection_requests FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "doc_req_update" ON doc_collection_requests FOR UPDATE USING (tenant_id = auth.tenant_id());

-- DOC COLLECTION SUBMISSIONS
CREATE POLICY "doc_sub_select" ON doc_collection_submissions FOR SELECT USING (tenant_id = auth.tenant_id());

-- INVOICES
CREATE POLICY "invoices_select" ON invoices FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "invoices_insert" ON invoices FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "invoices_update" ON invoices FOR UPDATE USING (tenant_id = auth.tenant_id());

-- PAYMENT REMINDERS
CREATE POLICY "pay_reminders_select" ON payment_reminders FOR SELECT USING (tenant_id = auth.tenant_id());

-- PERMIT APPLICATIONS
CREATE POLICY "permits_select" ON permit_applications FOR SELECT USING (tenant_id = auth.tenant_id());
CREATE POLICY "permits_insert" ON permit_applications FOR INSERT WITH CHECK (tenant_id = auth.tenant_id());
CREATE POLICY "permits_update" ON permit_applications FOR UPDATE USING (tenant_id = auth.tenant_id());

-- LRC (admin only)
CREATE POLICY "lrc_cat_select" ON lrc_categories FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "lrc_tasks_select" ON lrc_tasks FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "lrc_tasks_update" ON lrc_tasks FOR UPDATE USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "lrc_history_select" ON lrc_task_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "lrc_history_insert" ON lrc_task_history FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================================================
-- UPDATED_AT TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER flows_updated_at BEFORE UPDATE ON flows
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
