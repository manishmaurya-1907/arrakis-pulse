import { GridCoord, GridNode, RouteResult } from '../types';

const DIRECTIONS = [
  { dr: -1, dc: 0, dist: 1 },
  { dr: 1, dc: 0, dist: 1 },
  { dr: 0, dc: -1, dist: 1 },
  { dr: 0, dc: 1, dist: 1 },
  { dr: -1, dc: -1, dist: Math.SQRT2 },
  { dr: -1, dc: 1, dist: Math.SQRT2 },
  { dr: 1, dc: -1, dist: Math.SQRT2 },
  { dr: 1, dc: 1, dist: Math.SQRT2 },
];

const keyOf = (c: GridCoord) => `${c.row},${c.col}`;

/**
 * A* Heuristic Search Algorithm.
 * Uses Euclidean distance heuristic h(n) to reach the safest low-cost route
 * while exploring substantially fewer grid nodes than Dijkstra.
 */
export function runAStar(
  nodes: GridNode[],
  start: GridCoord,
  end: GridCoord,
  riskWeight = 0.08
): RouteResult {
  const nodeMap = new Map<string, GridNode>();
  nodes.forEach((n) => nodeMap.set(keyOf(n), n));

  const startKey = keyOf(start);
  const endKey = keyOf(end);
  if (!nodeMap.has(startKey) || !nodeMap.has(endKey)) {
    return emptyRoute(0);
  }

  const h = (a: GridCoord, b: GridCoord) => Math.hypot(a.row - b.row, a.col - b.col);

  const gScore = new Map<string, number>([[startKey, 0]]);
  const fScore = new Map<string, number>([[startKey, h(start, end)]]);
  const cameFrom = new Map<string, GridCoord>();
  const openSet = new Set<string>([startKey]);
  const closedSet = new Set<string>();
  let nodesExplored = 0;

  while (openSet.size > 0) {
    let currKey = '';
    let bestF = Infinity;
    for (const k of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        currKey = k;
      }
    }

    if (currKey === endKey) {
      const path = reconstruct(cameFrom, end);
      return buildResult(path, nodeMap, gScore.get(endKey) ?? 0, nodesExplored);
    }

    openSet.delete(currKey);
    closedSet.add(currKey);
    nodesExplored++;

    const curr = nodeMap.get(currKey)!;
    for (const dir of DIRECTIONS) {
      const nr = curr.row + dir.dr;
      const nc = curr.col + dir.dc;
      const nk = `${nr},${nc}`;
      if (closedSet.has(nk)) continue;
      const neighbor = nodeMap.get(nk);
      if (!neighbor || (neighbor.blocked && nk !== endKey)) continue;

      const stepCost = dir.dist * neighbor.movementCost + neighbor.dangerScore * riskWeight;
      const tentativeG = (gScore.get(currKey) ?? Infinity) + stepCost;

      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, { row: curr.row, col: curr.col });
        gScore.set(nk, tentativeG);
        fScore.set(nk, tentativeG + h({ row: nr, col: nc }, end));
        openSet.add(nk);
      }
    }
  }

  return emptyRoute(nodesExplored);
}

function reconstruct(cameFrom: Map<string, GridCoord>, end: GridCoord): GridCoord[] {
  const path: GridCoord[] = [end];
  let curr = keyOf(end);
  while (cameFrom.has(curr)) {
    const prev = cameFrom.get(curr)!;
    path.unshift(prev);
    curr = keyOf(prev);
  }
  return path;
}

function emptyRoute(nodesExplored: number): RouteResult {
  return {
    algorithm: 'astar',
    found: false,
    path: [],
    totalDistance: 0,
    totalCost: Infinity,
    estimatedTimeMinutes: 0,
    riskScore: 100,
    averageDanger: 100,
    nodesExplored,
    warnings: ['No navigable overland route found. Dispatch carryall airlift.'],
  };
}

function buildResult(
  path: GridCoord[],
  nodeMap: Map<string, GridNode>,
  totalCost: number,
  nodesExplored: number
): RouteResult {
  let rawDist = 0;
  let dangerSum = 0;
  let maxDanger = 0;

  for (let i = 0; i < path.length; i++) {
    const d = nodeMap.get(keyOf(path[i]))?.dangerScore ?? 0;
    dangerSum += d;
    if (d > maxDanger) maxDanger = d;
    if (i > 0) {
      rawDist += Math.hypot(path[i].row - path[i - 1].row, path[i].col - path[i - 1].col);
    }
  }

  const distanceKm = Number((rawDist * 4).toFixed(1));
  const avgDanger = Math.round(dangerSum / path.length);
  const riskScore = Math.min(100, Math.round(avgDanger * 0.65 + maxDanger * 0.35));
  const warnings: string[] = [];
  if (maxDanger >= 75) warnings.push('Path brushes severe danger zone; keep thumper decoys ready.');
  if (riskScore >= 60) warnings.push('Elevated cumulative risk along selected corridor.');

  return {
    algorithm: 'astar',
    found: true,
    path,
    totalDistance: distanceKm,
    totalCost: Number(totalCost.toFixed(2)),
    estimatedTimeMinutes: Math.round((distanceKm / 42) * 60 + totalCost * 1.4),
    riskScore,
    averageDanger: avgDanger,
    nodesExplored,
    warnings,
  };
}
