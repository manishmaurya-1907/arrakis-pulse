import React, { useState } from 'react';
import { Sidebar, PageKey } from './Sidebar';
import { Topbar } from './Topbar';
import { useArrakis } from '../../hooks/useArrakis';

interface AppLayoutProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activePage,
  onNavigate,
  children,
}) => {
  const { user, data, refresh, logout } = useArrakis();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen arrakis-bg text-[#F5F0E6]">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        alertCount={data?.activeAlertsCount ?? 0}
        flaggedCount={data?.flaggedTransactionsCount ?? 0}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar
          user={user}
          threatScore={data?.threat.score}
          threatLevel={data?.threat.level}
          storageMode={data?.storageMode}
          onOpenMobile={() => setMobileOpen(true)}
          onRefresh={refresh}
          onLogout={logout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
