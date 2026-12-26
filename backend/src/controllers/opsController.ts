import { Request, Response } from 'express';
import { store } from '../services/dataStore';
import { predictThreat } from '../algorithms/threatPrediction';
import { optimizeWaterAllocation } from '../algorithms/resourceAllocation';
import { UserRole } from '../types';

export function getAlerts(_req: Request, res: Response) {
  res.json({ alerts: store.alerts });
}

export function acknowledgeAlert(req: Request, res: Response) {
  const id = String(req.params.id);
  const alert = store.alerts.find((a) => a.id === id);
  if (!alert) {
    res.status(404).json({ error: 'Alert not found.' });
    return;
  }
  alert.acknowledged = true;
  store.addAudit('OPERATOR', 'ACKNOWLEDGE_ALERT', 'alerts', alert.id, `Acknowledged "${alert.title}".`);
  res.json({ alert });
}

export function acknowledgeAllAlerts(_req: Request, res: Response) {
  for (const a of store.alerts) a.acknowledged = true;
  store.addAudit('OPERATOR', 'ACKNOWLEDGE_ALL_ALERTS', 'alerts', 'global', 'All active alerts acknowledged.');
  res.json({ alerts: store.alerts });
}

export function getReportSummary(_req: Request, res: Response) {
  const threat = predictThreat(store.sensors);
  const allocation = optimizeWaterAllocation(
    store.inventory.totalWaterLiters,
    store.inventory.emergencyReserveLiters,
    store.departments
  );

  const flaggedTx = store.transactions.filter((t) => t.status === 'flagged');
  const openAlerts = store.alerts.filter((a) => !a.acknowledged);

  res.json({
    generatedAt: new Date().toISOString(),
    isSimulated: true,
    executiveSummary: {
      threatScore: threat.score,
      threatLevel: threat.level,
      waterAvailableLiters: store.inventory.totalWaterLiters,
      reservePreserved: allocation.reservePreserved,
      unmetWaterDemandLiters: allocation.totalUnmetDemand,
      spiceInventoryKg: store.inventory.spiceInventoryKg,
      dailySpiceProductionKg: store.inventory.dailySpiceProduction,
      openAlertsCount: openAlerts.length,
      flaggedTransactionsCount: flaggedTx.length,
      activeDangerZonesCount: store.dangerZones.filter((z) => z.active).length,
      simulationsExecuted: store.simulationRuns.length,
    },
    threat,
    allocation,
    flaggedTransactions: flaggedTx,
    recentSimulations: store.simulationRuns.slice(0, 5),
    recommendations: Array.from(new Set([...threat.recommendations, ...allocation.recommendations])),
  });
}

export function getUsers(_req: Request, res: Response) {
  const publicUsers = store.users.map(({ password: _p, ...rest }) => rest);
  res.json({ users: publicUsers });
}

export function updateUserRole(req: Request, res: Response) {
  const id = String(req.params.id);
  const { role, isActive } = req.body as { role?: UserRole; isActive?: boolean };
  const user = store.users.find((u) => u.id === id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  if (role && ['commander', 'analyst', 'security_officer', 'engineer', 'viewer'].includes(role)) {
    user.role = role;
  }
  if (typeof isActive === 'boolean') {
    user.isActive = isActive;
  }
  const { password: _p, ...publicUser } = user;
  store.addAudit('COMMAND', 'UPDATE_USER', 'users', user.id, `Updated role=${user.role}, active=${user.isActive}.`);
  res.json({ user: publicUser });
}
