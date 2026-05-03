import { query, withTransaction } from '../config/db.js';

export interface OrderItemInput {
  productId: number;
  warehouseId: number;
  quantity: number;
}

export async function createOrder(input: {
  customerId: number;
  items: OrderItemInput[];
  approvedBy: number | null;
}) {
  return withTransaction(async (client) => {
    const result = await client.query<{ p_order_id: number }>(
      `CALL process_order($1, $2::jsonb, $3, $4::bigint)`,
      [input.customerId, JSON.stringify(input.items), input.approvedBy, null]
    );
    const orderId = result.rows[0]?.p_order_id;
    const order = await client.query(
      `SELECT o.*, calculate_total_cost(o.order_id) AS total_cost
       FROM orders o
       WHERE o.order_id = $1`,
      [orderId]
    );
    return order.rows[0];
  });
}

export async function listOrders(status?: string) {
  const params: unknown[] = [];
  const where = status ? 'WHERE o.status = $1' : '';
  if (status) params.push(status);

  const result = await query(
    `SELECT
       o.order_id,
       o.customer_id,
       c.name AS customer_name,
       o.order_date,
       o.status,
       o.notes,
       calculate_total_cost(o.order_id) AS total_cost,
       COALESCE(json_agg(
         json_build_object(
           'orderItemId', oi.order_item_id,
           'productId', oi.product_id,
           'productName', p.name,
           'warehouseId', oi.warehouse_id,
           'warehouseLocation', w.location,
           'quantity', oi.quantity,
           'unitPrice', oi.unit_price,
           'lineTotal', oi.line_total
         )
       ) FILTER (WHERE oi.order_item_id IS NOT NULL), '[]') AS items
     FROM orders o
     JOIN customers c ON c.customer_id = o.customer_id
     LEFT JOIN order_items oi ON oi.order_id = o.order_id
     LEFT JOIN products p ON p.product_id = oi.product_id
     LEFT JOIN warehouses w ON w.warehouse_id = oi.warehouse_id
     ${where}
     GROUP BY o.order_id, c.name
     ORDER BY o.order_date DESC`,
    params
  );
  return result.rows;
}

export async function updateOrderStatus(orderId: number, status: string, userId: number) {
  const result = await query(
    `UPDATE orders
     SET status = $1::order_status,
         approved_by = CASE WHEN $1::order_status = 'APPROVED' THEN $3 ELSE approved_by END
     WHERE order_id = $2
     RETURNING *`,
    [status, orderId, userId]
  );
  return result.rows[0];
}

export async function listCustomers() {
  const result = await query(
    `SELECT c.*,
      COALESCE(SUM(CASE WHEN o.status NOT IN ('REJECTED', 'CANCELLED', 'DELIVERED') THEN calculate_total_cost(o.order_id) ELSE 0 END), 0)::NUMERIC(12,2) AS open_credit
     FROM customers c
     LEFT JOIN orders o ON o.customer_id = c.customer_id
     GROUP BY c.customer_id
     ORDER BY c.name`
  );
  return result.rows;
}

