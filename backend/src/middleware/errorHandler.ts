import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

function parseDatabaseMessage(message: string) {
  const marker = message.split(':')[0];
  const known = [
    'INSUFFICIENT_STOCK',
    'CREDIT_LIMIT_EXCEEDED',
    'VALIDATION_ERROR',
    'CUSTOMER_NOT_FOUND',
    'INVENTORY_NOT_FOUND',
    'ORDER_NOT_FOUND',
    'SHIPMENT_NOT_FOUND'
  ];
  if (known.includes(marker)) {
    return { code: marker, message };
  }
  return null;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      details: error.flatten()
    });
  }

  const dbError = typeof error?.message === 'string' ? parseDatabaseMessage(error.message) : null;
  if (dbError) {
    return res.status(400).json(dbError);
  }

  if (error?.code === '23505') {
    return res.status(409).json({ error: 'UNIQUE_CONSTRAINT', message: error.detail });
  }

  if (error?.code === '23503') {
    return res.status(400).json({ error: 'FOREIGN_KEY_CONSTRAINT', message: error.detail });
  }

  console.error(error);
  return res.status(500).json({ error: 'INTERNAL_SERVER_ERROR', message: 'Unexpected server error' });
};

