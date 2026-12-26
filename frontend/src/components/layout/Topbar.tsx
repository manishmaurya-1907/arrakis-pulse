import React from 'react';
import { LogOut, Menu, RefreshCw, Shield } from 'lucide-react';
import { ThreatLevel, UserProfile } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface TopbarProps {
  user: UserProfile | null;
  threatScore?: number;
  threatLevel?: ThreatLevel;
  storageMode?: 'supabase' | 'memory';
  onOpenMobile: () => void;
  onRefresh: () => void;
  onLogout: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  user,
  threatScore,
  threatLevel,
  storageMode,
  onOpenMobile,
  onRefresh,
  onLogout,
}) => {
  const tone =
    threatLevel === 'Critical'
      ? 'critical'
      : threatLevel === 'High'
        ? 'high'
        : threatLevel === 'Moderate'
          ? 'moderate'
          : 'low';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#D97706]/20 bg-[#10100E]/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="rounded-lg border border-[#D97706]/25 bg-[#1B1915] p-2 text-[#F5F0E6] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        {threatScore !== undefined && threatLevel && (
          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-[#B5A992] sm:inline">
              Worm Threat:
            </span>
            <StatusBadge
              label={`${threatScore}/100 · ${threatLevel}`}
              tone={tone}
              dot
            />
          </div>
        )}

        {storageMode && (
          <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-[#D97706]/25 bg-[#1B1915] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#B5A992]">
            <Shield className="h-3 w-3 text-[#EAB308]" />
            DB: {storageMode === 'supabase' ? 'Supabase PG' : 'Local Live Store'}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onRefresh}
          className="rounded-lg border border-[#D97706]/25 bg-[#1B1915] p-2 text-[#B5A992] transition hover:border-[#EAB308]/50 hover:text-[#F5F0E6]"
          title="Refresh telemetry"
        >
          <RefreshCw className="h-4 w-4" />
        </button>

        {user && (
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold text-[#F5F0E6]">{user.fullName}</p>
            <p className="font-mono text-[10px] uppercase text-[#EAB308]">
              {user.callsign} · {user.role.replace('_', ' ')}
            </p>
          </div>
        )}

        <button
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D97706]/25 bg-[#1B1915] px-2.5 py-1.5 text-xs font-medium text-[#B5A992] transition hover:border-[#DC2626]/50 hover:text-[#FCA5A5]"
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};
