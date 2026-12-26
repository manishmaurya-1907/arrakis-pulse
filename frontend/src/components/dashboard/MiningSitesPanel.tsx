import React from 'react';
import { Pickaxe } from 'lucide-react';
import { MiningSite } from '../../types';
import { formatKg, formatLiters } from '../../utils/format';
import { StatusBadge } from '../common/StatusBadge';

export const MiningSitesPanel: React.FC<{ sites: MiningSite[] }> = ({ sites }) => {
  const mining = sites.filter((s) => s.siteType === 'mining');

  return (
    <div className="space-y-2.5">
      {mining.map((site) => {
        const tone =
          site.status === 'evacuated'
            ? 'critical'
            : site.status === 'caution'
              ? 'high'
              : site.status === 'suspended'
                ? 'moderate'
                : 'low';
        return (
          <div
            key={site.id}
            className="flex flex-col gap-2 rounded-lg border border-[#D97706]/15 bg-[#12110E]/70 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 rounded-md bg-[#D97706]/15 p-1.5 text-[#EAB308]">
                <Pickaxe className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#F5F0E6]">{site.name}</p>
                <p className="text-xs text-[#B5A992]">
                  {site.sector} • Grid ({site.row},{site.col}) • {site.activeHarvesters} harvesters
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="font-mono text-[#EAB308]">{formatKg(site.spiceOutputKg)}/d</div>
              <div className="font-mono text-sky-300">{formatLiters(site.waterUsageL)}</div>
              <StatusBadge label={`Risk ${site.environmentalRisk}`} tone={site.environmentalRisk >= 70 ? 'critical' : site.environmentalRisk >= 50 ? 'high' : 'low'} />
              <StatusBadge label={site.status} tone={tone} dot />
            </div>
          </div>
        );
      })}
    </div>
  );
};
