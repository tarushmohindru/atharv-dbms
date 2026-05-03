import { query } from '../config/db.js';

export async function getSupplierPortal(supplierId: number) {
  const [supplier, products, deliveries] = await Promise.all([
    query(`SELECT *, calculate_supplier_rating(supplier_id) AS calculated_rating FROM suppliers WHERE supplier_id = $1`, [
      supplierId
    ]),
    query(
      `SELECT p.product_id, p.name, p.category, p.price, ps.lead_time_days, ps.available_quantity, ps.supplier_sku
       FROM product_suppliers ps
       JOIN products p ON p.product_id = ps.product_id
       WHERE ps.supplier_id = $1
       ORDER BY p.name`,
      [supplierId]
    ),
    query(
      `SELECT sd.*, p.name AS product_name
       FROM supplier_deliveries sd
       JOIN products p ON p.product_id = sd.product_id
       WHERE sd.supplier_id = $1
       ORDER BY sd.created_at DESC
       LIMIT 20`,
      [supplierId]
    )
  ]);

  return {
    supplier: supplier.rows[0],
    products: products.rows,
    deliveries: deliveries.rows
  };
}

export async function updateSupplierAvailability(input: {
  supplierId: number;
  productId: number;
  availableQuantity: number;
}) {
  const result = await query(
    `UPDATE product_suppliers
     SET available_quantity = $1
     WHERE supplier_id = $2 AND product_id = $3
     RETURNING *`,
    [input.availableQuantity, input.supplierId, input.productId]
  );
  return result.rows[0];
}

