import React from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useArrakis } from '../hooks/useArrakis';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { downloadFile, formatKg, formatLiters } from '../utils/format';

export const Reports: React.FC = () => {
  const { data } = useArrakis();
  if (!data) return null;

  const exportJson = () => {
    const payload = {
      reportTitle: 'ARRAKIS PULSE Executive Survival Report',
      generatedAt: new Date().toISOString(),
      isSimulated: true,
      inventory: data.inventory,
      threat: data.threat,
      allocation: data.allocation,
      flaggedTransactions: data.transactions.filter((t) => t.status === 'flagged'),
      simulationRuns: data.simulationRuns,
    };
    downloadFile('arrakis-pulse-report.json', JSON.stringify(payload, null, 2), 'application/json');
  };

  const exportCsv = () => {
    const header = 'ID,Sender,Receiver,Resource,Quantity,RiskScore,RiskLevel,Status,Timestamp\n';
    const rows = data.transactions
      .map(
        (t) =>
          `${t.id},"${t.sender}","${t.receiver}",${t.resourceType},${t.quantity},${t.riskScore},${t.riskLevel},${t.status},${t.timestamp}`
      )
      .join('\n');
    downloadFile('arrakis-pulse-transactions.csv', header + rows, 'text/csv');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence Archive · Exportable Briefings"
        title="Executive Reports"
        description="Structured operational summaries and exportable snapshots for Guild command reviews, post-simulation debriefs, and audit compliance."
        actions={
          <>
            <button onClick={exportCsv} className="btn-ghost">
              <FileSpreadsheet className="h-4 w-4 text-[#16A34A]" />
              Export Ledger CSV
            </button>
            <button onClick={exportJson} className="btn-spice">
              <Download className="h-4 w-4" />
              Export Full JSON Report
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard className="space-y-2">
          <div className="flex items-center gap-2 text-[#EAB308]">
            <FileText className="h-4 w-4" />
            <h3 className="font-display text-sm font-semibold">Environmental Readiness</h3>
          </div>
          <p className="font-display text-3xl font-bold">{data.threat.score}/100</p>
          <StatusBadge label={data.threat.level} tone={data.threat.level === 'Critical' ? 'critical' : data.threat.level === 'High' ? 'high' : data.threat.level === 'Moderate' ? 'moderate' : 'low'} />
          <p className="text-xs text-[#B5A992]">
            Active Danger Zones: {data.dangerZones.length} · Simulated telemetry model
          </p>
        </GlassCard>

        <GlassCard className="space-y-2">
          <div className="flex items-center gap-2 text-sky-400">
            <FileText className="h-4 w-4" />
            <h3 className="font-display text-sm font-semibold">Resource Sustainability</h3>
          </div>
          <p className="font-display text-3xl font-bold">{formatLiters(data.inventory.totalWaterLiters)}</p>
          <StatusBadge label={data.allocation.reservePreserved ? 'Reserve Protected' : 'Reserve Breached'} tone={data.allocation.reservePreserved ? 'low' : 'critical'} />
          <p className="text-xs text-[#B5A992]">
            Spice Inventory: {formatKg(data.inventory.spiceInventoryKg)} · Unmet: {formatLiters(data.allocation.totalUnmetDemand)}
          </p>
        </GlassCard>

        <GlassCard className="space-y-2">
          <div className="flex items-center gap-2 text-[#FCA5A5]">
            <FileText className="h-4 w-4" />
            <h3 className="font-display text-sm font-semibold">Security Posture</h3>
          </div>
          <p className="font-display text-3xl font-bold">{data.flaggedTransactionsCount}</p>
          <StatusBadge label={data.securityStatus} tone={data.flaggedTransactionsCount > 0 ? 'high' : 'low'} />
          <p className="text-xs text-[#B5A992]">
            Total Transactions Audited: {data.transactions.length} · Audit Events: {data.auditLogs.length}
          </p>
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="mb-3 font-display text-sm font-semibold">
          Recent Simulation Assessments ({data.simulationRuns.length})
        </h3>
        {data.simulationRuns.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#B5A992]">
            No simulations executed in this session yet. Run a scenario in the Simulation Lab to populate debriefs.
          </p>
        ) : (
          <div className="space-y-3">
            {data.simulationRuns.map((sim) => (
              <div
                key={sim.id}
                className="rounded-lg border border-[#D97706]/20 bg-[#12110E]/75 p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[#EAB308]">{sim.id}</span>
                    <span className="ml-2 font-semibold text-[#F5F0E6]">{sim.scenarioName}</span>
                  </div>
                  <StatusBadge
                    label={`Survival ${sim.survivalIndex}/100`}
                    tone={sim.survivalIndex >= 75 ? 'low' : sim.survivalIndex >= 50 ? 'moderate' : 'critical'}
                  />
                </div>
                <p className="mt-1.5 text-[#B5A992]">{sim.finalSummary}</p>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
};
