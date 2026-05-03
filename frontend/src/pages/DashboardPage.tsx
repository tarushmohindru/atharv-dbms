import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StatCard } from '../components/StatCard';
import { StatusPill } from '../components/StatusPill';
import { useAsync } from '../hooks/useAsync';
import { api } from '../services/api';

export function DashboardPage() {
  const metrics = useAsync(() => api.dashboard(), []);
  const reports = useAsync(() => api.reports(), []);
  const inventorySummary = (reports.data?.inventorySummary as any[]) ?? [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Orders" value={String(metrics.data?.totalOrders ?? 0)} />
        <StatCard label="Low Stock Alerts" value={String(metrics.data?.lowStockCount ?? 0)} tone="copper" />
        <StatCard label="Active Shipments" value={String(metrics.data?.activeShipments ?? 0)} tone="green" />
        <StatCard label="Collected Revenue" value={`$${metrics.data?.collectedRevenue ?? 0}`} />
      </div>
      <section className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="border border-ink/10 bg-white p-5 shadow-panel">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-black">Inventory by Category</h2>
            <StatusPill value="Live SQL View" />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventorySummary}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="units_on_hand" fill="#126c67" />
                <Bar dataKey="low_stock_items" fill="#b86b3f" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="metric-band border border-ink/10 p-5 shadow-panel">
          <h2 className="text-xl font-black">DBMS Controls</h2>
          <div className="mt-4 space-y-3 text-sm font-semibold">
            <div className="bg-paper p-3">`process_order` uses row-level locks and atomic stock deduction.</div>
            <div className="bg-paper p-3">Shipment updates call one stored procedure for shipment and order state.</div>
            <div className="bg-paper p-3">Reports are native SQL aggregations, not client-side totals.</div>
          </div>
        </div>
      </section>
      {(metrics.error || reports.error) && <div className="bg-red-100 p-3 text-red-800">{metrics.error || reports.error}</div>}
      {(metrics.loading || reports.loading) && <div className="text-sm font-bold text-ink/50">Loading operations data...</div>}
    </div>
  );
}

