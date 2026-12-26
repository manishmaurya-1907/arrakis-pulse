import {
  AlertRecord,
  AllocationSummary,
  DangerZone,
  DangerZoneType,
  DashboardPayload,
  Department,
  GridCoord,
  GridNode,
  RouteResult,
  SensorInput,
  SimulationParams,
  SimulationRunResult,
  SpiceEfficiencyInput,
  SpiceEfficiencyResult,
  ThreatPredictionResult,
  TransactionRecord,
  TransactionStatus,
  UserProfile,
  UserRole,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || '/api';

const getToken = () => localStorage.getItem('arrakis_token');

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string; storageMode: string }>('/health'),

  login: (email: string, password: string) =>
    request<{ token: string; user: UserProfile; mode: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getDashboard: () => request<DashboardPayload>('/dashboard'),

  updateEnvironmental: (sensors: Partial<SensorInput>) =>
    request<{ sensors: SensorInput; threat: ThreatPredictionResult; history: DashboardPayload['sensorHistory'] }>(
      '/environmental/update',
      { method: 'POST', body: JSON.stringify(sensors) }
    ),

  allocateWater: (payload: {
    totalAvailableWater: number;
    emergencyReserve: number;
    departments: Department[];
    persist?: boolean;
  }) =>
    request<{ allocation: AllocationSummary }>('/resources/allocate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  computeEfficiency: (payload: SpiceEfficiencyInput) =>
    request<{ efficiency: SpiceEfficiencyResult }>('/resources/efficiency', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  calculateRoute: (start: GridCoord, end: GridCoord, algorithm: 'dijkstra' | 'astar', riskWeight = 0.08) =>
    request<{ route: RouteResult; grid: GridNode[] }>('/navigation/route', {
      method: 'POST',
      body: JSON.stringify({ start, end, algorithm, riskWeight }),
    }),

  compareRoutes: (start: GridCoord, end: GridCoord, riskWeight = 0.08) =>
    request<{ dijkstra: RouteResult; astar: RouteResult; grid: GridNode[] }>('/navigation/compare', {
      method: 'POST',
      body: JSON.stringify({ start, end, riskWeight }),
    }),

  addDangerZone: (zone: {
    name: string;
    type: DangerZoneType;
    centerRow: number;
    centerCol: number;
    radius: number;
    severity: number;
  }) =>
    request<{ zone: DangerZone; dangerZones: DangerZone[]; grid: GridNode[] }>(
      '/navigation/danger-zones',
      { method: 'POST', body: JSON.stringify(zone) }
    ),

  deleteDangerZone: (id: string) =>
    request<{ dangerZones: DangerZone[]; grid: GridNode[] }>(`/navigation/danger-zones/${id}`, {
      method: 'DELETE',
    }),

  createTransaction: (payload: {
    sender: string;
    receiver: string;
    resourceType: 'water' | 'spice';
    quantity: number;
    notes?: string;
  }) =>
    request<{ transaction: TransactionRecord }>('/security/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  simulateSuspicious: () =>
    request<{ transaction: TransactionRecord }>('/security/simulate-suspicious', {
      method: 'POST',
    }),

  updateTransactionStatus: (id: string, status: TransactionStatus) =>
    request<{ transaction: TransactionRecord }>(`/security/transactions/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  runSimulation: (scenarioName: string, params: SimulationParams) =>
    request<{ result: SimulationRunResult }>('/simulation/run', {
      method: 'POST',
      body: JSON.stringify({ scenarioName, params }),
    }),

  triggerDisaster: (type: 'sandworm_attack' | 'sandstorm' | 'water_crisis' | 'resource_sabotage') =>
    request<{ result: SimulationRunResult }>('/simulation/trigger', {
      method: 'POST',
      body: JSON.stringify({ type }),
    }),

  resetSimulation: () =>
    request<{ ok: boolean }>('/simulation/reset', { method: 'POST' }),

  acknowledgeAlert: (id: string) =>
    request<{ alert: AlertRecord }>(`/alerts/${id}/acknowledge`, { method: 'PATCH' }),

  acknowledgeAllAlerts: () =>
    request<{ alerts: AlertRecord[] }>('/alerts/acknowledge-all', { method: 'POST' }),

  getUsers: () => request<{ users: UserProfile[] }>('/users'),

  updateUserRole: (id: string, payload: { role?: UserRole; isActive?: boolean }) =>
    request<{ user: UserProfile }>(`/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getReportSummary: () => request<Record<string, unknown>>('/reports/summary'),
};
