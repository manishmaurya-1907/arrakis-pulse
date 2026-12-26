import { Router } from 'express';
import { store } from '../services/dataStore';
import * as authCtrl from '../controllers/authController';
import * as dashCtrl from '../controllers/dashboardController';
import * as envCtrl from '../controllers/environmentalController';
import * as resCtrl from '../controllers/resourceController';
import * as navCtrl from '../controllers/navigationController';
import * as secCtrl from '../controllers/securityController';
import * as simCtrl from '../controllers/simulationController';
import * as opsCtrl from '../controllers/opsController';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'online',
    service: 'ARRAKIS PULSE API',
    storageMode: store.getStorageMode(),
    simulatedData: true,
    timestamp: new Date().toISOString(),
  });
});

// Auth
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', authCtrl.getMe);

// Dashboard
router.get('/dashboard', dashCtrl.getDashboard);

// Environmental Intelligence
router.get('/environmental', envCtrl.getEnvironmental);
router.post('/environmental/predict', envCtrl.previewPrediction);
router.post('/environmental/update', envCtrl.updateEnvironmental);

// Resource Optimization
router.get('/resources', resCtrl.getResources);
router.post('/resources/allocate', resCtrl.runWaterAllocation);
router.post('/resources/efficiency', resCtrl.computeSpiceEfficiency);

// Smart Navigation
router.get('/navigation/grid', navCtrl.getNavigationGrid);
router.post('/navigation/route', navCtrl.calculateRoute);
router.post('/navigation/compare', navCtrl.compareRoutes);
router.post('/navigation/danger-zones', navCtrl.addDangerZone);
router.delete('/navigation/danger-zones/:id', navCtrl.deleteDangerZone);

// Security & Fraud Detection
router.get('/security/transactions', secCtrl.getSecurityData);
router.post('/security/transactions', secCtrl.createTransaction);
router.post('/security/simulate-suspicious', secCtrl.simulateSuspiciousTransaction);
router.patch('/security/transactions/:id/status', secCtrl.updateTransactionStatus);

// Interactive Simulation Lab
router.post('/simulation/run', simCtrl.runSimulation);
router.post('/simulation/trigger', simCtrl.triggerDisaster);
router.post('/simulation/reset', simCtrl.resetSimulation);

// Alerts, Reports, Users
router.get('/alerts', opsCtrl.getAlerts);
router.patch('/alerts/:id/acknowledge', opsCtrl.acknowledgeAlert);
router.post('/alerts/acknowledge-all', opsCtrl.acknowledgeAllAlerts);
router.get('/reports/summary', opsCtrl.getReportSummary);
router.get('/users', opsCtrl.getUsers);
router.patch('/users/:id/role', opsCtrl.updateUserRole);

export default router;
