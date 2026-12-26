import React, { useState } from 'react';
import { ArrakisProvider } from './context/ArrakisContext';
import { useArrakis } from './hooks/useArrakis';
import { AppLayout } from './components/layout/AppLayout';
import { PageKey } from './components/layout/Sidebar';
import { ErrorState, LoadingState } from './components/common/LoadingState';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Environmental } from './pages/Environmental';
import { Resources } from './pages/Resources';
import { Navigation } from './pages/Navigation';
import { Security } from './pages/Security';
import { Simulation } from './pages/Simulation';
import { Alerts } from './pages/Alerts';
import { Reports } from './pages/Reports';
import { Users } from './pages/Users';

const Shell: React.FC = () => {
  const { user, data, loading, error, refresh } = useArrakis();
  const [page, setPage] = useState<PageKey>('dashboard');

  if (!user) {
    return <Login />;
  }

  return (
    <AppLayout activePage={page} onNavigate={setPage}>
      {loading && !data ? (
        <LoadingState />
      ) : error && !data ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <>
          {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
          {page === 'environmental' && <Environmental />}
          {page === 'resources' && <Resources />}
          {page === 'navigation' && <Navigation />}
          {page === 'security' && <Security />}
          {page === 'simulation' && <Simulation />}
          {page === 'alerts' && <Alerts />}
          {page === 'reports' && <Reports />}
          {page === 'users' && <Users />}
        </>
      )}
    </AppLayout>
  );
};

export default function App() {
  return (
    <ArrakisProvider>
      <Shell />
    </ArrakisProvider>
  );
}
