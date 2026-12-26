import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { AlertRecord } from '../../types';
import { formatRelativeTime } from '../../utils/format';
import { StatusBadge } from '../common/StatusBadge';

interface AlertItemProps {
  alert: AlertRecord;
  onAcknowledge?: (id: string) => void;
  compact?: boolean;
}

export const AlertItem: React.FC<AlertItemProps> = ({
  alert,
  onAcknowledge,
  compact = false,
}) => {
  const tone =
    alert.severity === 'critical'
      ? 'critical'
      : alert.severity === 'high'
        ? 'high'
        : alert.severity === 'warning'
          ? 'moderate'
          : 'info';

  const Icon =
    alert.severity === 'critical'
      ? ShieldAlert
      : alert.severity === 'high' || alert.severity === 'warning'
        ? AlertTriangle
        : Info;

  return (
    <div
      className={`rounded-lg border p-3 transition-colors ${
        alert.acknowledged
          ? 'border-[#D97706]/10 bg-[#14120F]/55 opacity-70'
          : alert.severity === 'critical'
            ? 'border-[#DC2626]/40 bg-[#DC2626]/10'
            : 'border-[#D97706]/25 bg-[#1B1915]/80'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 rounded-md p-1.5 ${
            alert.severity === 'critical'
              ? 'bg-[#DC2626]/20 text-[#FCA5A5]'
              : alert.severity === 'high'
                ? 'bg-[#D97706]/20 text-[#FDBA74]'
                : alert.severity === 'warning'
                  ? 'bg-[#EAB308]/15 text-[#FDE047]'
                  : 'bg-sky-500/15 text-sky-300'
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#F5F0E6]">{alert.title}</p>
            <div className="flex items-center gap-2">
              <StatusBadge label={alert.severity} tone={tone} />
              <span className="font-mono text-[10px] text-[#B5A992]">
                {formatRelativeTime(alert.createdAt)}
              </span>
            </div>
          </div>
          <p className={`mt-1 text-xs text-[#B5A992] ${compact ? 'line-clamp-2' : ''}`}>
            {alert.message}
          </p>
          {!compact && (
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#B5A992]/80">
              <span>
                Source: <span className="text-[#F5F0E6]">{alert.source}</span> • Category:{' '}
                <span className="uppercase">{alert.category}</span>
              </span>
              {!alert.acknowledged && onAcknowledge && (
                <button
                  onClick={() => onAcknowledge(alert.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#16A34A]/40 bg-[#16A34A]/15 px-2.5 py-1 text-[11px] font-medium text-[#86EFAC] hover:bg-[#16A34A]/25"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Acknowledge
                </button>
              )}
              {alert.acknowledged && (
                <span className="inline-flex items-center gap-1 text-[#86EFAC]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Acknowledged
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
