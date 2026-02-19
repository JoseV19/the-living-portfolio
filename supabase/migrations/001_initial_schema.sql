-- ============================================
-- THE LIVING PORTFOLIO — Database Schema
-- Supabase (PostgreSQL)
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. PROFILES
-- ============================================
CREATE TABLE profiles (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       TEXT NOT NULL UNIQUE,                -- Clerk user ID (e.g. "user_2x...")
  username      TEXT NOT NULL UNIQUE,                -- URL slug: /portfolio/{username}
  full_name     TEXT,
  avatar_url    TEXT,
  bio           TEXT,
  github_username TEXT,
  stats         JSONB DEFAULT '{}'::JSONB,           -- WakaTime / coding stats
  theme_settings JSONB DEFAULT '{
    "primary_color": "#00FFFF",
    "bg_color": "#1A1A1A",
    "font": "JetBrains Mono",
    "layout": "grid"
  }'::JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_profiles_user_id  ON profiles (user_id);
CREATE INDEX idx_profiles_username ON profiles (username);

-- ============================================
-- 2. PROJECTS
-- ============================================
CREATE TABLE projects (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  github_repo_id BIGINT NOT NULL,                    -- GitHub API repo ID
  name          TEXT NOT NULL,
  description   TEXT,
  homepage_url  TEXT,
  repo_url      TEXT,
  tech_stack    TEXT[] DEFAULT '{}',                  -- e.g. {"Next.js","TypeScript","Tailwind"}
  language      TEXT,                                 -- Primary language from GitHub
  stars_count   INTEGER DEFAULT 0,
  forks_count   INTEGER DEFAULT 0,
  is_featured   BOOLEAN DEFAULT FALSE,
  sort_order    INTEGER DEFAULT 0,
  last_sync     TIMESTAMPTZ DEFAULT NOW(),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (profile_id, github_repo_id)                -- No duplicate repos per profile
);

-- Indexes
CREATE INDEX idx_projects_profile_id ON projects (profile_id);
CREATE INDEX idx_projects_featured   ON projects (profile_id, is_featured) WHERE is_featured = TRUE;

-- ============================================
-- 3. ANALYTICS
-- ============================================
CREATE TABLE analytics (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  views_count   INTEGER NOT NULL DEFAULT 0,
  unique_visitors INTEGER NOT NULL DEFAULT 0,
  click_data    JSONB DEFAULT '{
    "project_clicks": {},
    "social_clicks": {},
    "referrers": {}
  }'::JSONB,
  period_start  DATE NOT NULL DEFAULT CURRENT_DATE,  -- Daily rollup
  period_end    DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (profile_id, period_start)                  -- One record per profile per day
);

-- Indexes
CREATE INDEX idx_analytics_profile_id ON analytics (profile_id);
CREATE INDEX idx_analytics_period     ON analytics (profile_id, period_start DESC);

-- ============================================
-- 4. AUTO-UPDATE updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_analytics_updated_at
  BEFORE UPDATE ON analytics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================

-- Profiles: public read, owner write
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can manage their own profile"
  ON profiles FOR ALL
  USING (user_id = current_setting('request.jwt.claims', TRUE)::JSON->>'sub')
  WITH CHECK (user_id = current_setting('request.jwt.claims', TRUE)::JSON->>'sub');

-- Projects: public read, owner write
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public projects are viewable by everyone"
  ON projects FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can manage their own projects"
  ON projects FOR ALL
  USING (
    profile_id IN (
      SELECT id FROM profiles
      WHERE user_id = current_setting('request.jwt.claims', TRUE)::JSON->>'sub'
    )
  )
  WITH CHECK (
    profile_id IN (
      SELECT id FROM profiles
      WHERE user_id = current_setting('request.jwt.claims', TRUE)::JSON->>'sub'
    )
  );

-- Analytics: owner read/write only
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own analytics"
  ON analytics FOR SELECT
  USING (
    profile_id IN (
      SELECT id FROM profiles
      WHERE user_id = current_setting('request.jwt.claims', TRUE)::JSON->>'sub'
    )
  );

CREATE POLICY "System can insert analytics"
  ON analytics FOR INSERT
  WITH CHECK (TRUE);  -- Controlled via service_role key from API routes
