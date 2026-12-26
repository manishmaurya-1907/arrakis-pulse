import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Compass,
  GitCompare,
  Plus,
  Route,
  Trash2,
} from 'lucide-react';
import { useArrakis } from '../hooks/useArrakis';
import { runDijkstra } from '../algorithms/dijkstra';
import { runAStar } from '../algorithms/astar';
import { DangerZoneType, GridCoord } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { DesertGridMap } from '../components/maps/DesertGridMap';

export const Navigation: React.FC = () => {
  const { data, addDangerZone, removeDangerZone } = useArrakis();
  const [startId, setStartId] = useState('site-sietch-tabr');
  const [endId, setEndId] = useState('site-habbanya');
  const [algorithm, setAlgorithm] = useState<'astar' | 'dijkstra' | 'compare'>('compare');
  const [riskWeight, setRiskWeight] = useState(0.09);
  const [placingMode, setPlacingMode] = useState(false);
  const [newZoneType, setNewZoneType] = useState<DangerZoneType>('sandworm');
  const [newZoneSeverity, setNewZoneSeverity] = useState(88);

  const sites = useMemo(() => data?.sites ?? [], [data?.sites]);
  const grid = useMemo(() => data?.grid ?? [], [data?.grid]);
  const dangerZones = useMemo(() => data?.dangerZones ?? [], [data?.dangerZones]);

  const startSite = sites.find((s) => s.id === startId) ?? sites[0];
  const endSite = sites.find((s) => s.id === endId) ?? sites[5] ?? sites[0];

  const startCoord: GridCoord = useMemo(
    () => (startSite ? { row: startSite.row, col: startSite.col } : { row: 1, col: 1 }),
    [startSite]
  );
  const endCoord: GridCoord = useMemo(
    () => (endSite ? { row: endSite.row, col: endSite.col } : { row: 9, col: 9 }),
    [endSite]
  );

  const dijkstraRoute = useMemo(
    () => (grid.length ? runDijkstra(grid, startCoord, endCoord, riskWeight) : null),
    [grid, startCoord, endCoord, riskWeight]
  );

  const astarRoute = useMemo(
    () => (grid.length ? runAStar(grid, startCoord, endCoord, riskWeight) : null),
    [grid, startCoord, endCoord, riskWeight]
  );

  if (!data) return null;

  const handleCellClick = async (coord: GridCoord) => {
    if (!placingMode) return;
    await addDangerZone({
      name: `${newZoneType === 'sandworm' ? 'Worm' : newZoneType === 'sandstorm' ? 'Storm' : 'Hazard'} (${coord.row},${coord.col})`,
      type: newZoneType,
      centerRow: coord.row,
      centerCol: coord.col,
      radius: newZoneType === 'sandstorm' ? 1.8 : 1.5,
      severity: newZoneSeverity,
    });
    setPlacingMode(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 04 · Dijkstra & A* Pathfinding"
        title="Smart Navigation Grid"
        description="Interactive tactical Arrakis map powered by Leaflet (CRS.Simple). Compare Dijkstra's Algorithm and A* Search with live risk-weighted avoidance."
        actions={
          <button
            onClick={() => setPlacingMode((p) => !p)}
            className={placingMode ? 'btn-danger' : 'btn-spice'}
          >
            <Plus className="h-4 w-4" />
            {placingMode ? 'Cancel Zone Placement' : 'Add Danger Zone on Map'}
          </button>
        }
      />

      {/* Route Controls */}
      <GlassCard>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5 items-end">
          <label className="space-y-1 text-xs">
            <span className="text-[#B5A992]">Starting Point</span>
            <select
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              className="tactical-input"
            >
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.row},{s.col})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="text-[#B5A992]">Destination</span>
            <select
              value={endId}
              onChange={(e) => setEndId(e.target.value)}
              className="tactical-input"
            >
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.row},{s.col})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="text-[#B5A992]">Algorithm Mode</span>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as 'astar' | 'dijkstra' | 'compare')}
              className="tactical-input"
            >
              <option value="compare">Compare Both (Dijkstra vs A*)</option>
              <option value="astar">A* Heuristic Search Only</option>
              <option value="dijkstra">Dijkstra Shortest-Safe Only</option>
            </select>
          </label>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#B5A992]">Danger Avoidance Weight</span>
              <span className="font-mono text-[#EAB308]">{riskWeight.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.25}
              step={0.01}
              value={riskWeight}
              onChange={(e) => setRiskWeight(Number(e.target.value))}
              className="tactical-slider"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <select
              value={newZoneType}
              onChange={(e) => setNewZoneType(e.target.value as DangerZoneType)}
              className="tactical-input"
              title="New zone type"
            >
              <option value="sandworm">Worm</option>
              <option value="sandstorm">Storm</option>
              <option value="sinkhole">Sinkhole</option>
            </select>
            <input
              type="number"
              min={20}
              max={100}
              value={newZoneSeverity}
              onChange={(e) => setNewZoneSeverity(Number(e.target.value))}
              className="tactical-input font-mono"
              title="Severity (20-100)"
            />
          </div>
        </div>
      </GlassCard>

      {/* Map + Comparison Panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-3">
          <DesertGridMap
            grid={grid}
            sites={sites}
            dangerZones={dangerZones}
            dijkstraRoute={algorithm === 'astar' ? null : dijkstraRoute}
            astarRoute={algorithm === 'dijkstra' ? null : astarRoute}
            startCoord={startCoord}
            endCoord={endCoord}
            onCellClick={handleCellClick}
            placingMode={placingMode}
          />
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#B5A992]">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]" /> Settlement</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> Mining Site</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Water Facility</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> Safe Shelf</span>
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 bg-[#EAB308]" /> A* Path</span>
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 border-t-2 border-dashed border-sky-400" /> Dijkstra Path</span>
          </div>
        </div>

        <div className="space-y-4">
          {algorithm !== 'dijkstra' && astarRoute && (
            <GlassCard className="border-[#EAB308]/35">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-sm font-semibold text-[#EAB308]">
                  <Compass className="h-4 w-4" /> A* Search Result
                </span>
                <StatusBadge label={astarRoute.found ? 'Route Ready' : 'Blocked'} tone={astarRoute.found ? 'low' : 'critical'} />
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Distance</p>
                  <p className="font-mono text-base font-bold">{astarRoute.totalDistance} km</p>
                </div>
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Est. Time</p>
                  <p className="font-mono text-base font-bold">{astarRoute.estimatedTimeMinutes} min</p>
                </div>
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Risk Score</p>
                  <p className="font-mono text-base font-bold text-[#D97706]">{astarRoute.riskScore}/100</p>
                </div>
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Nodes Explored</p>
                  <p className="font-mono text-base font-bold text-[#86EFAC]">{astarRoute.nodesExplored}</p>
                </div>
              </div>
              {astarRoute.warnings.map((w, i) => (
                <p key={i} className="mt-2 flex items-center gap-1.5 text-[11px] text-[#FCA5A5]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {w}
                </p>
              ))}
            </GlassCard>
          )}

          {algorithm !== 'astar' && dijkstraRoute && (
            <GlassCard className="border-sky-500/30">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-sm font-semibold text-sky-300">
                  <Route className="h-4 w-4" /> Dijkstra Result
                </span>
                <StatusBadge label={dijkstraRoute.found ? 'Optimal' : 'Blocked'} tone={dijkstraRoute.found ? 'info' : 'critical'} />
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Distance</p>
                  <p className="font-mono text-base font-bold">{dijkstraRoute.totalDistance} km</p>
                </div>
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Est. Time</p>
                  <p className="font-mono text-base font-bold">{dijkstraRoute.estimatedTimeMinutes} min</p>
                </div>
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Risk Score</p>
                  <p className="font-mono text-base font-bold text-[#D97706]">{dijkstraRoute.riskScore}/100</p>
                </div>
                <div className="rounded-lg bg-[#12110E] p-2.5">
                  <p className="text-[10px] text-[#B5A992]">Nodes Explored</p>
                  <p className="font-mono text-base font-bold text-sky-300">{dijkstraRoute.nodesExplored}</p>
                </div>
              </div>
            </GlassCard>
          )}

          {algorithm === 'compare' && astarRoute && dijkstraRoute && (
            <GlassCard>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F0E6]">
                <GitCompare className="h-4 w-4 text-[#EAB308]" /> Efficiency Comparison
              </div>
              <p className="mt-1.5 text-xs text-[#B5A992]">
                A* explored <strong className="text-[#86EFAC]">{astarRoute.nodesExplored}</strong> nodes vs. Dijkstra&apos;s{' '}
                <strong className="text-sky-300">{dijkstraRoute.nodesExplored}</strong> nodes (
                {dijkstraRoute.nodesExplored > 0
                  ? Math.round((1 - astarRoute.nodesExplored / dijkstraRoute.nodesExplored) * 100)
                  : 0}
                % search reduction) while achieving the same optimal cost ({astarRoute.totalCost}).
              </p>
            </GlassCard>
          )}

          {/* Active Danger Zones */}
          <GlassCard>
            <h3 className="mb-2.5 font-display text-sm font-semibold">
              Active Danger Zones ({dangerZones.length})
            </h3>
            <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
              {dangerZones.map((z) => (
                <div
                  key={z.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#DC2626]/25 bg-[#12110E]/80 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#F5F0E6]">{z.name}</p>
                    <p className="text-[10px] uppercase text-[#B5A992]">
                      {z.type} · ({z.centerRow},{z.centerCol}) · Sev {z.severity}
                    </p>
                  </div>
                  <button
                    onClick={() => removeDangerZone(z.id)}
                    className="rounded p-1 text-[#B5A992] hover:bg-[#DC2626]/20 hover:text-[#FCA5A5]"
                    title="Clear danger zone"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
