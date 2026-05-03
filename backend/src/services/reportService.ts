import { query } from '../config/db.js';

export async function getDashboardMetrics() {
  const [orders, lowStock, revenue, shipments] = await Promise.all([
    query<{ total_orders: number }>(`SELECT COUNT(*)::INTEGER AS total_orders FROM orders`),
    query<{ low_stock_count: number }>(`SELECT COUNT(*)::INTEGER AS low_stock_count FROM inventory_summary WHERE low_stock = true`),
    query<{ collected_revenue: string }>(`SELECT COALESCE(SUM(amount), 0)::NUMERIC(12,2) AS collected_revenue FROM payments`),
    query<{ active_shipments: number }>(`SELECT COUNT(*)::INTEGER AS active_shipments FROM shipments WHERE status IN ('CREATED', 'IN_TRANSIT')`)
  ]);

  return {
    totalOrders: orders.rows[0]?.total_orders ?? 0,
    lowStockCount: lowStock.rows[0]?.low_stock_count ?? 0,
    collectedRevenue: revenue.rows[0]?.collected_revenue ?? 0,
    activeShipments: shipments.rows[0]?.active_shipments ?? 0
  };
}

export async function getReports() {
  const [inventorySummary, supplierPerformance, orderStatus, shipmentStatus, salesTrend, turnover] =
    await Promise.all([
      query(
        `SELECT category,
                COUNT(*)::INTEGER AS sku_count,
                SUM(quantity)::INTEGER AS units_on_hand,
                SUM(CASE WHEN low_stock THEN 1 ELSE 0 END)::INTEGER AS low_stock_items
         FROM inventory_summary
         GROUP BY category
         HAVING SUM(quantity) >= 0
         ORDER BY category`
      ),
      query(
        `SELECT s.supplier_id, s.name, s.rating,
                COUNT(sd.delivery_id)::INTEGER AS delivery_count,
                ROUND(AVG(sd.quality_score), 2) AS avg_quality,
                SUM(CASE WHEN sd.delivered_date <= sd.expected_date THEN 1 ELSE 0 END)::INTEGER AS on_time_deliveries
         FROM suppliers s
         LEFT JOIN supplier_deliveries sd ON sd.supplier_id = s.supplier_id
         GROUP BY s.supplier_id
         ORDER BY s.rating DESC`
      ),
      query(
        `SELECT status, COUNT(*)::INTEGER AS count
         FROM orders
         GROUP BY status
         ORDER BY status`
      ),
      query(
        `SELECT status, COUNT(*)::INTEGER AS count
         FROM shipments
         GROUP BY status
         ORDER BY status`
      ),
      query(
        `SELECT date_trunc('day', o.order_date)::DATE AS day,
                COUNT(*)::INTEGER AS orders,
                SUM(calculate_total_cost(o.order_id))::NUMERIC(12,2) AS sales
         FROM orders o
         WHERE o.status NOT IN ('REJECTED', 'CANCELLED')
         GROUP BY day
         ORDER BY day DESC
         LIMIT 14`
      ),
      query(
        `SELECT p.product_id, p.name,
                SUM(CASE WHEN im.movement_type = 'SALE' THEN ABS(im.quantity_delta) ELSE 0 END)::INTEGER AS units_sold,
                COALESCE(AVG(i.quantity), 0)::NUMERIC(12,2) AS avg_stock,
                CASE
                  WHEN COALESCE(AVG(i.quantity), 0) = 0 THEN 0
                  ELSE ROUND(SUM(CASE WHEN im.movement_type = 'SALE' THEN ABS(im.quantity_delta) ELSE 0 END)::NUMERIC / AVG(i.quantity), 2)
                END AS turnover_ratio
         FROM products p
         LEFT JOIN inventory i ON i.product_id = p.product_id
         LEFT JOIN inventory_movements im ON im.product_id = p.product_id
         GROUP BY p.product_id
         ORDER BY turnover_ratio DESC
         LIMIT 10`
      )
    ]);

  return {
    inventorySummary: inventorySummary.rows,
    supplierPerformance: supplierPerformance.rows,
    orderStatus: orderStatus.rows,
    shipmentStatus: shipmentStatus.rows,
    salesTrend: salesTrend.rows.reverse(),
    inventoryTurnover: turnover.rows
  };
}

export async function getWarehouseReport(warehouseId: number) {
  const result = await query(`SELECT * FROM generate_warehouse_inventory_report($1)`, [warehouseId]);
  return result.rows;
}
