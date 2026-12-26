export type ThreatLevel = 'Low' | 'Moderate' | 'High' | 'Critical';
export type UserRole = 'commander' | 'analyst' | 'security_officer' | 'engineer' | 'viewer';
export type AlertSeverity = 'info' | 'warning' | 'high' | 'critical';
export type AlertCategory =
  | 'environmental'
  | 'sandworm'
  | 'resource'
  | 'security'
  | 'navigation'
  | 'simulation';
export type TransactionStatus = 'verified' | 'flagged' | 'under_review' | 'blocked';
export type ResourceType = 'water' | 'spice';
export type SiteType = 'settlement' | 'mining' | 'water' | 'safe_zone' | 'outpost';
export type DangerZoneType = 'sandworm' | 'sandstorm' | 'radiation' | 'sinkhole';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  callsign: string;
  role: UserRole;
  department: string;
  clearanceLevel: number;
  isActive: boolean;
  lastLoginAt: string;
}

export interface SensorInput {
  groundVibration: number;
  windSpeed: number;
  temperature: number;
  atmosphericPressure: number;
  sandstormIntensity: number;
  previousWormActivity: number;
}

export interface ThreatFactor {
  name: string;
  value: number;
  unit: string;
  weight: number;
  normalized: number;
  contribution: number;
  status: ThreatLevel;
  explanation: string;
}

export interface ThreatPredictionResult {
  score: number;
  level: ThreatLevel;
  factors: ThreatFactor[];
  interactionPenalty: number;
  interactionNote: string | null;
  recommendations: string[];
  isSimulated: true;
  calculatedAt: string;
}

export interface SensorHistoryEntry extends SensorInput {
  id: string;
  timestamp: string;
  threatScore: number;
  threatLevel: ThreatLevel;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  demand: number;
  currentAllocation: number;
  priority: number;
  essential: boolean;
  waterTransferLimit: number;
}

export interface DepartmentAllocationResult {
  id: string;
  name: string;
  code: string;
  priority: number;
  essential: boolean;
  demand: number;
  beforeAllocation: number;
  afterAllocation: number;
  unmetDemand: number;
  fulfillmentPercent: number;
  delta: number;
  status: 'fully_met' | 'partially_met' | 'deferred';
}

export interface AllocationSummary {
  totalAvailableWater: number;
  emergencyReserve: number;
  usableWater: number;
  totalDemand: number;
  totalAllocated: number;
  totalUnmetDemand: number;
  remainingWater: number;
  reservePreserved: boolean;
  reserveDeficit: number;
  essentialFulfillmentPercent: number;
  overallFulfillmentPercent: number;
  departments: DepartmentAllocationResult[];
  recommendations: string[];
}

export interface SpiceEfficiencyInput {
  siteId?: string;
  siteName?: string;
  productionKg: number;
  waterConsumptionL: number;
  operatingCost: number;
  environmentalRisk: number;
  spicePricePerKg?: number;
}

export interface SpiceEfficiencyResult {
  siteId?: string;
  siteName?: string;
  productionKg: number;
  waterConsumptionL: number;
  operatingCost: number;
  environmentalRisk: number;
  revenue: number;
  netProfit: number;
  costPerKg: number;
  spicePerThousandLiters: number;
  roiPercent: number;
  efficiencyScore: number;
  grade: 'Optimal' | 'Strong' | 'Marginal' | 'Hazardous';
  recommendation: string;
}

export interface MiningSite {
  id: string;
  name: string;
  sector: string;
  siteType: SiteType;
  row: number;
  col: number;
  status: 'active' | 'caution' | 'suspended' | 'evacuated';
  spiceOutputKg: number;
  waterUsageL: number;
  operatingCost: number;
  environmentalRisk: number;
  activeHarvesters: number;
  crewCount: number;
}

export interface ResourceInventory {
  totalWaterLiters: number;
  emergencyReserveLiters: number;
  dailyWaterConsumption: number;
  spiceInventoryKg: number;
  dailySpiceProduction: number;
  activeMiningOps: number;
  spicePricePerKg: number;
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface GridNode {
  id: string;
  row: number;
  col: number;
  terrain: 'open_sand' | 'rock_shelf' | 'dune_ridge' | 'drum_sand' | 'shield_wall';
  movementCost: number;
  dangerScore: number;
  blocked: boolean;
  label?: string;
  siteType?: SiteType;
}

export interface DangerZone {
  id: string;
  name: string;
  type: DangerZoneType;
  centerRow: number;
  centerCol: number;
  radius: number;
  severity: number;
  active: boolean;
  createdAt: string;
}

export interface RouteResult {
  algorithm: 'dijkstra' | 'astar';
  found: boolean;
  path: GridCoord[];
  totalDistance: number;
  totalCost: number;
  estimatedTimeMinutes: number;
  riskScore: number;
  averageDanger: number;
  nodesExplored: number;
  warnings: string[];
}

export interface TransactionRecord {
  id: string;
  sender: string;
  receiver: string;
  resourceType: ResourceType;
  quantity: number;
  timestamp: string;
  status: TransactionStatus;
  riskScore: number;
  riskLevel: ThreatLevel;
  flaggedReasons: string[];
  recommendedAction: 'Auto-Approve' | 'Manual Review' | 'Freeze & Escalate';
  departmentId?: string;
  notes?: string;
}

export interface AlertRecord {
  id: string;
  title: string;
  message: string;
  category: AlertCategory;
  severity: AlertSeverity;
  source: string;
  acknowledged: boolean;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

export interface SimulationParams {
  waterAvailability: number;
  groundVibration: number;
  windSpeed: number;
  temperature: number;
  sandwormActivity: number;
  sandstormIntensity: number;
  spiceExtractionDemand: number;
}

export interface SimulationEvent {
  id: string;
  timestamp: string;
  phase: 'Detection' | 'Analysis' | 'Response' | 'Mitigation' | 'Assessment';
  severity: AlertSeverity;
  message: string;
}

export interface SimulationRunResult {
  id: string;
  scenarioName: string;
  params: SimulationParams;
  initialThreatScore: number;
  finalThreatScore: number;
  threatLevel: ThreatLevel;
  waterShortageLiters: number;
  reservePreserved: boolean;
  suspiciousTransactionsCount: number;
  evacuationRecommended: boolean;
  survivalIndex: number;
  events: SimulationEvent[];
  finalSummary: string;
  recommendations: string[];
  createdAt: string;
}

export interface TimeSeriesPoint {
  time: string;
  waterConsumption: number;
  waterReserve: number;
  spiceProduction: number;
  threatScore: number;
}

export interface DashboardPayload {
  storageMode: 'supabase' | 'memory';
  isSimulated: boolean;
  inventory: ResourceInventory;
  sensors: SensorInput;
  threat: ThreatPredictionResult;
  sensorHistory: SensorHistoryEntry[];
  timeSeries: TimeSeriesPoint[];
  sites: MiningSite[];
  departments: Department[];
  allocation: AllocationSummary;
  efficiencies: SpiceEfficiencyResult[];
  dangerZones: DangerZone[];
  grid: GridNode[];
  transactions: TransactionRecord[];
  alerts: AlertRecord[];
  auditLogs: AuditLog[];
  simulationRuns: SimulationRunResult[];
  securityStatus: string;
  activeAlertsCount: number;
  flaggedTransactionsCount: number;
}
