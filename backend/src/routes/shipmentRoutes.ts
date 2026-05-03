import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as shipmentController from '../controllers/shipmentController.js';

export const shipmentRoutes = Router();

shipmentRoutes.use(authenticate);
shipmentRoutes.get('/', authorize('ADMIN', 'MANAGER'), asyncHandler(shipmentController.listShipments));
shipmentRoutes.put('/:id/status', authorize('ADMIN', 'MANAGER'), asyncHandler(shipmentController.updateShipment));

