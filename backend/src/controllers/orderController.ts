import type { Response } from 'express';
import { z } from 'zod';
import type { AuthRequest } from '../types/auth.js';
import * as orderService from '../services/orderService.js';

const createOrderSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  items: z.array(
    z.object({
      productId: z.coerce.number().int().positive(),
      warehouseId: z.coerce.number().int().positive(),
      quantity: z.coerce.number().int().positive()
    })
  ).min(1)
});

const statusSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'ALLOCATED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'])
});

export async function createOrder(req: AuthRequest, res: Response) {
  const input = createOrderSchema.parse(req.body);
  const order = await orderService.createOrder({
    ...input,
    approvedBy: req.user?.userId ?? null
  });
  return res.status(201).json(order);
}

export async function listOrders(req: AuthRequest, res: Response) {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const rows = await orderService.listOrders(status);
  return res.json(rows);
}

export async function updateOrderStatus(req: AuthRequest, res: Response) {
  const input = statusSchema.parse(req.body);
  const order = await orderService.updateOrderStatus(Number(req.params.id), input.status, req.user!.userId);
  if (!order) {
    return res.status(404).json({ error: 'ORDER_NOT_FOUND' });
  }
  return res.json(order);
}

export async function listCustomers(_req: AuthRequest, res: Response) {
  const rows = await orderService.listCustomers();
  return res.json(rows);
}

