import React, { useMemo, useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { useArrakis } from '../hooks/useArrakis';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { AlertItem } from '../components/alerts/AlertItem';

export const Alerts: React.FC = () => {
  const { data, acknowledgeAlert, acknowledgeAllAlerts } = useArrakis();
  const [filter, setFilter] = useState<'all' | 'open' | 'critical' | 'sandworm' | 'security' | 'resource'>('all');

  const alerts = useMemo(() => data?.alerts ?? [], [data?.alerts]);
  const visible = useMemo(() => {
    return alerts.filter((a) => {
      if (filter === 'open') return !a.acknowledged;
      if (filter === 'critical') return a.severity === 'critical';
      if (filter === 'sandworm' || filter === 'security' || filter === 'resource') {
        return a.category === filter;
      }
      return true;
    });
  }, [alerts, filter]);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations Feed · Prioritized Triage"
        title="Alerts & Incidents"
        description="Unified warning queue across environmental sensors, sandworm detection, resource rationing, navigation hazards, and fraud monitoring."
        actions={
          <button onClick={acknowledgeAllAlerts} className="btn-spice">
            <CheckCheck className="h-4 w-4" />
            Acknowledge All
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(['all', 'open', 'critical', 'sandworm', 'security', 'resource'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition ${
              filter === tab
                ? 'border-[#EAB308] bg-[#D97706]/25 text-[#FDE68A]'
                : 'border-[#D97706]/20 bg-[#1B1915] text-[#B5A992] hover:text-[#F5F0E6]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <GlassCard className="space-y-3">
        {visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#B5A992]">
            No alerts match the selected filter.
          </p>
        ) : (
          visible.map((alert) => (
            <AlertItem
              key={alert.id}
              alert={alert}
              onAcknowledge={acknowledgeAlert}
            />
          ))
        )}
      </GlassCard>
    </div>
  );
};
