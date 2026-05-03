import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as orderController from '../controllers/orderController.js';

export const orderRoutes = Router();

orderRoutes.use(authenticate);
orderRoutes.get('/', authorize('ADMIN', 'MANAGER'), asyncHandler(orderController.listOrders));
orderRoutes.post('/', authorize('ADMIN', 'MANAGER'), asyncHandler(orderController.createOrder));
orderRoutes.put('/:id/status', authorize('ADMIN', 'MANAGER'), asyncHandler(orderController.updateOrderStatus));

