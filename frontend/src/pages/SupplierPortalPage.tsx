import { FormEvent, useState } from 'react';
import { Factory } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { api } from '../services/api';

export function SupplierPortalPage() {
  const portal = useAsync(() => api.supplierPortal(), []);
  const [productId, setProductId] = useState('');
  const [availableQuantity, setAvailableQuantity] = useState(0);
  const supplier = portal.data?.supplier;
  const products = portal.data?.products ?? [];

  async function update(event: FormEvent) {
    event.preventDefault();
    await api.updateAvailability({ productId: Number(productId), availableQuantity: Number(availableQuantity) });
    await portal.reload();
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="bg-rail p-6 text-paper shadow-panel">
          <div className="flex items-center gap-3">
            <Factory />
            <div>
              <h2 className="text-2xl font-black">{supplier?.name ?? 'Supplier Portal'}</h2>
              <p className="text-paper/60">{supplier?.contact}</p>
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div>
              <div className="text-xs uppercase text-paper/55">Stored Rating</div>
              <div className="text-3xl font-black">{supplier?.rating ?? '--'}</div>
            </div>
            <div>
              <div className="text-xs uppercase text-paper/55">Calculated Rating</div>
              <div className="text-3xl font-black">{supplier?.calculated_rating ?? '--'}</div>
            </div>
            <div>
              <div className="text-xs uppercase text-paper/55">Products</div>
              <div className="text-3xl font-black">{products.length}</div>
            </div>
          </div>
        </div>
        <form onSubmit={update} className="border border-ink/10 bg-limewash p-5 shadow-panel">
          <h3 className="mb-4 font-black">Update Availability</h3>
          <select className="mb-3 w-full border border-ink/20 bg-white px-3 py-2" value={productId} onChange={(e) => setProductId(e.target.value)} required>
            <option value="">Product</option>
            {products.map((product: any) => (
              <option key={product.product_id} value={product.product_id}>
                {product.name}
              </option>
            ))}
          </select>
          <input
            className="mb-3 w-full border border-ink/20 bg-white px-3 py-2"
            type="number"
            min="0"
            value={availableQuantity}
            onChange={(e) => setAvailableQuantity(Number(e.target.value))}
          />
          <button className="w-full bg-signal px-4 py-3 font-black uppercase text-white">Update</button>
        </form>
      </section>
      <div className="overflow-auto border border-ink/10 bg-white shadow-panel">
        <table className="min-w-full text-sm">
          <thead className="bg-rail text-left text-paper">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">SKU</th>
              <th className="p-3">Lead Time</th>
              <th className="p-3">Available</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product: any) => (
              <tr key={product.product_id} className="border-t border-ink/10">
                <td className="p-3 font-bold">{product.name}</td>
                <td className="p-3">{product.category}</td>
                <td className="p-3">{product.supplier_sku}</td>
                <td className="p-3">{product.lead_time_days} days</td>
                <td className="p-3">{product.available_quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {portal.error && <div className="bg-red-100 p-3 text-red-800">{portal.error}</div>}
    </div>
  );
}

