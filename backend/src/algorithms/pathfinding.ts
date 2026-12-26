import { DangerZone, GridCoord, GridNode, MiningSite, RouteResult } from '../types';

export const GRID_ROWS = 12;
export const GRID_COLS = 12;

const DIRECTIONS: Array<{ dr: number; dc: number; dist: number }> = [
  { dr: -1, dc: 0, dist: 1 },
  { dr: 1, dc: 0, dist: 1 },
  { dr: 0, dc: -1, dist: 1 },
  { dr: 0, dc: 1, dist: 1 },
  { dr: -1, dc: -1, dist: Math.SQRT2 },
  { dr: -1, dc: 1, dist: Math.SQRT2 },
  { dr: 1, dc: -1, dist: Math.SQRT2 },
  { dr: 1, dc: 1, dist: Math.SQRT2 },
];

const STATIC_TERRAIN_MAP: Record<string, { terrain: GridNode['terrain']; cost: number; danger: number; blocked?: boolean }> = {
  '0,0': { terrain: 'shield_wall', cost: 1.0, danger: 4 },
  '0,1': { terrain: 'shield_wall', cost: 1.0, danger: 4 },
  '0,2': { terrain: 'shield_wall', cost: 1.0, danger: 5 },
  '0,3': { terrain: 'rock_shelf', cost: 1.1, danger: 6 },
  '0,4': { terrain: 'rock_shelf', cost: 1.1, danger: 6 },
  '0,6': { terrain: 'rock_shelf', cost: 1.1, danger: 8 },
  '0,7': { terrain: 'shield_wall', cost: 1.0, danger: 6 },
  '1,0': { terrain: 'shield_wall', cost: 1.0, danger: 5 },
  '1,2': { terrain: 'rock_shelf', cost: 1.1, danger: 8 },
  '1,6': { terrain: 'dune_ridge', cost: 1.6, danger: 18 },
  '2,3': { terrain: 'dune_ridge', cost: 1.7, danger: 20 },
  '2,4': { terrain: 'shield_wall', cost: 2.0, danger: 15, blocked: true }, // Impassable crag
  '3,3': { terrain: 'rock_shelf', cost: 1.1, danger: 9 },
  '4,6': { terrain: 'rock_shelf', cost: 1.1, danger: 8 },
  '4,7': { terrain: 'rock_shelf', cost: 1.1, danger: 10 },
  '5,5': { terrain: 'rock_shelf', cost: 1.0, danger: 5 },
  '5,7': { terrain: 'rock_shelf', cost: 1.1, danger: 9 },
  '6,3': { terrain: 'shield_wall', cost: 2.0, danger: 20, blocked: true }, // Basalt spire
  '6,4': { terrain: 'dune_ridge', cost: 1.7, danger: 22 },
  '7,8': { terrain: 'dune_ridge', cost: 1.6, danger: 25 },
  '8,6': { terrain: 'drum_sand', cost: 2.1, danger: 42 },
  '8,7': { terrain: 'drum_sand', cost: 2.2, danger: 46 },
  '9,6': { terrain: 'dune_ridge', cost: 1.6, danger: 26 },
  '10,8': { terrain: 'rock_shelf', cost: 1.15, danger: 10 },
  '11,2': { terrain: 'drum_sand', cost: 2.0, danger: 35 },
};

export function buildDesertGrid(
  sites: MiningSite[],
  dangerZones: DangerZone[]
): GridNode[] {
  const siteMap = new Map<string, MiningSite>();
  for (const s of sites) {
    siteMap.set(`${s.row},${s.col}`, s);
  }

  const nodes: GridNode[] = [];

  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const key = `${row},${col}`;
      const preset = STATIC_TERRAIN_MAP[key];
      const site = siteMap.get(key);

      let dangerScore = preset?.danger ?? (10 + Math.round((row / GRID_ROWS) * 14));
      let movementCost = preset?.cost ?? 1.25;
      let terrain: GridNode['terrain'] = preset?.terrain ?? 'open_sand';
      let blocked = preset?.blocked ?? false;

      if (site) {
        blocked = false;
        if (site.siteType === 'settlement' || site.siteType === 'safe_zone' || site.siteType === 'water') {
          terrain = 'rock_shelf';
          movementCost = 1.0;
          dangerScore = Math.min(dangerScore, 10);
        }
      }

      // Overlay active dynamic danger zones
      for (const zone of dangerZones) {
        if (!zone.active) continue;
        const dist = Math.hypot(row - zone.centerRow, col - zone.centerCol);
        if (dist <= zone.radius) {
          const falloff = 1 - dist / (zone.radius + 0.35);
          const addedDanger = Math.round(zone.severity * Math.max(0.35, falloff));
          dangerScore = Math.min(100, dangerScore + addedDanger);
          movementCost = Number((movementCost + (zone.type === 'sandstorm' ? 1.4 : 0.9) * falloff).toFixed(2));
          if (zone.type === 'sinkhole' && dist < 0.75 && !site) {
            blocked = true;
          }
        }
      }

      nodes.push({
        id: `n-${row}-${col}`,
        row,
        col,
        terrain,
        movementCost,
        dangerScore: Math.min(100, dangerScore),
        blocked,
        label: site?.name,
        siteType: site?.siteType,
      });
    }
  }

  return nodes;
}

function coordKey(c: GridCoord): string {
  return `${c.row},${c.col}`;
}

function reconstructPath(cameFrom: Map<string, GridCoord>, end: GridCoord): GridCoord[] {
  const path: GridCoord[] = [end];
  let curr = coordKey(end);
  while (cameFrom.has(curr)) {
    const prev = cameFrom.get(curr)!;
    path.unshift(prev);
    curr = coordKey(prev);
  }
  return path;
}

function summarizeRoute(
  algorithm: 'dijkstra' | 'astar',
  path: GridCoord[],
  nodeMap: Map<string, GridNode>,
  totalCost: number,
  nodesExplored: number
): RouteResult {
  if (path.length === 0) {
    return {
      algorithm,
      found: false,
      path: [],
      totalDistance: 0,
      totalCost: Infinity,
      estimatedTimeMinutes: 0,
      riskScore: 100,
      averageDanger: 100,
      nodesExplored,
      warnings: ['No navigable route found. Clear blocked sectors or dispatch carryall airlift.'],
    };
  }

  let totalDistance = 0;
  let dangerSum = 0;
  let maxDanger = 0;

  for (let i = 0; i < path.length; i++) {
    const node = nodeMap.get(coordKey(path[i]));
    const d = node?.dangerScore ?? 0;
    dangerSum += d;
    if (d > maxDanger) maxDanger = d;
    if (i > 0) {
      totalDistance += Math.hypot(
        path[i].row - path[i - 1].row,
        path[i].col - path[i - 1].col
      );
    }
  }

  // Each grid cell represents ~4 km in Arrakis basin
  const distanceKm = Number((totalDistance * 4).toFixed(1));
  const avgDanger = Math.round(dangerSum / path.length);
  const riskScore = Math.min(100, Math.round(avgDanger * 0.65 + maxDanger * 0.35));
  const estimatedTimeMinutes = Math.round((distanceKm / 42) * 60 + totalCost * 1.4);

  const warnings: string[] = [];
  if (maxDanger >= 75) {
    warnings.push('Route brushes high-severity danger zone; escort ornithopter recommended.');
  }
  if (riskScore >= 60) {
    warnings.push('Elevated cumulative risk score. Consider adding rock-shelf relay stops.');
  }

  return {
    algorithm,
    found: true,
    path,
    totalDistance: distanceKm,
    totalCost: Number(totalCost.toFixed(2)),
    estimatedTimeMinutes,
    riskScore,
    averageDanger: avgDanger,
    nodesExplored,
    warnings,
  };
}

function runShortestPath(
  nodes: GridNode[],
  start: GridCoord,
  end: GridCoord,
  algorithm: 'dijkstra' | 'astar',
  riskWeight = 0.08
): RouteResult {
  const nodeMap = new Map<string, GridNode>();
  for (const n of nodes) {
    nodeMap.set(coordKey({ row: n.row, col: n.col }), n);
  }

  const startKey = coordKey(start);
  const endKey = coordKey(end);
  if (!nodeMap.has(startKey) || !nodeMap.has(endKey)) {
    return summarizeRoute(algorithm, [], nodeMap, Infinity, 0);
  }

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const cameFrom = new Map<string, GridCoord>();
  const openSet = new Set<string>([startKey]);
  const closedSet = new Set<string>();

  const heuristic = (a: GridCoord, b: GridCoord) =>
    algorithm === 'astar' ? Math.hypot(a.row - b.row, a.col - b.col) : 0;

  gScore.set(startKey, 0);
  fScore.set(startKey, heuristic(start, end));

  let nodesExplored = 0;

  while (openSet.size > 0) {
    let currentKey = '';
    let bestF = Infinity;
    for (const key of openSet) {
      const f = fScore.get(key) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        currentKey = key;
      }
    }

    if (currentKey === endKey) {
      const path = reconstructPath(cameFrom, end);
      return summarizeRoute(algorithm, path, nodeMap, gScore.get(endKey) ?? 0, nodesExplored);
    }

    openSet.delete(currentKey);
    closedSet.add(currentKey);
    nodesExplored++;

    const currentNode = nodeMap.get(currentKey)!;

    for (const dir of DIRECTIONS) {
      const nr = currentNode.row + dir.dr;
      const nc = currentNode.col + dir.dc;
      const nKey = `${nr},${nc}`;
      if (closedSet.has(nKey)) continue;

      const neighbor = nodeMap.get(nKey);
      if (!neighbor) continue;
      if (neighbor.blocked && nKey !== endKey) continue;

      const stepCost =
        dir.dist * neighbor.movementCost + neighbor.dangerScore * riskWeight;
      const tentativeG = (gScore.get(currentKey) ?? Infinity) + stepCost;

      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, { row: currentNode.row, col: currentNode.col });
        gScore.set(nKey, tentativeG);
        fScore.set(nKey, tentativeG + heuristic({ row: nr, col: nc }, end));
        openSet.add(nKey);
      }
    }
  }

  return summarizeRoute(algorithm, [], nodeMap, Infinity, nodesExplored);
}

export function findRouteDijkstra(
  nodes: GridNode[],
  start: GridCoord,
  end: GridCoord,
  riskWeight = 0.08
): RouteResult {
  return runShortestPath(nodes, start, end, 'dijkstra', riskWeight);
}

export function findRouteAStar(
  nodes: GridNode[],
  start: GridCoord,
  end: GridCoord,
  riskWeight = 0.08
): RouteResult {
  return runShortestPath(nodes, start, end, 'astar', riskWeight);
}
