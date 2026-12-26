import crypto from 'crypto';
import {
  SimulationEvent,
  SimulationParams,
  SimulationRunResult,
} from '../types';
import { predictThreat } from '../algorithms/threatPrediction';
import { optimizeWaterAllocation } from '../algorithms/resourceAllocation';
import { findRouteAStar } from '../algorithms/pathfinding';
import { store } from './dataStore';

export type DisasterTriggerType =
  | 'sandworm_attack'
  | 'sandstorm'
  | 'water_crisis'
  | 'resource_sabotage';

const makeEvent = (
  phase: SimulationEvent['phase'],
  severity: SimulationEvent['severity'],
  message: string
): SimulationEvent => ({
  id: `EVT-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
  timestamp: new Date().toISOString(),
  phase,
  severity,
  message,
});

export function executeSimulation(
  scenarioName: string,
  params: SimulationParams,
  trigger?: DisasterTriggerType
): SimulationRunResult {
  const initialThreat = predictThreat(store.sensors).score;
  const events: SimulationEvent[] = [];
  let suspiciousCount = 0;

  events.push(makeEvent('Detection', 'info', `Scenario "${scenarioName}" initiated with simulated desert telemetry.`));

  // Adjust barometric pressure dynamically from storm intensity
  const derivedPressure = Number(
    Math.max(92.5, Math.min(103.5, 102.2 - params.sandstormIntensity * 0.085)).toFixed(1)
  );

  // 1. Update sensors & threat prediction
  const prediction = store.updateSensors(
    {
      groundVibration: params.groundVibration,
      windSpeed: params.windSpeed,
      temperature: params.temperature,
      atmosphericPressure: derivedPressure,
      sandstormIntensity: params.sandstormIntensity,
      previousWormActivity: params.sandwormActivity,
    },
    'SIM_LAB'
  );

  events.push(
    makeEvent(
      'Analysis',
      prediction.level === 'Critical' ? 'critical' : prediction.level === 'High' ? 'high' : 'warning',
      `Threat score shifted ${initialThreat} → ${prediction.score}/100 (${prediction.level}).`
    )
  );

  // 2. Update water inventory & run greedy allocation
  store.inventory.totalWaterLiters = Math.max(0, Math.round(params.waterAvailability));
  store.inventory.dailySpiceProduction = Math.max(0, Math.round(params.spiceExtractionDemand));

  const miningDept = store.departments.find((d) => d.code === 'MINE');
  if (miningDept) {
    miningDept.demand = Math.round(14000 + params.spiceExtractionDemand * 8.5);
  }

  const allocation = optimizeWaterAllocation(
    store.inventory.totalWaterLiters,
    store.inventory.emergencyReserveLiters,
    store.departments
  );

  for (const d of store.departments) {
    const res = allocation.departments.find((r) => r.id === d.id);
    if (res) d.currentAllocation = res.afterAllocation;
  }

  events.push(
    makeEvent(
      'Mitigation',
      allocation.reservePreserved ? (allocation.totalUnmetDemand > 0 ? 'warning' : 'info') : 'critical',
      allocation.reservePreserved
        ? `Water optimizer protected ${store.inventory.emergencyReserveLiters.toLocaleString()} L reserve. Unmet demand: ${allocation.totalUnmetDemand.toLocaleString()} L.`
        : `RESERVE BREACH: Water supply ${allocation.reserveDeficit.toLocaleString()} L below safety reserve!`
    )
  );

  // 3. Disaster-specific side effects across modules
  if (trigger === 'sandworm_attack' || (params.groundVibration >= 80 && params.sandwormActivity >= 75)) {
    const dz = store.addDangerZone({
      name: 'Active Leviathan Breach',
      type: 'sandworm',
      centerRow: 6,
      centerCol: 7,
      radius: 2.0,
      severity: 95,
    });
    store.addAlert({
      title: 'SANDWORM ATTACK – Evacuate Southern Sector',
      message: `Leviathan signature confirmed at (${dz.centerRow}, ${dz.centerCol}). All ground units retreat to Shield Wall.`,
      category: 'sandworm',
      severity: 'critical',
      source: 'Simulation Lab',
    });
    const bight = store.sites.find((s) => s.id === 'site-bight-seven');
    if (bight) {
      bight.status = 'evacuated';
      bight.environmentalRisk = 96;
    }
    events.push(makeEvent('Response', 'critical', `Marked active sandworm breach zone "${dz.name}" and triggered evacuation protocol for Bight Seven Vein.`));
  }

  if (trigger === 'sandstorm' || params.sandstormIntensity >= 78) {
    const dz = store.addDangerZone({
      name: 'Coriolis Wall Front',
      type: 'sandstorm',
      centerRow: 4,
      centerCol: 5,
      radius: 2.2,
      severity: Math.min(98, params.sandstormIntensity),
    });
    store.addAlert({
      title: 'Coriolis Sandstorm Impacting Basin',
      message: `Dust wall severity ${params.sandstormIntensity}% at wind ${params.windSpeed} km/h. Ground convoys rerouted.`,
      category: 'environmental',
      severity: 'high',
      source: 'Simulation Lab',
    });
    events.push(makeEvent('Response', 'high', `Inserted storm zone "${dz.name}". Wind traps switched to storm baffle mode.`));
  }

  if (trigger === 'water_crisis' || allocation.totalUnmetDemand >= 15000 || !allocation.reservePreserved) {
    store.addAlert({
      title: 'Water Crisis Protocol Activated',
      message: `Available supply ${store.inventory.totalWaterLiters.toLocaleString()} L leaves ${allocation.totalUnmetDemand.toLocaleString()} L unmet demand.`,
      category: 'resource',
      severity: allocation.reservePreserved ? 'high' : 'critical',
      source: 'Simulation Lab',
    });
    events.push(makeEvent('Response', 'high', 'Non-essential departments throttled to protect life support & cryo-medical reserves.'));
  }

  if (trigger === 'resource_sabotage') {
    const sabotage1 = store.recordTransaction(
      {
        sender: 'Deep Cistern Reservoir',
        receiver: 'Unregistered Smuggler Node',
        resourceType: 'water',
        quantity: 26500,
        notes: 'Simulated sabotage drain event',
      },
      'SIM_LAB'
    );
    const sabotage2 = store.recordTransaction(
      {
        sender: 'Deep Cistern Reservoir',
        receiver: 'Offworld Syndicate X',
        resourceType: 'spice',
        quantity: 1480,
        notes: 'Simulated rapid follow-up melange siphoning',
      },
      'SIM_LAB'
    );
    suspiciousCount += [sabotage1, sabotage2].filter((t) => t.status === 'flagged').length;
    events.push(makeEvent('Response', 'critical', `Fraud engine intercepted ${suspiciousCount} coordinated sabotage transfers (${sabotage1.id}, ${sabotage2.id}) and froze accounts.`));
  }

  // 4. Recalculate primary evacuation route with A*
  const grid = store.getGrid();
  const evacRoute = findRouteAStar(grid, { row: 10, col: 4 }, { row: 1, col: 1 }, 0.12);
  events.push(
    makeEvent(
      'Response',
      evacRoute.found ? 'info' : 'critical',
      evacRoute.found
        ? `A* Evacuation route recalculated: Bight Seven → Sietch Tabr (${evacRoute.totalDistance} km, Risk ${evacRoute.riskScore}/100, ETA ${evacRoute.estimatedTimeMinutes} min).`
        : 'A* found NO clear overland evacuation path — carryall airlift mandatory!'
    )
  );

  // 5. Compute overall Survival Index (0..100)
  const threatPenalty = prediction.score * 0.42;
  const waterPenalty = (100 - allocation.overallFulfillmentPercent) * 0.3 + (allocation.reservePreserved ? 0 : 18);
  const sabotagePenalty = suspiciousCount * 7;
  const survivalIndex = Math.max(
    5,
    Math.min(100, Math.round(100 - threatPenalty - waterPenalty - sabotagePenalty))
  );

  const evacuationRecommended = prediction.score >= 78 || !evacRoute.found || trigger === 'sandworm_attack';

  const finalSummary =
    survivalIndex >= 75
      ? `Settlement posture remains RESILIENT (Survival Index ${survivalIndex}/100). Essential reserves and primary corridors remain secured.`
      : survivalIndex >= 50
        ? `Settlement posture is STRAINED (Survival Index ${survivalIndex}/100). Active mitigation, water rationing, and route diversion are required.`
        : `CRITICAL SURVIVAL STATE (Survival Index ${survivalIndex}/100). Immediate evacuation of exposed fields, reserve lockdown, and security intervention are required.`;

  events.push(makeEvent('Assessment', survivalIndex >= 75 ? 'info' : survivalIndex >= 50 ? 'warning' : 'critical', finalSummary));

  const run: SimulationRunResult = {
    id: `SIM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    scenarioName,
    params,
    initialThreatScore: initialThreat,
    finalThreatScore: prediction.score,
    threatLevel: prediction.level,
    waterShortageLiters: allocation.totalUnmetDemand,
    reservePreserved: allocation.reservePreserved,
    suspiciousTransactionsCount: suspiciousCount,
    evacuationRecommended,
    survivalIndex,
    events,
    finalSummary,
    recommendations: Array.from(new Set([...prediction.recommendations, ...allocation.recommendations])).slice(0, 5),
    createdAt: new Date().toISOString(),
  };

  store.simulationRuns.unshift(run);
  if (store.simulationRuns.length > 20) store.simulationRuns.pop();

  return run;
}

export function triggerDisasterScenario(trigger: DisasterTriggerType): SimulationRunResult {
  switch (trigger) {
    case 'sandworm_attack':
      return executeSimulation(
        'Shai-Hulud Leviathan Attack',
        {
          waterAvailability: store.inventory.totalWaterLiters,
          groundVibration: 94,
          windSpeed: Math.max(store.sensors.windSpeed, 62),
          temperature: Math.max(store.sensors.temperature, 52),
          sandwormActivity: 96,
          sandstormIntensity: Math.max(store.sensors.sandstormIntensity, 48),
          spiceExtractionDemand: store.inventory.dailySpiceProduction,
        },
        trigger
      );
    case 'sandstorm':
      return executeSimulation(
        'Coriolis Super-Sandstorm',
        {
          waterAvailability: store.inventory.totalWaterLiters,
          groundVibration: Math.max(store.sensors.groundVibration, 56),
          windSpeed: 136,
          temperature: 48,
          sandwormActivity: Math.max(store.sensors.previousWormActivity, 44),
          sandstormIntensity: 94,
          spiceExtractionDemand: store.inventory.dailySpiceProduction,
        },
        trigger
      );
    case 'water_crisis':
      return executeSimulation(
        'Deep Cistern Water Crisis',
        {
          waterAvailability: 54000,
          groundVibration: store.sensors.groundVibration,
          windSpeed: store.sensors.windSpeed,
          temperature: 61,
          sandwormActivity: store.sensors.previousWormActivity,
          sandstormIntensity: store.sensors.sandstormIntensity,
          spiceExtractionDemand: 1950,
        },
        trigger
      );
    case 'resource_sabotage':
      return executeSimulation(
        'Guild Resource Sabotage',
        {
          waterAvailability: Math.max(60000, store.inventory.totalWaterLiters - 26500),
          groundVibration: store.sensors.groundVibration,
          windSpeed: store.sensors.windSpeed,
          temperature: store.sensors.temperature,
          sandwormActivity: store.sensors.previousWormActivity,
          sandstormIntensity: store.sensors.sandstormIntensity,
          spiceExtractionDemand: store.inventory.dailySpiceProduction,
        },
        trigger
      );
  }
}
