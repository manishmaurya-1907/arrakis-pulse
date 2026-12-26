import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Compass,
  Droplets,
  Flame,
  Pickaxe,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useArrakis } from '../hooks/useArrakis';
import { PageHeader } from '../components/common/PageHeader';
import { StatTile } from '../components/common/StatTile';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  SpiceProductionChart,
  ThreatHistoryChart,
  WaterConsumptionChart,
} from '../components/charts/TelemetryCharts';
import { MiningSitesPanel } from '../components/dashboard/MiningSitesPanel';
import { AlertItem } from '../components/alerts/AlertItem';
import { formatKg, formatLiters, formatRelativeTime } from '../utils/format';
import { PageKey } from '../components/layout/Sidebar';

export const Dashboard: React.FC<{ onNavigate: (p: PageKey) => void }> = ({
  onNavigate,
}) => {
  const { data, acknowledgeAlert } = useArrakis();
  if (!data) return null;

  const { inventory, threat, timeSeries, sites, transactions, alerts, securityStatus } = data;
  const threatAccent =
    threat.level === 'Critical'
      ? 'danger'
      : threat.level === 'High'
        ? 'spice'
        : threat.level === 'Moderate'
          ? 'gold'
          : 'success';

  const securityAccent =
    securityStatus === 'Compromised Alert'
      ? 'danger'
      : securityStatus === 'Elevated Watch'
        ? 'gold'
        : 'success';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sector 01 · Strategic Overview"
        title="Command Center Dashboard"
        description="Unified Arrakis survival telemetry integrating sandworm threat prediction, resource allocation, safe route intelligence, and fraud monitoring."
        actions={
          <>
            <button onClick={() => onNavigate('navigation')} className="btn-ghost">
              <Compass className="h-4 w-4 text-[#EAB308]" />
              Open Safe Map
            </button>
            <button onClick={() => onNavigate('simulation')} className="btn-spice">
              <Flame className="h-4 w-4" />
              Launch Simulation Lab
            </button>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatTile
          label="Water Reserves"
          value={formatLiters(inventory.totalWaterLiters)}
          sublabel={`Emergency lock: ${formatLiters(inventory.emergencyReserveLiters)}`}
          icon={<Droplets className="h-5 w-5" />}
          accent={data.allocation.reservePreserved ? 'gold' : 'danger'}
          delay={0.02}
        />
        <StatTile
          label="Spice Inventory"
          value={formatKg(inventory.spiceInventoryKg)}
          sublabel={`+${formatKg(inventory.dailySpiceProduction)} / day output`}
          icon={<Flame className="h-5 w-5" />}
          accent="spice"
          delay={0.05}
        />
        <StatTile
          label="Active Mining Ops"
          value={`${inventory.activeMiningOps} Rigs`}
          sublabel={`${sites.filter((s) => s.siteType === 'mining').length} monitored fields`}
          icon={<Pickaxe className="h-5 w-5" />}
          accent="gold"
          delay={0.08}
        />
        <StatTile
          label="Sandworm Threat"
          value={`${threat.score}/100`}
          sublabel={`Classification: ${threat.level}`}
          icon={<Activity className="h-5 w-5" />}
          accent={threatAccent}
          delay={0.11}
        />
        <StatTile
          label="Active Alerts"
          value={`${data.activeAlertsCount}`}
          sublabel={`${alerts.filter((a) => a.severity === 'critical' && !a.acknowledged).length} critical open`}
          icon={<Bell className="h-5 w-5" />}
          accent={data.activeAlertsCount > 0 ? 'spice' : 'success'}
          delay={0.14}
        />
        <StatTile
          label="Security Status"
          value={securityStatus}
          sublabel={`${data.flaggedTransactionsCount} tx flagged/review`}
          icon={
            securityStatus === 'Nominal' ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5" />
            )
          }
          accent={securityAccent}
          delay={0.17}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard delay={0.1}>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
                Water Consumption
              </h3>
              <p className="text-xs text-[#B5A992]">Rolling 4-hour cistern draw (L)</p>
            </div>
            <StatusBadge label="Live" tone="info" dot />
          </div>
          <WaterConsumptionChart data={timeSeries} />
        </GlassCard>

        <GlassCard delay={0.14}>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
                Spice Production
              </h3>
              <p className="text-xs text-[#B5A992]">Refined melange yield (kg)</p>
            </div>
            <StatusBadge label="Harvesting" tone="spice" dot />
          </div>
          <SpiceProductionChart data={timeSeries} />
        </GlassCard>

        <GlassCard delay={0.18}>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
                Threat History
              </h3>
              <p className="text-xs text-[#B5A992]">Rule-based risk score (0–100)</p>
            </div>
            <StatusBadge
              label={threat.level}
              tone={
                threat.level === 'Critical'
                  ? 'critical'
                  : threat.level === 'High'
                    ? 'high'
                    : threat.level === 'Moderate'
                      ? 'moderate'
                      : 'low'
              }
            />
          </div>
          <ThreatHistoryChart data={timeSeries} />
        </GlassCard>
      </div>

      {/* Mid Grid: Recommendations + Alert Timeline */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <GlassCard className="xl:col-span-2" delay={0.2}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
              Operational Recommendations
            </h3>
            <AlertTriangle className="h-4 w-4 text-[#EAB308]" />
          </div>
          <div className="space-y-2.5">
            {threat.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-lg border border-[#D97706]/20 bg-[#12110E]/75 p-3 text-xs text-[#F5F0E6]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#EAB308]" />
                <span>{rec}</span>
              </div>
            ))}
            {data.allocation.recommendations.slice(0, 2).map((rec, idx) => (
              <div
                key={`alloc-${idx}`}
                className="flex items-start gap-2.5 rounded-lg border border-sky-500/20 bg-[#12110E]/75 p-3 text-xs text-[#F5F0E6]"
              >
                <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="xl:col-span-3" delay={0.22}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
              Alert Timeline
            </h3>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs font-medium text-[#EAB308] hover:underline"
            >
              View All Alerts →
            </button>
          </div>
          <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
            {alerts.slice(0, 5).map((alert) => (
              <AlertItem
                key={alert.id}
                alert={alert}
                compact
                onAcknowledge={acknowledgeAlert}
              />
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Bottom Grid: Recent Transactions + Mining Overview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <GlassCard delay={0.24}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
              Recent Resource Transactions
            </h3>
            <button
              onClick={() => onNavigate('security')}
              className="text-xs font-medium text-[#EAB308] hover:underline"
            >
              Inspect Ledger →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#D97706]/20 text-[10px] uppercase tracking-wider text-[#B5A992]">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Route</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Risk</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D97706]/10">
                {transactions.slice(0, 6).map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#23201A]/50">
                    <td className="py-2.5 pr-3 font-mono text-[#EAB308]">{tx.id}</td>
                    <td className="py-2.5 pr-3">
                      <p className="text-[#F5F0E6] truncate max-w-[190px]">
                        {tx.sender} → {tx.receiver}
                      </p>
                      <p className="text-[10px] text-[#B5A992]">
                        {formatRelativeTime(tx.timestamp)}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[#F5F0E6]">
                      {tx.quantity.toLocaleString()} {tx.resourceType === 'water' ? 'L' : 'kg'}
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{tx.riskScore}</td>
                    <td className="py-2.5">
                      <StatusBadge
                        label={tx.status.replace('_', ' ')}
                        tone={
                          tx.status === 'flagged' || tx.status === 'blocked'
                            ? 'critical'
                            : tx.status === 'under_review'
                              ? 'moderate'
                              : 'low'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard delay={0.26}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
              Mining Location Overview
            </h3>
            <button
              onClick={() => onNavigate('resources')}
              className="text-xs font-medium text-[#EAB308] hover:underline"
            >
              Efficiency Analysis →
            </button>
          </div>
          <MiningSitesPanel sites={sites} />
        </GlassCard>
      </div>
    </div>
  );
};
