import { query, withTransaction } from '../config/db.js';

export async function getInventory(filters: { warehouseId?: number; search?: string }) {
  const params: unknown[] = [];
  const where: string[] = [];

  if (filters.warehouseId) {
    params.push(filters.warehouseId);
    where.push(`warehouse_id = $${params.length}`);
  }

  if (filters.search) {
    params.push(`%${filters.search}%`);
    where.push(`(product_name ILIKE $${params.length} OR category ILIKE $${params.length})`);
  }

  const sql = `
    SELECT *
    FROM inventory_summary
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY low_stock DESC, product_name ASC
  `;

  const result = await query(sql, params);
  return result.rows;
}

export async function adjustInventory(input: {
  productId: number;
  warehouseId: number;
  quantityDelta: number;
}) {
  return withTransaction(async (client) => {
    const inventory = await client.query<{ inventory_id: number; quantity: number }>(
      `SELECT inventory_id, quantity
       FROM inventory
       WHERE product_id = $1 AND warehouse_id = $2
       FOR UPDATE`,
      [input.productId, input.warehouseId]
    );

    if (!inventory.rows[0]) {
      throw new Error(`INVENTORY_NOT_FOUND: product ${input.productId} warehouse ${input.warehouseId}`);
    }

    const nextQuantity = inventory.rows[0].quantity + input.quantityDelta;
    if (nextQuantity < 0) {
      throw new Error(`INSUFFICIENT_STOCK: adjustment would make stock negative`);
    }

    const updated = await client.query(
      `UPDATE inventory
       SET quantity = $1
       WHERE inventory_id = $2
       RETURNING *`,
      [nextQuantity, inventory.rows[0].inventory_id]
    );

    await client.query(
      `INSERT INTO inventory_movements (
        inventory_id, product_id, warehouse_id, movement_type, quantity_delta, reference_table, reference_id
       )
       VALUES ($1, $2, $3, 'ADJUSTMENT', $4, 'api_adjustment', $1)`,
      [inventory.rows[0].inventory_id, input.productId, input.warehouseId, input.quantityDelta]
    );

    return updated.rows[0];
  });
}

export async function getProducts() {
  const result = await query(
    `SELECT p.*, COALESCE(SUM(i.quantity), 0)::INTEGER AS total_stock
     FROM products p
     LEFT JOIN inventory i ON i.product_id = p.product_id
     GROUP BY p.product_id
     ORDER BY p.name`
  );
  return result.rows;
}

export async function getWarehouses() {
  const result = await query(
    `SELECT w.*,
       COALESCE(SUM(i.quantity), 0)::INTEGER AS total_units,
       ROUND((COALESCE(SUM(i.quantity), 0)::NUMERIC / w.capacity) * 100, 2) AS utilization_percent
     FROM warehouses w
     LEFT JOIN inventory i ON i.warehouse_id = w.warehouse_id
     GROUP BY w.warehouse_id
     ORDER BY w.location`
  );
  return result.rows;
}

