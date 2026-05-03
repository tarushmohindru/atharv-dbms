import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as inventoryController from '../controllers/inventoryController.js';

export const inventoryRoutes = Router();

inventoryRoutes.use(authenticate);
inventoryRoutes.get('/', asyncHandler(inventoryController.listInventory));
inventoryRoutes.get('/warehouse/:id', asyncHandler(inventoryController.listInventory));
inventoryRoutes.put('/adjust', authorize('ADMIN', 'MANAGER'), asyncHandler(inventoryController.adjustInventory));

