-- ============================================================================
-- Intelligence Suggestions
-- ============================================================================

CREATE TABLE intelligence_suggestions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,

  -- Classification
  type             text NOT NULL CHECK (type IN (
                     'pattern_observed',
                     'permission_request',
                     'action_ready'
                   )),

  -- Display content (plain English)
  title            text NOT NULL,
  description      text NOT NULL,
  explanation      text NOT NULL,
  suggested_action text NOT NULL,

  -- Intelligence scores
  confidence       numeric NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  risk_level       text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),

  -- Lifecycle
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN (
                     'pending',
                     'approved',
                     'dismissed',
                     'snoozed',
                     'acted_on',
                     'expired'
                   )),

  -- Context links
  flow_id          uuid REFERENCES flows(id) ON DELETE SET NULL,
  related_entity   text,
  source_event_ids jsonb NOT NULL DEFAULT '[]',

  -- Timing
  snoozed_until    timestamptz,
  expires_at       timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- Covering index: fetch pending suggestions sorted by confidence per tenant
CREATE INDEX idx_intelligence_suggestions_tenant
  ON intelligence_suggestions(tenant_id, status, confidence DESC);

-- Index for flow-scoped lookups
CREATE INDEX idx_intelligence_suggestions_flow
  ON intelligence_suggestions(flow_id)
  WHERE flow_id IS NOT NULL;

-- Dedup: one active suggestion per (tenant, type, entity)
CREATE UNIQUE INDEX idx_intelligence_suggestions_dedup
  ON intelligence_suggestions(tenant_id, type, COALESCE(related_entity, ''))
  WHERE status IN ('pending', 'snoozed');

-- RLS
-- Note: No INSERT policy is defined by design.
-- Suggestions are created exclusively by the intelligence_scan BullMQ worker,
-- which runs with SUPABASE_SERVICE_ROLE_KEY (bypasses RLS entirely).
-- Authenticated users can only read and update (approve/dismiss) their own suggestions.
ALTER TABLE intelligence_suggestions ENABLE ROW LEVEL SECURITY;

-- Tenants can read their own suggestions
CREATE POLICY "suggestions_select" ON intelligence_suggestions
  FOR SELECT USING (tenant_id = auth.tenant_id());

-- Tenants can update status fields (approve/dismiss/snooze) on their own rows
-- Service role bypasses RLS for worker inserts
CREATE POLICY "suggestions_update" ON intelligence_suggestions
  FOR UPDATE
  USING (tenant_id = auth.tenant_id())
  WITH CHECK (tenant_id = auth.tenant_id());

-- updated_at trigger (reuses existing function from 001_foundation.sql)
CREATE TRIGGER intelligence_suggestions_updated_at
  BEFORE UPDATE ON intelligence_suggestions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Lifecycle note: Suggestions are soft-deleted via status = 'expired' or 'dismissed'.
-- No DELETE RLS policy is needed — hard deletes are not exposed to clients.
-- The intelligence_scan worker periodically sets status = 'expired' for stale rows.
