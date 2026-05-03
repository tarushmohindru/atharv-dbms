import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as supplierController from '../controllers/supplierController.js';

export const supplierRoutes = Router();

supplierRoutes.use(authenticate);
supplierRoutes.get('/portal', authorize('SUPPLIER'), asyncHandler(supplierController.portal));
supplierRoutes.get('/:id/portal', authorize('ADMIN', 'MANAGER'), asyncHandler(supplierController.portal));
supplierRoutes.put('/availability', authorize('SUPPLIER'), asyncHandler(supplierController.updateAvailability));
supplierRoutes.put('/:id/availability', authorize('ADMIN', 'MANAGER'), asyncHandler(supplierController.updateAvailability));

