import React, { createContext, useCallback, useEffect, useState } from 'react';
import {
  DangerZoneType,
  DashboardPayload,
  Department,
  SensorInput,
  SimulationParams,
  SimulationRunResult,
  TransactionStatus,
  UserProfile,
} from '../types';
import { api } from '../services/api';

interface ArrakisContextValue {
  user: UserProfile | null;
  data: DashboardPayload | null;
  loading: boolean;
  error: string | null;
  lastSimulation: SimulationRunResult | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  updateSensors: (next: Partial<SensorInput>) => Promise<void>;
  applyAllocation: (total: number, reserve: number, departments: Department[]) => Promise<void>;
  addDangerZone: (zone: {
    name: string;
    type: DangerZoneType;
    centerRow: number;
    centerCol: number;
    radius: number;
    severity: number;
  }) => Promise<void>;
  removeDangerZone: (id: string) => Promise<void>;
  createTransaction: (tx: {
    sender: string;
    receiver: string;
    resourceType: 'water' | 'spice';
    quantity: number;
    notes?: string;
  }) => Promise<void>;
  triggerSuspiciousTx: () => Promise<void>;
  setTxStatus: (id: string, status: TransactionStatus) => Promise<void>;
  runSimulation: (name: string, params: SimulationParams) => Promise<SimulationRunResult>;
  triggerDisaster: (
    type: 'sandworm_attack' | 'sandstorm' | 'water_crisis' | 'resource_sabotage'
  ) => Promise<SimulationRunResult>;
  resetSimulation: () => Promise<void>;
  acknowledgeAlert: (id: string) => Promise<void>;
  acknowledgeAllAlerts: () => Promise<void>;
}

export const ArrakisContext = createContext<ArrakisContextValue | null>(null);

const USER_STORAGE_KEY = 'arrakis_user';

export const ArrakisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as UserProfile) : null;
    } catch {
      return null;
    }
  });
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSimulation, setLastSimulation] = useState<SimulationRunResult | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const payload = await api.getDashboard();
      setData(payload);
      if (payload.simulationRuns.length > 0) {
        setLastSimulation(payload.simulationRuns[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Arrakis Pulse backend API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('arrakis_token', res.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    setUser(res.user);
    await refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    localStorage.removeItem('arrakis_token');
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  }, []);

  const updateSensors = useCallback(async (next: Partial<SensorInput>) => {
    await api.updateEnvironmental(next);
    await refresh();
  }, [refresh]);

  const applyAllocation = useCallback(
    async (total: number, reserve: number, departments: Department[]) => {
      await api.allocateWater({
        totalAvailableWater: total,
        emergencyReserve: reserve,
        departments,
        persist: true,
      });
      await refresh();
    },
    [refresh]
  );

  const addDangerZone = useCallback(
    async (zone: {
      name: string;
      type: DangerZoneType;
      centerRow: number;
      centerCol: number;
      radius: number;
      severity: number;
    }) => {
      await api.addDangerZone(zone);
      await refresh();
    },
    [refresh]
  );

  const removeDangerZone = useCallback(
    async (id: string) => {
      await api.deleteDangerZone(id);
      await refresh();
    },
    [refresh]
  );

  const createTransaction = useCallback(
    async (tx: {
      sender: string;
      receiver: string;
      resourceType: 'water' | 'spice';
      quantity: number;
      notes?: string;
    }) => {
      await api.createTransaction(tx);
      await refresh();
    },
    [refresh]
  );

  const triggerSuspiciousTx = useCallback(async () => {
    await api.simulateSuspicious();
    await refresh();
  }, [refresh]);

  const setTxStatus = useCallback(
    async (id: string, status: TransactionStatus) => {
      await api.updateTransactionStatus(id, status);
      await refresh();
    },
    [refresh]
  );

  const runSimulation = useCallback(
    async (name: string, params: SimulationParams) => {
      const { result } = await api.runSimulation(name, params);
      setLastSimulation(result);
      await refresh();
      return result;
    },
    [refresh]
  );

  const triggerDisaster = useCallback(
    async (type: 'sandworm_attack' | 'sandstorm' | 'water_crisis' | 'resource_sabotage') => {
      const { result } = await api.triggerDisaster(type);
      setLastSimulation(result);
      await refresh();
      return result;
    },
    [refresh]
  );

  const resetSimulation = useCallback(async () => {
    await api.resetSimulation();
    setLastSimulation(null);
    await refresh();
  }, [refresh]);

  const acknowledgeAlert = useCallback(
    async (id: string) => {
      await api.acknowledgeAlert(id);
      await refresh();
    },
    [refresh]
  );

  const acknowledgeAllAlerts = useCallback(async () => {
    await api.acknowledgeAllAlerts();
    await refresh();
  }, [refresh]);

  return (
    <ArrakisContext.Provider
      value={{
        user,
        data,
        loading,
        error,
        lastSimulation,
        login,
        logout,
        refresh,
        updateSensors,
        applyAllocation,
        addDangerZone,
        removeDangerZone,
        createTransaction,
        triggerSuspiciousTx,
        setTxStatus,
        runSimulation,
        triggerDisaster,
        resetSimulation,
        acknowledgeAlert,
        acknowledgeAllAlerts,
      }}
    >
      {children}
    </ArrakisContext.Provider>
  );
};
