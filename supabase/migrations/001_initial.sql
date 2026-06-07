-- ============================================================
-- rutas.evla.ch — Initial schema
-- Run this in the Supabase SQL editor
-- ============================================================

-- Mountain pass data (cached from OSM)
CREATE TABLE IF NOT EXISTS passes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  osm_id      BIGINT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  lat         NUMERIC(9,6) NOT NULL,
  lng         NUMERIC(9,6) NOT NULL,
  elevation_m INTEGER,
  country     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Ridden routes
CREATE TABLE IF NOT EXISTS routes (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  date         DATE NOT NULL,
  coordinates  JSONB NOT NULL,
  distance_km  NUMERIC(7,2),
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Which passes were crossed on which route
CREATE TABLE IF NOT EXISTS route_passes (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id  UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  pass_id   UUID NOT NULL REFERENCES passes(id) ON DELETE CASCADE,
  UNIQUE(route_id, pass_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_routes_user_id ON routes(user_id);
CREATE INDEX IF NOT EXISTS idx_routes_date ON routes(date DESC);
CREATE INDEX IF NOT EXISTS idx_route_passes_route_id ON route_passes(route_id);
CREATE INDEX IF NOT EXISTS idx_route_passes_pass_id ON route_passes(pass_id);
CREATE INDEX IF NOT EXISTS idx_passes_osm_id ON passes(osm_id);

-- ============================================================
-- Row-Level Security
-- ============================================================

ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE route_passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE passes ENABLE ROW LEVEL SECURITY;

-- Routes: users see and manage only their own
CREATE POLICY "routes_own" ON routes
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Route-passes: accessible if the route belongs to the user
CREATE POLICY "route_passes_own" ON route_passes
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM routes r
      WHERE r.id = route_id AND r.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM routes r
      WHERE r.id = route_id AND r.user_id = auth.uid()
    )
  );

-- Passes: anyone can read, authenticated users can insert/upsert
CREATE POLICY "passes_read" ON passes
  FOR SELECT USING (true);

CREATE POLICY "passes_insert" ON passes
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "passes_update" ON passes
  FOR UPDATE USING (auth.role() = 'authenticated');
