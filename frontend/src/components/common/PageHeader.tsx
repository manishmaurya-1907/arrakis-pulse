import React from 'react';
import { StatusBadge } from './StatusBadge';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  simulated?: boolean;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  simulated = true,
  actions,
}) => {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#EAB308]">
            {eyebrow}
          </span>
          {simulated && <StatusBadge label="Simulated Telemetry" tone="spice" dot />}
        </div>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#F5F0E6]">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#B5A992]">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
};
