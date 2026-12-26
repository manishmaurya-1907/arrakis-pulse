import React from 'react';
import {
  Activity,
  Bell,
  Compass,
  Droplets,
  FileBarChart2,
  FlaskConical,
  LayoutDashboard,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';

export type PageKey =
  | 'dashboard'
  | 'environmental'
  | 'resources'
  | 'navigation'
  | 'security'
  | 'simulation'
  | 'alerts'
  | 'reports'
  | 'users';

interface NavItem {
  key: PageKey;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

interface SidebarProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  alertCount: number;
  flaggedCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  alertCount,
  flaggedCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: NavItem[] = [
    { key: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
    { key: 'environmental', label: 'Environmental', icon: Activity },
    { key: 'resources', label: 'Resources', icon: Droplets },
    { key: 'navigation', label: 'Smart Navigation', icon: Compass },
    { key: 'security', label: 'Security & Fraud', icon: ShieldAlert, badge: flaggedCount },
    { key: 'simulation', label: 'Simulation Lab', icon: FlaskConical },
    { key: 'alerts', label: 'Alerts Feed', icon: Bell, badge: alertCount },
    { key: 'reports', label: 'Intel Reports', icon: FileBarChart2 },
    { key: 'users', label: 'Personnel', icon: Users },
  ];

  const handleSelect = (key: PageKey) => {
    onNavigate(key);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-[#D97706]/20 bg-[#14120F]/95 backdrop-blur-xl">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-[#D97706]/20 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAB308]/50 bg-gradient-to-br from-[#D97706]/30 to-[#10100E] shadow-spice">
            <div className="h-3.5 w-3.5 rotate-45 rounded-[2px] bg-[#EAB308] shadow-gold" />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-[0.14em] text-[#F5F0E6]">
              ARRAKIS PULSE
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#D97706]">
              Spice &amp; Sand Protocol
            </p>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="rounded-md p-1 text-[#B5A992] hover:bg-[#24211B] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.key;
          return (
            <button
              key={item.key}
              onClick={() => handleSelect(item.key)}
              className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? 'border border-[#D97706]/45 bg-gradient-to-r from-[#D97706]/25 to-transparent text-[#FDE68A] shadow-[inset_3px_0_0_#EAB308]'
                  : 'border border-transparent text-[#B5A992] hover:bg-[#1B1915] hover:text-[#F5F0E6]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-[#EAB308]' : 'text-[#B5A992]/80 group-hover:text-[#D97706]'
                  }`}
                />
                {item.label}
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="rounded-full bg-[#DC2626]/25 border border-[#DC2626]/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FCA5A5]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer status */}
      <div className="border-t border-[#D97706]/15 p-4 text-[11px] text-[#B5A992]">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#16A34A] animate-pulse" />
            Grid Sync Online
          </span>
          <span className="font-mono text-[#EAB308]">v1.0</span>
        </div>
        <p className="mt-1.5 text-[10px] text-[#B5A992]/70">
          Simulated desert sensor &amp; threat data active.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 w-64">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
