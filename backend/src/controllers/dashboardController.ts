import { Request, Response } from 'express';
import { store } from '../services/dataStore';
import { predictThreat } from '../algorithms/threatPrediction';
import { calculateSpiceEfficiency, optimizeWaterAllocation } from '../algorithms/resourceAllocation';

export function getDashboard(_req: Request, res: Response) {
  const threat = predictThreat(store.sensors);
  const allocation = optimizeWaterAllocation(
    store.inventory.totalWaterLiters,
    store.inventory.emergencyReserveLiters,
    store.departments
  );

  const miningSites = store.sites.filter((s) => s.siteType === 'mining');
  const efficiencies = miningSites.map((s) =>
    calculateSpiceEfficiency({
      siteId: s.id,
      siteName: s.name,
      productionKg: s.spiceOutputKg,
      waterConsumptionL: s.waterUsageL,
      operatingCost: s.operatingCost,
      environmentalRisk: s.environmentalRisk,
      spicePricePerKg: store.inventory.spicePricePerKg,
    })
  );

  const flaggedTxCount = store.transactions.filter(
    (t) => t.status === 'flagged' || t.status === 'under_review'
  ).length;
  const securityStatus =
    store.transactions.some((t) => t.status === 'flagged')
      ? 'Compromised Alert'
      : flaggedTxCount > 0
        ? 'Elevated Watch'
        : 'Nominal';

  res.json({
    storageMode: store.getStorageMode(),
    isSimulated: true,
    inventory: store.inventory,
    sensors: store.sensors,
    threat,
    sensorHistory: store.sensorHistory,
    timeSeries: store.timeSeries,
    sites: store.sites,
    departments: store.departments,
    allocation,
    efficiencies,
    dangerZones: store.dangerZones,
    grid: store.getGrid(),
    transactions: store.transactions,
    alerts: store.alerts,
    auditLogs: store.auditLogs,
    simulationRuns: store.simulationRuns,
    securityStatus,
    activeAlertsCount: store.alerts.filter((a) => !a.acknowledged).length,
    flaggedTransactionsCount: flaggedTxCount,
  });
}
