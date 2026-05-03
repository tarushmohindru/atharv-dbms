import { useState } from 'react';
import { StatusPill } from '../components/StatusPill';
import { useAsync } from '../hooks/useAsync';
import { api } from '../services/api';

export function ShipmentsPage() {
  const shipments = useAsync(() => api.shipments(), []);
  const [carrier, setCarrier] = useState('DHL Freight');

  async function update(shipmentId: number, status: string) {
    await api.updateShipment(shipmentId, { status, carrier });
    await shipments.reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black">Shipment Tracking</h2>
          <p className="text-sm text-ink/60">Stored procedure updates shipment and order state in one transaction.</p>
        </div>
        <input className="border border-ink/20 bg-white px-3 py-2" value={carrier} onChange={(e) => setCarrier(e.target.value)} />
      </div>
      <div className="overflow-auto border border-ink/10 bg-white shadow-panel">
        <table className="min-w-full text-sm">
          <thead className="bg-rail text-left text-paper">
            <tr>
              <th className="p-3">Shipment</th>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Carrier</th>
              <th className="p-3">Tracking</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(shipments.data ?? []).map((shipment) => (
              <tr key={shipment.shipment_id} className="border-t border-ink/10">
                <td className="p-3 font-black">#{shipment.shipment_id}</td>
                <td className="p-3">#{shipment.order_id}</td>
                <td className="p-3">{shipment.customer_name}</td>
                <td className="p-3">{shipment.carrier}</td>
                <td className="p-3">{shipment.tracking}</td>
                <td className="p-3">
                  <StatusPill value={shipment.status} />
                </td>
                <td className="space-x-2 p-3">
                  <button className="bg-rail px-3 py-2 text-xs font-bold text-paper" onClick={() => update(shipment.shipment_id, 'IN_TRANSIT')}>
                    Dispatch
                  </button>
                  <button className="bg-signal px-3 py-2 text-xs font-bold text-white" onClick={() => update(shipment.shipment_id, 'DELIVERED')}>
                    Deliver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

