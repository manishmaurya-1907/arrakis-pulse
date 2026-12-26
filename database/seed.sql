-- ============================================================================
-- ARRAKIS PULSE – Seed Data (Simulated Arrakis Telemetry)
-- Run after schema.sql
-- ============================================================================

-- 1. Mining Sites & Facilities (12x12 Tactical Grid)
INSERT INTO public.mining_sites
  (id, name, sector, site_type, grid_row, grid_col, status, spice_output_kg, water_usage_l, operating_cost, environmental_risk, active_harvesters, crew_count)
VALUES
  ('site-sietch-tabr', 'Sietch Tabr Citadel', 'North-West Shield', 'settlement', 1, 1, 'active', 0, 18500, 4200, 12, 0, 620),
  ('site-arrakeen', 'Arrakeen Command Hub', 'Northern Basin', 'settlement', 2, 9, 'active', 0, 21000, 6800, 18, 0, 840),
  ('site-windtrap-alpha', 'Windtrap Array Alpha', 'Shield Wall Ridge', 'water', 0, 5, 'active', 0, 0, 3100, 14, 0, 48),
  ('site-dew-cistern', 'Deep Cistern Reservoir', 'Imperial Basin', 'water', 4, 2, 'active', 0, 0, 2400, 19, 0, 35),
  ('site-safe-rock', 'Tsimpo Safe Shelf', 'Central Rock Outcrop', 'safe_zone', 5, 6, 'active', 0, 1200, 900, 8, 0, 24),
  ('site-habbanya', 'Habbanya Erg Field', 'South-East Flats', 'mining', 9, 9, 'active', 420, 9800, 14500, 56, 3, 96),
  ('site-bight-seven', 'Bight Seven Vein', 'Southern Dunes', 'mining', 10, 4, 'caution', 365, 8600, 13200, 68, 2, 74),
  ('site-carthag-pit', 'Carthag East Basin', 'East Drift', 'mining', 6, 10, 'active', 310, 7400, 11800, 44, 2, 62),
  ('site-red-chasm', 'Red Chasm Harvester', 'West Sinkhole', 'mining', 8, 1, 'caution', 245, 6900, 10400, 71, 1, 44),
  ('site-shelter-south', 'Sietch Umbu Refuge', 'South Ridge', 'safe_zone', 11, 10, 'active', 0, 1600, 1100, 15, 0, 40)
ON CONFLICT (id) DO NOTHING;

-- 2. Initial Departments
INSERT INTO public.departments
  (id, name, code, demand_liters, current_allocation_liters, optimized_allocation_liters, priority, essential, water_transfer_limit)
VALUES
  ('dept-life-support', 'Sietch Life Support', 'LIFE', 32000, 28000, 32000, 5, TRUE, 40000),
  ('dept-medical', 'Cryo-Medical Bay', 'MED', 12000, 9500, 12000, 5, TRUE, 16000),
  ('dept-water-rec', 'Reclamation & Windtraps', 'WREC', 9000, 8200, 9000, 4, TRUE, 12000),
  ('dept-defense', 'Shield Wall Defense', 'DEF', 14000, 13500, 14000, 4, TRUE, 18000),
  ('dept-mining', 'Spice Extraction Ops', 'MINE', 26000, 29000, 26000, 3, FALSE, 30000),
  ('dept-agri', 'Hydroponic Date Palms', 'AGRI', 15000, 14000, 12000, 2, FALSE, 16000),
  ('dept-ornithopter', 'Ornithopter Hangar', 'AERO', 8000, 9500, 0, 1, FALSE, 10000)
ON CONFLICT (id) DO NOTHING;

-- 3. Resource Inventory Snapshot
INSERT INTO public.resource_inventory
  (total_water_liters, emergency_reserve_liters, daily_water_consumption, spice_inventory_kg, daily_spice_production, active_mining_ops, spice_price_per_kg)
VALUES
  (138000, 33000, 105000, 14820, 1340, 8, 620);

-- 4. Sensor Reading History (Simulated)
INSERT INTO public.sensor_readings
  (ground_vibration, wind_speed, temperature, atmospheric_pressure, sandstorm_intensity, previous_worm_activity, threat_score, threat_level, recommendations, is_simulated, recorded_at)
VALUES
  (28, 34, 41, 101.2, 22, 20, 28, 'Low', '["Maintain standard harvester patrol schedules."]'::jsonb, TRUE, NOW() - INTERVAL '6 hours'),
  (36, 42, 43, 100.4, 30, 28, 36, 'Moderate', '["Activate perimeter thumper sensors."]'::jsonb, TRUE, NOW() - INTERVAL '5 hours'),
  (44, 51, 45, 99.6, 38, 35, 44, 'Moderate', '["Monitor southern dunes closely."]'::jsonb, TRUE, NOW() - INTERVAL '4 hours'),
  (52, 58, 46, 98.9, 44, 42, 52, 'Moderate', '["Place carryalls on standby."]'::jsonb, TRUE, NOW() - INTERVAL '3 hours'),
  (61, 63, 47, 98.2, 52, 55, 62, 'High', '["Suspend low-clearance ground convoys."]'::jsonb, TRUE, NOW() - INTERVAL '2 hours'),
  (48, 49, 44, 99.8, 36, 46, 48, 'Moderate', '["Keep seismic beacons active."]'::jsonb, TRUE, NOW() - INTERVAL '1 hour'),
  (42, 44, 43, 100.1, 32, 38, 42, 'Moderate', '["Continue Spice harvest with active spotter aircraft."]'::jsonb, TRUE, NOW());

-- 5. Sample Danger Zones
INSERT INTO public.danger_zones (id, name, zone_type, center_row, center_col, radius, severity, active)
VALUES
  ('dz-worm-alpha', 'Shai-Hulud Alpha Signature', 'sandworm', 7, 5, 1.8, 86, TRUE),
  ('dz-coriolis-west', 'Coriolis Squall Cell', 'sandstorm', 3, 7, 1.6, 62, TRUE),
  ('dz-sinkhole-south', 'Unstable Drum-Sand Pit', 'sinkhole', 9, 2, 1.2, 74, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 6. Initial Transactions Ledger
INSERT INTO public.transactions
  (id, sender, receiver, resource_type, quantity, status, risk_score, risk_level, flagged_reasons, department_id, notes, timestamp)
VALUES
  ('TX-9001', 'Windtrap Array Alpha', 'Sietch Life Support', 'water', 8400, 'verified', 8, 'Low', '[]'::jsonb, 'dept-life-support', 'Routine dawn cistern transfer', NOW() - INTERVAL '5 hours'),
  ('TX-9002', 'Habbanya Erg Field', 'Arrakeen Command Hub', 'spice', 410, 'verified', 12, 'Low', '[]'::jsonb, 'dept-mining', 'Scheduled melange airlift batch #44', NOW() - INTERVAL '4 hours'),
  ('TX-9003', 'Deep Cistern Reservoir', 'Cryo-Medical Bay', 'water', 3200, 'verified', 5, 'Low', '[]'::jsonb, 'dept-medical', 'Standard surgical & trauma supply', NOW() - INTERVAL '3 hours'),
  ('TX-9004', 'Carthag East Basin', 'Arrakeen Command Hub', 'spice', 295, 'verified', 10, 'Low', '[]'::jsonb, 'dept-mining', 'Evening refinery delivery', NOW() - INTERVAL '2 hours'),
  ('TX-9005', 'Deep Cistern Reservoir', 'Shadow Vault 09', 'water', 22500, 'flagged', 82, 'Critical', '["Unknown receiver account not in authorized ledger","Unusually large water transaction exceeding baseline","Unusual withdrawal directly from reserve cistern"]'::jsonb, 'dept-water-rec', 'Intercepted by anomaly monitor', NOW() - INTERVAL '45 minutes'),
  ('TX-9006', 'Bight Seven Vein', 'Arrakeen Command Hub', 'spice', 1120, 'under_review', 54, 'Moderate', '["Unusually large spice quantity exceeds single-batch norm"]'::jsonb, 'dept-mining', 'Awaiting guild assay verification', NOW() - INTERVAL '18 minutes')
ON CONFLICT (id) DO NOTHING;

-- 7. Initial Alerts
INSERT INTO public.alerts (id, title, message, category, severity, source, acknowledged, metadata, created_at)
VALUES
  ('ALT-1001', 'Seismic Pattern Near Bight Seven', 'Harmonic vibration spiked near southern dune ridge. Possible worm migration corridor.', 'sandworm', 'high', 'Seismic Array S-04', FALSE, '{"sector":"Southern Dunes","score":68}'::jsonb, NOW() - INTERVAL '52 minutes'),
  ('ALT-1002', 'Unauthorized Reserve Withdrawal Flagged', 'TX-9005 attempted 22,500 L withdrawal to unregistered account Shadow Vault 09.', 'security', 'critical', 'Fraud Detection Engine', FALSE, '{"txId":"TX-9005","riskScore":82}'::jsonb, NOW() - INTERVAL '44 minutes'),
  ('ALT-1003', 'Coriolis Gust Front Tracking East', 'Wind velocity projected at 63 km/h across Grid Sector (3,7). Reroute ground crawlers.', 'environmental', 'warning', 'Atmos Tower North', FALSE, '{"windSpeed":63}'::jsonb, NOW() - INTERVAL '29 minutes'),
  ('ALT-1004', 'Water Allocation Rebalanced', 'Greedy allocator preserved 33,000 L emergency reserve while meeting 100% essential demand.', 'resource', 'info', 'Resource Optimizer', TRUE, '{"reserve":33000}'::jsonb, NOW() - INTERVAL '15 minutes')
ON CONFLICT (id) DO NOTHING;

-- 8. Initial Audit Logs
INSERT INTO public.audit_logs (actor, action, entity_type, entity_id, details)
VALUES
  ('SYSTEM', 'INITIALIZE_TELEMETRY', 'sensor_readings', 'bootstrap', '{"simulated":true}'::jsonb),
  ('FRAUD_ENGINE', 'FLAG_TRANSACTION', 'transactions', 'TX-9005', '{"riskScore":82,"rules":["unknown_account","large_tx","reserve_withdrawal"]}'::jsonb),
  ('OPTIMIZER', 'RUN_WATER_ALLOCATION', 'departments', 'global', '{"reservePreserved":true}'::jsonb);
