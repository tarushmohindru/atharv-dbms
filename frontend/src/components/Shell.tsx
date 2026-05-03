import {
  BarChart3,
  Boxes,
  ClipboardList,
  Factory,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Truck
} from 'lucide-react';
import type { Role, SessionUser } from '../services/api';

export type View = 'dashboard' | 'inventory' | 'orders' | 'shipments' | 'supplier' | 'reports';
type NavItem = { id: View; label: string; icon: typeof LayoutDashboard; roles: Role[] };

const nav: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'MANAGER'] },
  { id: 'inventory', label: 'Inventory', icon: Boxes, roles: ['ADMIN', 'MANAGER'] },
  { id: 'orders', label: 'Orders', icon: ClipboardList, roles: ['ADMIN', 'MANAGER'] },
  { id: 'shipments', label: 'Shipments', icon: Truck, roles: ['ADMIN', 'MANAGER'] },
  { id: 'supplier', label: 'Supplier', icon: Factory, roles: ['ADMIN', 'MANAGER', 'SUPPLIER'] },
  { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['ADMIN', 'MANAGER'] }
];

export function Shell({
  user,
  view,
  onView,
  onLogout,
  children
}: {
  user: SessionUser;
  view: View;
  onView: (view: View) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const visibleNav = nav.filter((item) => item.roles.includes(user.role));

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-rail text-paper lg:min-h-screen">
        <div className="flex items-center gap-3 border-b border-paper/10 p-5">
          <div className="grid h-11 w-11 place-items-center bg-copper text-paper">
            <PackageCheck size={24} />
          </div>
          <div>
            <div className="text-lg font-black uppercase tracking-wide">SCM Nexus</div>
            <div className="text-xs text-paper/60">Inventory Command</div>
          </div>
        </div>
        <nav className="flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-2">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onView(item.id)}
                className={`flex min-w-max items-center gap-3 px-3 py-3 text-left text-sm transition lg:w-full ${
                  view === item.id ? 'bg-paper text-ink' : 'text-paper/75 hover:bg-paper/10 hover:text-paper'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
      <main>
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 bg-paper/85 px-5 py-4 backdrop-blur">
          <div>
            <div className="text-xs font-bold uppercase text-signal">{user.role}</div>
            <h1 className="text-2xl font-black text-ink">Supply Chain Control Room</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-sm">
              <div className="font-bold">{user.name}</div>
              <div className="text-ink/55">{user.email}</div>
            </div>
            <button
              onClick={onLogout}
              className="grid h-10 w-10 place-items-center border border-ink/15 bg-white hover:bg-ink hover:text-paper"
              title="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <section className="p-5 lg:p-8">{children}</section>
      </main>
    </div>
  );
}
