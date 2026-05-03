import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { StatusPill } from '../components/StatusPill';
import { useAsync } from '../hooks/useAsync';
import { api } from '../services/api';

export function OrdersPage() {
  const orders = useAsync(() => api.orders(), []);
  const products = useAsync(() => api.products(), []);
  const warehouses = useAsync(() => api.warehouses(), []);
  const customers = useAsync(() => api.customers(), []);
  const [customerId, setCustomerId] = useState('');
  const [item, setItem] = useState({ productId: '', warehouseId: '', quantity: 1 });

  async function create(event: FormEvent) {
    event.preventDefault();
    await api.createOrder({
      customerId: Number(customerId),
      items: [{ productId: Number(item.productId), warehouseId: Number(item.warehouseId), quantity: Number(item.quantity) }]
    });
    await orders.reload();
  }

  async function status(orderId: number, next: string) {
    await api.updateOrderStatus(orderId, next);
    await orders.reload();
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <section className="overflow-auto border border-ink/10 bg-white shadow-panel">
        <table className="min-w-full text-sm">
          <thead className="bg-rail text-left text-paper">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Items</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(orders.data ?? []).map((order) => (
              <tr key={order.order_id} className="border-t border-ink/10 align-top">
                <td className="p-3 font-black">#{order.order_id}</td>
                <td className="p-3">{order.customer_name}</td>
                <td className="p-3">
                  {(order.items ?? []).map((line: any) => (
                    <div key={line.orderItemId}>
                      {line.quantity} x {line.productName}
                    </div>
                  ))}
                </td>
                <td className="p-3">${order.total_cost}</td>
                <td className="p-3">
                  <StatusPill value={order.status} />
                </td>
                <td className="space-x-2 p-3">
                  <button className="bg-signal px-3 py-2 text-xs font-bold text-white" onClick={() => status(order.order_id, 'APPROVED')}>
                    Approve
                  </button>
                  <button className="bg-red-700 px-3 py-2 text-xs font-bold text-white" onClick={() => status(order.order_id, 'REJECTED')}>
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <form onSubmit={create} className="border border-ink/10 bg-limewash p-5 shadow-panel">
        <div className="mb-4 flex items-center gap-2">
          <Plus size={18} />
          <h2 className="font-black">Process Order</h2>
        </div>
        <select className="mb-3 w-full border border-ink/20 bg-white px-3 py-2" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
          <option value="">Customer</option>
          {(customers.data ?? []).map((customer) => (
            <option key={customer.customer_id} value={customer.customer_id}>
              {customer.name} (${customer.credit_limit} limit)
            </option>
          ))}
        </select>
        <select
          className="mb-3 w-full border border-ink/20 bg-white px-3 py-2"
          value={item.productId}
          onChange={(e) => setItem({ ...item, productId: e.target.value })}
          required
        >
          <option value="">Product</option>
          {(products.data ?? []).map((product) => (
            <option key={product.product_id} value={product.product_id}>
              {product.name}
            </option>
          ))}
        </select>
        <select
          className="mb-3 w-full border border-ink/20 bg-white px-3 py-2"
          value={item.warehouseId}
          onChange={(e) => setItem({ ...item, warehouseId: e.target.value })}
          required
        >
          <option value="">Warehouse</option>
          {(warehouses.data ?? []).map((warehouse) => (
            <option key={warehouse.warehouse_id} value={warehouse.warehouse_id}>
              {warehouse.location}
            </option>
          ))}
        </select>
        <input
          className="mb-3 w-full border border-ink/20 bg-white px-3 py-2"
          type="number"
          min="1"
          value={item.quantity}
          onChange={(e) => setItem({ ...item, quantity: Number(e.target.value) })}
        />
        <button className="w-full bg-signal px-4 py-3 font-black uppercase text-white">Run Process_Order</button>
        {orders.error && <div className="mt-3 bg-red-100 p-3 text-sm text-red-800">{orders.error}</div>}
      </form>
    </div>
  );
}

