import React, { useMemo } from 'react';
import {
  Circle,
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  Rectangle,
  Tooltip,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DangerZone, GridCoord, GridNode, MiningSite, RouteResult } from '../../types';

interface DesertGridMapProps {
  grid: GridNode[];
  sites: MiningSite[];
  dangerZones: DangerZone[];
  dijkstraRoute?: RouteResult | null;
  astarRoute?: RouteResult | null;
  startCoord: GridCoord;
  endCoord: GridCoord;
  onCellClick?: (coord: GridCoord) => void;
  placingMode?: boolean;
}

const ROWS = 12;
const COLS = 12;

// Convert (row, col) to Leaflet CRS.Simple [y, x] where row 0 is top
const toLatLng = (row: number, col: number): [number, number] => [
  ROWS - 0.5 - row,
  col + 0.5,
];

const MapClickHandler: React.FC<{ onCellClick?: (coord: GridCoord) => void }> = ({
  onCellClick,
}) => {
  useMapEvents({
    click(e) {
      if (!onCellClick) return;
      const row = Math.floor(ROWS - e.latlng.lat);
      const col = Math.floor(e.latlng.lng);
      if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        onCellClick({ row, col });
      }
    },
  });
  return null;
};

const SITE_COLORS: Record<MiningSite['siteType'], string> = {
  settlement: '#EAB308',
  mining: '#D97706',
  water: '#38BDF8',
  safe_zone: '#16A34A',
  outpost: '#F5F0E6',
};

const ZONE_COLORS: Record<DangerZone['type'], string> = {
  sandworm: '#DC2626',
  sandstorm: '#D97706',
  radiation: '#A855F7',
  sinkhole: '#EF4444',
};

function cellColor(node: GridNode): string {
  if (node.blocked) return '#271A18';
  if (node.dangerScore >= 75) return 'rgba(220, 38, 38, 0.36)';
  if (node.dangerScore >= 50) return 'rgba(217, 119, 6, 0.28)';
  if (node.dangerScore >= 30) return 'rgba(234, 179, 8, 0.16)';
  if (node.terrain === 'shield_wall') return 'rgba(92, 84, 72, 0.38)';
  if (node.terrain === 'rock_shelf') return 'rgba(22, 163, 74, 0.12)';
  return 'rgba(42, 36, 26, 0.45)';
}

export const DesertGridMap: React.FC<DesertGridMapProps> = ({
  grid,
  sites,
  dangerZones,
  dijkstraRoute,
  astarRoute,
  startCoord,
  endCoord,
  onCellClick,
  placingMode = false,
}) => {
  const bounds: L.LatLngBoundsExpression = useMemo(
    () => [
      [0, 0],
      [ROWS, COLS],
    ],
    []
  );

  const dijkstraPositions = useMemo(
    () => (dijkstraRoute?.found ? dijkstraRoute.path.map((p) => toLatLng(p.row, p.col)) : []),
    [dijkstraRoute]
  );

  const astarPositions = useMemo(
    () => (astarRoute?.found ? astarRoute.path.map((p) => toLatLng(p.row, p.col)) : []),
    [astarRoute]
  );

  return (
    <div
      className={`relative h-[500px] w-full overflow-hidden rounded-xl border ${
        placingMode ? 'border-[#DC2626] ring-2 ring-[#DC2626]/40 cursor-crosshair' : 'border-[#D97706]/30'
      }`}
    >
      {placingMode && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-[500] -translate-x-1/2 rounded-full border border-[#DC2626]/60 bg-[#1B1915]/95 px-4 py-1 text-xs font-semibold text-[#FCA5A5] shadow-danger">
          Click any desert grid cell to deploy new danger zone
        </div>
      )}

      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        maxBounds={[
          [-1, -1],
          [ROWS + 1, COLS + 1],
        ]}
        minZoom={5.2}
        maxZoom={7.5}
        zoom={5.5}
        center={[ROWS / 2, COLS / 2]}
        scrollWheelZoom={true}
        attributionControl={false}
        className="h-full w-full"
      >
        <MapClickHandler onCellClick={onCellClick} />

        {/* Tactical Grid Cells */}
        {grid.map((node) => {
          const rectBounds: L.LatLngBoundsExpression = [
            [ROWS - 1 - node.row, node.col],
            [ROWS - node.row, node.col + 1],
          ];
          return (
            <Rectangle
              key={node.id}
              bounds={rectBounds}
              pathOptions={{
                color: node.blocked ? 'rgba(220,38,38,0.45)' : 'rgba(217,119,6,0.18)',
                weight: 0.75,
                fillColor: cellColor(node),
                fillOpacity: 1,
              }}
            >
              <Tooltip sticky direction="top" opacity={0.95}>
                <div className="text-[11px] leading-snug">
                  <div className="font-semibold text-[#EAB308]">
                    {node.label || `Sector (${node.row}, ${node.col})`}
                  </div>
                  <div>Terrain: {node.terrain.replace('_', ' ')}</div>
                  <div>Cost: {node.movementCost} • Danger: {node.dangerScore}/100</div>
                  {node.blocked && <div className="font-semibold text-[#DC2626]">BLOCKED</div>}
                </div>
              </Tooltip>
            </Rectangle>
          );
        })}

        {/* Active Danger Zone Overlays */}
        {dangerZones
          .filter((z) => z.active)
          .map((zone) => {
            const color = ZONE_COLORS[zone.type];
            return (
              <Circle
                key={zone.id}
                center={toLatLng(zone.centerRow, zone.centerCol)}
                radius={zone.radius}
                pathOptions={{
                  color,
                  weight: 1.5,
                  dashArray: zone.type === 'sandstorm' ? '6 5' : undefined,
                  fillColor: color,
                  fillOpacity: 0.16,
                }}
              >
                <Popup>
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-[#F5F0E6]">{zone.name}</p>
                    <p className="uppercase text-[#EAB308]">{zone.type}</p>
                    <p>Severity: {zone.severity}/100</p>
                    <p>Center: ({zone.centerRow}, {zone.centerCol}) • R={zone.radius}</p>
                  </div>
                </Popup>
              </Circle>
            );
          })}

        {/* Dijkstra Route */}
        {dijkstraPositions.length > 1 && (
          <Polyline
            positions={dijkstraPositions}
            pathOptions={{
              color: '#38BDF8',
              weight: 4,
              opacity: 0.85,
              dashArray: '8 6',
            }}
          />
        )}

        {/* A* Route */}
        {astarPositions.length > 1 && (
          <Polyline
            positions={astarPositions}
            pathOptions={{
              color: '#EAB308',
              weight: 4,
              opacity: 0.95,
            }}
          />
        )}

        {/* Start & Destination Highlight Rings */}
        <CircleMarker
          center={toLatLng(startCoord.row, startCoord.col)}
          radius={14}
          pathOptions={{ color: '#16A34A', weight: 2.5, fillColor: '#16A34A', fillOpacity: 0.25 }}
        />
        <CircleMarker
          center={toLatLng(endCoord.row, endCoord.col)}
          radius={14}
          pathOptions={{ color: '#EAB308', weight: 2.5, fillColor: '#D97706', fillOpacity: 0.25 }}
        />

        {/* Key Sites */}
        {sites.map((site) => (
          <CircleMarker
            key={site.id}
            center={toLatLng(site.row, site.col)}
            radius={site.siteType === 'settlement' ? 8 : 6.5}
            pathOptions={{
              color: '#10100E',
              weight: 1.5,
              fillColor: SITE_COLORS[site.siteType],
              fillOpacity: 1,
            }}
          >
            <Popup>
              <div className="space-y-1 text-xs">
                <p className="font-bold text-[#F5F0E6]">{site.name}</p>
                <p className="capitalize text-[#EAB308]">{site.siteType.replace('_', ' ')}</p>
                <p>Sector: {site.sector}</p>
                <p>Grid: ({site.row}, {site.col}) • Risk: {site.environmentalRisk}/100</p>
                <p>Status: <strong className="uppercase">{site.status}</strong></p>
              </div>
            </Popup>
            <Tooltip permanent direction="bottom" offset={[0, 8]} opacity={0.9}>
              <span className="font-mono text-[9px] font-semibold tracking-tight text-[#F5F0E6]">
                {site.name.split(' ')[0]}
              </span>
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
};
