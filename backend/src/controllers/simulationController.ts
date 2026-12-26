import { Request, Response } from 'express';
import {
  DisasterTriggerType,
  executeSimulation,
  triggerDisasterScenario,
} from '../services/simulationService';
import { store } from '../services/dataStore';
import { SimulationParams } from '../types';

export function runSimulation(req: Request, res: Response) {
  const { scenarioName = 'Custom Desert Scenario', params } = req.body as {
    scenarioName?: string;
    params: SimulationParams;
  };
  if (!params) {
    res.status(400).json({ error: 'Simulation parameters are required.' });
    return;
  }
  const result = executeSimulation(scenarioName, params);
  res.json({ result });
}

export function triggerDisaster(req: Request, res: Response) {
  const { type } = req.body as { type?: DisasterTriggerType };
  const valid: DisasterTriggerType[] = [
    'sandworm_attack',
    'sandstorm',
    'water_crisis',
    'resource_sabotage',
  ];
  if (!type || !valid.includes(type)) {
    res.status(400).json({ error: `Invalid trigger type. Use: ${valid.join(', ')}` });
    return;
  }
  const result = triggerDisasterScenario(type);
  res.json({ result });
}

export function resetSimulation(_req: Request, res: Response) {
  store.reset();
  res.json({ ok: true, message: 'Arrakis simulation restored to nominal baseline.' });
}
