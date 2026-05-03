import type { Response } from 'express';
import { z } from 'zod';
import type { AuthRequest } from '../types/auth.js';
import * as shipmentService from '../services/shipmentService.js';

const updateShipmentSchema = z.object({
  status: z.enum(['CREATED', 'IN_TRANSIT', 'DELIVERED', 'EXCEPTION', 'RETURNED']),
  carrier: z.string().min(1).optional(),
  tracking: z.string().min(1).optional()
});

export async function listShipments(_req: AuthRequest, res: Response) {
  const rows = await shipmentService.listShipments();
  return res.json(rows);
}

export async function updateShipment(req: AuthRequest, res: Response) {
  const input = updateShipmentSchema.parse(req.body);
  const shipment = await shipmentService.updateShipment({
    shipmentId: Number(req.params.id),
    ...input
  });
  return res.json(shipment);
}

