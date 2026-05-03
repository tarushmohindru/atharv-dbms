import { useMemo, useState } from 'react';
import { DashboardPage } from './pages/DashboardPage';
import { InventoryPage } from './pages/InventoryPage';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage } from './pages/OrdersPage';
import { ReportsPage } from './pages/ReportsPage';
import { ShipmentsPage } from './pages/ShipmentsPage';
import { SupplierPortalPage } from './pages/SupplierPortalPage';
import { setAuthToken, type Session } from './services/api';
import { Shell, type View } from './components/Shell';

export function App() {
  const [session, setSession] = useState<Session | null>(() => {
    const raw = localStorage.getItem('scm_session');
    return raw ? (JSON.parse(raw) as Session) : null;
  });
  const [view, setView] = useState<View>(session?.user.role === 'SUPPLIER' ? 'supplier' : 'dashboard');

  function login(next: Session) {
    localStorage.setItem('scm_session', JSON.stringify(next));
    setSession(next);
    setView(next.user.role === 'SUPPLIER' ? 'supplier' : 'dashboard');
  }

  function logout() {
    setAuthToken(null);
    localStorage.removeItem('scm_session');
    setSession(null);
  }

  const page = useMemo(() => {
    switch (view) {
      case 'inventory':
        return <InventoryPage />;
      case 'orders':
        return <OrdersPage />;
      case 'shipments':
        return <ShipmentsPage />;
      case 'supplier':
        return <SupplierPortalPage />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <DashboardPage />;
    }
  }, [view]);

  if (!session) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <Shell user={session.user} view={view} onView={setView} onLogout={logout}>
      {page}
    </Shell>
  );
}

