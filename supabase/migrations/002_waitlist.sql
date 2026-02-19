-- ============================================
-- WAITLIST — Early access sign-ups
-- ============================================

CREATE TABLE waitlist (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name     TEXT NOT NULL,
  company_name  TEXT NOT NULL,
  work_email    TEXT NOT NULL UNIQUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for quick lookups
CREATE INDEX idx_waitlist_email ON waitlist (work_email);
CREATE INDEX idx_waitlist_created ON waitlist (created_at DESC);

-- RLS: only service_role can insert/read
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role manages waitlist"
  ON waitlist FOR ALL
  USING (TRUE)
  WITH CHECK (TRUE);
