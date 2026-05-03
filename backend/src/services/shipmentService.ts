import { query, withTransaction } from '../config/db.js';

export async function listShipments() {
  const result = await query(
    `SELECT s.*, o.status AS order_status, c.name AS customer_name
     FROM shipments s
     JOIN orders o ON o.order_id = s.order_id
     JOIN customers c ON c.customer_id = o.customer_id
     ORDER BY s.created_at DESC`
  );
  return result.rows;
}

export async function updateShipment(input: {
  shipmentId: number;
  status: string;
  carrier?: string;
  tracking?: string;
}) {
  return withTransaction(async (client) => {
    await client.query(
      `CALL update_shipment_status($1, $2::shipment_status, $3, $4)`,
      [input.shipmentId, input.status, input.carrier ?? null, input.tracking ?? null]
    );

    const result = await client.query(
      `SELECT s.*, o.status AS order_status
       FROM shipments s
       JOIN orders o ON o.order_id = s.order_id
       WHERE s.shipment_id = $1`,
      [input.shipmentId]
    );
    return result.rows[0];
  });
}

