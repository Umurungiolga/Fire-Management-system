-- ============================================================
-- inspection-service schema (database: inspectiondb)
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN CREATE TYPE inspection_status AS ENUM ('scheduled','completed','overdue','cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE inspection_result AS ENUM ('pass','fail');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Note: extinguisher_id references a record owned by extinguisher-service.
-- Cross-service referential integrity is enforced at the application layer
-- (no physical FK across databases — microservice data isolation).
CREATE TABLE IF NOT EXISTS inspections (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  extinguisher_id      UUID NOT NULL,
  extinguisher_serial  VARCHAR(80),
  scheduled_date       DATE NOT NULL,
  scheduled_time       TIME NOT NULL DEFAULT '09:00',
  status               inspection_status NOT NULL DEFAULT 'scheduled',
  result               inspection_result,
  assigned_inspector_id UUID,
  notes                TEXT,
  created_by           UUID,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_insp_ext ON inspections (extinguisher_id);
CREATE INDEX IF NOT EXISTS idx_insp_status ON inspections (status);
CREATE INDEX IF NOT EXISTS idx_insp_date ON inspections (scheduled_date);

CREATE TABLE IF NOT EXISTS maintenance_logs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  extinguisher_id     UUID NOT NULL,
  extinguisher_serial VARCHAR(80),
  inspection_id       UUID REFERENCES inspections(id) ON DELETE SET NULL,
  action_taken        VARCHAR(200) NOT NULL,
  maintenance_date    DATE NOT NULL,
  issues_identified   TEXT,
  notes               TEXT,
  recommendations     TEXT,
  performed_by        UUID,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_maint_ext ON maintenance_logs (extinguisher_id);
CREATE INDEX IF NOT EXISTS idx_maint_date ON maintenance_logs (maintenance_date);

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_insp_updated ON inspections;
CREATE TRIGGER trg_insp_updated BEFORE UPDATE ON inspections
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
