import { Request, Response } from 'express';
import { store } from '../services/dataStore';
import { predictThreat } from '../algorithms/threatPrediction';
import { SensorInput } from '../types';

export function getEnvironmental(_req: Request, res: Response) {
  const threat = predictThreat(store.sensors);
  res.json({
    sensors: store.sensors,
    threat,
    history: store.sensorHistory,
    isSimulated: true,
  });
}

export function previewPrediction(req: Request, res: Response) {
  const input = req.body as SensorInput;
  const threat = predictThreat(input);
  res.json({ threat, isSimulated: true });
}

export function updateEnvironmental(req: Request, res: Response) {
  const input = req.body as Partial<SensorInput>;
  const threat = store.updateSensors(input, 'ENV_CONSOLE');
  res.json({
    sensors: store.sensors,
    threat,
    history: store.sensorHistory,
    alerts: store.alerts.slice(0, 5),
    isSimulated: true,
  });
}
