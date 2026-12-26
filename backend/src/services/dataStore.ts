import crypto from 'crypto';
import {
  AlertRecord,
  AuditLog,
  DangerZone,
  Department,
  MiningSite,
  ResourceInventory,
  SensorHistoryEntry,
  SensorInput,
  SimulationRunResult,
  TimeSeriesPoint,
  TransactionRecord,
  UserProfile,
} from '../types';
import { predictThreat } from '../algorithms/threatPrediction';
import { analyzeTransaction, TransactionInput } from '../algorithms/fraudDetection';
import { buildDesertGrid } from '../algorithms/pathfinding';
import { getSupabaseClient } from '../config/supabase';
import { logger } from '../utils/logger';

export interface DemoAccount extends UserProfile {
  password: string;
}

const makeId = (prefix: string) =>
  `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

function createInitialUsers(): DemoAccount[] {
  return [
    {
      id: 'usr-paul',
      email: 'paul@arrakis.pulse',
      password: 'muaddib2026',
      fullName: 'Paul Atreides',
      callsign: 'MUAD-DIB',
      role: 'commander',
      department: 'Command Citadel',
      clearanceLevel: 5,
      isActive: true,
      lastLoginAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    },
    {
      id: 'usr-gurney',
      email: 'gurney@arrakis.pulse',
      password: 'caladan2026',
      fullName: 'Gurney Halleck',
      callsign: 'WARMASTER',
      role: 'security_officer',
      department: 'Shield Wall Defense',
      clearanceLevel: 4,
      isActive: true,
      lastLoginAt: new Date(Date.now() - 38 * 60 * 1000).toISOString(),
    },
    {
      id: 'usr-chani',
      email: 'chani@arrakis.pulse',
      password: 'sietch2026',
      fullName: 'Chani Kynes',
      callsign: 'SAYYADINA',
      role: 'analyst',
      department: 'Ecological Intelligence',
      clearanceLevel: 4,
      isActive: true,
      lastLoginAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'usr-stilgar',
      email: 'stilgar@arrakis.pulse',
      password: 'tabr2026',
      fullName: 'Stilgar Ben Fifrawi',
      callsign: 'NAIB-01',
      role: 'engineer',
      department: 'Reclamation & Windtraps',
      clearanceLevel: 4,
      isActive: true,
      lastLoginAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'usr-duncan',
      email: 'duncan@arrakis.pulse',
      password: 'idaho2026',
      fullName: 'Duncan Idaho',
      callsign: 'SWORDMASTER',
      role: 'viewer',
      department: 'Field Reconnaissance',
      clearanceLevel: 3,
      isActive: true,
      lastLoginAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

function createInitialSites(): MiningSite[] {
  return [
    { id: 'site-sietch-tabr', name: 'Sietch Tabr Citadel', sector: 'North-West Shield', siteType: 'settlement', row: 1, col: 1, status: 'active', spiceOutputKg: 0, waterUsageL: 18500, operatingCost: 4200, environmentalRisk: 12, activeHarvesters: 0, crewCount: 620 },
    { id: 'site-arrakeen', name: 'Arrakeen Command Hub', sector: 'Northern Basin', siteType: 'settlement', row: 2, col: 9, status: 'active', spiceOutputKg: 0, waterUsageL: 21000, operatingCost: 6800, environmentalRisk: 18, activeHarvesters: 0, crewCount: 840 },
    { id: 'site-windtrap-alpha', name: 'Windtrap Array Alpha', sector: 'Shield Wall Ridge', siteType: 'water', row: 0, col: 5, status: 'active', spiceOutputKg: 0, waterUsageL: 0, operatingCost: 3100, environmentalRisk: 14, activeHarvesters: 0, crewCount: 48 },
    { id: 'site-dew-cistern', name: 'Deep Cistern Reservoir', sector: 'Imperial Basin', siteType: 'water', row: 4, col: 2, status: 'active', spiceOutputKg: 0, waterUsageL: 0, operatingCost: 2400, environmentalRisk: 19, activeHarvesters: 0, crewCount: 35 },
    { id: 'site-safe-rock', name: 'Tsimpo Safe Shelf', sector: 'Central Rock Outcrop', siteType: 'safe_zone', row: 5, col: 6, status: 'active', spiceOutputKg: 0, waterUsageL: 1200, operatingCost: 900, environmentalRisk: 8, activeHarvesters: 0, crewCount: 24 },
    { id: 'site-habbanya', name: 'Habbanya Erg Field', sector: 'South-East Flats', siteType: 'mining', row: 9, col: 9, status: 'active', spiceOutputKg: 420, waterUsageL: 9800, operatingCost: 14500, environmentalRisk: 56, activeHarvesters: 3, crewCount: 96 },
    { id: 'site-bight-seven', name: 'Bight Seven Vein', sector: 'Southern Dunes', siteType: 'mining', row: 10, col: 4, status: 'caution', spiceOutputKg: 365, waterUsageL: 8600, operatingCost: 13200, environmentalRisk: 68, activeHarvesters: 2, crewCount: 74 },
    { id: 'site-carthag-pit', name: 'Carthag East Basin', sector: 'East Drift', siteType: 'mining', row: 6, col: 10, status: 'active', spiceOutputKg: 310, waterUsageL: 7400, operatingCost: 11800, environmentalRisk: 44, activeHarvesters: 2, crewCount: 62 },
    { id: 'site-red-chasm', name: 'Red Chasm Harvester', sector: 'West Sinkhole', siteType: 'mining', row: 8, col: 1, status: 'caution', spiceOutputKg: 245, waterUsageL: 6900, operatingCost: 10400, environmentalRisk: 71, activeHarvesters: 1, crewCount: 44 },
    { id: 'site-shelter-south', name: 'Sietch Umbu Refuge', sector: 'South Ridge', siteType: 'safe_zone', row: 11, col: 10, status: 'active', spiceOutputKg: 0, waterUsageL: 1600, operatingCost: 1100, environmentalRisk: 15, activeHarvesters: 0, crewCount: 40 },
  ];
}

function createInitialDepartments(): Department[] {
  return [
    { id: 'dept-life-support', name: 'Sietch Life Support', code: 'LIFE', demand: 32000, currentAllocation: 28000, priority: 5, essential: true, waterTransferLimit: 40000 },
    { id: 'dept-medical', name: 'Cryo-Medical Bay', code: 'MED', demand: 12000, currentAllocation: 9500, priority: 5, essential: true, waterTransferLimit: 16000 },
    { id: 'dept-water-rec', name: 'Reclamation & Windtraps', code: 'WREC', demand: 9000, currentAllocation: 8200, priority: 4, essential: true, waterTransferLimit: 12000 },
    { id: 'dept-defense', name: 'Shield Wall Defense', code: 'DEF', demand: 14000, currentAllocation: 13500, priority: 4, essential: true, waterTransferLimit: 18000 },
    { id: 'dept-mining', name: 'Spice Extraction Ops', code: 'MINE', demand: 26000, currentAllocation: 29000, priority: 3, essential: false, waterTransferLimit: 30000 },
    { id: 'dept-agri', name: 'Hydroponic Date Palms', code: 'AGRI', demand: 15000, currentAllocation: 14000, priority: 2, essential: false, waterTransferLimit: 16000 },
    { id: 'dept-ornithopter', name: 'Ornithopter Hangar', code: 'AERO', demand: 8000, currentAllocation: 9500, priority: 1, essential: false, waterTransferLimit: 10000 },
  ];
}

function createInitialDangerZones(): DangerZone[] {
  return [
    { id: 'dz-worm-alpha', name: 'Shai-Hulud Alpha Signature', type: 'sandworm', centerRow: 7, centerCol: 5, radius: 1.8, severity: 86, active: true, createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString() },
    { id: 'dz-coriolis-west', name: 'Coriolis Squall Cell', type: 'sandstorm', centerRow: 3, centerCol: 7, radius: 1.6, severity: 62, active: true, createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString() },
    { id: 'dz-sinkhole-south', name: 'Unstable Drum-Sand Pit', type: 'sinkhole', centerRow: 9, centerCol: 2, radius: 1.2, severity: 74, active: true, createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString() },
  ];
}

function createInitialTransactions(): TransactionRecord[] {
  const now = Date.now();
  return [
    { id: 'TX-9001', sender: 'Windtrap Array Alpha', receiver: 'Sietch Life Support', resourceType: 'water', quantity: 8400, timestamp: new Date(now - 5 * 3600 * 1000).toISOString(), status: 'verified', riskScore: 8, riskLevel: 'Low', flaggedReasons: [], recommendedAction: 'Auto-Approve', departmentId: 'dept-life-support', notes: 'Routine dawn cistern transfer' },
    { id: 'TX-9002', sender: 'Habbanya Erg Field', receiver: 'Arrakeen Command Hub', resourceType: 'spice', quantity: 410, timestamp: new Date(now - 4 * 3600 * 1000).toISOString(), status: 'verified', riskScore: 12, riskLevel: 'Low', flaggedReasons: [], recommendedAction: 'Auto-Approve', departmentId: 'dept-mining', notes: 'Scheduled melange airlift batch #44' },
    { id: 'TX-9003', sender: 'Deep Cistern Reservoir', receiver: 'Cryo-Medical Bay', resourceType: 'water', quantity: 3200, timestamp: new Date(now - 3 * 3600 * 1000).toISOString(), status: 'verified', riskScore: 5, riskLevel: 'Low', flaggedReasons: [], recommendedAction: 'Auto-Approve', departmentId: 'dept-medical', notes: 'Standard surgical & trauma supply' },
    { id: 'TX-9004', sender: 'Carthag East Basin', receiver: 'Arrakeen Command Hub', resourceType: 'spice', quantity: 295, timestamp: new Date(now - 2 * 3600 * 1000).toISOString(), status: 'verified', riskScore: 10, riskLevel: 'Low', flaggedReasons: [], recommendedAction: 'Auto-Approve', departmentId: 'dept-mining', notes: 'Evening refinery delivery' },
    { id: 'TX-9005', sender: 'Deep Cistern Reservoir', receiver: 'Shadow Vault 09', resourceType: 'water', quantity: 22500, timestamp: new Date(now - 45 * 60 * 1000).toISOString(), status: 'flagged', riskScore: 96, riskLevel: 'Critical', flaggedReasons: ['Unknown account not found in authorized Guild ledger: receiver "Shadow Vault 09".', 'Unusually large water transfer (22,500 exceeds baseline 12,000).', 'Unusual direct withdrawal from protected reserve source "Deep Cistern Reservoir".', 'Transaction exceeds configured water safety ceiling (18,000).'], recommendedAction: 'Freeze & Escalate', departmentId: 'dept-water-rec', notes: 'Intercepted by anomaly monitor' },
    { id: 'TX-9006', sender: 'Bight Seven Vein', receiver: 'Arrakeen Command Hub', resourceType: 'spice', quantity: 1120, timestamp: new Date(now - 18 * 60 * 1000).toISOString(), status: 'under_review', riskScore: 31, riskLevel: 'Moderate', flaggedReasons: ['Unusually large spice transfer (1,120 exceeds baseline 750).'], recommendedAction: 'Manual Review', departmentId: 'dept-mining', notes: 'Awaiting guild assay verification' },
  ];
}

function createInitialAlerts(): AlertRecord[] {
  const now = Date.now();
  return [
    { id: 'ALT-1001', title: 'Seismic Pattern Near Bight Seven', message: 'Harmonic vibration spiked near southern dune ridge. Possible worm migration corridor.', category: 'sandworm', severity: 'high', source: 'Seismic Array S-04', acknowledged: false, createdAt: new Date(now - 52 * 60 * 1000).toISOString(), metadata: { sector: 'Southern Dunes', score: 68 } },
    { id: 'ALT-1002', title: 'Unauthorized Reserve Withdrawal Flagged', message: 'TX-9005 attempted 22,500 L withdrawal to unregistered account Shadow Vault 09.', category: 'security', severity: 'critical', source: 'Fraud Detection Engine', acknowledged: false, createdAt: new Date(now - 44 * 60 * 1000).toISOString(), metadata: { txId: 'TX-9005', riskScore: 96 } },
    { id: 'ALT-1003', title: 'Coriolis Gust Front Tracking East', message: 'Wind velocity projected at 63 km/h across Grid Sector (3,7). Reroute ground crawlers.', category: 'environmental', severity: 'warning', source: 'Atmos Tower North', acknowledged: false, createdAt: new Date(now - 29 * 60 * 1000).toISOString(), metadata: { windSpeed: 63 } },
    { id: 'ALT-1004', title: 'Water Allocation Rebalanced', message: 'Greedy allocator preserved 33,000 L emergency reserve while meeting 100% essential demand.', category: 'resource', severity: 'info', source: 'Resource Optimizer', acknowledged: true, createdAt: new Date(now - 15 * 60 * 1000).toISOString(), metadata: { reserve: 33000 } },
  ];
}

function createInitialSensorHistory(): SensorHistoryEntry[] {
  const now = Date.now();
  const base: Array<SensorInput & { offsetHours: number }> = [
    { offsetHours: 6, groundVibration: 24, windSpeed: 30, temperature: 39, atmosphericPressure: 101.6, sandstormIntensity: 18, previousWormActivity: 18 },
    { offsetHours: 5, groundVibration: 34, windSpeed: 39, temperature: 42, atmosphericPressure: 100.8, sandstormIntensity: 26, previousWormActivity: 25 },
    { offsetHours: 4, groundVibration: 46, windSpeed: 48, temperature: 45, atmosphericPressure: 99.7, sandstormIntensity: 34, previousWormActivity: 36 },
    { offsetHours: 3, groundVibration: 58, windSpeed: 61, temperature: 47, atmosphericPressure: 98.5, sandstormIntensity: 48, previousWormActivity: 48 },
    { offsetHours: 2, groundVibration: 69, windSpeed: 74, temperature: 49, atmosphericPressure: 97.6, sandstormIntensity: 56, previousWormActivity: 62 },
    { offsetHours: 1, groundVibration: 51, windSpeed: 54, temperature: 45, atmosphericPressure: 99.2, sandstormIntensity: 39, previousWormActivity: 45 },
    { offsetHours: 0, groundVibration: 42, windSpeed: 44, temperature: 43, atmosphericPressure: 100.1, sandstormIntensity: 32, previousWormActivity: 38 },
  ];

  return base.map((entry, idx) => {
    const prediction = predictThreat(entry);
    return {
      id: `sr-${idx + 1}`,
      timestamp: new Date(now - entry.offsetHours * 3600 * 1000).toISOString(),
      groundVibration: entry.groundVibration,
      windSpeed: entry.windSpeed,
      temperature: entry.temperature,
      atmosphericPressure: entry.atmosphericPressure,
      sandstormIntensity: entry.sandstormIntensity,
      previousWormActivity: entry.previousWormActivity,
      threatScore: prediction.score,
      threatLevel: prediction.level,
    };
  });
}

function createInitialTimeSeries(): TimeSeriesPoint[] {
  return [
    { time: '00:00', waterConsumption: 12200, waterReserve: 141200, spiceProduction: 165, threatScore: 24 },
    { time: '04:00', waterConsumption: 14800, waterReserve: 139800, spiceProduction: 210, threatScore: 31 },
    { time: '08:00', waterConsumption: 19400, waterReserve: 137500, spiceProduction: 295, threatScore: 44 },
    { time: '12:00', waterConsumption: 22100, waterReserve: 134900, spiceProduction: 340, threatScore: 63 },
    { time: '16:00', waterConsumption: 18600, waterReserve: 136200, spiceProduction: 225, threatScore: 49 },
    { time: '20:00', waterConsumption: 17900, waterReserve: 138000, spiceProduction: 205, threatScore: 42 },
  ];
}

class ArrakisDataStore {
  users: DemoAccount[] = createInitialUsers();
  sites: MiningSite[] = createInitialSites();
  departments: Department[] = createInitialDepartments();
  inventory: ResourceInventory = {
    totalWaterLiters: 138000,
    emergencyReserveLiters: 33000,
    dailyWaterConsumption: 105000,
    spiceInventoryKg: 14820,
    dailySpiceProduction: 1340,
    activeMiningOps: 8,
    spicePricePerKg: 620,
  };
  sensors: SensorInput = {
    groundVibration: 42,
    windSpeed: 44,
    temperature: 43,
    atmosphericPressure: 100.1,
    sandstormIntensity: 32,
    previousWormActivity: 38,
  };
  sensorHistory: SensorHistoryEntry[] = createInitialSensorHistory();
  timeSeries: TimeSeriesPoint[] = createInitialTimeSeries();
  dangerZones: DangerZone[] = createInitialDangerZones();
  transactions: TransactionRecord[] = createInitialTransactions();
  alerts: AlertRecord[] = createInitialAlerts();
  auditLogs: AuditLog[] = [
    { id: 'AUD-1', actor: 'SYSTEM', action: 'INITIALIZE_TELEMETRY', entityType: 'sensor_readings', entityId: 'bootstrap', details: 'Simulated Arrakis sensor matrix online.', createdAt: new Date(Date.now() - 3600 * 1000).toISOString() },
    { id: 'AUD-2', actor: 'FRAUD_ENGINE', action: 'FLAG_TRANSACTION', entityType: 'transactions', entityId: 'TX-9005', details: 'Risk 96/100: Unknown receiver Shadow Vault 09 & reserve breach.', createdAt: new Date(Date.now() - 44 * 60 * 1000).toISOString() },
    { id: 'AUD-3', actor: 'OPTIMIZER', action: 'RUN_WATER_ALLOCATION', entityType: 'departments', entityId: 'global', details: 'Greedy optimizer protected 33,000 L emergency reserve.', createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  ];
  simulationRuns: SimulationRunResult[] = [];

  reset() {
    this.sites = createInitialSites();
    this.departments = createInitialDepartments();
    this.inventory = {
      totalWaterLiters: 138000,
      emergencyReserveLiters: 33000,
      dailyWaterConsumption: 105000,
      spiceInventoryKg: 14820,
      dailySpiceProduction: 1340,
      activeMiningOps: 8,
      spicePricePerKg: 620,
    };
    this.sensors = {
      groundVibration: 42,
      windSpeed: 44,
      temperature: 43,
      atmosphericPressure: 100.1,
      sandstormIntensity: 32,
      previousWormActivity: 38,
    };
    this.sensorHistory = createInitialSensorHistory();
    this.timeSeries = createInitialTimeSeries();
    this.dangerZones = createInitialDangerZones();
    this.transactions = createInitialTransactions();
    this.alerts = createInitialAlerts();
    this.addAudit('COMMAND', 'SIMULATION_RESET', 'system', 'global', 'All Arrakis systems restored to baseline telemetry.');
  }

  getGrid() {
    return buildDesertGrid(this.sites, this.dangerZones);
  }

  getStorageMode(): 'supabase' | 'memory' {
    return getSupabaseClient() ? 'supabase' : 'memory';
  }

  addAlert(alert: Omit<AlertRecord, 'id' | 'createdAt' | 'acknowledged'>): AlertRecord {
    const record: AlertRecord = {
      ...alert,
      id: makeId('ALT'),
      acknowledged: false,
      createdAt: new Date().toISOString(),
    };
    this.alerts.unshift(record);
    if (this.alerts.length > 50) this.alerts.pop();
    return record;
  }

  addAudit(actor: string, action: string, entityType: string, entityId: string, details: string): AuditLog {
    const record: AuditLog = {
      id: makeId('AUD'),
      actor,
      action,
      entityType,
      entityId,
      details,
      createdAt: new Date().toISOString(),
    };
    this.auditLogs.unshift(record);
    if (this.auditLogs.length > 100) this.auditLogs.pop();
    return record;
  }

  updateSensors(next: Partial<SensorInput>, actor = 'OPERATOR'): ReturnType<typeof predictThreat> {
    this.sensors = {
      groundVibration: next.groundVibration ?? this.sensors.groundVibration,
      windSpeed: next.windSpeed ?? this.sensors.windSpeed,
      temperature: next.temperature ?? this.sensors.temperature,
      atmosphericPressure: next.atmosphericPressure ?? this.sensors.atmosphericPressure,
      sandstormIntensity: next.sandstormIntensity ?? this.sensors.sandstormIntensity,
      previousWormActivity: next.previousWormActivity ?? this.sensors.previousWormActivity,
    };
    const prediction = predictThreat(this.sensors);
    const entry: SensorHistoryEntry = {
      id: makeId('SR'),
      timestamp: new Date().toISOString(),
      ...this.sensors,
      threatScore: prediction.score,
      threatLevel: prediction.level,
    };
    this.sensorHistory.push(entry);
    if (this.sensorHistory.length > 24) this.sensorHistory.shift();

    this.timeSeries.push({
      time: new Date().toTimeString().slice(0, 5),
      waterConsumption: Math.round(this.inventory.dailyWaterConsumption / 6),
      waterReserve: this.inventory.totalWaterLiters,
      spiceProduction: Math.round(this.inventory.dailySpiceProduction / 6),
      threatScore: prediction.score,
    });
    if (this.timeSeries.length > 12) this.timeSeries.shift();

    // Update Supabase asynchronously if configured (non-blocking)
    const sb = getSupabaseClient();
    if (sb) {
      Promise.resolve(sb.from('sensor_readings').insert({
        ground_vibration: this.sensors.groundVibration,
        wind_speed: this.sensors.windSpeed,
        temperature: this.sensors.temperature,
        atmospheric_pressure: this.sensors.atmosphericPressure,
        sandstorm_intensity: this.sensors.sandstormIntensity,
        previous_worm_activity: this.sensors.previousWormActivity,
        threat_score: prediction.score,
        threat_level: prediction.level,
        recommendations: prediction.recommendations,
        is_simulated: true,
      })).catch((err: unknown) => logger.warn('Supabase sync skipped', err));
    }

    if (prediction.level === 'Critical') {
      this.addAlert({
        title: `CRITICAL Threat Index (${prediction.score}/100)`,
        message: prediction.recommendations[0] || 'Immediate evacuation advised.',
        category: 'sandworm',
        severity: 'critical',
        source: 'Threat Prediction Engine',
        metadata: { score: prediction.score },
      });
    } else if (prediction.level === 'High') {
      this.addAlert({
        title: `High Environmental Threat (${prediction.score}/100)`,
        message: prediction.recommendations[0] || 'Suspend exposed desert convoys.',
        category: 'environmental',
        severity: 'high',
        source: 'Threat Prediction Engine',
        metadata: { score: prediction.score },
      });
    }

    this.addAudit(actor, 'UPDATE_SENSORS', 'sensor_readings', entry.id, `Threat score recalculated to ${prediction.score} (${prediction.level}).`);
    return prediction;
  }

  recordTransaction(input: TransactionInput, actor = 'OPERATOR'): TransactionRecord {
    const analysis = analyzeTransaction(input, this.transactions);
    const record: TransactionRecord = {
      id: makeId('TX'),
      sender: input.sender,
      receiver: input.receiver,
      resourceType: input.resourceType,
      quantity: input.quantity,
      timestamp: input.timestamp || new Date().toISOString(),
      status: analysis.status,
      riskScore: analysis.riskScore,
      riskLevel: analysis.riskLevel,
      flaggedReasons: analysis.flaggedReasons,
      recommendedAction: analysis.recommendedAction,
      departmentId: input.departmentId,
      notes: input.notes,
    };
    this.transactions.unshift(record);

    if (record.status === 'flagged') {
      this.addAlert({
        title: `Sabotage / Fraud Flagged: ${record.id}`,
        message: `${record.sender} → ${record.receiver} (${record.quantity.toLocaleString()} ${record.resourceType === 'water' ? 'L' : 'kg'}). Risk ${record.riskScore}/100.`,
        category: 'security',
        severity: 'critical',
        source: 'Fraud Detection Engine',
        metadata: { txId: record.id, riskScore: record.riskScore },
      });
    } else if (record.status === 'under_review') {
      this.addAlert({
        title: `Transaction Requires Review: ${record.id}`,
        message: `Risk ${record.riskScore}/100 for ${record.resourceType} transfer.`,
        category: 'security',
        severity: 'warning',
        source: 'Fraud Detection Engine',
        metadata: { txId: record.id, riskScore: record.riskScore },
      });
    }

    this.addAudit(
      actor,
      record.status === 'flagged' ? 'FLAG_TRANSACTION' : 'RECORD_TRANSACTION',
      'transactions',
      record.id,
      `Risk ${record.riskScore}/100 (${record.riskLevel}) - ${record.flaggedReasons.length} rules triggered.`
    );
    return record;
  }

  addDangerZone(zone: Omit<DangerZone, 'id' | 'createdAt' | 'active'>): DangerZone {
    const dz: DangerZone = {
      ...zone,
      id: makeId('DZ'),
      active: true,
      createdAt: new Date().toISOString(),
    };
    this.dangerZones.unshift(dz);
    this.addAudit('OPERATOR', 'ADD_DANGER_ZONE', 'danger_zones', dz.id, `Added ${dz.type} zone "${dz.name}" at (${dz.centerRow},${dz.centerCol}).`);
    return dz;
  }

  removeDangerZone(id: string): boolean {
    const idx = this.dangerZones.findIndex((z) => z.id === id);
    if (idx === -1) return false;
    const [removed] = this.dangerZones.splice(idx, 1);
    this.addAudit('OPERATOR', 'REMOVE_DANGER_ZONE', 'danger_zones', id, `Cleared zone "${removed.name}".`);
    return true;
  }
}

export const store = new ArrakisDataStore();
