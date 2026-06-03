-- ============================================================
-- extinguisher-service schema (database: extinguisherdb)
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN CREATE TYPE extinguisher_type AS ENUM ('water','co2','foam','dry_chemical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE extinguisher_size AS ENUM ('1.5lb','5lb','9lb','12lb');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE extinguisher_status AS ENUM ('active','maintenance','expired','decommissioned');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS extinguishers (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  serial_number     VARCHAR(80)  NOT NULL,
  location          VARCHAR(160) NOT NULL,
  type              extinguisher_type   NOT NULL,
  size              extinguisher_size   NOT NULL,
  installation_date DATE NOT NULL,
  expiry_date       DATE NOT NULL,
  status            extinguisher_status NOT NULL DEFAULT 'active',
  created_by        UUID,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_extinguisher_serial UNIQUE (serial_number),
  CONSTRAINT chk_dates CHECK (expiry_date >= installation_date)
);

CREATE INDEX IF NOT EXISTS idx_ext_status ON extinguishers (status);
CREATE INDEX IF NOT EXISTS idx_ext_type ON extinguishers (type);
CREATE INDEX IF NOT EXISTS idx_ext_expiry ON extinguishers (expiry_date);
CREATE INDEX IF NOT EXISTS idx_ext_location ON extinguishers (location);

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ext_updated ON extinguishers;
CREATE TRIGGER trg_ext_updated BEFORE UPDATE ON extinguishers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
