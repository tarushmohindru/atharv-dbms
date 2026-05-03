import type { Response } from 'express';
import { z } from 'zod';
import type { AuthRequest } from '../types/auth.js';
import * as inventoryService from '../services/inventoryService.js';

const adjustSchema = z.object({
  productId: z.coerce.number().int().positive(),
  warehouseId: z.coerce.number().int().positive(),
  quantityDelta: z.coerce.number().int()
});

export async function listInventory(req: AuthRequest, res: Response) {
  const warehouseId = req.params.id ? Number(req.params.id) : req.query.warehouseId ? Number(req.query.warehouseId) : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const rows = await inventoryService.getInventory({ warehouseId, search });
  return res.json(rows);
}

export async function adjustInventory(req: AuthRequest, res: Response) {
  const input = adjustSchema.parse(req.body);
  const row = await inventoryService.adjustInventory(input);
  return res.json(row);
}

export async function listProducts(_req: AuthRequest, res: Response) {
  const rows = await inventoryService.getProducts();
  return res.json(rows);
}

export async function listWarehouses(_req: AuthRequest, res: Response) {
  const rows = await inventoryService.getWarehouses();
  return res.json(rows);
}

