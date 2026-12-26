-- ============================================================================
-- ARRAKIS PULSE – THE SPICE & SAND PROTOCOL
-- Database Schema (Supabase PostgreSQL)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom enums
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('commander', 'analyst', 'security_officer', 'engineer', 'viewer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE threat_level AS ENUM ('Low', 'Moderate', 'High', 'Critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE alert_severity AS ENUM ('info', 'warning', 'high', 'critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE alert_category AS ENUM ('environmental', 'sandworm', 'resource', 'security', 'navigation', 'simulation');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE transaction_status AS ENUM ('verified', 'flagged', 'under_review', 'blocked');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE resource_type AS ENUM ('water', 'spice');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. User Profiles (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  callsign TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'viewer',
  department TEXT NOT NULL DEFAULT 'Operations',
  clearance_level INT NOT NULL DEFAULT 1 CHECK (clearance_level BETWEEN 1 AND 5),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Mining Sites & Key Desert Facilities
CREATE TABLE IF NOT EXISTS public.mining_sites (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sector TEXT NOT NULL,
  site_type TEXT NOT NULL CHECK (site_type IN ('settlement', 'mining', 'water', 'safe_zone', 'outpost')),
  grid_row INT NOT NULL,
  grid_col INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'caution', 'suspended', 'evacuated')),
  spice_output_kg NUMERIC(12,2) NOT NULL DEFAULT 0,
  water_usage_l NUMERIC(12,2) NOT NULL DEFAULT 0,
  operating_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  environmental_risk INT NOT NULL DEFAULT 0 CHECK (environmental_risk BETWEEN 0 AND 100),
  active_harvesters INT NOT NULL DEFAULT 0,
  crew_count INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Environmental Sensor Readings (Simulated Telemetry)
CREATE TABLE IF NOT EXISTS public.sensor_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ground_vibration NUMERIC(6,2) NOT NULL CHECK (ground_vibration BETWEEN 0 AND 100),
  wind_speed NUMERIC(6,2) NOT NULL CHECK (wind_speed >= 0),
  temperature NUMERIC(6,2) NOT NULL,
  atmospheric_pressure NUMERIC(6,2) NOT NULL,
  sandstorm_intensity NUMERIC(6,2) NOT NULL CHECK (sandstorm_intensity BETWEEN 0 AND 100),
  previous_worm_activity NUMERIC(6,2) NOT NULL CHECK (previous_worm_activity BETWEEN 0 AND 100),
  threat_score INT NOT NULL CHECK (threat_score BETWEEN 0 AND 100),
  threat_level threat_level NOT NULL,
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sensor_readings_recorded_at
  ON public.sensor_readings(recorded_at DESC);

-- 4. Resource Inventory Snapshots
CREATE TABLE IF NOT EXISTS public.resource_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  total_water_liters NUMERIC(14,2) NOT NULL,
  emergency_reserve_liters NUMERIC(14,2) NOT NULL,
  daily_water_consumption NUMERIC(14,2) NOT NULL,
  spice_inventory_kg NUMERIC(14,2) NOT NULL,
  daily_spice_production NUMERIC(14,2) NOT NULL,
  active_mining_ops INT NOT NULL,
  spice_price_per_kg NUMERIC(10,2) NOT NULL DEFAULT 620,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Settlement Departments (for Greedy Water Allocation)
CREATE TABLE IF NOT EXISTS public.departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  demand_liters NUMERIC(12,2) NOT NULL CHECK (demand_liters >= 0),
  current_allocation_liters NUMERIC(12,2) NOT NULL DEFAULT 0,
  optimized_allocation_liters NUMERIC(12,2) NOT NULL DEFAULT 0,
  priority INT NOT NULL CHECK (priority BETWEEN 1 AND 5),
  essential BOOLEAN NOT NULL DEFAULT FALSE,
  water_transfer_limit NUMERIC(12,2) NOT NULL DEFAULT 15000,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Navigation Grid Nodes
CREATE TABLE IF NOT EXISTS public.grid_nodes (
  id TEXT PRIMARY KEY,
  grid_row INT NOT NULL,
  grid_col INT NOT NULL,
  terrain TEXT NOT NULL DEFAULT 'open_sand',
  movement_cost NUMERIC(6,2) NOT NULL DEFAULT 1.0,
  danger_score INT NOT NULL DEFAULT 0 CHECK (danger_score BETWEEN 0 AND 100),
  blocked BOOLEAN NOT NULL DEFAULT FALSE,
  label TEXT,
  site_type TEXT,
  UNIQUE (grid_row, grid_col)
);

-- 7. Dynamic Danger Zones
CREATE TABLE IF NOT EXISTS public.danger_zones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  zone_type TEXT NOT NULL CHECK (zone_type IN ('sandworm', 'sandstorm', 'radiation', 'sinkhole')),
  center_row INT NOT NULL,
  center_col INT NOT NULL,
  radius NUMERIC(4,2) NOT NULL DEFAULT 1.5,
  severity INT NOT NULL CHECK (severity BETWEEN 0 AND 100),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Resource Transactions & Fraud Detection Ledger
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  sender TEXT NOT NULL,
  receiver TEXT NOT NULL,
  resource_type resource_type NOT NULL,
  quantity NUMERIC(12,2) NOT NULL CHECK (quantity > 0),
  status transaction_status NOT NULL DEFAULT 'verified',
  risk_score INT NOT NULL DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
  risk_level threat_level NOT NULL DEFAULT 'Low',
  flagged_reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
  department_id TEXT REFERENCES public.departments(id) ON DELETE SET NULL,
  notes TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON public.transactions(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);

-- 9. Alerts Feed
CREATE TABLE IF NOT EXISTS public.alerts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category alert_category NOT NULL,
  severity alert_severity NOT NULL,
  source TEXT NOT NULL,
  acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  acknowledged_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON public.alerts(created_at DESC);

-- 10. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Simulation Runs
CREATE TABLE IF NOT EXISTS public.simulation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_name TEXT NOT NULL,
  parameters JSONB NOT NULL,
  initial_threat_score INT NOT NULL,
  final_threat_score INT NOT NULL,
  water_shortage_liters NUMERIC(12,2) NOT NULL DEFAULT 0,
  suspicious_transactions_count INT NOT NULL DEFAULT 0,
  survival_index INT NOT NULL CHECK (survival_index BETWEEN 0 AND 100),
  events JSONB NOT NULL DEFAULT '[]'::jsonb,
  summary TEXT NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
