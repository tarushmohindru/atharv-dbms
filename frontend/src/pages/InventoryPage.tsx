import { FormEvent, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { StatusPill } from '../components/StatusPill';
import { useAsync } from '../hooks/useAsync';
import { api } from '../services/api';

export function InventoryPage() {
  const [search, setSearch] = useState('');
  const [draftSearch, setDraftSearch] = useState('');
  const [adjustment, setAdjustment] = useState({ productId: '', warehouseId: '', quantityDelta: 0 });
  const inventory = useAsync(() => api.inventory(search), [search]);
  const products = useAsync(() => api.products(), []);
  const warehouses = useAsync(() => api.warehouses(), []);

  const lowStock = useMemo(() => (inventory.data ?? []).filter((row) => row.low_stock), [inventory.data]);

  async function adjust(event: FormEvent) {
    event.preventDefault();
    await api.adjustInventory({
      productId: Number(adjustment.productId),
      warehouseId: Number(adjustment.warehouseId),
      quantityDelta: Number(adjustment.quantityDelta)
    });
    await inventory.reload();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black">Inventory Management</h2>
          <p className="text-sm text-ink/60">{lowStock.length} SKU-location pairs are at or below reorder point.</p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(draftSearch);
          }}
          className="flex gap-2"
        >
          <input
            className="border border-ink/20 bg-white px-3 py-2"
            placeholder="Filter product/category"
            value={draftSearch}
            onChange={(event) => setDraftSearch(event.target.value)}
          />
          <button className="bg-rail px-4 py-2 font-bold text-paper">Filter</button>
        </form>
      </div>

      <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="table-scroll overflow-auto border border-ink/10 bg-white shadow-panel">
          <table className="min-w-full text-sm">
            <thead className="bg-rail text-left text-paper">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Warehouse</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Reorder</th>
                <th className="p-3">State</th>
              </tr>
            </thead>
            <tbody>
              {(inventory.data ?? []).map((row) => (
                <tr key={row.inventory_id} className="border-t border-ink/10">
                  <td className="p-3 font-bold">{row.product_name}</td>
                  <td className="p-3">{row.category}</td>
                  <td className="p-3">{row.warehouse_location}</td>
                  <td className="p-3">{row.quantity}</td>
                  <td className="p-3">{row.reorder_point}</td>
                  <td className="p-3">
                    <StatusPill value={row.low_stock ? 'LOW_STOCK' : 'HEALTHY'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form onSubmit={adjust} className="border border-ink/10 bg-limewash p-5 shadow-panel">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={18} />
            <h3 className="font-black">Stock Adjustment</h3>
          </div>
          <select
            className="mb-3 w-full border border-ink/20 bg-white px-3 py-2"
            value={adjustment.productId}
            onChange={(event) => setAdjustment({ ...adjustment, productId: event.target.value })}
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
            value={adjustment.warehouseId}
            onChange={(event) => setAdjustment({ ...adjustment, warehouseId: event.target.value })}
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
            value={adjustment.quantityDelta}
            onChange={(event) => setAdjustment({ ...adjustment, quantityDelta: Number(event.target.value) })}
          />
          <button className="w-full bg-signal px-4 py-3 font-black uppercase text-white">Apply</button>
        </form>
      </section>
      {inventory.error && <div className="bg-red-100 p-3 text-red-800">{inventory.error}</div>}
    </div>
  );
}
