-- ============================================================================
-- ARRAKIS PULSE – Row Level Security (RLS) Policies for Supabase
-- Run after schema.sql and seed.sql
-- ============================================================================

-- Helper: get current authenticated user's role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Enable RLS on all operational tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mining_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grid_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.danger_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulation_runs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read own profile; commanders read/manage all
CREATE POLICY "profiles_select_self_or_commander" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.current_user_role() = 'commander');

CREATE POLICY "profiles_update_self_limited" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.current_user_role() = 'commander');

-- Read policies for authenticated personnel
CREATE POLICY "mining_sites_read_auth" ON public.mining_sites
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "sensor_readings_read_auth" ON public.sensor_readings
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "resource_inventory_read_auth" ON public.resource_inventory
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "departments_read_auth" ON public.departments
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "grid_nodes_read_auth" ON public.grid_nodes
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "danger_zones_read_auth" ON public.danger_zones
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "transactions_read_auth" ON public.transactions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "alerts_read_auth" ON public.alerts
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "audit_logs_read_privileged" ON public.audit_logs
  FOR SELECT USING (public.current_user_role() IN ('commander', 'security_officer'));

CREATE POLICY "simulation_runs_read_auth" ON public.simulation_runs
  FOR SELECT USING (auth.role() = 'authenticated');

-- Write policies (role-based)
CREATE POLICY "sensor_readings_insert_ops" ON public.sensor_readings
  FOR INSERT WITH CHECK (public.current_user_role() IN ('commander', 'analyst', 'engineer'));

CREATE POLICY "departments_update_ops" ON public.departments
  FOR UPDATE USING (public.current_user_role() IN ('commander', 'analyst'));

CREATE POLICY "danger_zones_write_ops" ON public.danger_zones
  FOR ALL USING (public.current_user_role() IN ('commander', 'engineer', 'analyst'));

CREATE POLICY "transactions_insert_auth" ON public.transactions
  FOR INSERT WITH CHECK (public.current_user_role() IN ('commander', 'security_officer', 'analyst'));

CREATE POLICY "transactions_update_security" ON public.transactions
  FOR UPDATE USING (public.current_user_role() IN ('commander', 'security_officer'));

CREATE POLICY "alerts_write_auth" ON public.alerts
  FOR ALL USING (public.current_user_role() IN ('commander', 'security_officer', 'analyst', 'engineer'));

CREATE POLICY "audit_logs_insert_service" ON public.audit_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "simulation_runs_insert_ops" ON public.simulation_runs
  FOR INSERT WITH CHECK (public.current_user_role() IN ('commander', 'analyst', 'engineer', 'security_officer'));
