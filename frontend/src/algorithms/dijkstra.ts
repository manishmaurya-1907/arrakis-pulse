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
 * Dijkstra's Shortest-Safe-Path Algorithm.
 * Guarantees optimal minimum-cost route considering terrain movement cost
 * and weighted sandworm/sandstorm danger score without heuristic bias.
 */
export function runDijkstra(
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
    return emptyRoute('dijkstra', 0);
  }

  const dist = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, GridCoord>();
  const unvisited = new Set<string>([startKey]);
  const visited = new Set<string>();
  let nodesExplored = 0;

  while (unvisited.size > 0) {
    let currKey = '';
    let bestDist = Infinity;
    for (const k of unvisited) {
      const d = dist.get(k) ?? Infinity;
      if (d < bestDist) {
        bestDist = d;
        currKey = k;
      }
    }

    if (currKey === endKey) {
      const path = reconstruct(cameFrom, end);
      return buildResult('dijkstra', path, nodeMap, bestDist, nodesExplored);
    }

    unvisited.delete(currKey);
    visited.add(currKey);
    nodesExplored++;

    const curr = nodeMap.get(currKey)!;
    for (const dir of DIRECTIONS) {
      const nk = `${curr.row + dir.dr},${curr.col + dir.dc}`;
      if (visited.has(nk)) continue;
      const neighbor = nodeMap.get(nk);
      if (!neighbor || (neighbor.blocked && nk !== endKey)) continue;

      const stepCost = dir.dist * neighbor.movementCost + neighbor.dangerScore * riskWeight;
      const candidate = bestDist + stepCost;

      if (candidate < (dist.get(nk) ?? Infinity)) {
        dist.set(nk, candidate);
        cameFrom.set(nk, { row: curr.row, col: curr.col });
        unvisited.add(nk);
      }
    }
  }

  return emptyRoute('dijkstra', nodesExplored);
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

function emptyRoute(algorithm: 'dijkstra' | 'astar', nodesExplored: number): RouteResult {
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
    warnings: ['No navigable overland route found. Consider carryall extraction.'],
  };
}

function buildResult(
  algorithm: 'dijkstra' | 'astar',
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
  if (maxDanger >= 75) warnings.push('Path passes near severe danger zone; assign air escort.');
  if (riskScore >= 60) warnings.push('Elevated cumulative risk along selected corridor.');

  return {
    algorithm,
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
