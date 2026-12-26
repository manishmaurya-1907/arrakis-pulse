import { Request, Response } from 'express';
import { store } from '../services/dataStore';
import { findRouteAStar, findRouteDijkstra, GRID_COLS, GRID_ROWS } from '../algorithms/pathfinding';
import { DangerZoneType, GridCoord } from '../types';

export function getNavigationGrid(_req: Request, res: Response) {
  res.json({
    rows: GRID_ROWS,
    cols: GRID_COLS,
    grid: store.getGrid(),
    sites: store.sites,
    dangerZones: store.dangerZones,
  });
}

export function calculateRoute(req: Request, res: Response) {
  const { start, end, algorithm = 'astar', riskWeight = 0.08 } = req.body as {
    start: GridCoord;
    end: GridCoord;
    algorithm?: 'dijkstra' | 'astar';
    riskWeight?: number;
  };

  if (!start || !end) {
    res.status(400).json({ error: 'Start and destination coordinates are required.' });
    return;
  }

  const grid = store.getGrid();
  const route =
    algorithm === 'dijkstra'
      ? findRouteDijkstra(grid, start, end, riskWeight)
      : findRouteAStar(grid, start, end, riskWeight);

  res.json({ route, grid });
}

export function compareRoutes(req: Request, res: Response) {
  const { start, end, riskWeight = 0.08 } = req.body as {
    start: GridCoord;
    end: GridCoord;
    riskWeight?: number;
  };

  if (!start || !end) {
    res.status(400).json({ error: 'Start and destination coordinates are required.' });
    return;
  }

  const grid = store.getGrid();
  const dijkstra = findRouteDijkstra(grid, start, end, riskWeight);
  const astar = findRouteAStar(grid, start, end, riskWeight);

  res.json({ dijkstra, astar, grid });
}

export function addDangerZone(req: Request, res: Response) {
  const { name, type, centerRow, centerCol, radius, severity } = req.body as {
    name?: string;
    type?: DangerZoneType;
    centerRow?: number;
    centerCol?: number;
    radius?: number;
    severity?: number;
  };

  if (centerRow === undefined || centerCol === undefined) {
    res.status(400).json({ error: 'centerRow and centerCol are required.' });
    return;
  }

  const zone = store.addDangerZone({
    name: name || `Custom ${(type || 'sandworm').toUpperCase()} Zone`,
    type: type || 'sandworm',
    centerRow: Math.max(0, Math.min(GRID_ROWS - 1, Math.round(centerRow))),
    centerCol: Math.max(0, Math.min(GRID_COLS - 1, Math.round(centerCol))),
    radius: Math.max(0.8, Math.min(3.5, Number(radius || 1.5))),
    severity: Math.max(10, Math.min(100, Math.round(severity || 80))),
  });

  res.status(201).json({
    zone,
    dangerZones: store.dangerZones,
    grid: store.getGrid(),
  });
}

export function deleteDangerZone(req: Request, res: Response) {
  const removed = store.removeDangerZone(String(req.params.id));
  if (!removed) {
    res.status(404).json({ error: 'Danger zone not found.' });
    return;
  }
  res.json({
    dangerZones: store.dangerZones,
    grid: store.getGrid(),
  });
}
