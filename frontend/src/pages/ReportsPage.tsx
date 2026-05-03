import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StatusPill } from '../components/StatusPill';
import { useAsync } from '../hooks/useAsync';
import { api } from '../services/api';

export function ReportsPage() {
  const reports = useAsync(() => api.reports(), []);
  const data = reports.data ?? {};
  const salesTrend = (data.salesTrend as any[]) ?? [];
  const supplierPerformance = (data.supplierPerformance as any[]) ?? [];
  const orderStatus = (data.orderStatus as any[]) ?? [];
  const shipmentStatus = (data.shipmentStatus as any[]) ?? [];
  const turnover = (data.inventoryTurnover as any[]) ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-black">Reports & Analytics</h2>
        <p className="text-sm text-ink/60">JOIN, GROUP BY, HAVING, subqueries, views, functions, and cursor-backed report output.</p>
      </div>
      <section className="grid gap-5 xl:grid-cols-2">
        <div className="border border-ink/10 bg-white p-5 shadow-panel">
          <h3 className="mb-4 font-black">Sales Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#126c67" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="border border-ink/10 bg-white p-5 shadow-panel">
          <h3 className="mb-4 font-black">Inventory Turnover</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={turnover}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="turnover_ratio" fill="#b86b3f" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
      <section className="grid gap-5 xl:grid-cols-3">
        <ReportList title="Supplier Performance" rows={supplierPerformance} render={(row) => `${row.name} - rating ${row.rating}`} />
        <ReportList title="Order Status" rows={orderStatus} render={(row) => <><StatusPill value={row.status} /> <b>{row.count}</b></>} />
        <ReportList title="Shipment Status" rows={shipmentStatus} render={(row) => <><StatusPill value={row.status} /> <b>{row.count}</b></>} />
      </section>
      {reports.error && <div className="bg-red-100 p-3 text-red-800">{reports.error}</div>}
    </div>
  );
}

function ReportList({ title, rows, render }: { title: string; rows: any[]; render: (row: any) => React.ReactNode }) {
  return (
    <div className="border border-ink/10 bg-white p-5 shadow-panel">
      <h3 className="mb-4 font-black">{title}</h3>
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="flex items-center justify-between bg-paper px-3 py-2 text-sm">
            {render(row)}
          </div>
        ))}
      </div>
    </div>
  );
}

