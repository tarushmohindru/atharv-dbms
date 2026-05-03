import type { Response } from 'express';
import { z } from 'zod';
import type { AuthRequest } from '../types/auth.js';
import * as supplierService from '../services/supplierService.js';

const availabilitySchema = z.object({
  productId: z.coerce.number().int().positive(),
  availableQuantity: z.coerce.number().int().nonnegative()
});

export async function portal(req: AuthRequest, res: Response) {
  const supplierId = req.user?.role === 'SUPPLIER' ? req.user.supplierId : Number(req.params.id);
  if (!supplierId) {
    return res.status(400).json({ error: 'SUPPLIER_CONTEXT_REQUIRED' });
  }
  return res.json(await supplierService.getSupplierPortal(supplierId));
}

export async function updateAvailability(req: AuthRequest, res: Response) {
  const input = availabilitySchema.parse(req.body);
  const supplierId = req.user?.role === 'SUPPLIER' ? req.user.supplierId : Number(req.params.id);
  if (!supplierId) {
    return res.status(400).json({ error: 'SUPPLIER_CONTEXT_REQUIRED' });
  }
  const row = await supplierService.updateSupplierAvailability({ supplierId, ...input });
  return res.json(row);
}

